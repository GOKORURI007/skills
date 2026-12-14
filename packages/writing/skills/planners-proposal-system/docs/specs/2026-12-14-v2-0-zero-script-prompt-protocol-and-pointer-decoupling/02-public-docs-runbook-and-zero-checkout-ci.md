# 02: Public Docs, Eval Runbook, Agent Metadata, and Zero-Checkout Standalone CI

**What to build:** Bring all user-facing and standalone repository surfaces into complete alignment with the v2.0 zero-script pure-prompt protocol delivered in `#01`. Update the public `README`, eval runbook, and agent interface prompt metadata so setup instructions, directory layout, and workflow descriptions reflect the zero-script `##` Action-Title Storyline protocol and strip all retired CLI commands, module-resolver self-checks, `planners-review-core` direct setup assumptions, and legacy `source-index` version labels. Simplify the standalone GitHub Actions validation workflow to run only the single zero-dependency `node:test` hygiene suite directly under Node—eliminating all 6 sibling repository checkouts, package install steps, and lockfile caching—and remove the unused `planners-proposal` checkout from `planners-review-core`'s CI workflow.

**Blocked by:** #01: Zero-Script Storyline v2.0 Protocol, Context-Pointer Playbook, and Lightweight Hygiene Cutover

**Status:** done

- [x] Public `README` and agent interface metadata accurately describe the zero-script pure-prompt workflow, updated directory structure, `##` Action-Title `单页主张（Page Claim）` convention, and lightweight hygiene check command, with zero references to retired validator or module-resolver scripts, retired package scripts, or hardcoded legacy ledger schema versions
- [x] The eval runbook documents both the 7 behavioral eval scenarios and the single zero-dependency `node:test` hygiene verification command cleanly, with zero references to retired co-creation or unit suites
- [x] Standalone repository CI runs the lightweight zero-dependency hygiene suite directly under Node with zero sibling repository checkouts, zero `npm ci`, and zero lockfile caching, and running its exact command locally exits `0`
- [x] The unused `planners-proposal` checkout entry is cleanly removed from `planners-review-core`'s standalone CI workflow without affecting any `planners-review-core` test
- [x] All updated public docs preserve canonical author attribution and contain zero forbidden glossary terms, private paths, or out-of-repo relative Markdown links
