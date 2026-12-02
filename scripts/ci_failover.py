#!/usr/bin/env python3
"""Independent, validation-only CI fallback; default is read-only planning.

Run from a trusted external Linux scheduler, not a GitHub-hosted runner.
No production access, check-status mutation, deployment, or publication.
"""
import argparse
import base64
import datetime as dt
import fcntl
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, build_opener, HTTPRedirectHandler

REPO = "Rayamit1010/techgeelstudio.com"
GH = "https://api.github.com/repos/" + REPO
AZ = "https://dev.azure.com/Rayamit1010/TechGeekStudio/_apis"
JOBS = {"Backend (Laravel)", "Frontend (Next.js)", "Social Autopilot (Node)"}


class Hold(RuntimeError):
    """Missing evidence or unsafe state: never queue on this condition."""


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request_json(url, token=None, body=None):
    headers = {"Accept": "application/json", "User-Agent": "TGS-CI-Fallback/1"}
    if token:
        headers["Authorization"] = token
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    try:
        with build_opener(NoRedirect()).open(
            Request(url, data=data, headers=headers), timeout=25
        ) as response:
            raw = response.read(4_000_001)
        if len(raw) > 4_000_000:
            raise Hold("Provider response too large")
        return json.loads(raw)
    except HTTPError as error:
        raise Hold(f"Provider API HTTP {error.code}; no automatic retry") from None
    except (OSError, ValueError) as error:
        raise Hold(f"Provider response unavailable ({type(error).__name__}); no automatic retry") from None


def classify(run, jobs, sha):
    if (run.get("name") != "CI" or run.get("event") != "push"
            or run.get("head_branch") != "main" or run.get("head_sha") != sha):
        return "hold_wrong_source"
    if run.get("status") != "completed":
        return "wait_primary"
    if run.get("conclusion") == "success":
        return "primary_passed"
    if run.get("conclusion") != "failure":
        return "hold_non_failure"
    # PR #63 adds a selector that is skipped on main pushes. Only that
    # explicitly skipped selector may be ignored; unknown jobs still hold.
    selectors = [job for job in jobs if job.get("name") == "Select PR checks"]
    if selectors and (len(selectors) != 1 or selectors[0].get("status") != "completed"
                      or selectors[0].get("conclusion") != "skipped"):
        return "hold_incomplete_jobs"
    jobs = [job for job in jobs if job.get("name") != "Select PR checks"]
    if len(jobs) != len(JOBS) or {job.get("name") for job in jobs} != JOBS:
        return "hold_incomplete_jobs"
    if all(job.get("status") == "completed"
           and job.get("conclusion") == "failure"
           and job.get("runner_id") == 0
           and job.get("steps") == [] for job in jobs):
        return "allocation_failure"
    return "hold_possible_application_failure"


def queue_payload(sha):
    return {"resources": {"repositories": {"self": {
        "refName": "refs/heads/main", "version": sha}}},
        "templateParameters": {"reviewedCommit": sha}}


def validate_definition(definition, pipeline_id):
    if (definition.get("id") != pipeline_id
            or definition.get("repository", {}).get("name") != REPO
            or definition.get("process", {}).get("yamlFilename", "").lstrip("/") != "azure-pipelines.yml"
            or definition.get("queueStatus") != "enabled"):
        raise Hold("Azure definition is not the enabled website validation pipeline")
    if definition.get("variableGroups") or any(
        value.get("isSecret") for value in definition.get("variables", {}).values()
    ):
        raise Hold("Azure validation definition has variable groups or secret variables")


def save_ledger(path, records):
    with tempfile.NamedTemporaryFile("w", dir=path.parent, delete=False) as output:
        tmp = Path(output.name)
        try:
            json.dump(records, output, indent=2)
            output.flush()
            os.fsync(output.fileno())
            os.replace(tmp, path)
            dir_fd = os.open(path.parent, os.O_RDONLY)
            try:
                os.fsync(dir_fd)
            finally:
                os.close(dir_fd)
        finally:
            tmp.unlink(missing_ok=True)


def reserve(records, sha, month, cap, run_id, pipeline_id):
    if any(record["sha"] == sha for record in records):
        raise Hold("This SHA already has a fallback reservation; do not duplicate")
    if any(record["state"] in {"reserved", "queued"} for record in records):
        raise Hold("An unresolved fallback reservation already exists")
    if sum(record["month"] == month for record in records) >= cap:
        raise Hold("Monthly fallback reservation cap reached")
    record = {"sha": sha, "month": month, "github_run": run_id,
              "pipeline_id": pipeline_id, "state": "reserved"}
    records.append(record)
    return record


def require_main(sha, token):
    if request_json(GH + "/branches/main", token).get("commit", {}).get("sha") != sha:
        raise Hold("Main has moved or the reviewed SHA is not current")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reviewed-sha", required=True)
    parser.add_argument("--apply", action="store_true", help="Queue validation only if all safety gates pass")
    parser.add_argument("--pipeline-id", type=int)
    parser.add_argument("--state-dir", type=Path)
    parser.add_argument("--monthly-cap", type=int)
    parser.add_argument("--included-capacity-confirmed", action="store_true")
    args = parser.parse_args()
    sha = args.reviewed_sha
    if not re.fullmatch(r"[a-f0-9]{40}", sha):
        raise Hold("A full reviewed SHA is required")
    gh_token = os.environ.get("GITHUB_TOKEN")
    gh_token = "Bearer " + gh_token if gh_token else None
    require_main(sha, gh_token)
    query = urlencode({"branch": "main", "event": "push", "head_sha": sha, "per_page": 1})
    runs = request_json(GH + "/actions/workflows/ci.yml/runs?" + query, gh_token).get("workflow_runs", [])
    if not runs:
        raise Hold("No matching primary CI run; cannot infer an allocation failure")
    run = runs[0]
    jobs = []
    if run.get("status") == "completed" and run.get("conclusion") == "failure":
        result = request_json(GH + f"/actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs?per_page=100", gh_token)
        jobs = result.get("jobs", [])
        if result.get("total_count") != len(jobs):
            raise Hold("Incomplete GitHub job evidence")
    decision = classify(run, jobs, sha)
    print(json.dumps({"decision": decision, "github_run": run["id"], "sha": sha}))
    if decision != "allocation_failure":
        return 0 if decision == "primary_passed" else 2
    if not args.apply:
        print("PLAN ONLY: eligible for exact-SHA Azure validation, no run queued")
        return 2
    pat = os.environ.get("AZURE_CI_PAT")
    if (not pat or not args.pipeline_id or args.pipeline_id <= 0 or not args.state_dir
            or not args.monthly_cap or not 1 <= args.monthly_cap <= 10
            or not args.included_capacity_confirmed):
        raise Hold("Apply requires a scoped Azure token, verified pipeline ID, private state directory, explicit included-capacity confirmation and cap of 1–10")
    az_token = "Basic " + base64.b64encode((":" + pat).encode()).decode()
    definition = request_json(AZ + f"/build/definitions/{args.pipeline_id}?api-version=7.1", az_token)
    validate_definition(definition, args.pipeline_id)
    state_dir = args.state_dir
    state_dir.mkdir(parents=True, mode=0o700, exist_ok=True)
    if state_dir.is_symlink() or state_dir.stat().st_mode & 0o077:
        raise Hold("State directory must be private and not a symlink")
    path = state_dir / "reservations.json"
    endpoint = AZ + f"/pipelines/{args.pipeline_id}/runs"
    with (state_dir / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        records = json.loads(path.read_text()) if path.exists() else []
        for record in records:
            if record["state"] == "reserved":
                raise Hold("Prior queue outcome unknown; reconcile manually before any further queue")
            if record["state"] == "queued":
                if record["pipeline_id"] != args.pipeline_id:
                    raise Hold("Previous fallback uses another pipeline; reconcile manually")
                status = request_json(endpoint + f"/{record['azure_run']}?api-version=7.1", az_token)
                if status.get("state") == "completed":
                    record["state"] = "completed"
                    record["result"] = status.get("result", "unknown")
        save_ledger(path, records)
        require_main(sha, gh_token)
        month = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m")
        record = reserve(records, sha, month, args.monthly_cap, run["id"], args.pipeline_id)
        save_ledger(path, records)  # Durable reservation BEFORE POST; never retry ambiguous writes.
        response = request_json(endpoint + "?api-version=7.1", az_token, queue_payload(sha))
        azure_run = response.get("id")
        if not isinstance(azure_run, int) or azure_run <= 0:
            raise Hold("Azure queue response lacks a run ID; reconcile reservation manually")
        record.update(state="queued", azure_run=azure_run)
        save_ledger(path, records)
        print(json.dumps({"decision": "azure_validation_queued", "azure_run": azure_run, "sha": sha}))
        return 2  # Queued is not equivalent to passed validation.


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (Hold, OSError, ValueError, KeyError, TypeError) as exc:
        print("HOLD: " + (str(exc) if isinstance(exc, Hold) else type(exc).__name__))
        raise SystemExit(2)
