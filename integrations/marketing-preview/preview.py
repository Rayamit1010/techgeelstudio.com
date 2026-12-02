"""Manually invoked, local-only agent preview. No publisher or provider imports."""

import argparse
import hashlib
import json
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import TypedDict

from langgraph.graph import END, START, StateGraph
from langsmith import tracing_context

HERE = Path(__file__).resolve().parent
POLICY_PATH = HERE / "context/editorial-policy.md"
REPOMIX = HERE / "node_modules/.bin/repomix"


def child_path() -> str:
    return os.defpath + os.pathsep + os.environ.get("PATH", "")


class Preview(TypedDict, total=False):
    service: str
    audience: str
    draft: dict
    context_digest: str
    review: str
    publishable: bool
    checklist: list[str]


def reviewed_context(_state: Preview) -> dict:
    # The preview accepts no URL, file path, prompt or arbitrary command.
    policy = POLICY_PATH.read_text(encoding="utf-8")
    with TemporaryDirectory(prefix="tgs-editorial-") as directory:
        isolated = Path(directory)
        (isolated / "editorial-policy.md").write_text(policy, encoding="utf-8")
        result = subprocess.run(
            [str(REPOMIX), ".", "--stdout", "--style", "json", "--include",
             "editorial-policy.md", "--no-git-sort-by-changes", "--token-budget", "2000"],
            capture_output=True, text=True, check=True, timeout=20, cwd=isolated,
            env={"HOME": str(isolated), "PATH": child_path(), "XDG_CONFIG_HOME": str(isolated)},
        )
        files = json.loads(result.stdout).get("files")
        if files != {"editorial-policy.md": policy.rstrip("\n")}:
            raise ValueError("Repomix did not emit the exact allowlisted policy")
    return {"context_digest": hashlib.sha256(policy.encode("utf-8")).hexdigest()}


def prepare_draft(state: Preview) -> dict:
    result = subprocess.run(
        ["node", str(HERE / "draft.cjs"), state["service"], state["audience"]],
        capture_output=True, text=True, check=True, timeout=15,
        cwd=HERE, env={"PATH": child_path()},
    )
    return {"draft": json.loads(result.stdout)}


def hold_for_review(state: Preview) -> dict:
    issues = state["draft"]["quality_issues"]
    return {
        "review": "draft_rejected" if issues else "needs_editor_review",
        "publishable": False,
        "checklist": [
            "Confirm the draft answers a specific question the buyer has.",
            "Check that the practical takeaway adds something beyond existing content.",
            "List material claims, then verify and attribute each with a current primary source.",
            "Keep the example labeled illustrative; check that there is one clear next step.",
        ],
    }


def build_graph():
    graph = StateGraph(Preview)
    graph.add_node("reviewed_context", reviewed_context)
    graph.add_node("prepare_draft", prepare_draft)
    graph.add_node("hold_for_review", hold_for_review)
    graph.add_edge(START, "reviewed_context")
    graph.add_edge("reviewed_context", "prepare_draft")
    graph.add_edge("prepare_draft", "hold_for_review")
    graph.add_edge("hold_for_review", END)
    return graph.compile()


def run_preview(service: str, audience: str) -> Preview:
    # A caller with tracing credentials still gets a private local preview.
    with tracing_context(enabled=False):
        return build_graph().invoke({"service": service, "audience": audience})


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--service", default="automation",
                        choices=("seo", "ppc", "web", "automation", "social", "content", "email", "design"))
    parser.add_argument("--audience", default="b2b", choices=("b2b", "b2c"))
    args = parser.parse_args()
    try:
        report = run_preview(args.service, args.audience)
    except (OSError, subprocess.SubprocessError, ValueError):
        parser.exit(1, "Could not build the local preview. No external action was taken.\n")
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return int(report["review"] == "draft_rejected")


if __name__ == "__main__":
    raise SystemExit(main())
