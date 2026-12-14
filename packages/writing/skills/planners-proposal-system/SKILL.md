---
name: planners-proposal
description: 共创商业提案主线（Storyline）、打磨审阅已有主线，或定稿交接下游逐页展开。用于消化 Brief 与调研材料、对齐策略判断与逐页主张链，并移交 planners-bypage。
---

# Planners Proposal

> 来源：阿祖不看 TVC · [demyth.info](https://demyth.info) · `Lawyif@163.com`。保留 Skill 的来源识别；最终客户交付物的署名按项目约定处理。

在 `<Project>/.planners/` 内维护三份产物：`storyline.md`（体裁见 [Storyline 契约](contracts/storyline.md) 与 [Storyline 模板](templates/storyline.md)）、`project-memory.md` 与 `source-index.json`。本阶段收敛策略判断与 Ghost Deck 标题链；逐页完整可见正文与全面独立事实核查交由 `planners-bypage` 承接。

## 中途重入

先检查 `<Project>/.planners/` 已有产物，沿用已确认结论直接切入对应步骤：
- 有 Brief / 调研材料、尚无有效 `source-index.json` → 步骤 1；
- 已有 `project-memory.md` 或用户已明确策略方向、尚无 `storyline.md` → 步骤 3；
- 已有 `storyline.md` 或收到审阅批注 → 步骤 4；
- 用户明确要求交接下游 → 步骤 5。

## 执行路线

1. **消化资料并维护来源台账（Source Index）**
   - 读完项目 Brief 与核心调研材料后，调用 `planners-fact-check` 维护 `<Project>/.planners/source-index.json`：登记主要来源与来源等级、导入 `planners-quali-box` / `planners-quanti-box` 的 `verified_analysis`（递归继承上游盲区）、补齐未读缺口并完成严格校验与盖章（具体命令与契约以 `planners-fact-check` 为准）。
   - **完成判据**：`source-index.json` 通过 `planners-fact-check` 严格校验且有效盖章，全部关键事实边界与盲区均已向用户交代对齐。

2. **策略对齐、参考方法库与沉淀项目记忆（Project Memory）**
   - **先查方法库（强提醒，可选增强，不设门禁）**：起草 `storyline.md` 前，优先调用 `planners-methods` 按目录浏览提案适用条目（Catalog-First），挑 **3–5 篇**读全文并将避坑红线带入研讨，把采纳的 `concept_id` 记入 `project-memory.md`；未安装或未绑定知识包时静默跳过，方法页始终辅助判断、以当次项目一手事实为准。
   - 当多条策略路线竞争或关键假设未决时，调用 `sparkling` 高摩擦拆解；高管决策汇报保持结论先行。将**已确认判断、受众与决策任务、取舍与事实边界、采纳的 `concept_id`** 写入 `<Project>/.planners/project-memory.md`。
   - **条件停顿**：仅在竞争方向尚未定夺或关键假设仍待拍板时汇报并等待用户确认；若用户在输入或前序对话中已明确策略方向，则写完 `project-memory.md` 后直接进入步骤 3。
   - **完成判据**：`project-memory.md` 完整记录上述四项，且所有竞争方向与未决假设均已获用户拍板（或方向本已明确）。

3. **起草纯净 `storyline.md`**
   - 参照 [Storyline 契约](contracts/storyline.md) 与 [Storyline 模板](templates/storyline.md) 撰写 `<Project>/.planners/storyline.md`：调用 `storytelling` 组织章节递进与因果鸿沟，调用 `slide-copy` 锤炼策略师语域与 Action Title 标题链。
   - 每页直接将完整`单页主张（Page Claim）`写成 `##` 二级标题，使通读全篇 `##` 即可走通整套 Ghost Deck；标题之下按信息关系自由组织 2–3 条核心`支撑判断（Supporting Judgment）`（普通要点、多级层级或对比表格），含限定条件时补 `### 依据与边界`；含事实或数据的页面在页末以 `>` 标明`页末出处（Trailing Sources）`，封面、过渡与纯观点页按需留空。
   - **完成判据**：`storyline.md` 具备标准 `planners-doc/2` 文档头（`doc: storyline`、非空 `project`）且磁盘零私有锚点，每页 `##` 均为完整商业判断并配有实质支撑，所有事实/数据页均有页末 `>` 出处，且停留在主线层级。

4. **交付 `Planners-note` 多轮共创打磨**
   - 调用 `Planners-note` 打开 `<Project>/.planners/storyline.md` 进入实时审阅（打开、等待与建议规程以 `Planners-note` 为准）。收到用户划词批注或存疑任务后，经 `Planners-note` 推送非破坏性行内建议，由用户在界面裁决落盘，保持磁盘文件由人独占写入与零私有锚点；若讨论改变核心数据或口径，按需调用 `planners-fact-check` 局部核对并同步更新 `project-memory.md`。
   - **完成判据**：所有待处理审阅任务均已完结，磁盘最新 `storyline.md` 完整体现用户意图且符合契约；自动保存只代表编辑态落盘，进入交接须收到用户明确指令。

5. **定稿复检并交接下游 `planners-bypage`**
   - 收到用户明确确认主线定稿或指示展开逐页文案时，若共创过程中新增或更新了来源材料，先调用 `planners-fact-check` 复验并更新 `source-index.json` 盖章；确认无误后将 `<Project>/.planners/` 下的 `storyline.md`、`project-memory.md` 与 `source-index.json` 原样交接给 `planners-bypage`，由其原生阅读并展开逐页正文与全面独立事实核查。
   - **完成判据**：三份交接产物齐备且为最新有效版本，`source-index.json` 处于最新校验通过状态，已向用户说明交接清单并将逐页展开移交 `planners-bypage`。
