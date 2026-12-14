# Planners Proposal v2.0 Spec: Zero-Script Pure Prompt Protocol, Action-Title Page Claims, and Cross-Skill Pointer Decoupling

- **Status**: ready-for-agent
- **Related Glossary**: [GLOSSARY.md](../../GLOSSARY.md)
- **Related ADRs**: [ADR-0001](../adr/0001-pure-markdown-storyline-protocol-and-deferred-full-audit.md), [ADR-0002](../adr/0002-zero-script-prompt-protocol-action-title-claims-and-pointer-decoupling.md)

---

## Problem Statement

1. **Nearly 1,000 lines of runtime JavaScript exist with zero downstream machine consumers**: Once `planners-bypage` retires its mechanical Storyline importer, `storyline.md` has zero machine-parser consumers—its sole readers are the human strategist collaborating in `Planners-note` and the downstream `planners-bypage` agent. Yet `planners-proposal` still ships 987 lines of production JS: a 674-line copied outline parser, a 169-line Storyline syntax validator carrying fossil `profile: 'deck'` metadata and rigid flat-list/`主张：` policing that rejects cover slides, transition slides, nested bullets, and comparison tables, plus a 144-line module-resolution adapter with zero production callers and a phantom `planners-review-core` required dependency.
2. **Mandatory `主张：` prefix paragraphs duplicate `##` headings and pollute downstream drafting**: Requiring both a `##` page heading and an explicit `主张：` paragraph immediately below it forces agents to restate the exact same `单页主张（Page Claim）` twice per slide, wastes tokens, breaks direct Ghost Deck scanning of `##` titles, and leaks literal `主张：` labels into downstream slide copywriting.
3. **Inline duplication of sibling CLI flags and contract versions causes cross-repo drift and bloats `SKILL.md`**: `SKILL.md` copies `planners-fact-check` contract versions (`source-index/3.0.0`, `2.1.0`) and subcommand sequences, `Planners-note` local/sidebar flags, and `planners-methods` CLI flags verbatim—violating single source of truth so every sibling upgrade (`source-index/4.0.0`, `Planners-note` v2.0 atomic `wait`) breaks `planners-proposal` docs and brittle string-matching evals.
4. **Over-coupled co-creation eval scripts, an internal Step 2 workflow contradiction, and redundant docs add maintenance drag**: Nearly 500 lines of co-creation eval scripts assert literal CLI strings inside `SKILL.md`, reach into `Planners-note` private internal modules, and re-test `planners-fact-check` ledger internals already tested by `planners-fact-check`. Meanwhile, Step 2 unconditionally demands pausing for confirmation even when the user has already settled the strategic direction (directly contradicting the `clear-direction-no-ceremony` behavioral eval), and a 12-line architecture reference doc merely duplicates `SKILL.md`.

---

## Solution

Deliver a coordinated v2.0 simplification grounded in **Thin Core, Rich Data**, **Agent-First Ergonomics**, and `writing-for-agents` discipline (per `ADR-0002`), turning `planners-proposal` into a lean, zero-runtime-script pure-prompt and template `Domain Protocol`:

1. **Zero-Script Pure Prompt + Template Protocol**: Completely retire the runtime scripts directory (all 987 lines of JS), package manifest/lockfile, and redundant 12-line architecture reference. Govern Storyline craft—Action-Title claims, cover/transition pages, nested lists, comparison tables, and factual-page `Trailing Sources`—through crisp prompt guidance, an updated Storyline contract and template, and human review in `Planners-note`. Leave deterministic integrity strictly to the owning specialist foundations (`planners-fact-check` for `Source Index` validity and blind-spot inheritance; `Planners-note` for pure-Markdown non-destructive editing and zero disk anchors).
2. **`##` Page Heading as the Sole `Page Claim` (Retiring `主张：`)**: Make each page's `##` heading carry the complete Action Title / commercial judgment so reading all `##` headings straight through forms the full Ghost Deck spine (matching `slide-copy`). Retire the mandatory `主张：` prefix paragraph completely. Below `##`, allow 2–3 core `Supporting Judgment`s freely as bullets, nested bullets, or comparison tables, with optional `### 依据与边界` and trailing `>` `Trailing Sources` on factual/data pages (covers, transitions, and pure-opinion pages need only heading + framing).
3. **Cross-Skill Context-Pointer Decoupling, Conditional Step 2 Pause & Focused Hygiene Evals**: Strip all copied sibling CLI commands, flags, subcommand rituals, and contract versions from `SKILL.md`, replacing them with high-signal **context pointers** stating *when* to invoke each sibling skill, *what* handoff artifact is produced, and *what completion criterion* closes each step—leaving exact CLI syntax and schema versions in each sibling skill's own `SKILL.md`. Resolve the Step 2 confirmation contradiction so the agent pauses ONLY when multiple directions compete or key assumptions remain unsettled, and proceeds straight to drafting when direction is already clear. Retire the 493 lines of over-coupled co-creation eval scripts, preserving and sharpening the 7 behavioral eval scenarios in `evals.json` alongside one lightweight zero-dependency hygiene test suite.

---

## User Stories

### A. Zero-Script Pure Prompt + Template Protocol

1. As a strategist authoring a proposal storyline that includes a cover slide, chapter dividers, nested argument hierarchies, or a side-by-side comparison table, I want `planners-proposal` to retire its rigid flat-list and `主张：` syntax validator completely so that legitimate business Markdown never triggers false parser rejections.
2. As a maintainer of `planners-proposal`, I want all 987 lines of runtime JavaScript (the duplicated outline parser, the fossil `profile: 'deck'` Storyline validator, and the unused module-resolution adapter carrying a phantom `planners-review-core` check), along with the obsolete package manifest/lockfile and 12-line duplicate architecture doc, completely deleted so that zero dead runtime code remains.
3. As a strategist relying on evidence discipline and non-destructive collaborative editing, I want deterministic `Source Index` verification and blind-spot inheritance to stay strictly enforced by `planners-fact-check`, and `Pure Document` zero-anchor editing to stay strictly enforced by `Planners-note`, so that removing proposal-side syntax policing never weakens evidence or editing trust.

### B. `##` Heading as `Page Claim` & Flexible `Supporting Judgment`s

4. As a senior strategist reviewing a `storyline.md` outline in `Planners-note`, I want each `##` page heading itself to be the complete `Page Claim` (Action Title) without a redundant `主张：` prefix paragraph underneath, so that scanning the outline sidebar alone verifies the full Ghost Deck logic spine.
5. As an author drafting a dense analytical or competitive slide in `storyline.md`, I want to express 2–3 core `Supporting Judgment`s freely as flat bullets, nested bullets, or a compact Markdown comparison table beneath `##`, so that spatial argument structure matches the business logic instead of being flattened to satisfy a parser.
6. As an author drafting a cover, section transition, or pure framing/opinion slide, I want to omit `Trailing Sources` cleanly without fabricating citations, while keeping `### 依据与边界` (when caveats exist) and trailing `>` `Trailing Sources` mandatory on factual and data-bearing slides.
7. As a downstream `planners-bypage` agent expanding a confirmed `storyline.md`, I want to read clean `##` Action-Title claims, flexible supporting structures, explicit `### 依据与边界` caveats, and `project-memory.md` natively without stripping legacy `主张：` prefixes or fighting a 1:1 converter.

### C. Cross-Skill Context-Pointer Decoupling & `writing-for-agents` Ergonomics

8. As an agent executing `planners-proposal`, I want `SKILL.md` to use concise **context pointers** for `planners-fact-check`, `Planners-note`, `planners-methods`, `sparkling`, `storytelling`, `slide-copy`, and `planners-bypage`—specifying *when* each branch fires, *what* handoff artifact is produced, and *what observable completion criterion* closes the step—while deferring exact CLI flags and schema versions to each sibling skill's own `SKILL.md`, so that sibling upgrades never leave stale flags or version numbers inside `planners-proposal`.
9. As an agent reading `SKILL.md`, I want every instruction written with `writing-for-agents` discipline (compact 40–60 line length, leading words, positive target phrasing, exhaustive checkable completion criteria, zero no-ops, single source of truth, and progressive disclosure to the contract and template), so that execution stays predictable with minimal context load.
10. As an agent checking optional methodology prior to drafting, I want `SKILL.md` to retain a clear Catalog-First pointer to `planners-methods` before drafting `storyline.md` (consulting 3–5 relevant method pages and recording adopted `concept_id`s in `project-memory.md`, silently skipping when uninstalled or unconfigured with zero hard gate), without hardcoding `planners-methods` CLI command strings.
11. As a user who already has a clear strategic direction and supporting evidence (the `clear-direction-no-ceremony` scenario), I want Step 2 to record my settled decisions in `project-memory.md` and proceed directly into drafting `storyline.md` without forcing an artificial alignment pause, while still pausing for explicit user sign-off whenever multiple strategic directions compete or key assumptions remain unsettled.
12. As a user resuming mid-stream with existing `.planners/` artifacts (`source-index.json`, `project-memory.md`, `storyline.md`, or pending editor review tasks), I want clear mid-stream re-entry routing to pick up cleanly at the right step without redoing finished work.

### D. Behavioral Eval Sharpening, Lightweight Hygiene Suite & Cross-Skill Coordination

13. As a skill maintainer verifying `planners-proposal` behavior, I want the 493 lines of brittle co-creation scripts (which asserted literal CLI flags in `SKILL.md`, imported private `Planners-note` internals, and re-tested `planners-fact-check` internals) completely retired, while preserving and sharpening all 7 behavioral scenarios in `evals.json` to reflect v2.0 Action-Title claims, conditional Step 2 alignment, zero-script workflow, and pointer-based delegation.
14. As a maintainer running standalone or library CI on `planners-proposal`, I want a single lightweight, zero-dependency hygiene test suite that validates `evals.json` integrity, v2.0 contract conformance of the Storyline template and sample fixture, absence of retired scripts and copied sibling CLI flags/versions, presence of required cross-skill pointers and canonical attribution, and zero private disk anchors or forbidden glossary terms—requiring zero sibling repository checkouts and zero package installs.
15. As a library maintainer running cross-skill suites and repository validation, I want sibling test assertions (`planners-methods` downstream hygiene, `planners-bypage` dual-doc coexistence, shared-primitives adapter parity) and the library test-count baseline cleanly coordinated so that the entire library passes with zero hard errors.

---

## Implementation Decisions

### A. Retiring Runtime Scripts, Package Metadata & Redundant Reference Docs
- Completely remove the runtime scripts directory (the duplicated outline parser, Storyline syntax validator, module-resolution adapter, and their 3 unit test suites), the package manifest and lockfile (zero runtime JS remains, and standalone `.mjs` hygiene tests execute directly under Node without a package manifest), the over-coupled co-creation eval directory, eval assertion helper, legacy multi-suite runner, and the redundant 12-line architecture reference doc.
- Update standalone repository CI so it runs only the lightweight zero-dependency hygiene test suite directly under Node—removing all 6 sibling repository checkouts, package install steps, and lockfile caching.
- Update `README.md` (and `agents/openai.yaml` if needed) so user-facing setup, directory structure, and developer notes accurately describe the zero-script pure-prompt protocol, remove retired CLI/adapter commands and obsolete `source-index/3.0.0` / `2.1.0` references, and reflect the lightweight hygiene test entry point.

### B. Storyline v2.0 Pure-Markdown Contract, Template & Sample Fixture
- Rewrite the Storyline contract, starter template, and 10-page sample fixture to establish the clean v2.0 shape:
  ```md
  ---
  contract: planners-doc/2
  doc: storyline
  project: 项目名
  ---

  # 一、章节推进主题

  ## 这一页的完整商业主张直接写在二级标题（Action Title）

  - 核心支撑判断一：用具体因果或业务动作说明主张为何成立。
  - 核心支撑判断二：可按逻辑自然嵌套子项，或改用紧凑对比表格呈现多维权衡。
  - 核心支撑判断三：交代关键前提与取舍边界。

  ### 依据与边界
  - 可选小节：记录样本边界、估算前提或尚待验证的假设，供下游逐页展开承接。

  > 来源材料名 · 精确定位（页码 / 访谈编号 / 数据口径与日期）。
  ```
- Contract rules governed by prompt + human review (zero internal syntax script):
  - **Frontmatter**: Standard `planners-doc/2` header (`contract: planners-doc/2`, `doc: storyline`, non-empty `project`) so `Planners-note` identifies the document cleanly.
  - **Hierarchy**: `#` for chapters, `##` for pages, `###`–`######` for optional in-page blocks (such as `### 依据与边界`). No manual slide numbers or horizontal divider ceremony between slides.
  - **`Page Claim` = `##` Heading**: Every page states one complete commercial judgment or Action Title directly in `##` so reading all `##` headings sequentially validates the full Ghost Deck spine (zero `主张：` prefix paragraph underneath).
  - **Flexible `Supporting Judgment`s**: Beneath `##`, provide 2–3 substantive judgments using flat bullets, nested bullets, or comparison tables as best fits the argument; avoid topic-drawer headings or material-sourcing todos.
  - **Conditional `Trailing Sources` & `Evidence & Caveats`**: Factual and data-bearing pages carry trailing `>` source citations (and `### 依据与边界` when caveats apply); cover, section-transition, and pure-opinion pages require only heading + framing and leave `Trailing Sources` optional.
  - **`Pure Document` Fidelity**: Zero `<!-- b:... -->` private disk anchors; `Planners-note` handles all sidecar anchoring and inline suggestions.
- Convert the 10-page sample Storyline fixture cleanly from `##` + `主张：` double-writing to single-source `##` Action-Title claims (preserving the real judgment content, `### 依据与边界` caveats, and trailing `>` sources without private anchor or double-claim noise).

### C. Rewriting `SKILL.md` with `writing-for-agents` Discipline & Context Pointers
- Apply every `writing-for-agents` principle rigorously when authoring the v2.0 `SKILL.md` (target ~40–60 lines):
  - **Model-invoked frontmatter pointer**: Front-load leading trigger words and distinct branches (co-creating a storyline from brief/research, refining an existing storyline in review, handing off to downstream `planners-bypage`) with zero synonym bloat.
  - **Single source of truth via Context Pointers (Zero Copied CLI / Schema Versions)**:
    - Never copy `planners-fact-check` CLI flags, subcommand catalogs, or schema versions (`source-index/3.0.0`, `4.0.0`, `2.1.0`), `Planners-note` session/wait/suggest/tasks flags, or `planners-methods` CLI command strings into `SKILL.md`.
    - Instead, encode crisp **context pointers** at the exact step where each branch fires:
      - *Step 1 (Intake & Lightweight Ledger)*: Pointer to **`planners-fact-check`** — register primary sources, import any `planners-quali-box` / `planners-quanti-box` `verified_analysis`, record all blind spots, and pass strict ledger validation. Completion criterion: valid stamped `source-index.json` with zero errors and all blind spots aligned with the user.
      - *Step 2 (Alignment, Optional Methods & Project Memory)*: Pointer to **`planners-methods`** (Catalog-First strong reminder *before* drafting `storyline.md`: browse the proposal catalog, read 3–5 relevant method pages, apply pitfalls without replacing project facts, record adopted `concept_id`s in `project-memory.md`; optional, silently skip if absent or unconfigured, zero hard gate) and **`sparkling`** (when competing strategic routes or hidden assumptions need high-friction debate). Record agreed decisions, audience decision task, trade-offs/boundaries, and adopted `concept_id`s in `project-memory.md`. **Conditional pause**: pause for explicit user alignment ONLY when competing directions or unsettled assumptions remain; when direction is already confirmed by the user, record `project-memory.md` and proceed straight to Step 3 (resolving the `clear-direction-no-ceremony` contradiction).
      - *Step 3 (Draft `storyline.md`)*: Pointer to the local Storyline contract & template plus **`storytelling`** (chapter progression / narrative gap) and **`slide-copy`** (`##` Action Title Ghost Deck spine & strategist register). Completion criterion: pure-Markdown `storyline.md` with `planners-doc/2` header, every `##` carrying one complete claim (no `主张：` restatement), flexible 2–3 supporting judgments per page, caveats preserved, and every factual/data page citing trailing `>` sources.
      - *Step 4 (Collaborative Refinement)*: Pointer to **`Planners-note`** — open `storyline.md` for live WYSIWYG refinement, handle review notes / flagged items via non-destructive inline suggestions, and never overwrite disk directly. Completion criterion: all active review tasks resolved and latest edits reflect user intent; autosave alone never authorizes downstream handoff.
      - *Step 5 (Handoff to Downstream)*: Pointer to **`planners-fact-check`** (re-verify ledger validity on any added/updated sources) and **`planners-bypage`** — upon explicit user confirmation, hand off `storyline.md`, `project-memory.md`, and `source-index.json` untouched so `planners-bypage` reads them natively.
  - **Positive framing & zero no-ops**: State desired behaviors positively ("write the complete commercial claim directly in `##`", "keep factual pages grounded with trailing `>` sources"); delete redundant restatements across OKR / Tools / Playbook sections so every rule lives once via co-location.
  - **Retain Mid-Stream Re-entry**: Keep concise re-entry routing inspecting `.planners/` artifacts to enter directly at Step 1, 3, 4, or 5.
  - **Preserve Canonical Attribution**: Keep the canonical `阿祖不看 TVC · [demyth.info](https://demyth.info) · Lawyif@163.com` attribution line intact.

### D. Behavioral Eval Sharpening & Lightweight Hygiene Test Suite
- Preserve all 7 high-signal scenarios in `evals.json` (`research-to-storyline`, `handoff-preserves-memory`, `clear-direction-no-ceremony`, `decision-first-report`, `pending-review-not-approval`, `editable-supports`, `mid-stream-resumption`), sharpening stale expectations:
  - Replace the retired `validate-storyline-doc.mjs` check in `mid-stream-resumption` with direct conformance to the v2.0 `##` Action-Title contract, flexible supports, and factual-page trailing sources.
  - Ensure `editable-supports` and `research-to-storyline` explicitly assert `##` as the single `Page Claim` (no `主张：` double-writing) and flexible support structures (bullets / hierarchy / tables).
  - Ensure `clear-direction-no-ceremony` confirms direct progression after recording `project-memory.md` without forced confirmation theater.
- Replace the 493 lines of over-coupled co-creation scripts with one compact, zero-dependency Node built-in test (`node:test`) hygiene suite (~60–90 lines) covering:
  1. `evals.json` structural completeness and zero references to retired scripts or `主张：`.
  2. Storyline template and 10-page sample fixture conformance (valid `planners-doc/2` frontmatter with `doc: storyline` and non-empty `project`, `#` chapters and `##` Action-Title headings, zero `主张：` prefix lines, zero leaked `<!-- b:... -->` private disk anchors, non-empty supporting content, and trailing `>` sources on factual pages).
  3. Retired-surface & pointer-decoupling invariants (no `scripts/` directory, no `references/architecture.md`, no `evals/co-creation/`; `SKILL.md` contains required cross-skill context pointers, mid-stream re-entry, Catalog-First `planners-methods` strong reminder placed before Step 3 drafting, canonical attribution, and zero copied CLI flags or hardcoded ledger schema versions).
  4. Active-doc glossary hygiene (zero forbidden glossary `_Avoid_` terms in active docs and `COMMERCIAL.md` pointing cleanly to `Planners Methods`).
- Update `evals/runbook.md` to document the behavioral evals and the single lightweight hygiene command.

### E. Cross-Skill Coordination Boundaries
- **Library Maintenance (`_maintenance`)**:
  - Update the managed test-suite definition for `planners-proposal` in the test-count guard to target the single lightweight hygiene test (`node --test`), and refresh the test-count baseline explicitly via `--update-baseline` after all coordinated suites pass.
  - Remove `planners-proposal`'s retired module-resolution adapter from the shared-primitives Group 10 parity test list.
- **`planners-methods`**:
  - Update its downstream hygiene test for `planners-proposal` so it verifies the semantic Catalog-First optional strong reminder (and zero hard gate) appearing before drafting `storyline.md`—removing the assertion on copied literal CLI flags, the old Step 3 heading string, and the file read of the deleted proposal validator script.
- **`planners-bypage`**:
  - Coordinate with `planners-bypage` v2.0 (which already retires `import-storyline-doc` and its duplicated `markdown-outline` test) so its dual-doc `Planners-note` coexistence E2E uses a v2.0 `storyline.md` without calling the retired proposal validator or matching `主张：`.
- **`Planners-note` & `planners-fact-check`**:
  - No code changes required; retiring `planners-proposal`'s over-coupled co-creation evals automatically eliminates the secondary private internal import into `Planners-note` and hardcoded `source-index/3.0.0` ledger test assertions.
- **`planners-review-core` CI**:
  - Optionally drop the unused `planners-proposal` checkout from `planners-review-core`'s standalone GitHub Actions workflow (verified zero tests in `planners-review-core` read `planners-proposal`).

---

## Testing Decisions

A good test for a zero-script pure-prompt skill tests **observable agent behavior, contract/fixture fidelity, and structural hygiene at high-level public seams**—never sibling tool internals and never brittle copied CLI flags inside `SKILL.md`. All v2.0 guarantees are verified across three seams:

1. **Behavioral Eval Scenarios Seam** (prior art: the 7 curated scenarios in `evals.json`):
   - Cover co-creation without jumping to By-page (`research-to-storyline`), lossless handoff (`handoff-preserves-memory`), skipping ceremony when direction is already settled (`clear-direction-no-ceremony`), executive conclusion-first framing (`decision-first-report`), distinguishing autosave from handoff approval (`pending-review-not-approval`), `##` Action-Title claims + flexible supports in `Planners-note` (`editable-supports`), and mid-stream resumption (`mid-stream-resumption`).
2. **Lightweight Zero-Dependency Hygiene & Contract Seam** (single built-in `node:test` file replacing legacy co-creation and unit suites):
   - Verify `evals.json` parses cleanly with required scenario fields and zero stale references to retired validator scripts or `主张：`.
   - Verify both the starter Storyline template and 10-page sample fixture conform to `planners-doc/2` (`doc: storyline`), use `##` directly as `Page Claim` with zero `主张：` prefix lines, contain zero `<!-- b:... -->` disk anchors, and carry valid supporting content and factual trailing sources.
   - Verify retired surfaces (`scripts/`, `references/architecture.md`, `evals/co-creation/`, `package.json`, `package-lock.json`) are gone; verify `SKILL.md` keeps concise context pointers to every collaborating skill, preserves the Catalog-First optional `planners-methods` reminder before drafting, contains canonical attribution, and contains zero copied CLI flags or hardcoded schema versions (`source-index/3.0.0`, `source-index/4.0.0`, `2.1.0`, `fact-check.mjs`, `planners-note.mjs`, `methods.mjs`, `validate-storyline-doc`).
   - Verify zero forbidden glossary terms appear in active docs and `COMMERCIAL.md` references `Planners Methods`.
3. **Cross-Skill & Library Validation Gate Seam** (prior art: `planners-methods` downstream hygiene suite, `planners-bypage` coexistence eval, shared-primitives parity suite, and library `validate_library`):
   - Verify `planners-methods` downstream hygiene passes against the pointer-decoupled `planners-proposal` `SKILL.md` with zero validator file reads.
   - Verify `planners-bypage` dual-doc coexistence passes using v2.0 pure-Markdown `storyline.md` alongside `by-page.md`.
   - Verify `_maintenance` shared-primitives parity, test-count watermark check (after explicit baseline refresh), and `validate_library` (secrets, watermarks, public hygiene, adapters, frontmatter) all pass with `0` hard errors.

---

## Out of Scope

- Keeping or creating any thin replacement Storyline syntax validator script, package manifest, or module-resolution adapter inside `planners-proposal`.
- Enforcing prose craft, bullet count limits, list nesting depth, or citation presence on non-factual slides via deterministic scripts (governed by `SKILL.md`, `slide-copy`, `storytelling`, `Planners-note` review, and `planners-fact-check`).
- Providing automatic migration scripts to strip `主张：` prefixes from historical project `storyline.md` files (agents adapt historical files naturally when continuing an older project).
- Modifying `planners-fact-check`, `Planners-note`, or `slide-copy` core protocols.
- Updating external project catalogs outside the skills library (such as trimming `planners-review-core` from `planners-form`'s catalog entry, where `Planners-note` already provides it transitively—tracked separately if desired).
- Running local runtime skill sync or pushing to public GitHub repositories (deferred until full coordinated implementation and verification pass and the user explicitly approves publishing).

---

## Further Notes

- **Coordinated Rollout Order**: Because `planners-proposal` v2.0 interlocks with `planners-bypage` v2.0, `planners-methods` hygiene tests, and `_maintenance` library checks, execute cleanly in lockstep:
  1. Retire `planners-proposal` runtime scripts, package files, redundant architecture reference, and over-coupled co-creation evals; rewrite `SKILL.md`, `contracts/storyline.md`, `templates/storyline.md`, sample fixture, `README.md`, `evals/evals.json`, `evals/runbook.md`, standalone CI, and add the single lightweight hygiene test suite.
  2. Coordinate sibling test updates: `planners-methods` downstream hygiene test (pointer-based assertion without reading deleted validator), `planners-bypage` coexistence E2E (already coordinated under `planners-bypage` v2.0), and `_maintenance` shared-primitives Group 10 parity list.
  3. Update the `planners-proposal` entry in `_maintenance/check-test-counts.mjs`, run the full cross-skill suites + `validate_library`, and explicitly refresh `_maintenance/test-count-baseline.json` via `--update-baseline`.
- **Subtle Cross-Skill Details Captured During Specifying**:
  - **Library Test-Count Baseline Requirement**: `_maintenance/test_check_test_counts.mjs` explicitly requires `planners-proposal` to remain a managed suite in `test-count-baseline.json` with `min_files >= 1`, `min_discovered >= 1`, and `min_run_passed >= 1`. Pairing the 7 behavioral evals with one lightweight zero-dependency `node:test` hygiene suite satisfies this library invariant cleanly, keeps standalone GitHub CI green with zero sibling checkouts, and avoids deleting `planners-proposal` from core suite coverage while keeping zero runtime scripts or `package.json`.
  - **Shared-Primitives Parity Hardcoded Path**: `_maintenance/test_shared_primitives_parity.mjs` (Group 10) hardcodes `planners-proposal`'s retired `planners-modules.mjs` path in its parity loop (whereas `validate_library.py` discovers adapters dynamically); removing that single entry keeps Group 10 green.
  - **`planners-methods` Downstream Hygiene Coupling**: `planners-methods`'s `test-docs-hygiene.mjs` currently asserts exact CLI flag strings (`methods.mjs list --applies-to proposal --optional --text`), the old Step 3 title, and reads `planners-proposal`'s validator script to confirm no hard gate on `planners-methods`. Updating that test to verify the semantic Catalog-First optional pointer before Step 3 (and absence of any hard gate) eliminates brittle cross-repo coupling while preserving the architectural invariant.
  - **Earlier Sibling v2.0 / v4.0 Spec References**: Sibling specs drafted prior to this decision (`Planners-note` v2.0 referencing an ESM seam migration for `planners-proposal`'s co-creation eval, `planners-fact-check` v4.0 referencing syncing `source-index/3.0.0 → 4.0.0` in `planners-proposal`, and `planners-bypage` v2.0 mentioning `planners-proposal`'s independent validator) are cleanly superseded on those points by `planners-proposal`'s zero-script & pointer-decoupling design.
- **Publishing Discipline**: Keep all edits strictly inside the source skills library until every coordinated suite and the library validation gate pass with zero errors and the user explicitly approves runtime sync or public repository push.
