---
name: planners-proposal
description: 共创商业提案策略主线（Storyline），或继续打磨并交接已有主线。用于消化 Brief 与调研资料、对齐策略判断、产出可审阅的逐页主张结构并交给下游展开逐页文案。
---

# Planners Proposal

> 来源：阿祖不看 TVC · [demyth.info](https://demyth.info) · `Lawyif@163.com`。保留 Skill 的来源识别；最终客户交付物的署名按项目约定处理。

## 目标与判据（OKR）

- **目标（Objective）**：消化 Brief 与多源调研材料，经人机多轮策略共创与实时审阅打磨，收敛为逻辑递进、每页一句完整主张的 `<Project>/.planners/storyline.md`，在用户确认后交接下游展开逐页正文。
- **可观察判据（Key Results）**：
  - `<Project>/.planners/storyline.md`：符合 [Storyline 契约](contracts/storyline.md)（`#` 章节、`##` 页、首段 `主张：`、2–3 条支撑；含事实或数据的页面须在页末 `>` 注明出处，封面、过渡与纯观点页由作者决定）。
  - `<Project>/.planners/project-memory.md`：清晰沉淀经用户拍板的核心判断、受众决策任务、取舍边界与采纳的 `planners-methods` 方法标识（`concept_id`）。
  - `<Project>/.planners/source-index.json`：来源台账（Source Index，`source-index/3.0.0`，只读兼容 `2.1.0`）登记主要来源、血统式三值来源等级 `provenance`（`source` 原始输入资料 / `verified_derived` 经分析箱门禁核验并配对 `verified_analysis` 的加工产物 / `unverified_summary` 无原件摘要，仅作检索线索、严禁作结论证据）、已读/未读盲区与分析箱可继承的分析结果（`verified_analysis`），校验无错并盖章。
  - **交付边界**：本阶段聚焦策略判断与单页主张链；逐页完整可见正文与全面独立事实核查由 `planners-bypage` 承接。

## 工具（Tools）

`<P>` 为本 Skill 根目录，`<F>` 为 `planners-fact-check` 根目录，`<W>` 为 `planners-note` 根目录，`<M>` 为 `planners-methods` 根目录，`<D>` 为 `<Project>/.planners/storyline.md`。完整参数以各脚本 `--help` 为准。

| 工具 | 用途与输入 | 调用时机（Seam） | 结果消费 |
|---|---|---|---|
| `node "<P>/scripts/validate-storyline-doc.mjs" "<D>"` | 单进程校验文档头、层级与每页「主张 + 支撑」完整性 | 起草或改写 `storyline.md` 后、打开编辑器前及交接前 | 消费 JSON `valid` / `errors` / `warnings`（退出码 `0` 方可继续） |
| `node "<F>/scripts/fact-check.mjs" ledger` | 建账、登记来源与盲区、`import-analysis` 挂载 `verified_analysis`、校验与盖章（规程见 `planners-fact-check`） | 读完资料、承接分析箱成果、补充来源及交接前 | 确认 `validate --strict-files` 退出码 `0` 与有效 `index_sha256`，将全部盲区对齐用户 |
| `node "<W>/scripts/planners-note.mjs"`（`open` / `wait` / `surface` / `tasks` / `suggest`） | 在纯净文档上实时审阅、承接统一`批注`（划词 / `⌘K`）与 `flag_verify` 任务并推送行内建议（用法见 `planners-note`） | `storyline.md` 校验通过后交付共创打磨 | `tasks --take` 领任务 → `suggest` 推建议（不直接覆写磁盘）→ `tasks --complete` 结项 |
| `node "<M>/scripts/methods.mjs"`（可选增强，不设门禁） | 优先 `list` 扫目录挑读方法页，按需 `query` 查词；未安装或未绑定时自动跳过 | 收敛策略方向与起草 `storyline.md` 前 | 挑 3–5 篇读全文并带入避坑红线，采纳的 `concept_id` 记入 `project-memory.md` |
| 协作 Skill（按需调用） | `sparkling`（卡点研讨）、`storytelling`（叙事递进）、`slide-copy`（主张与标题链）、`planners-fact-check`（局部口径核对） | 对应策略研讨、文案撰写或数据口径变更时 | 将确认判断与取舍边界记入 `project-memory.md` |

架构分工见 [职责与接口](references/architecture.md)。

## 执行路线（Playbook）

### 中途重入

开始前先检查 `<Project>/.planners/` 已有产物，直接从当前步骤续接并沿用已有确认结论：
- 有 Brief / 资料、尚无 `source-index.json` → 从步骤 1 起步；
- 已有 `project-memory.md` 或明确策略方向、尚无 `storyline.md` → 从步骤 3 起步；
- 已有 `storyline.md` 或收到审阅批注 → 运行校验并从步骤 4 续接；
- 用户明确要求交接下游 → 校验全部产物后直接执行步骤 5。

### 主线步骤

1. **读懂资料与轻量建账**
   - 读完项目 Brief 与核心调研材料，按 `planners-fact-check` 分支 A 运行 `fact-check.mjs ledger` 生成或更新 `<Project>/.planners/source-index.json`（承接 `planners-quali-box` / `planners-quanti-box` 成果时用 `ledger import-analysis` 挂载 `verified_analysis`，按最差兜底签发 `verified_derived` 或 `unverified_summary` 并跨多层递归继承上游盲区），最后运行 `fact-check.mjs ledger validate --strict-files --stamp`。
   - **完成判据**：`fact-check.mjs ledger validate --strict-files` 退出码为 `0`，且已向用户对齐关键事实边界与全部盲区。
2. **高摩擦研讨、记忆沉淀与方向确认**
   - **先查方法库（强提醒，不设门禁）**：收敛主线前运行 `<M>` 目录检索（`planners-methods/scripts/methods.mjs list --applies-to proposal --optional --text`），按领域和摘要挑 **3–5 篇**读全文并将避坑红线带入研讨（未安装或未绑定时自动跳过；方法页不替代当次项目一手事实）。
   - 多方向竞争或存在认知卡点时用 `sparkling` 拆解；方向已明时直接巩固证明链（高管决策汇报保持结论先行）。按最小结构落盘 `<Project>/.planners/project-memory.md`（包含 `## 已确认判断`、`## 受众与决策任务`、`## 取舍与事实边界`、`## 采纳的方法（concept_id）`），随后向用户汇报并**停顿等待用户明确确认**后再进入步骤 3。
   - **完成判据**：核心方向、受众决策任务与取舍边界已写入 `project-memory.md`，且用户在对话中明确拍板确认进入主线起草。
3. **撰写与校验 `storyline.md`**
   - 参照 [Storyline 模板](templates/storyline.md) 与 [Storyline 契约](contracts/storyline.md)，用 `storytelling` 组织章节推进、用 `slide-copy` 锤炼每页 `主张：` 与 2–3 条支撑判断；**含事实或数据的页面须在页末以 `>` 引用块注明主要来源，封面、过渡与纯观点页是否附出处由作者决定**。生成后立即运行 `validate-storyline-doc.mjs`。
   - **完成判据**：`validate-storyline-doc.mjs` 返回 `valid: true`（退出码 `0`），每页具备一句完整主张与有效支撑，所有含事实/数据的页面均在页末标明出处。
4. **交付 `Planners-note` 多轮共创打磨**
   - 校验通过后按 `planners-note` 规程打开编辑器（DSH 侧栏走 `surface` + `review_open`；本地后台运行 `open --session <id> --open` 并用同一 `--session <id>` 后台挂载 `wait`，每轮完结后重挂 `wait` 以承接多轮协作）。收到统一`批注`（`notes`）或 `flag_verify` 任务后，经 `tasks --take` 读取上下文并调用 `suggest` 推送 `replace` / `flag` 行内建议，完成后 `tasks --complete`；外部改稿冲突交由用户在界面裁决。
   - **完成判据**：最新修改已通过 `validate-storyline-doc.mjs`，`tasks` 无 `pending` / `claimed` 任务；自动保存仅保存编辑态，继续交接须以用户明确指令为准。
5. **复检并交接下游 `planners-bypage`**
   - 用户明确确认主线定稿或指示进入逐页展开时，复跑 `validate-storyline-doc.mjs "<D>"` 与 `node "<F>/scripts/fact-check.mjs" ledger validate "<Project>/.planners/source-index.json" --strict-files`，确认均通过后将 `<Project>/.planners/` 下的 `storyline.md`、`project-memory.md` 与 `source-index.json` 原样交给 `planners-bypage`。
   - **完成判据**：三份交接文件齐备且均为最新有效版本，`validate-storyline-doc.mjs` 与 `fact-check.mjs ledger validate --strict-files` 均以退出码 `0` 通过。
