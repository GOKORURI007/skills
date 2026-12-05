"""Regression cases for the independently installable Project Docs skills."""

import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest


SKILLS = Path(__file__).resolve().parents[1] / "packages/engineering/skills"


class ProjectDocsTest(unittest.TestCase):
    """Exercise the shipped examples and the failure modes of prose-only output."""

    def setUp(self):
        """Build an isolated consumer repository from both published examples."""
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.req = self.root / "docs/requirements"
        self.arch = self.root / "docs/algorithms"
        for side, folder, pages in (
            ("requirement", self.req, ("PRD.md", "requirements-tree.md", "requirements-swimlanes.md")),
            ("architecture", self.arch, ("README.md", "runtime.md", "redeem.md", "requirements.md")),
        ):
            layout = (SKILLS / f"setup-{side}-docs/references/layout.md").read_text(encoding="utf-8")
            blocks = re.findall(r"^````markdown\n(.*?)^````$", layout, re.M | re.S)
            folder.mkdir(parents=True)
            for page, body in zip(pages, blocks, strict=True):
                (folder / page).write_text(body, encoding="utf-8")
        for name in ("src/pickup.py", "tests/test_pickup.py"):
            path = self.root / name
            path.parent.mkdir()
            path.touch()
        (self.root / "AGENTS.md").write_text(
            "[Product](docs/requirements/PRD.md) · [Architecture](docs/algorithms/README.md)\n",
            encoding="utf-8",
        )

    def check_side(self, side, valid, action="setup"):
        """Run the installed entry point and check its exit status."""
        script = SKILLS / f"{action}-{side}-docs/scripts/check_{side}_docs.py"
        result = subprocess.run([sys.executable, str(script), str(self.root)],
                                text=True, encoding="utf-8", capture_output=True,
                                env={**os.environ, "PYTHONUTF8": "1"})
        self.assertEqual(result.returncode, 0 if valid else 1, result.stdout + result.stderr)
        self.assertFalse(result.stderr, result.stderr)
        return result.stdout

    def test_examples_and_independent_setup_maintenance(self):
        """Both install modes validate the published layout without changing the consumer."""
        files = {p: p.read_bytes() for p in self.root.rglob("*") if p.is_file()}
        for side in ("requirement", "architecture"):
            for action in ("setup", "maintain"):
                self.check_side(side, True, action)
        self.assertEqual(files, {p: p.read_bytes() for p in self.root.rglob("*") if p.is_file()})

    def test_lists_and_tables_do_not_stand_in_for_required_diagrams(self):
        """Reject prose-only equivalents seen in an otherwise fully populated output tree."""
        (self.req / "requirements-tree.md").write_text("- F01 Redeem\n", encoding="utf-8")
        (self.req / "requirements-swimlanes.md").write_text("## Pickup\n| Actor | F01 |\n", encoding="utf-8")
        (self.arch / "requirements.md").write_text("| F01 | Redeem |\n", encoding="utf-8")
        self.assertIn("flowchart LR", self.check_side("requirement", False))
        self.assertIn("sequenceDiagram", self.check_side("requirement", False, "maintain"))
        self.assertIn("requirements.md", self.check_side("architecture", False))

    def test_previous_setup_isolated_by_scope(self):
        """Rebuild the selected side from empty paths, including a retired generated page."""
        script = SKILLS / "setup-project-docs/scripts/isolate_outputs.py"
        retired = self.req / "old-map.md"
        retired.write_text("prior run", encoding="utf-8")
        manual = self.req / "stakeholder-notes.md"
        manual.write_text("human decision", encoding="utf-8")
        generated = [p.relative_to(self.root) for p in self.req.iterdir() if p != manual]
        before = {p: (self.root / p).read_bytes() for p in generated}
        args = [sys.executable, str(script), str(self.root), "requirements", *map(str, generated)]
        invalid = subprocess.run([*args, "docs/algorithms/README.md"], capture_output=True)
        self.assertNotEqual(invalid.returncode, 0)
        self.assertTrue(all((self.root / p).exists() for p in generated))
        backup = Path(subprocess.check_output(args, text=True).strip())
        self.addCleanup(shutil.rmtree, backup)
        self.assertEqual(list(self.req.iterdir()), [manual])
        self.assertTrue((self.arch / "README.md").is_file())
        self.assertEqual(before, {p: (backup / p).read_bytes() for p in generated})

    def test_check_rejects_old_cards_under_a_new_feature_table(self):
        """A feature table and valid diagrams alone used to pass the old mixed format."""
        prd = self.req / "PRD.md"
        body = prd.read_text(encoding="utf-8").split("## 验收标准")[0]
        prd.write_text(body + "### F01 核销取件码\n**已确认。** 核销。\n**验收。** 开门。\n", encoding="utf-8")
        self.assertIn("acceptance section", self.check_side("requirement", False))

    def test_missing_journey_and_duplicate_tree_id(self):
        """Require the same identifier in exactly one tree leaf and an actual message."""
        path = self.req / "requirements-tree.md"
        path.write_text(path.read_text(encoding="utf-8").replace(
            'pickup --> redeem', 'pickup --> other["F01 Other"]\n    pickup --> redeem'), encoding="utf-8")
        path = self.req / "requirements-swimlanes.md"
        path.write_text(path.read_text(encoding="utf-8").replace("F01 ", ""), encoding="utf-8")
        output = self.check_side("requirement", False)
        self.assertIn("2 leaf labels", output)
        self.assertIn("missing from journey messages", output)

    def test_runtime_cannot_replace_capability_index(self):
        """A data-flow chart in the index has a different role from a capability hierarchy."""
        path = self.arch / "README.md"
        path.write_text(path.read_text(encoding="utf-8").replace("-->", "-->|event|"), encoding="utf-8")
        self.assertIn("capability tree", self.check_side("architecture", False, "maintain"))

    def test_requirement_id_format(self):
        """Validate primary and child IDs even when all views agree on a legacy spelling."""
        docs = [self.req / page for page in ("PRD.md", "requirements-tree.md", "requirements-swimlanes.md")]
        docs.append(self.arch / "requirements.md")
        originals = {doc: doc.read_text(encoding="utf-8") for doc in docs}
        for key in ("F01", "F07.10", "F100", "LS-001", "F1", "f01", "F00", "F001", "F07.01",
                    "F07.0", "F07.1.2", "FOG01"):
            with self.subTest(key=key):
                for doc, body in originals.items():
                    doc.write_text(body.replace("F01", key), encoding="utf-8")
                valid = key in ("F01", "F07.10", "F100")
                for side in ("requirement", "architecture"):
                    output = self.check_side(side, valid)
                    if not valid:
                        self.assertIn("invalid requirement ID", output)

    def test_full_and_partial_fog_scope(self):
        """Track whole-feature deferral across views and keep partial deferral local."""
        prd = self.req / "PRD.md"
        tree = self.req / "requirements-tree.md"
        lanes = self.req / "requirements-swimlanes.md"
        original = prd.read_text(encoding="utf-8")
        prd.write_text(original.replace("同一码只能成功一次", "同一码只能成功一次。声音反馈（FOG）"),
                       encoding="utf-8")
        self.check_side("requirement", True)
        prd.write_text(original.replace("| 核销取件码 |", "| 核销取件码（FOG） |"), encoding="utf-8")
        tree.write_text(tree.read_text(encoding="utf-8").replace('F01 核销取件码"]', 'F01 核销取件码 · FOG"]'),
                        encoding="utf-8")
        self.assertIn("dashed edge", self.check_side("requirement", False))
        tree.write_text(tree.read_text(encoding="utf-8").replace("pickup --> redeem", "pickup -.-> redeem"),
                        encoding="utf-8")
        self.assertIn("deferred message", self.check_side("requirement", False))
        lanes.write_text(lanes.read_text(encoding="utf-8").replace("F01 提交取件码", "F01 提交取件码（FOG）"),
                         encoding="utf-8")
        self.assertIn("acceptance table", self.check_side("requirement", False))
        prd.write_text(prd.read_text(encoding="utf-8").replace("提交（F01）", "提交（F01，FOG）"),
                       encoding="utf-8")
        self.check_side("requirement", True)
        tree.write_text(tree.read_text(encoding="utf-8").replace(" · FOG", " · Fog"), encoding="utf-8")
        self.assertIn("uppercase", self.check_side("requirement", False, "maintain"))
        prd.write_text(original.replace("| F01 |", "| F02 | Additional requirement |\n| F01 |"), encoding="utf-8")
        self.assertIn("F02", self.check_side("architecture", False))

    def test_scope_and_broken_decision_evidence(self):
        """A broken implementation link affects the architecture check only."""
        (self.root / "src/pickup.py").unlink()
        self.check_side("requirement", True)
        self.assertIn("broken link", self.check_side("architecture", False))

    def test_distributed_checkers_match(self):
        """Each standalone maintain skill ships the same check as its setup partner."""
        for side in ("requirement", "architecture"):
            copies = [(SKILLS / f"{a}-{side}-docs/scripts/check_{side}_docs.py").read_bytes()
                      for a in ("setup", "maintain")]
            self.assertEqual(*copies)
