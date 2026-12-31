# reason-map

本地理解地图工具:一边支持**论证模式**(把不铁证如山的推理链摊到画布上,让 Claude 帮你推进 / 缺口检测 / 红队攻击),一边支持**学习模式**(把主题或粘贴材料生成概念、定义、例子、误区、问题、练习组成的学习地图)。判定权始终在你手里。设计见 [`SPEC.md`](./SPEC.md)。

## 技术栈

- **Tauri 2**(Rust 内核 + 系统 webview)— 原生桌面 app
- **React + TypeScript + React Flow** — 画布
- **SQLite**(Rust 侧 `sqlx`,WAL + FTS5 + sqlite-vec)— 本地真源
- **本机 Claude Code 登录态**(`claude-opus-4-8`,streaming)— 通过官方 `claude` CLI 子进程驱动,**无需 API key**(用你的订阅登录,见 SPEC §6)
- 本地 embedding(fastembed/ONNX)在 `local-embeddings` feature 后

## 开发

```bash
npm install
npm run build              # tsc --noEmit + vite build(前端自检)
cd src-tauri && cargo test # 后端单测 + repo round-trip
npm run tauri dev          # 跑起来(需先装 Tauri 系统依赖)
```

首次启动:会自动载入一张示例论证图。AI 功能需要本机装好 Claude Code 并已 `claude login`(无需在 app 内填 key);后端是否就绪可在设置(⚙)里查看。

学习模式:在工具栏切到「学习」,输入一个主题或粘贴材料,点击「生成学习地图」。生成结果会作为 AI 已采纳节点落到画布,之后仍可搜索、编辑、补证据、聊天追问或切回对抗检查理解。

## 结构

```
src/                     前端(React/TS)
  types/domain.ts        与 Rust serde 对齐的类型
  lib/ipc.ts             Tauri 命令的类型化封装
  state/store.ts         zustand store
  components/            canvas / outline / learning / chat / challenges / inspector / staging
src-tauri/src/           后端(Rust)
  domain/                领域模型(enum + struct)
  db/  migrations/       SQLite 连接 + schema
  repo/                  持久化(每实体一文件)
  analysis/              结构分析(承重 / 最弱环节 / 循环论证)— 派生,不入库
  llm/                   本机 claude CLI 驱动 + prompts(前向/缺口/对抗/对话)
  embeddings/            Embedder trait(本地模型在 feature 后)
  commands/              Tauri 命令面
  seed.rs                首启动示例图
```
