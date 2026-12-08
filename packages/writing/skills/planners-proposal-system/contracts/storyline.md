# Storyline 纯净文档格式

新项目的 Proposal 主线只有一份纯净文档：`<Project>/.planners/storyline.md`。它是保持磁盘 100% 纯净无锚点的标准 Markdown 文档（带 `planners-doc/2` 文档头），通过 [Planners Note](https://github.com/thePlannerIvan/planners-note) 打开协作；本文件规定 Proposal 的层级、主张与支撑校验规则。

- 模板：[`templates/storyline.md`](../templates/storyline.md)
- 真实样例：[`evals/fixtures/labbrand-storyline.md`](../evals/fixtures/labbrand-storyline.md)（示例项目，5 章 10 页）
- 校验：`scripts/validate-storyline-doc.mjs`

## 1. 文档头

第一行必须是 `---`，三个字段，再用 `---` 收口：

```md
---
contract: planners-doc/2
doc: storyline
project: 某新消费品牌立项提案
---

# 一、判断
```

| 字段 | 值 |
|---|---|
| `contract` | 固定 `planners-doc/2` |
| `doc` | 固定 `storyline` |
| `project` | 项目名，非空。**它就是文档名**，Planners-note 编辑器用它显示「这是哪份稿」 |

字段写法、闭合、重复与未知字段的处理跟随 `planners-doc/2`；这里不加第二个文档头。正文里不再写文档标题行：文件头之后的第一条结构就是 `#` 章节。

## 2. 层级

| 写法 | 是什么 |
|---|---|
| `#` | 章节 |
| `##` | 页，交付时的「一屏」 |
| `###`–`######` | 标题块，按层级出字号；提案用它写页内标题块 |

页号由顺序决定，不写进正文；页与页之间不加分隔线。内容块必须写在某个 `##` 页里，直接挂在 `#` 章节下的块会被拒绝。

## 3. 每页怎么写

一页 = 一句主张 + 两三条支撑。主张用段首标记 `主张：`，支撑用列表项，都写在页内第一个标题块之前：

```md
## 新品类叫「植物节律液」，卖的是状态切换

主张：定义新品类「植物节律液」，以 150ml 浓缩形态锚定「调整状态」。

- 品类核心是调整身心状态，不是售卖单一功能。
- 150ml 与 15 元对应的是状态切换，不是解渴容量。
- 三大系列各自替掉一个更差的选择：咖啡、旧式运动饮料、褪黑素。

### 依据与边界
- 15 元定价是工程报告的成本推算，未做真实价格测试。

> 思路大纲 P05（2026-11-13）。
```

规则：

- **一句主张**：页内只能有一处段首 `主张：`，且写在支撑之前。
- **至少一条支撑**：页内至少一个列表项，写在第一个标题块之前。只有一条或超过四条时校验器给警告，不阻断；两三条是写作指引。
- **页内标题块不算主张与支撑**：`### 依据与边界` 之后的列表项既不算支撑，也不参与条数。用什么标题、分几级由作者定，契约不给它特殊语义。
- **页末出处**：含事实或数据的页面须在页末连续引用（`> …`）注明依据与来源，封面、过渡与纯观点页是否附出处由作者判断；页中段的引用照常显示、不算出处，出处条数不设限。
- **保持磁盘纯净**：不手写或插入任何 `<!-- b:... -->` 私有注释锚点；`planners-note` 通过旁路锚定定位批注与建议。
- **不写页号、不写栏目名**：`消费者分析 / 沟通问题 / 优化建议` 是栏目名；`放一张调研图` 是取材任务。两者都不能替代支撑判断。

## 4. 校验

```bash
node scripts/validate-storyline-doc.mjs "<Project>/.planners/storyline.md"
node scripts/validate-storyline-doc.mjs "<Project>/.planners/storyline.md" --help
```

校验器通过内置无锚点解析器 `scripts/lib/markdown-outline.mjs` 在单进程内一次完成结构校验（文档头、章节 / 页 / 标题块层级、代码围栏、图片、空页、页末出处）与提案规则校验；同一页同时缺少主张与支撑时一并上报 `page_claim_missing` 与 `page_support_missing`。

退出码：

| 码 | 含义 |
|---|---|
| `0` | 合规（可有警告） |
| `1` | 不合规：至少一个错误 |
| `2` | 用法或文件错误 |

JSON 回执给出 `checked`（含 `claims` 与 `supports`）：

```json
{
  "contract": "planners-doc/2",
  "valid": false,
  "errors": [
    {
      "code": "page_support_missing",
      "message": "每页至少一条支撑：用列表项说明主张为什么成立",
      "line": 92,
      "page": "章节「三、品类与产品」第 2 页「用工程链把「有效」做成可交付」",
      "block": "第 1 块（段落）"
    }
  ],
  "warnings": [],
  "checked": { "doc": "storyline", "chapters": 5, "pages": 10, "claims": 10, "supports": 30 }
}
```

提案加的错误码：

| 码 | 什么时候 |
|---|---|
| `doc_kind` | 文档头的 `doc` 不是 `storyline`：这套规则只检查主线 |
| `page_claim_missing` | 页内没有以 `主张：` 开头的段落 |
| `page_claim_empty` | `主张：` 后面没有内容 |
| `page_claim_multiple` | 一页出现两处及以上 `主张：` |
| `page_claim_after_support` | 主张写在支撑之后 |
| `page_support_missing` | 页内没有列表项支撑 |

提案加的警告（不阻断）：`page_support_single`（只有一条支撑）、`page_supports_many`（超过四条，考虑拆页）、`heading_duplicate`（同作用域内重复标题）。

## 5. 编辑器协作（Planners-note）

```bash
node "<planners-note>/scripts/planners-note.mjs" open "<Project>/.planners/storyline.md" --session <id> --open
```

`planners-note` 直接以实时预览打开纯净文档，不往磁盘插入任何私有注释锚点；支持三路合并与版本历史，所有 Agent 改写通过 `replace` / `flag` 行内建议进入旁路审阅队列，由作者点选采纳后落盘。运行时与旁路状态契约见 [Planners Note](https://github.com/thePlannerIvan/planners-note)。

## 6. 它不做什么

- 不评价判断对不对、结构顺序好不好、来源可不可信。
- 不检查支撑条数是否「好看」：只有一条或很多条都给警告，交给人决定。
- 不替代编辑器保存后的复验：文件被直接改过之后，先跑校验器再重新打开编辑器。
