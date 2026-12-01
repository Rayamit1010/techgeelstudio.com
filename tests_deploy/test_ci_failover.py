import copy
import unittest
from scripts.ci_failover import classify, reserve, queue_payload, validate_definition, Hold, REPO, JOBS

SHA = "a" * 40
RUN = {"name": "CI", "event": "push", "head_branch": "main", "head_sha": SHA,
       "status": "completed", "conclusion": "failure"}
JOBS_FIXTURE = [{"name": name, "status": "completed", "conclusion": "failure",
                 "runner_id": 0, "steps": []} for name in sorted(JOBS)]


class FailoverPolicyTests(unittest.TestCase):
    def test_allocation_failure(self):
        self.assertEqual(classify(RUN, JOBS_FIXTURE, SHA), "allocation_failure")

    def test_real_or_ambiguous_failure_holds(self):
        for change in [{"runner_id": 123}, {"steps": [{"name": "Run tests"}]},
                       {"runner_id": None}, {"steps": None}, {"conclusion": "cancelled"}]:
            jobs = copy.deepcopy(JOBS_FIXTURE)
            jobs[0].update(change)
            self.assertEqual(classify(RUN, jobs, SHA), "hold_possible_application_failure")

    def test_incomplete_evidence_holds(self):
        self.assertEqual(classify(RUN, JOBS_FIXTURE[:2], SHA), "hold_incomplete_jobs")
        self.assertEqual(classify(RUN, JOBS_FIXTURE, "b"*40), "hold_wrong_source")

    def test_success_and_pending_never_queue(self):
        self.assertEqual(classify(dict(RUN, conclusion="success"), [], SHA), "primary_passed")
        self.assertEqual(classify(dict(RUN, status="queued"), [], SHA), "wait_primary")
        self.assertEqual(classify(dict(RUN, conclusion="cancelled"), [], SHA), "hold_non_failure")

    def test_exact_source_payload(self):
        payload = queue_payload(SHA)
        self.assertEqual(payload["resources"]["repositories"]["self"]["version"], SHA)
        self.assertEqual(payload["templateParameters"]["reviewedCommit"], SHA)
        self.assertNotIn("variables", payload)

    def test_duplicate_unknown_and_cap(self):
        records = []
        record = reserve(records, SHA, "2026-12", 1, 12, 4)
        with self.assertRaises(Hold):
            reserve(records, SHA, "2026-12", 1, 12, 4)
        with self.assertRaises(Hold):
            reserve(records, "b"*40, "2026-12", 2, 13, 4)
        record["state"] = "completed"
        with self.assertRaises(Hold):
            reserve(records, "b"*40, "2026-12", 1, 13, 4)
        reserve(records, "b"*40, "2027-01", 1, 13, 4)
        self.assertEqual(len(records), 2)


    def test_skipped_pr_selector_is_compatible_with_full_main_checks(self):
        selector = {"name": "Select PR checks", "status": "completed", "conclusion": "skipped"}
        self.assertEqual(classify(RUN, JOBS_FIXTURE + [selector], SHA), "allocation_failure")
        self.assertEqual(classify(RUN, JOBS_FIXTURE + [dict(selector, conclusion="failure")], SHA), "hold_incomplete_jobs")
        self.assertEqual(classify(RUN, JOBS_FIXTURE + [dict(selector, name="Unknown")], SHA), "hold_incomplete_jobs")

    def test_definition_guard(self):
        valid = {"id": 4, "repository": {"name": REPO}, "process": {"yamlFilename": "/azure-pipelines.yml"},
                 "queueStatus": "enabled"}
        validate_definition(valid, 4)
        for changes in [{"process": {"yamlFilename": "azure-blog-build.yml"}},
                        {"repository": {"name": "other/repo"}}, {"id": 3},
                        {"variableGroups": [1]}, {"variables": {"secret": {"isSecret": True}}}]:
            with self.assertRaises(Hold):
                validate_definition(dict(valid, **changes), 4)
