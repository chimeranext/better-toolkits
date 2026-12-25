#!/usr/bin/env python3
"""Unit tests for check_verification_status.py (pure functions)."""

import importlib.util
import pathlib
import sys
import unittest

SCRIPT = pathlib.Path(__file__).with_name("check_verification_status.py")
spec = importlib.util.spec_from_file_location("check_verification_status", SCRIPT)
assert spec is not None and spec.loader is not None
cvs = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = cvs
spec.loader.exec_module(cvs)

CATALOG = {"a-skill": "tk", "b-skill": "tk", "c-skill": "tk"}


def rec(**kw):
    base = {
        "skill": "a-skill",
        "state": "smoke-pending",
        "host": "linux-native",
        "reachable_from_linux": True,
        "data-last-checked": "2026-12-22",
        "smoke-last-ran": None,
        "smoke-result": "never",
        "dogfood-last-ran": None,
        "dogfood-result": "never",
        "evidence": None,
    }
    base.update(kw)
    return base


class VerificationStatusTest(unittest.TestCase):
    def test_valid_record_passes(self):
        errors, unrecorded = cvs.validate([rec()], CATALOG, baseline=2)
        self.assertEqual(errors, [])
        self.assertEqual(unrecorded, ["b-skill", "c-skill"])

    def test_missing_date_field_fails(self):
        r = rec()
        del r["data-last-checked"]
        errors, _ = cvs.validate([r], CATALOG, baseline=2)
        self.assertTrue(any("missing field data-last-checked" in e for e in errors), errors)

    def test_verified_requires_passing_dogfood(self):
        errors, _ = cvs.validate([rec(state="verified")], CATALOG, baseline=2)
        self.assertTrue(any("requires a passing dogfood date" in e for e in errors), errors)
        errors, _ = cvs.validate(
            [rec(state="verified", **{"dogfood-last-ran": "2026-12-22", "dogfood-result": "pass"})],
            CATALOG, baseline=2,
        )
        self.assertEqual(errors, [])

    def test_smoke_date_needs_result(self):
        errors, _ = cvs.validate([rec(**{"smoke-last-ran": "2026-12-22"})], CATALOG, baseline=2)
        self.assertTrue(any("smoke date present" in e for e in errors), errors)

    def test_bad_date_format_fails(self):
        errors, _ = cvs.validate([rec(**{"data-last-checked": "22/12/2026"})], CATALOG, baseline=2)
        self.assertTrue(any("ISO date" in e for e in errors), errors)

    def test_duplicate_and_unknown_skill_fail(self):
        errors, _ = cvs.validate([rec(), rec()], CATALOG, baseline=2)
        self.assertTrue(any("duplicate" in e for e in errors), errors)
        errors, _ = cvs.validate([rec(skill="ghost")], CATALOG, baseline=2)
        self.assertTrue(any("not in any skills catalog" in e for e in errors), errors)

    def test_baseline_exceeded_fails(self):
        errors, _ = cvs.validate([rec()], CATALOG, baseline=1)
        self.assertTrue(any("exceeds baseline" in e for e in errors), errors)

    def test_host_blocked_list_includes_host(self):
        lists = cvs.query_lists([
            rec(skill="a-skill", state="host-blocked", host="windows-native",
                reachable_from_linux=False),
            rec(skill="b-skill"),
        ])
        self.assertEqual([r["skill"] for r in lists["host-blocked"]], ["a-skill"])
        self.assertIn("windows-native", lists["host-blocked"][0]["host"])

    def test_duplicate_names_are_reported(self):
        catalog = {"a-skill": ["t1", "t2"], "b-skill": ["t1"]}
        self.assertEqual(cvs.duplicate_names(catalog), {"a-skill": ["t1", "t2"]})

    def test_pending_lists(self):
        lists = cvs.query_lists([
            rec(skill="a-skill", **{"smoke-result": "fail", "dogfood-result": "never"}),
            rec(skill="b-skill", state="verified",
                **{"smoke-result": "pass", "dogfood-result": "pass",
                   "dogfood-last-ran": "2026-12-22"}),
        ])
        self.assertEqual([r["skill"] for r in lists["smoke-pending"]], ["a-skill"])
        self.assertEqual([r["skill"] for r in lists["dogfood-pending"]], ["a-skill"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
