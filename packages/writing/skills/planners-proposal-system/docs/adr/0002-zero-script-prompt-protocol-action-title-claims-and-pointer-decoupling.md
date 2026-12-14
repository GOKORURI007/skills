---
status: accepted
references: ./0001-pure-markdown-storyline-protocol-and-deferred-full-audit.md
---

# 零脚本纯提示词协议、二级标题直载单页主张与跨 Skill 上下文指针解耦

随着 `planners-bypage` 退役 `import-storyline-doc` 机械转换脚本，`提案主线（Storyline）`不再存在任何下游机器解析消费者——它唯一的两个读者是 `Planners-note` 中的人类策略作者与直接阅读全文展开逐页正文的下游 Agent。在此前提下，`planners-proposal` 原有 987 行生产 JS 脚本、493 行跨仓耦合评测脚本与内联兄弟命令行手册暴露为纯粹的摩擦与漂移源：仓内复制了 674 行 `markdown-outline` 解析器；169 行主线校验器残留历史 `profile: 'deck'` 化石元数据，并以僵硬的 `/^主张[：:]/` 与扁平列表禁令阻断封面页、过渡页、嵌套要点与对比表格；144 行模块解析器没有任何生产调用方且仍挂着幽灵 `planners-review-core` 必选依赖；强制在 `##` 页标题之下再写一段 `主张：` 迫使模型把同一核心判断重复写两遍并污染下游 PPT 起稿；主说明书抄录了 `planners-fact-check`、`Planners-note` 与 `planners-methods` 的命令行参数与契约版本号，每次兄弟底座升级都会引发跨仓失步，同时步骤 2 的无条件停顿要求与「方向已明直接深化」场景相互矛盾，还保留了一份纯复述主说明书的 12 行冗余架构说明。

因此按 **Thin Core, Rich Data** 与 **Agent-First Ergonomics** 确立三项架构裁决（取代 [ADR-0001](./0001-pure-markdown-storyline-protocol-and-deferred-full-audit.md) 中关于仓内大纲解析器、显式 `主张：` 前缀、扁平列表校验与模块解析脚本的约定，面向 v2.0 协同落地）：

1. **彻底退役全部 987 行生产 JS，收敛为零脚本纯提示词与模板协议**：删除整个 `scripts/` 目录及无运行时用途的包清单文件，同步移除纯复述的冗余架构参考文件。封面/过渡页节奏、多级嵌套列表、对比表格与事实页`页末出处（Trailing Sources）`全部交由遵循 `writing-for-agents` 纪律的精炼提示词、体裁契约、参考模板与 `Planners-note` 人工审阅守护；确定性不变量继续由对应专业底座唯一拥有——`planners-fact-check` 守`来源台账（Source Index）`合法性与盲区继承，`Planners-note` 守`纯净文档`无损读写与零磁盘锚点。
2. **二级标题直接承载`单页主张（Page Claim）`，废除 `主张：` 双写冗余**：每页的 `##` 标题本身即为完整的 Action Title 商业判断，连读全篇所有 `##` 标题即可独立读通整套 Ghost Deck 标题链（与 `slide-copy` 完全一致）；废除 `##` 下方另起 `主张：` 前缀段落的强制规定。标题之下自由组织 2–3 条核心`支撑判断（Supporting Judgment）`（支持普通要点、嵌套要点或对比表格）；含事实或数据的页面按需附挂 `### 依据与边界` 并在页末以 `>` 注明`页末出处（Trailing Sources）`，封面、过渡与纯观点页只需标题与框架陈述。
3. **跨 Skill 上下文指针单一真源（Context Pointer Decoupling）、步骤 2 条件停顿与评测收口**：从 `SKILL.md` 中剥离全部抄录的兄弟 Skill 命令行参数、子命令仪式与契约版本号（如 `source-index/3.0.0`、`2.1.0`），改用精炼的**上下文指针（Context Pointers）**——只写清*何时*调用各兄弟 Skill（`planners-fact-check`、`Planners-note`、`planners-methods`、`sparkling`、`storytelling`、`slide-copy`、`planners-bypage`）、*产出何种*交接产物以及*何种可观察完成判据*结束该步骤，把精确 CLI 语法与 Schema 版本唯一留在各自兄弟 Skill 的 `SKILL.md` 中，根除跨仓漂移。同时消除步骤 2 确认矛盾：仅在多方向竞争或关键假设未决时停顿等待人工拍板，方向已明时记入`项目记忆（Project Memory）`后直入主线起草；并退役 493 行过度耦合的共创脚本测试（断言 `SKILL.md` 命令行字面量及重复测试底座内部），保留并锐化 `evals.json` 中的 7 条高信号行为评测，辅以一条零外部依赖的轻量文档与契约卫生测试。

## Considered Options

- **保留约 50 行的极简薄内核 Storyline 校验脚本（否决）**：与面向下游 `planners-board` 机器解析的 `planners-bypage` 不同，`storyline.md` 在 `import-storyline-doc` 退役后已无任何下游机器解析方。继续保留薄校验脚本要么只检查 `Planners-note` 原本即可原生处理的浅层 Markdown 语法，要么再次滑向脆弱的写作格式管制，却仍要背负运行时目录、包配置、跨仓 CI 与单测维护成本。
- **保留 `主张：` 段首前缀以区分短标题与完整主张（否决）**：在 `##` 标题下方强制要求 `主张：` 段落稳定导致模型同义复述同一结论、浪费上下文注意力、破坏连读标题即可检视 Ghost Deck 的体验，并把 `主张：` 字面量污染带入下游逐页正文起草；由 `##` 直接承担 Action Title 与 `slide-copy` 一脉相承。
- **继续在 `SKILL.md` 中内联兄弟 Skill 的完整 CLI 参数与契约版本（否决）**：把 `planners-fact-check`、`Planners-note` 与 `planners-methods` 的命令参数和 Schema 版本抄录进本 Skill 违背单一真源原则，每次底座升级（如 `source-index/3.0.0 → 4.0.0` 或 `Planners-note` 原子唤醒演进）都迫使上游连带返工，且徒增常驻上下文负担。

## Consequences

- `planners-proposal` 彻底收敛为零运行时脚本、零兄弟内部直连、零跨仓命令漂移的纯提示词 + 模板`领域协议`，全仓只保留高信号的体裁契约、模板、行为评测与轻量卫生校验。
- **跨 Skill 与库级维护协调边界**：
  - **库级测试水位线与共享原语测试**：更新测试计数守卫中 `planners-proposal` 的托管套件配置为单文件零依赖卫生测试并经正规流程刷新测试基线；从共享原语一致性检查的模块解析器列表中移除已退役的 `planners-proposal` 副本；独立仓 CI 工作流简化为单步零兄弟仓检出、零包安装缓存的轻量校验。
  - **`planners-methods`**：同步更新其下游提示词卫生测试，校验 `planners-proposal` 在起稿前保留可选 Catalog-First 上下文指针与零门禁边界，不再断言内联命令行参数或读取已删除的校验脚本。
  - **`planners-bypage`**：配合其 v2.0 退役 `import-storyline-doc` 与重复大纲解析器，双稿同目录共存测试直接使用无 `主张：` 前缀的新版纯净主线样例，不再调用已退役的主线校验器。
  - **`Planners-note` 与 `planners-fact-check`**：退役过耦合共创脚本后，原有的编辑器内部模块直连与硬编码 `source-index/3.0.0` 断言自然消失，两座底座后续版本演进不再反向牵动 `planners-proposal`。
