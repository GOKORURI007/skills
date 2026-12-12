# 验收范围

行为判据见 [evals.json](evals.json)。

当前自动化检查入口：`node evals/run-all.mjs`：
1. `evals/co-creation/storyline-doc.mjs`：单进程校验 `templates/storyline.md` 与 `evals/fixtures/labbrand-storyline.md`（含双缺失并报与 `--help`）、验证 Planners-note 编辑器按块读写，并校验 `SKILL.md` 退役清扫。
2. `evals/co-creation/source-index.mjs`：校验 `SKILL.md` 与 `planners-fact-check` 来源台账底座对齐、`--check` 检查以及退役薄包装已删除。
3. `scripts/lib/markdown-outline.test.mjs`、`scripts/lib/planners-modules.test.mjs`、`scripts/validate-storyline-doc.test.mjs`：无锚点大纲解析器、兄弟模块缓存解析与单进程校验器单元测试。
