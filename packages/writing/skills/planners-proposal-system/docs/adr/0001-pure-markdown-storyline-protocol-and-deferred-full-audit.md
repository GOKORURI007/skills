---
status: accepted
---

# 纯 Markdown 提案主线领域协议与前置轻量台账、后置完整事实核查分工

`planners-proposal` 彻底摒弃早期的结构化分页 JSON 中间文件、磁盘私有注释锚点与跨仓自动克隆安装器，确立为挂载在通用编辑器 `Planners-note` 之上的**纯 Markdown `领域协议`**：

1. **纯净文档单一真源**：`提案主线（Storyline）`直接以磁盘`纯净文档`为唯一真源（一级标题表章节、二级标题表页面、页末连续引用块表事实页`页末出处（Trailing Sources）`），不耦合 `Planners-note` 内部文档树实现，也不额外维护平行 JSON 结构表（具体的零脚本纯提示词协议、二级标题直载`单页主张（Page Claim）`与自由形态支撑结构见 [ADR-0002](./0002-zero-script-prompt-protocol-action-title-claims-and-pointer-decoupling.md)）。
2. **前置轻量台账登记、后置完整事实核查**：策略主线共创期聚焦方向收敛与高频重写，强制通过 `planners-fact-check` 维护合法的三值血统`来源台账（Source Index）`（严禁无原件摘要冒充结论证据并原样继承上游分析箱的未读盲区），但不在此阶段重复拉起耗时的全文逐字`事实核查报告（Fact Audit）`，将全文预扫与独立上下文事实终检统一留给文案定型的下游 `planners-bypage` 阶段一次闭环。
3. **无自动安装依赖边界与可选方法库增强**：跨 Skill 协同（`Planners-note`、`planners-fact-check` 与协作写作 Skill）严禁静默克隆或暗中改写用户环境，缺失必选底座时清晰指引安装，缺失可选 `planners-methods` 时静默跳过零阻断（跨 Skill 上下文指针解耦与零脚本化演进见 [ADR-0002](./0002-zero-script-prompt-protocol-action-title-claims-and-pointer-decoupling.md)）。

## Considered Options

- **继续维护 `storyline.md` 与结构化分页 JSON 双份真源（否决）**：人工在编辑器中改字后极易造成 Markdown 与 JSON 脱节，违背单一真源原则。
- **在提案主线每次迭代后强制执行完整独立上下文事实核查（否决）**：主线阶段的措辞与页序仍在剧烈变动，过早执行逐字数字审计成本高且在下轮扩写时立即失效。
- **在脚本内保留后台静默 `git clone` 自动安装兄弟 Skill（否决）**：在受限沙箱与多运行时软链拓扑中极易失败并破坏路径信任边界。

## Consequences

- `提案主线（Storyline）`保持极低编辑摩擦的人读人改体验，同时将规范的血统`来源台账（Source Index）`无缝移交 `planners-bypage` 展开逐页正文。
