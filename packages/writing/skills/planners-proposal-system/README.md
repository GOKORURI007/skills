# <img src="assets/planners-desk.svg" width="32" height="32" alt="" /> Planners Proposal

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-2563eb)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933)](https://nodejs.org)
[![Tests](https://github.com/thePlannerIvan/planners-proposal/actions/workflows/validate.yml/badge.svg)](https://github.com/thePlannerIvan/planners-proposal/actions/workflows/validate.yml)

**拿着零散 Brief 和调研材料，先和 AI 碰撞出站得住脚的策略判断，再在实时协作编辑器里拖拽调页序、直接改字与划词批注打磨提案主线。**

> [Planner’s Desk](https://demyth.info/skills/) · 作者：阿祖不看 TVC（小红书同名）· [demyth.info](https://demyth.info) · [Lawyif@163.com](mailto:Lawyif@163.com)

---

<p align="center">
  <a href="https://demyth.info/skills/#planners-proposal" title="点击观看 1080p 有声完整产品演示">
    <img src="https://demyth.info/skills/media/planners-proposal-preview-v4.webp" alt="Planners Proposal 产品交互演示：与 AI 聊透，定好每一页" width="100%" />
  </a>
</p>

<p align="center">
  <em>与 AI 聊透，定好每一页：先对齐判断，再共创提案主线 · <a href="https://demyth.info/skills/#planners-proposal">观看 1080p 有声完整演示 ↗</a></em>
</p>

## 一句话看懂：它帮你做什么

做商业提案最怕“资料还没消化明白、核心方向还没对齐，AI 就迫不及待开始堆几千字正文、画整套 PPT”。

**Planners Proposal** 专门负责**动笔之前“想清楚、排顺逻辑”这一半**——作为零脚本纯提示词与模板协议，先把零散材料消化成“每页以 `##` 二级标题直载完整`单页主张（Page Claim）`（Action Title）+ 2–3 条灵活组织的`支撑判断（Supporting Judgment）` + 事实页末出处”的提案主线，再打开实时协作编辑器陪你多轮打磨：

```text
零散 Brief / 行业报告 / 访谈或定量结论
  → 1. 读懂材料并通过 planners-fact-check 建轻量来源台账（分清原始输入资料、核验分析产物、无原件摘要与未读盲区）
  → 2. 策略对齐、按需参考方法库并沉淀项目记忆（多路线竞争时高摩擦拆解；方向已明时直入起草）
  → 3. 起草纯净 storyline.md（## 直载 Action Title 单页主张，自由采用要点 / 嵌套层级 / 对比表格与事实页末 > 出处）
  → 4. 在 Planners-note 实时协作编辑器中打磨（可拖拽左侧大纲调页序、直接改字、划词批注 + 红绿修订）
  → 5. 确认主线定稿后，原样交接 planners-bypage 展开逐页 PPT 完整正文与全面核查
```

- **绝不静默覆盖你的想法**：所有 AI 改写都在纯净编辑器里以点选式红绿修订呈现，点绿采纳、点红保留，你的主线文件保持 100% 纯净无私有标记。
- **连读二级标题即通整套 Ghost Deck**：每页核心商业判断直接写在 `##` 标题里，免去页内重复复述；在左侧极简目录可直接拖拽标题子树重组提案节奏，无需复制粘贴整段文本。
- **零脚本纯提示词协议**：本仓不夹带硬编码校验脚本，封面、过渡页、嵌套要点与对比表格自由表达；证据台账与纯净编辑分别交由专业底座兜底。

---

## 什么时候选我 vs 选别的 Skill

| 你的当下需求 | 用哪个 Skill | 分工 |
| --- | --- | --- |
| 有 Brief 和参考资料，要先讨论策略方向、排出能说服人的 PPT 主线结构 | **本 Skill (`planners-proposal`)** | 专注“策略判断 + 主线结构 + 实时协作打磨 + 轻量来源出处” |
| 已有确认的主线，或只需把资料写成适合做 PPT 的完整逐页正文与全面核查 | [`planners-bypage`](https://github.com/thePlannerIvan/planners-bypage) | 负责把每页主张扩写成逐页可见正文、配图并执行独立事实核查 |
| 主线和逐页正文都定稿了，要做成可交付的商业信息图、SVG 画布或可编辑 PPTX | [`planners-board`](https://github.com/thePlannerIvan/planners-board) | 负责视觉编排、图表插槽与 PPTX / 矢量 PDF 导出 |
| 只需要单点业务卡点的高强度头脑风暴，还不到排提案主线的阶段 | [`sparkling`](https://github.com/thePlannerIvan/sparkling) | 轻量高摩擦单点研讨（本 Skill 讨论阶段也会按需协同它） |

---

## 30 秒上手与安装

### 方式一：通用 Agent 平台（Claude Code / Codex / Antigravity / Cursor，零插件本地浏览器即用）

**安装提示词（直接发给你的 Agent）**：

```text
请帮我安装 planners-proposal Skill 及它的配套工具：使用 npx skills add 依次安装 planners-note、planners-fact-check、planners-proposal，以及推荐配套的 sparkling、storytelling、slide-copy。
```

或自己手动在终端运行以下命令（需 Node.js 20+）：

```bash
# 必需配套底座（纯净协作编辑器与来源台账）
npx skills add https://github.com/thePlannerIvan/planners-note --skill planners-note -y
npx skills add https://github.com/thePlannerIvan/planners-fact-check --skill planners-fact-check -y

# 本 Skill（零脚本纯提示词与模板协议）
npx skills add https://github.com/thePlannerIvan/planners-proposal --skill planners-proposal -y

# 推荐配套（策略研讨 / 叙事推进 / 幻灯片标题文案）
npx skills add https://github.com/thePlannerIvan/sparkling --skill sparkling -y
npx skills add https://github.com/thePlannerIvan/storytelling --skill storytelling -y
npx skills add https://github.com/thePlannerIvan/slide-copy --skill slide-copy -y
```

### 方式二：DSH（DeepSeek Harness 桌面端）用户（可选增强：原生右侧栏体验）

如果你使用 DeepSeek Harness（DSH），可以通过一键安装器 [Planners Form](https://github.com/thePlannerIvan/planners-form) 在设置页勾选安装 `planners-proposal`（自动一并勾选配套底座），并配合 [DSH Review Dock](https://github.com/thePlannerIvan/dsh-review-dock) 获得原生右侧栏审阅体验；没有 DSH 也不影响任何功能，所有审阅界面会自动在本地浏览器打开。

### 装完怎么对 AI 开口？（直接复制）

```text
使用 $planners-proposal 完整阅读当前项目目录里的 Brief 和调研资料：
先帮我理清核心矛盾与策略取舍，排出逐页主线后在编辑器里打开，让我多轮打磨。
```

---

<details>
<summary>开发者说明：工作区产物、协议边界、目录结构与轻量卫生校验（普通用户可忽略）</summary>

### 活动工作区产物（`<Project>/.planners/`）

- `storyline.md`：唯一提案主线`纯净文档`（`planners-doc/2` 契约，见 [contracts/storyline.md](contracts/storyline.md) 与 [templates/storyline.md](templates/storyline.md)）；每页以 `##` 二级标题直接承载完整`单页主张（Page Claim）`（Action Title），其下按信息关系自由组织 2–3 条`支撑判断（Supporting Judgment）`（普通要点、多级层级或对比表格），含限定时附 `### 依据与边界`，事实或数据页末以 `>` 标明`页末出处（Trailing Sources）`
- `project-memory.md`：收敛判断、受众决策任务、取舍边界与可选本地方法库 `concept_id` 记录
- `source-index.json`：轻量`来源台账（Source Index）`（含可继承的分析结果 `verified_analysis` 与未读盲区，具体契约版本与写入校验规程以 `planners-fact-check` 自身说明为准）

*(说明：若工作环境装有可选开源方法引擎 [`planners-methods`](https://github.com/thePlannerIvan/planners-methods) 且已绑定知识包，主线起草前会优先按目录挑读 3–5 篇相关方法页并带入避坑红线；未安装或未绑定时自动跳过，不设门禁、不阻断任何主线流程。)*

### 零脚本架构与跨 Skill 协作边界

- `planners-proposal` 是**零运行时脚本、零包依赖**的纯提示词与模板`领域协议`，不在仓内维护命令行脚本或兄弟模块解析代码。
- [SKILL.md](SKILL.md) 通过上下文指针按阶段协同各专业底座，不抄录兄弟命令参数或台账契约版本号：
  - 证据登记、`verified_analysis` 导入、盲区继承与严格校验交由 [`planners-fact-check`](https://github.com/thePlannerIvan/planners-fact-check)；
  - 纯净 Markdown 实时编辑、大纲拖拽与非破坏性红绿修订交由 [`Planners-note`](https://github.com/thePlannerIvan/planners-note)；
  - 定稿后的逐页完整正文展开与全面独立核查交由 [`planners-bypage`](https://github.com/thePlannerIvan/planners-bypage)。

### 目录结构

```text
planners-proposal/
├── SKILL.md                           # 零脚本纯提示词入口与跨 Skill 上下文指针
├── GLOSSARY.md                        # 领域词表与规范术语
├── contracts/storyline.md             # storyline.md v2.0 纯净文档契约
├── templates/storyline.md             # 提案主线起步模板
├── agents/openai.yaml                 # Agent 界面展示与默认提示词元数据
├── docs/                              # 架构决策记录（ADR）与规格说明
└── evals/
    ├── evals.json                     # 7 条核心行为评测场景
    ├── fixtures/labbrand-storyline.md # 5 章 10 页 v2.0 主线完整样例
    ├── hygiene.test.mjs               # 零外部依赖的 node:test 轻量契约与卫生校验
    └── runbook.md                     # 行为评测与卫生校验说明
```

### 轻量卫生校验与行为评测

```bash
# 无需安装依赖，直接用 Node 运行契约、模板样例、指针解耦与公开卫生校验
node --test evals/hygiene.test.mjs
```

7 条行为评测场景与校验详情见 [evals/runbook.md](evals/runbook.md) 与 [evals/evals.json](evals/evals.json)。

</details>

---

## 品牌边界、开源协议与商业合作

- **许可协议**：以 [AGPL-3.0-only](LICENSE) 发布，可商业使用；修改版或通过网络提供的服务须公开对应源码。
- **署名边界**：过程文档与审阅界面保留来源识别，默认不得写入客户最终提案或 PPT；详见 [NOTICE](NOTICE) 与 [TRADEMARK.md](TRADEMARK.md)。
- **商业支持**：企业提案体系搭建、战略共创工作坊或闭源授权，请联系 `Lawyif@163.com` 或访问 [demyth.info](https://demyth.info)，详见 [COMMERCIAL.md](COMMERCIAL.md)。

## 相关项目

- [Planners Bypage](https://github.com/thePlannerIvan/planners-bypage) —— 承接本主线展开逐页 PPT 文案、配图与核查
- [Planners Board](https://github.com/thePlannerIvan/planners-board) —— SVG / PPTX 制作与看图返修工作台
- [Planners Note](https://github.com/thePlannerIvan/planners-note) —— 纯净无锚点 Markdown 协作编辑器
- [Planners Fact Check](https://github.com/thePlannerIvan/planners-fact-check) —— 来源台账与独立事实核查底座
- [Planners Methods](https://github.com/thePlannerIvan/planners-methods) —— 开源工作方法 Wiki 引擎与便携知识包（可选增强）
- [Sparkling](https://github.com/thePlannerIvan/sparkling) · [Storytelling](https://github.com/thePlannerIvan/storytelling) · [Slide Copy](https://github.com/thePlannerIvan/slide-copy)

## English Summary

Planners Proposal is a zero-script prompt and template protocol that helps strategists turn scattered briefs and research into a coherent, evidence-grounded storyline before drafting full slides. Each page carries its complete Action-Title claim directly in a `##` heading with flexible supporting judgments, refines iteratively in the anchor-free Planners Note collaborative Markdown editor, and hands off cleanly to Planners Bypage.
