---
name: planners-proposal
description: 共创商业提案策略主线（Storyline），或继续打磨并交接已有主线。用于消化 Brief 与调研资料、对齐策略判断、产出可审阅的逐页主张结构并交给下游展开逐页文案。
---

# Planners Proposal

> 来源：阿祖不看 TVC · [demyth.info](https://demyth.info) · `Lawyif@163.com`。保留 Skill 的来源识别；最终客户交付物的署名按项目约定处理。

## 目标与判据（OKR）

- **目标（Objective）**：消化 Brief 与多源调研材料，经人机多轮策略共创与实时审阅打磨，收敛为逻辑递进、每页一句完整主张且主要判断标明出处的 `<Project>/.planners/storyline.md`，并在用户确认后交接下游展开逐页正文。
- **可观察判据（Key Results）**：
  - `<Project>/.planners/storyline.md`：按 [Storyline 契约](contracts/storyline.md) 组织 `#` 章节、`##` 页、首段 `主张：`、2–3 条列表支撑及页末 `>` 出处，运行 `validate-storyline-doc.mjs` 返回 `valid: true`（退出码 `0`）。
  - `<Project>/.planners/project-memory.md`：完整记录已确认判断、取舍边界与采用的 Method Wiki `lens_id`。
  - `<Project>/.planners/source-index.json`：登记主要来源、`provenance`（`primary` / `secondary` / `press` / `summary`，其中 `summary` 仅作线索、以一手或二手来源定论）与未读盲区 `blind_spots`，通过 `planners-fact-check` 校验。
  - **交付边界**：本阶段聚焦策略判断与单页主张链；逐页完整可见正文与全面独立事实审计由 `planners-bypage` 承接。

## 工具（Tools）

`<P>` 为本 Skill 根目录，`<F>` 为 `planners-fact-check` 根目录，`<W>` 为 `planners-note` 根目录，`<D>` 为 `<Project>/.planners/storyline.md`。具体命令行参数统一以各脚本 `--help` 为准。

| 工具 | 用途与输入 | 调用时机（Seam） | 结果消费 |
|---|---|---|---|
| `node "<P>/scripts/validate-storyline-doc.mjs" "<D>"` | 单进程校验文档头、层级结构与每页「主张 + 支撑」完整性 | 生成或改写 `storyline.md` 后、打开编辑器前及交接前 | 消费 JSON 回执的 `valid` / `errors` / `warnings`（退出码 `0` 方可继续） |
| `node "<F>/scripts/source-index.mjs"` 与 `validate-source-index.mjs` | 登记并校验 `<Project>/.planners/source-index.json`（含 `provenance` 与 `blind_spots`） | 读完核心资料后及补充新来源时 | 确认退出码 `0`，将盲区对齐给用户 |
| `planners-note`（`node "<W>/scripts/planners-note.mjs"`：`open` + `wait` / `surface` + `review_open` / `tasks` / `suggest`） | 在纯净 `.md` 上挂入实时审阅、监听 `cmdk` 与批注任务、推送内联建议 | `storyline.md` 校验通过后交付共创打磨 | 先用 `tasks --take` 读取任务与锚点，用 `suggest` 推送 `replace` 建议（不直接覆写原文），完成后 `--complete` |
| 协作 Skill（按需调用） | `sparkling`（卡点研讨）、`storytelling`（叙事递进）、`slide-copy`（单页主张与标题链）、`planners-fact-check`（局部口径核对）；可选增强：`planners-method-wiki`（若已安装则查分析框架，未安装时直接跳过不阻断） | 对应策略讨论、框架检索、文案撰写或数据口径变更时 | 把采纳的判断与 `lens_id` 沉淀到 `project-memory.md` |

架构分工见 [职责与接口](references/architecture.md)。

## 执行路线（Playbook）

### 中途重入（Mid-stream resumption）

开始前先检查 `<Project>/.planners/` 已有产物，直接从当前所在步骤续接，沿用已有确认结论：
- 有 Brief / 资料、尚无 `source-index.json` → 从步骤 1 起步；
- 已有 `project-memory.md` 或明确策略方向、尚无 `storyline.md` → 从步骤 3 起步；
- 已有 `storyline.md` 或收到审阅反馈 → 运行校验并从步骤 4 续接；
- 用户明确要求交接下游 → 校验全部产物后直接执行步骤 5。

### 主线步骤

1. **读懂资料与轻量建账**
   - 读完项目 Brief 与核心调研材料，调用 `planners-fact-check` 的 `source-index.mjs` 生成或更新 `<Project>/.planners/source-index.json`，标清各来源 `provenance` 与 `blind_spots`，并运行 `validate-source-index.mjs`。
   - **完成判据**：`source-index.json` 校验退出码为 `0`，且已向用户清晰对齐关键事实边界与资料盲区。
2. **高摩擦研讨与记忆沉淀**
   - 存在多竞争方向或认知卡点时，用 `sparkling` 拆解问题；若已安装可选增强 `planners-method-wiki`，可按需检索分析框架（未安装时直接推进、不阻断流程）；方向与依据已明确时直接巩固证明链。高管决策汇报保持结论先行。把已确认判断、取舍边界与 `lens_id` 写入 `<Project>/.planners/project-memory.md`。
   - **完成判据**：核心方向、受众决策任务与限制边界均已落入 `project-memory.md` 并获用户认可。
3. **撰写与校验 `storyline.md`**
   - 参照 [Storyline 模板](templates/storyline.md) 与 [Storyline 契约](contracts/storyline.md)，运用 `storytelling` 组织章节推进、用 `slide-copy` 锤炼每页 `主张：` 与 2–3 条支撑判断，页末以 `>` 引用块注明主要来源。生成后立即运行 `validate-storyline-doc.mjs`。
   - **完成判据**：`validate-storyline-doc.mjs` 返回 `valid: true`（退出码 `0`），每页均具备一句完整主张、有效支撑判断与主要出处。
4. **交付 `Planners-note` 多轮共创打磨**
   - 校验通过后按宿主环境打开 `planners-note`（DSH 侧栏走 `surface` + `review_open`；本地走 `open` + `wait`）。接到 `cmdk` 或 `notes` 任务时通过 `tasks --take` 读取上下文与锚点，调用 `suggest` 推送 `replace` / `flag` 内联建议（保持磁盘 `.md` 纯净，由用户在界面点选采纳后自动保存）并完结任务；外部改稿冲突建议交由用户在界面裁决。
   - **完成判据**：最新修改已通过 `validate-storyline-doc.mjs`，`tasks` 无 `pending` / `claimed` 任务；自动保存仅保存编辑态，确认继续下游以用户明确指令为准。
5. **交接下游 `planners-bypage`**
   - 用户明确确认主线定稿或指示进入逐页展开时，将 `<Project>/.planners/` 下的 `storyline.md`、`project-memory.md` 与 `source-index.json` 原样交给 `planners-bypage`。
   - **完成判据**：三份交接文件均为最新有效版本且主线校验通过，交接清单清晰交付。
