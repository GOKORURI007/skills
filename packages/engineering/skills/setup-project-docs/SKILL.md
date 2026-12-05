---
name: setup-project-docs
description: 按指定范围调度需求或架构文档建档。在希望搭建整套 Project Docs 或只接入其中一侧时使用。
---

# 配置项目文档

先按用户指定的交付物选分支，只读取选中技能的正文。

| 要建立的文档 | 使用的技能 |
|---|---|
| PRD、验收条件、需求分解树或用户旅程泳道 | [setup-requirement-docs](../setup-requirement-docs/SKILL.md) |
| 架构、运行时流程、算法决策或需求到实现的映射 | [setup-architecture-docs](../setup-architecture-docs/SKILL.md) |
| 整套 Project Docs，或首次建档且未限定一侧 | 执行上述两项 |

单侧建档由所选子技能登记自己的根 `AGENTS.md` 入口，核对该侧链接后即可交付。

整套建档先确定需求编号，再据此连接架构映射。分给多个 agent 时，各自写所选文档目录，协调者接收两份入口、编号和证据缺口，统一合并根指引。根 `AGENTS.md` 的同一文档段落登记 PRD 入口及 `$maintain-requirement-docs`、架构入口及 `$maintain-architecture-docs`，跨域维护使用 `$maintain-project-docs`。复用已有指引和锚点。

联合交付须分别运行两侧随附的 Python 结构检查器，列出实际结果。沿一个编号从 PRD、需求树和旅程消息走到带行为标注的实现映射、决策页和证据，核对两侧入口的双向导航。将缺少视图、错误图型或编号遗漏视作未完成，修复后复查。对无新输入的重复建档，先检查现有文件和证据；满足约定时保留原文。

若项目只安装了调度入口，注明本次所选分支需要补装的技能名。
