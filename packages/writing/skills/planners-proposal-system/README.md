# Planners Proposal

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-2563eb)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933)](https://nodejs.org)
[![Tests](https://github.com/thePlannerIvan/planners-proposal/actions/workflows/validate.yml/badge.svg)](https://github.com/thePlannerIvan/planners-proposal/actions/workflows/validate.yml)

**拿着零散 Brief 和调研材料，先和 AI 碰撞出站得住脚的策略判断，再在实时协作编辑器里拖拽调页序、直接改字与划词批注打磨提案主线。**

> 作者：阿祖不看 TVC（小红书同名）· [demyth.info](https://demyth.info) · [Lawyif@163.com](mailto:Lawyif@163.com)

---

<p align="center">
  <a href="https://demyth.info/skills/#planners-proposal" title="点击观看 1080p 有声完整产品演示">
    <img src="https://demyth.info/skills/media/planners-proposal-preview-v1.webp?v=2" alt="Planners Proposal 产品交互演示：与 AI 聊透，定好每一页" width="100%" />
  </a>
</p>

<p align="center">
  <em>与 AI 聊透，定好每一页：先对齐判断，再共创提案主线 · <a href="https://demyth.info/skills/#planners-proposal">观看 1080p 有声完整演示 ↗</a></em>
</p>

## 一句话看懂：它帮你做什么

做商业提案最怕“资料还没消化明白、核心方向还没对齐，AI 就迫不及待开始堆几千字正文、画整套 PPT”。

**Planners Proposal** 专门负责**动笔之前“想清楚、排顺逻辑”这一半**——先把零散材料消化成“每页一句完整主张 + 两三条支撑判断 + 来源出处”的提案主线，再打开实时协作编辑器陪你多轮打磨：

```text
零散 Brief / 行业报告 / 访谈或定量结论
  → 1. 读懂材料并建轻量来源台账（分清原始输入资料、核验分析产物、无原件摘要与未读盲区）
  → 2. 高摩擦策略研讨与叙事编排，锤炼每页主张与逻辑推进链
  → 3. 在实时协作编辑器中打磨（可拖拽左侧大纲调页序、直接改字、划词批注 + 红绿修订）
  → 4. 确认主线定稿后，交接下游展开逐页 PPT 完整正文与全面核查
```

- **绝不静默覆盖你的想法**：所有 AI 改写都在纯净编辑器里以点选式红绿修订呈现，点绿采纳、点红保留，你的主线文件保持 100% 纯净无私有标记。
- **支持大纲拖拽调页序**：在左侧极简目录直接拖动标题子树重组提案节奏，无需复制粘贴整段文本。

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
请帮我安装 planners-proposal Skill 及它的配套工具：使用 npx skills add 依次安装 planners-review-core、planners-note、planners-fact-check、planners-proposal，以及推荐配套的 sparkling、storytelling、slide-copy。
```

或自己手动在终端运行以下命令（需 Node.js 20+）：

```bash
# 必需配套底座
npx skills add https://github.com/thePlannerIvan/planners-review-core --skill planners-review-core -y
npx skills add https://github.com/thePlannerIvan/planners-note --skill planners-note -y
npx skills add https://github.com/thePlannerIvan/planners-fact-check --skill planners-fact-check -y

# 本 Skill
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
<summary>开发者说明：工作区文件、CLI、依赖解析与测试（普通用户可忽略）</summary>

### 活动工作区产物（`<Project>/.planners/`）

- `storyline.md`：唯一提案主线纯净文档（`planners-doc/2` 契约，见 [contracts/storyline.md](contracts/storyline.md)）
- `project-memory.md`：收敛判断、取舍边界与可选本地方法库引用记录
- `source-index.json`：轻量来源台账（Source Index，`source-index/3.0.0`，只读兼容 `2.1.0`，含可继承的分析结果 `verified_analysis`，由 `planners-fact-check` 的 `scripts/fact-check.mjs ledger` 写入与校验）

*(说明：若工作环境装有可选开源方法引擎 [`planners-methods`](https://github.com/thePlannerIvan/planners-methods) 且已绑定知识包，主线收敛前会优先按目录挑读相关方法页并带入避坑红线；未安装或未绑定时自动跳过，不设门禁、不阻断任何主线流程。)*

### CLI 与依赖解析

- 模块解析器 `scripts/lib/planners-modules.mjs` 按顺序只读解析 `planners-note`、`planners-review-core` 与 `planners-fact-check`（`$PLANNERS_MODULES_HOME/<name>` → 祖先/分类目录 → `$PLANNERS_MODULES_INSTALL_DIR` / `~/.planners-modules/<name>` → `~/.agents|~/.codex|~/.claude|~/.gemini/config/skills/<name>`；不自动克隆）。

```bash
# 检查依赖模组是否就位
node scripts/lib/planners-modules.mjs --check

# 校验主线文档结构与每页「主张 + 支撑」完整性
node scripts/validate-storyline-doc.mjs "<Project>/.planners/storyline.md"
```

### 目录结构

```text
planners-proposal/
├── SKILL.md
├── contracts/storyline.md             # storyline.md 结构契约
├── templates/storyline.md             # 提案主线模板
├── references/architecture.md         # 职责分工与下游交接边界
├── scripts/
│   ├── validate-storyline-doc.mjs     # 主线文档单进程校验器
│   └── lib/                           # 大纲解析与兄弟模组解析
└── evals/                             # 单元与共创回归测试
```

### 回归测试

```bash
npm test
npm run test:unit
npm run test:storyline
```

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

Planners Proposal helps strategists turn scattered briefs and research into a coherent, evidence-grounded storyline before drafting full slides. It validates each slide's core claim and supporting logic, opens an anchor-free collaborative Markdown editor for iterative refinement, and hands off cleanly to Planners Bypage.
