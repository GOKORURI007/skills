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

    def test_deferred_leaf_and_scope_note(self):
        """Keep dashed deferred leaves connected and require a mapping for a new ID."""
        path = self.req / "requirements-tree.md"
        path.write_text(path.read_text(encoding="utf-8").replace(
            'pickup --> redeem', 'pickup -.-> redeem').replace('F01 核销取件码"]', 'F01 核销取件码"]:::fog'),
            encoding="utf-8")
        self.check_side("requirement", True)
        path = self.req / "PRD.md"
        path.write_text(path.read_text(encoding="utf-8").replace(
            "| F01 |", "| F02 | Additional confirmed requirement |\n| F01 |"), encoding="utf-8")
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
