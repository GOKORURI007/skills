# Storyline 工作台操作

适用于在独立 CodeMirror 6 文字工作台（`planners-doc-workbench`）打开 `.planners/storyline.md`、识别人的结构修改（`task.diff`）并处理块级反馈与待核对。文档规范见 [文档形态](../contracts/storyline.md)；公共契约由 `planners-doc-workbench` 的 `contracts/planners-doc.md`、`contracts/planners-doc-task.md`、`contracts/planners-doc-notes.md`、`contracts/planners-doc-diff.md` 定义。

`<P>` 为本 Skill 根目录，`<W>` 为 `planners-doc-workbench` 根目录，`<D>` 为 `<Project>/.planners/storyline.md` 的绝对路径，`<S>` 为 `doc-surface.mjs` 输出的专属子桶表面路径 `<Project>/.planners/.doc-workbench/storyline-<hash6>/review-surface.json`（同目录下 `storyline.md` 与 `by-page.md` 按文档分桶隔离，互不覆盖）。

## 1. 先校验，再按宿主模式打开

先跑提案校验，不带错打开：

```bash
node "<P>/scripts/validate-storyline-doc.mjs" "<D>"
```

- **DSH 侧栏模式（插件在场时）**：
  ```bash
  node "<W>/scripts/doc-surface.mjs" "<D>" --json
  ```
  读取回执里的 `surfacePath`（`<S>`），调用 `review_open` 打开侧栏标签（同目录 `by-page.md` 另有独立子桶，互不覆写）。`doc-workbench/1` 由 `planners-review-core` 通过 `planners-doc-workbench/review-backend.json` 自动发现并桥接唤醒。第一次打开会为缺锚点的块（含所有 `H1`–`H6` 标题块）补写 `<!-- b:... -->` 并落盘。
- **Antigravity / 本地独立宿主模式（无 DSH 插件时）**：
  ```bash
  node "<W>/scripts/doc-workbench.mjs" "<D>" --session "<conversation_id>" --open
  # 后台启动会话租约唤醒监听（收到提交即输出 task + diff 并退出）
  node "<W>/scripts/doc-wait.mjs" "<D>" --session "<conversation_id>"
  ```
  工作台是本地 loopback 长驻服务，实行**单文档单活跃会话租约**：新会话接管时旧 `doc-wait` 干净退出且旧页面弹出接管提示；无活跃监听时提交安全降级为本地收件箱（`doc-inbox.mjs`）。启动后用 `GET /api/doc` 验证已读出 `pages` / `blocks` 即可交出 URL，不在人编辑期间轮询。

## 2. 人在工作台里能做什么

- **统一标题块与目录拖拽**：`H1`–`H6` 与正文段落同等拥有块身份，可在 CodeMirror 6 正文区直接编辑标题、回车拆块、删空合并或 `Alt+↑/↓` 调序；左侧目录按「章节 → 页」高亮跳转并支持拖拽标题整节搬运。所有编辑**自动保存（无手动保存按钮）**，且可随时恢复任意历史版本。
- **统一批注抽屉与干净导出**：在行边气泡、选区浮钮或底部「整篇反馈」提交批注，可攒批后统一派发；派发触发改稿任务，不等于「批准进入下游」。需要交付无工作台锚点的纯 Markdown 时，可执行：
  ```bash
  node "<W>/scripts/doc-workbench.mjs" export "<D>" --clean [--out "<Project>/.planners/storyline.clean.md"]
  ```

## 3. 模型如何接手反馈与 `task.diff`

1. **查看任务**：
   - DSH 侧栏：`node "<W>/scripts/doc-command.mjs" "<S>" tasks`
   - Antigravity：`doc-wait.mjs` 退出输出的 JSON 已携带 `task` 与 `diff`；若无监听或离线重启，读 `.doc-workbench/storyline-<hash6>/inbox/`（`node "<W>/scripts/doc-inbox.mjs" list "<D>"` / `take "<D>"`）或 `GET /api/tasks`。
2. **先看 `task.diff`（关键）**：自上次模型读稿以来，如果用户在工作台里手动新增了页、删除了页、跨章拖拽或修改了结构，`task` 会携带结构差异摘要（`diff`）。先吸收人的最新布局意图，再决定如何改块，绝不把旧顺序推回去。
3. **加锁、局部回写与完成**：
   - DSH 侧栏：`claim <task_id>` → 按锚点读出周围上下文并准备 patch JSON（仅支持 `replace` / `delete` / `insert_after` 三原语，含标题块）→ `patch`（stdin）→ `complete <task_id>`。
   - 本地宿主：`POST /api/task/claim` → `POST /api/patch` → `POST /api/task/complete`。
   - 块级内容只通过 `patch` 按锚点写入，工作台开着时不整篇覆写文件。若块已不在文档中（`task_stale`），停止强改并请用户重新提交。
4. **待核对（`conflicts` / `deferred_blocks`）**：若用户与模型同时改了同一块，工作台把双方版本放进待核对并跳过覆盖。可运行 `conflicts` / `GET /api/conflicts` 查看，由用户在界面选 `mine` / `model` / `discard`，绝不代人裁决。

## 4. 旧主稿退役边界

旧 `.proposal-work/page-architecture.json` 已退役，新工作台（`planners-doc-workbench`）不再打开或迁移旧 JSON 主稿（遇到 `.json` 文件会直接以 `doc_format` 拒绝打开，不在同目录写旁路文件）。新项目一律使用 `.planners/storyline.md`。
