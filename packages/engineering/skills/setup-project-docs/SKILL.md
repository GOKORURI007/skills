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

整套建档先确定需求编号，再据此连接架构映射。分给多个 agent 时，各自写所选文档目录，协调者接收两份入口、编号和证据缺口，统一合并根指引。联合交付时检查需求入口与架构入口的双向链接，并登记跨域维护使用 `$maintain-project-docs`。重复运行时复用已有指引和链接。

若项目只安装了调度入口，注明本次所选分支需要补装的技能名。
