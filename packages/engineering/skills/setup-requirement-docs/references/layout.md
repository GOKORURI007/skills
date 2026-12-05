# 需求视图最小成例

下面三页使用同一条取件规则演示编号如何贯穿各视图。生成时填入目标项目的来源、参与者和条款，沿用已有编号。

## PRD.md

````markdown
# 自助取件 PRD

## 产品目标与范围
收件人使用取件码打开属于自己的柜门。

## 用户主流程
输入取件码 → 柜机校验 → 显示开门或拒绝结果。

## 功能需求
| 编号 | 功能 | 触发 | 柜机表现 | 业务规则 |
|---|---|---|---|---|
| F01 | 核销取件码 | 收件人提交取件码 | 可用时开门，已使用时拒绝 | 同一码只能成功一次 |

[按目标查看](requirements-tree.md) · [按旅程查看](requirements-swimlanes.md)

## 交互规则
核销成功后，后续提交显示已使用。

## 验收标准
| 验收项 | 通过条件 |
|---|---|
| 核销与重复提交（F01） | 首次提交有效码可开门。用同一码再次提交，柜门保持关闭。 |
````

## requirements-tree.md

````markdown
原始条款见 [PRD](PRD.md)。

```mermaid
flowchart LR
    product["自助取件"] --> pickup["领取包裹"]
    pickup --> redeem["F01 核销取件码"]
```
````

## requirements-swimlanes.md

````markdown
条款与验收条件见 [PRD](PRD.md)。

## 收件人取件

```mermaid
sequenceDiagram
    actor U as 收件人
    participant K as 柜机
    U->>K: F01 提交取件码
    alt 取件码仍可用
        K-->>U: 打开柜门
    else 已经使用
        K-->>U: 显示已使用，柜门保持关闭
    end
```
````
