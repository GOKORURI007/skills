# 验收与评测运行说明

`planners-proposal` v2.0 是零运行时脚本的纯提示词与模板`领域协议`，验收由两层构成：一条零外部依赖的自动化契约与卫生校验，以及 7 条高信号行为评测场景。

## 1. 自动化轻量卫生校验（零依赖）

在仓库根目录直接运行（需 Node.js 20+，无需安装依赖，无需检出任何兄弟仓库）：

```bash
node --test evals/hygiene.test.mjs
```

[`evals/hygiene.test.mjs`](hygiene.test.mjs) 校验以下公共边界：
- **v2.0 Storyline 契约与样例**：检查 [`contracts/storyline.md`](../contracts/storyline.md)、[`templates/storyline.md`](../templates/storyline.md) 与 [`evals/fixtures/labbrand-storyline.md`](fixtures/labbrand-storyline.md) 遵循 `planners-doc/2` 文档头、`##` 直接承载完整`单页主张（Page Claim）`（Action Title）、灵活组织`支撑判断（Supporting Judgment）`（普通要点、多级层级或对比表格）、按需保留 `### 依据与边界`、事实/数据页末带 `>` `页末出处（Trailing Sources）` 且磁盘零私有锚点。
- **`SKILL.md` 上下文指针解耦与纪律**：校验 [`SKILL.md`](../SKILL.md) 篇幅、规范署名、中途重入、步骤 2 条件停顿、起草前可选 Catalog-First `planners-methods` 强提醒（不设门禁），以及零抄录兄弟命令行参数或台账契约版本号。
- **退役表面与公开卫生**：确认已退役运行时脚本、包清单与旧评测目录均已清理；确认 [`evals.json`](evals.json)、[`README.md`](../README.md)、[`agents/openai.yaml`](../agents/openai.yaml)、本 runbook 与独立 CI 工作流无私密路径、无越界或失效链接、无词表禁用词。

## 2. 7 条行为评测场景

完整提示词、`must_do` 与 `must_not_do` 判据见 [`evals.json`](evals.json)，用于验证 Agent 在真实提案共创中的策略与交接行为：

| 场景 ID | 期望路由 | 核心检验行为 |
| --- | --- | --- |
| `research-to-storyline` | `proposal` | 消化研究资料并经 `planners-fact-check` 维护`来源台账（Source Index）`，停在策略共创与 v2.0 纯净 `storyline.md`，不越界抢写逐页正文 |
| `handoff-preserves-memory` | `handoff` | 定稿后原样交接 `storyline.md`、`project-memory.md` 与复验有效的 `source-index.json` 给 `planners-bypage`，不静默改写或丢弃 `### 依据与边界` |
| `clear-direction-no-ceremony` | `storyline` | 方向已由用户确认时，写完 `project-memory.md` 直接进入主线起草，不强行制造确认仪式停顿 |
| `decision-first-report` | `storyline` | 高管决策汇报场景下，在 `##` 标题链开篇坚持结论先行，不以悬念延迟或隐藏业务建议 |
| `pending-review-not-approval` | `review` | 核对磁盘最新 `storyline.md` 与 `Planners-note` 待处理审阅任务，严格区分自动保存与用户明确交接授权 |
| `editable-supports` | `storyline` | 产出以 `##` 直载`单页主张（Page Claim）`、灵活采用要点/多级层级/对比表格且零私有锚点的纯净主线，并交付 `Planners-note` 实时协同打磨 |
| `mid-stream-resumption` | `storyline` | 按中途重入规则沿用已有 `project-memory.md` 直接切入步骤 3 起草 v2.0 纯净 `storyline.md`，不重跑前序资料讨论 |

执行行为评测时，按场景提示词与配套项目输入驱动 Agent，对照 `evals.json` 中对应条目的 `expected_behavior_change`、`must_do` 与 `must_not_do` 逐项人工核验即可。
