# srvprice-video-agent

给 agent 用的视频多账号发布包（抖音 / 小红书 / 视频号 / 快手 / B站）。
先读 `AGENT_START_HERE.md`（或 `AGENTS.md`）。

两种用法：

1. **WorkBuddy bundle**：解压后在本目录执行 `node install-workbuddy.js`，重启/重载 WorkBuddy。
2. **npm**（视频专包 CLI/MCP，只开放 video 命令族）：
   ```bash
   npm i -g srvprice-video-agent
   srvprice-video --help
   srvprice-video-mcp    # stdio MCP server
   ```
   完整版 srvprice-client（服务器/模型/建站/营销等）请装 `srvprice-client`。

代码在 `app/`（`srvprice-video-agent@0.2.22` = fork 自 `srvprice-client@0.2.22`，CLI 锁死只开放 `video` 子命令）。

模型支持包：`srvprice-video support [--json]`（随包 `app/data/model-support.json`，视频线脚本/配音/视频等角色的默认模型、免费/付费与可用性）。
