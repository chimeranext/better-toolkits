#!/usr/bin/env python3
"""Unit tests for marketplace_versioning.py verify/fix/union behavior.

Run: python3 .github/scripts/test_marketplace_versioning.py
"""

import argparse
import contextlib
import importlib.util
import io
import json
import pathlib
import sys
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).with_name("marketplace_versioning.py")
spec = importlib.util.spec_from_file_location("marketplace_versioning", SCRIPT)
mpv = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = mpv
spec.loader.exec_module(mpv)


def make_fixture(root: pathlib.Path) -> None:
    (root / ".claude-plugin").mkdir(parents=True)
    plugins = {
        "alpha": {"version": "1.2.3", "source": "./toolkits/alpha"},
        "beta": {"version": "0.1.0", "source": "./toolkits/beta"},
    }
    for name, entry in plugins.items():
        (root / ".claude-plugin" / "marketplace.json").parent.mkdir(exist_ok=True)
        pj_dir = root / entry["source"].removeprefix("./") / ".claude-plugin"
        pj_dir.mkdir(parents=True, exist_ok=True)
        (pj_dir / "plugin.json").write_text(
            json.dumps({"name": name, "version": entry["version"]}, indent=2) + "\n"
        )
    doc = {
        "name": "fixture",
        "plugins": [
            {"name": n, "version": e["version"], "source": e["source"],
             "description": f"{n} plugin"}
            for n, e in plugins.items()
        ],
    }
    (root / ".claude-plugin" / "marketplace.json").write_text(
        json.dumps(doc, indent=2) + "\n"
    )


class MarketplaceVersioningTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self._tmp.name)
        make_fixture(self.root)
        mpv.ROOT = self.root
        mpv.MARKETPLACE = self.root / ".claude-plugin" / "marketplace.json"

    def tearDown(self):
        self._tmp.cleanup()

    def _set_marketplace_version(self, name, version):
        doc = json.loads(mpv.MARKETPLACE.read_text())
        for entry in doc["plugins"]:
            if entry["name"] == name:
                entry["version"] = version
        mpv.MARKETPLACE.write_text(json.dumps(doc, indent=2) + "\n")

    def _run_capture(self, fn, ns=None):
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            code = fn(ns or argparse.Namespace())
        return code, err.getvalue()

    def test_verify_clean_passes(self):
        code, _ = self._run_capture(mpv.cmd_verify)
        self.assertEqual(code, 0)

    def test_verify_drift_prints_fix_command(self):
        self._set_marketplace_version("alpha", "1.2.2")
        code, err = self._run_capture(mpv.cmd_verify)
        self.assertEqual(code, 1)
        self.assertIn("DRIFT: alpha", err)
        self.assertIn("marketplace_versioning.py fix", err)

    def test_sync_is_verify_alias(self):
        self.assertIs(mpv.cmd_sync, mpv.cmd_verify)
        self._set_marketplace_version("alpha", "1.2.2")
        code, _ = self._run_capture(mpv.cmd_sync)
        self.assertEqual(code, 1)

    def test_fix_repairs_and_is_idempotent(self):
        self._set_marketplace_version("alpha", "1.2.2")
        ns = argparse.Namespace(merge=False)
        code, _ = self._run_capture(mpv.cmd_fix, ns)
        self.assertEqual(code, 0)
        doc = json.loads(mpv.MARKETPLACE.read_text())
        alpha = next(e for e in doc["plugins"] if e["name"] == "alpha")
        self.assertEqual(alpha["version"], "1.2.3")
        code, _ = self._run_capture(mpv.cmd_verify)
        self.assertEqual(code, 0)
        before = mpv.MARKETPLACE.read_text()
        code, _ = self._run_capture(mpv.cmd_fix, ns)
        self.assertEqual(code, 0)
        self.assertEqual(mpv.MARKETPLACE.read_text(), before)

    def test_union_keeps_both_sides_additions(self):
        base = {"plugins": [{"name": "alpha", "version": "1.0.0",
                              "source": "./toolkits/alpha", "description": "base"}]}
        ours = {"plugins": [
            {"name": "alpha", "version": "1.0.0", "source": "./toolkits/alpha",
             "description": "base"},
            {"name": "gamma", "version": "0.1.0", "source": "./toolkits/gamma"},
        ]}
        theirs = {"plugins": [
            {"name": "alpha", "version": "1.0.0", "source": "./toolkits/alpha",
             "description": "theirs"},
            {"name": "delta", "version": "0.2.0", "source": "./toolkits/delta"},
        ]}
        merged = mpv.union_marketplace(base, ours, theirs, {"alpha": "9.9.9"})
        names = [e["name"] for e in merged["plugins"]]
        self.assertEqual(names, ["alpha", "gamma", "delta"])
        alpha = merged["plugins"][0]
        self.assertEqual(alpha["version"], "9.9.9")
        self.assertEqual(alpha["description"], "theirs")

    def test_union_field_conflict_theirs_wins(self):
        base = {"plugins": [{"name": "alpha", "version": "1.0.0",
                              "source": "./toolkits/alpha", "description": "base"}]}
        ours = {"plugins": [{"name": "alpha", "version": "1.0.0",
                              "source": "./toolkits/alpha", "description": "ours"}]}
        theirs = {"plugins": [{"name": "alpha", "version": "1.0.0",
                                "source": "./toolkits/alpha", "description": "theirs"}]}
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            merged = mpv.union_marketplace(base, ours, theirs)
        self.assertEqual(merged["plugins"][0]["description"], "theirs")
        self.assertIn("alpha.description", err.getvalue())

    def test_fix_merge_outside_conflict_refuses(self):
        before = mpv.MARKETPLACE.read_text()
        code, err = self._run_capture(mpv.cmd_fix, argparse.Namespace(merge=True))
        self.assertEqual(code, 2)
        self.assertIn("Nothing changed", err)
        self.assertEqual(mpv.MARKETPLACE.read_text(), before)


if __name__ == "__main__":
    unittest.main(verbosity=2)
