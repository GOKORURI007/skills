"""Check the architecture index, runtime diagrams, decision pages and requirement mapping."""

import argparse
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit


def flows(text):
    """Return fenced Mermaid flowcharts, excluding sequence and prose diagrams."""
    blocks = re.findall(r"^```mermaid[ \t]*\n(.*?)^```[ \t]*$", text, re.M | re.S)
    return [b for b in blocks if re.match(r"\s*flowchart\s+(?:TD|TB|LR|RL|BT)\b", b)]


def links(page, body):
    """Resolve ordinary relative Markdown file links against their owning document."""
    for match in re.finditer(r"\[[^\]\n]+\]\((<[^>\n]+>|[^)\s]+)\)", body):
        target = urlsplit(match[1].strip("<>"))
        if target.path and not target.scheme and not target.netloc:
            yield (page.parent / unquote(target.path)).resolve()


def requirement_ids(text):
    """Read stable identifiers from the first column of numbered requirement tables."""
    ids = []
    in_table = False
    for line in text.splitlines():
        if not line.lstrip().startswith("|"):
            in_table = False
            continue
        cell = line.strip().strip("|").split("|", 1)[0].strip().strip("`* ")
        if cell.casefold() in {"编号", "需求编号", "id", "requirement id"}:
            in_table = True
        elif in_table and not re.fullmatch(r":?-+:?", cell):
            if cell:
                ids.append(cell)
    return ids


def is_tree(diagram):
    """Check one-root parentage and reachability for explicitly drawn tree edges."""
    plain = re.sub(r'\[[^\]\n]*\]', '', diagram)
    parents = {}
    children = {}
    for line in plain.splitlines():
        edge = re.fullmatch(r"\s*([\w-]+)\s*(?:-->|-\.->)\s*([\w-]+)(?:[:]{3}\w+)?\s*;?\s*", line)
        if not edge:
            continue
        parent, child = edge.groups()
        if child in parents:
            return False
        parents[child] = parent
        children.setdefault(parent, []).append(child)
    roots = children.keys() - parents.keys()
    if len(roots) != 1:
        return False
    pending = list(roots)
    visited = set()
    while pending:
        node = pending.pop()
        if node in visited:
            return False
        visited.add(node)
        pending.extend(children.get(node, []))
    declared = set(re.findall(r"([\w-]+)\[", diagram))
    return declared <= visited and visited == children.keys() | parents.keys()


def check(root):
    """Check the separate roles of each architecture page and its local navigation."""
    base = root / "docs/algorithms"
    index = base / "README.md"
    errors = []
    agents = root / "AGENTS.md"
    if not agents.is_file() or index not in links(agents, agents.read_text(encoding="utf-8-sig")):
        errors.append("AGENTS.md: link to docs/algorithms/README.md")
    if not index.is_file():
        return errors + ["Missing docs/algorithms/README.md"]
    body = index.read_text(encoding="utf-8-sig")
    graphs = flows(body)
    if not any(re.match(r"\s*flowchart\s+TD\b", g) and is_tree(g) and not re.search(r"-->\s*\||--[^>\n]+-->|-\.", g) for g in graphs):
        errors.append("README.md: expected a capability tree with plain parent --> child edges")
    targets = set(links(index, body))
    runtime = {p for p in targets if p.parent == base and (p.name == "runtime.md" or p.name.endswith("-runtime.md"))}
    mapping = base / "requirements.md"
    if not runtime:
        errors.append("README.md: link to runtime.md or an existing <domain>-runtime.md")
    if (root / "docs/requirements/PRD.md").exists() or mapping.exists():
        if mapping not in targets or not mapping.is_file():
            errors.append("README.md: link to requirements.md for the PRD mapping")
        else:
            map_body = mapping.read_text(encoding="utf-8-sig")
            mapped = [g for g in flows(map_body) if re.match(r"\s*flowchart\s+LR\b", g)
                      and re.search(r"-->\s*\|[^|\n]+\||-\.\s+\S.*?\.->", g)]
            if not mapped:
                errors.append("requirements.md: map requirements to decisions with labeled Mermaid edges")
            prd = root / "docs/requirements/PRD.md"
            if prd.is_file():
                for key in requirement_ids(prd.read_text(encoding="utf-8-sig")):
                    token = re.compile(r"(?<![A-Za-z0-9_.-])" + re.escape(key) + r"(?![A-Za-z0-9_.-])")
                    if not token.search(map_body):
                        errors.append(f"requirements.md: missing coverage or scope note for {key}")

    rows = [line for line in body.splitlines() if line.strip().startswith("|")]
    decisions = {p for line in rows for p in links(index, line)
                 if p.parent == base and p.suffix == ".md" and p not in runtime | {index, mapping}}
    if not decisions:
        errors.append("README.md: index table must link to decision pages by reader question")

    for p in sorted(runtime | decisions | {index} | ({mapping} if mapping in targets else set())):
        if not p.is_file():
            errors.append(f"Missing {p.name}")
            continue
        text = p.read_text(encoding="utf-8-sig")
        for target in links(p, text):
            if not target.exists():
                errors.append(f"{p.name}: broken link to {target}")
        if p in runtime:
            if not any(re.search(r"-->\s*\|[^|\n]+\|", g) for g in flows(text)):
                errors.append(f"{p.name}: show runtime data on labeled Mermaid edges")
            table = "\n".join(line for line in text.splitlines() if line.strip().startswith("|"))
            if not (decisions & set(links(p, table))):
                errors.append(f"{p.name}: link from the component table to a decision page")
        if p in decisions and not any("-->" in g for g in flows(text)):
            errors.append(f"{p.name}: add a Mermaid flowchart for the decision or computation")
    return errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="target repository root")
    problems = check(parser.parse_args().root.resolve())
    print("\n".join(problems) if problems else "PASS: architecture document structure and local file links")
    raise SystemExit(bool(problems))
