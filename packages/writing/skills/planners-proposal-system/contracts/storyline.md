# Storyline 纯净文档契约（v2.0）

提案主线只有一份`纯净文档`：`<Project>/.planners/storyline.md`。它是保持磁盘零私有锚点的标准 Markdown 文件（带 `planners-doc/2` 文档头），通过 [Planners Note](https://github.com/thePlannerIvan/planners-note) 打开共创打磨，并由 `planners-bypage` 原生阅读展开逐页正文。

- 起步模板：[`templates/storyline.md`](../templates/storyline.md)
- 完整样例：[`evals/fixtures/labbrand-storyline.md`](../evals/fixtures/labbrand-storyline.md)（5 章 10 页示例项目）

本协议属于零脚本纯提示词与模板`领域协议`，不内置仓内文档语法校验程序：`来源台账（Source Index）`合法性与盲区继承由 `planners-fact-check` 保障，`纯净文档`无损读写与旁路审阅由 `Planners-note` 保障，论证质量与体裁自律由本契约与人工审阅共同守护。

## 1. 文档头（`planners-doc/2`）

首行以 `---` 起止，声明三个固定字段：

```md
---
contract: planners-doc/2
doc: storyline
project: 某新消费品牌立项提案
---

# 一、章节推进主题
```

| 字段 | 约束 |
|---|---|
| `contract` | 固定为 `planners-doc/2` |
| `doc` | 固定为 `storyline` |
| `project` | 非空项目名，`Planners-note` 以此识别当前主线文档 |

全篇只保留顶部这一处文档头；正文不再重复文档总标题，直接以 `#` 章节起笔。

## 2. 层级与标题链

| 写法 | 语义 |
|---|---|
| `#` | 章节（叙事推进阶段） |
| `##` | 页（交付时的「一屏」，同时直接承载当页`单页主张（Page Claim）`） |
| `###`–`######` | 页内可选标题块（例如 `### 依据与边界`） |

页序由标题先后顺序自然决定，正文省略手工页码与页间水平分隔线；所有页内容都组织在对应 `#` 章节的 `##` 页面之下。

## 3. 单页体裁规则

```md
## 新品类叫「植物节律液」，以 150ml 浓缩形态锚定全天状态切换

- 核心是调整身心状态，而非售卖单一孤立功能。
- 150ml 口袋浓缩瓶与 15 元定价对应状态切换，舍弃 500ml 解渴逻辑：
  - 焕活系列：替代日常咖啡与奶茶
  - 运动系列：替代旧式运动饮料与高糖功能饮
  - 安眠系列：替代吞服式褪黑素
- 保留真实草本风味与开盖阻尼仪式，强化「工作 / 运动 / 睡眠」场景切换。

### 依据与边界
- 15 元零售价与毛利测算源自工程成本推算，尚待真实价格测试验证。

> 思路大纲 P05（2026-11-13）。
```

核心约定：

- **`##` 直接承载`单页主张（Page Claim）`**：每页的 `##` 二级标题本身就是一句完整的 Action Title 商业判断。连读全篇所有 `##` 标题，即可独立读通整套 Ghost Deck 论证主干；页内直接进入支撑判断，不再另起重复前缀段落复述同一主张。
- **灵活组织`支撑判断（Supporting Judgment）`**：在 `##` 之下写出 2–3 条核心论据或推论分支，按信息关系自由选用普通要点、多级嵌套要点或紧凑对比表格（如路线权衡、竞品分极、配方矩阵）。内容聚焦因果论证与业务动作，直接写判断本身，避免用抽象栏目名或配图取材待办替代判断。
- **按需保留 `### 依据与边界`**：记录样本前提、估算口径、适用限定或待核假设，随 `storyline.md` 原样交接下游 `planners-bypage` 承接。
- **按页类型标注`页末出处（Trailing Sources）`**：
  - 含事实、数据、调研结论或外部引用的页面，须在页末以连续 `>` 引用块注明材料名与精确定位（路径 / 页码 / 访谈编号 / 数据口径与日期）；
  - 封面页、章节过渡页与纯框架/纯观点页只需标题与核心陈述，`页末出处（Trailing Sources）`可选留空。
- **保持`纯净文档`零私有锚点**：磁盘正文始终是标准 Markdown，不写入 `<!-- b:... -->` 类编辑器私有注释锚点。

## 4. 协作审阅与交接边界

- **审阅打磨（`Planners-note`）**：实时预览、大纲拖拽调页序、划词批注与非破坏性行内建议由 `Planners-note` 承接，所有打开与协作规程以 [Planners Note](https://github.com/thePlannerIvan/planners-note) 自身说明为准。
- **证据纪律（`planners-fact-check`）**：项目级`来源台账（Source Index）`维护、分析箱 `verified_analysis` 导入与盲区继承由 `planners-fact-check` 承接。
- **下游展开（`planners-bypage`）**：主线经用户明确确认后，将 `storyline.md`、`project-memory.md` 与 `source-index.json` 原样交接给 `planners-bypage`，由其原生阅读并展开逐页完整正文与全面独立事实核查。
