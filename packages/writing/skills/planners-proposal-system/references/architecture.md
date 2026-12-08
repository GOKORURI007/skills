# Proposal 的职责与接口

日常执行以 [SKILL.md](../SKILL.md) 为准；本文件仅记录模块间职责边界。

| 所属方 | 职责与接口 |
|---|---|
| `planners-proposal` | 推动高摩擦研讨、撰写 `.planners/storyline.md`（规则见 [Storyline 契约](../contracts/storyline.md) 与 `scripts/validate-storyline-doc.mjs`）、维护 `.planners/project-memory.md` 与轻量 `source-index.json` |
| `sparkling` / `storytelling` / `slide-copy` | 按需承接业务卡点研讨、叙事推进节奏与单页主张锤炼 |
| `planners-methods` | 可选增强的工作方法引擎（起稿前优先用 `list` 扫目录挑读方法页）；未安装或未绑定时自动跳过，不设门禁 |
| `planners-note` | 协议无关的通用 Markdown 协作编辑器（旁路锚定、统一批注队列、会话租约与行内 `replace`/`flag` 建议） |
| `planners-fact-check` | 经 `fact-check.mjs` 的 `ledger` 维护来源台账与 `verified_analysis` 继承，核心数值改动时按需局部复核；全面独立事实核查归属 `planners-bypage` |
| `planners-bypage` | 接收 `storyline.md`、`project-memory.md` 与 `source-index.json`，扩写为 PPT 逐页正文并完成全面核查 |
