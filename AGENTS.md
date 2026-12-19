# srvprice-video 视频多账号发布（Agent 快速上手）

> 你正在接收一个给 agent 用的压缩包。先读本文件。  
> 目标：在 WorkBuddy / Claude Code / Codex 等本地 agent 里，用最少的步骤把成片按多账号矩阵弹窗选择并发布。

## 0. 一句话上手

- **有 MCP**：让用户把 MCP server 加到 WorkBuddy 的 MCP 设置，命令如下（把 `<BUNDLE>` 换成解压后的目录绝对路径）：
  - command: `node`
  - args: `["<BUNDLE>/app/bin/srvprice-video-mcp.js"]`
  - 会话中先调 `video_accounts_matrix`，发布调 `video_publish`（会弹出多选框让用户勾 账号×平台）。
- **无 MCP（直接 CLI 也可以）**：`node "<BUNDLE>/app/bin/srvprice-client.js" video ...`
- **本机（这台 Windows）已经安装好运行环境时的现成路径**：
  - CLI：`<已安装 srvprice-client 路径>/bin/srvprice-client.js`
  - MCP：`<已安装 srvprice-client 路径>/bin/srvprice-video-mcp.js`
  - 专用 Chrome 扩展桥：默认端口 `8791`（`srvprice-client up` 可拉起 / 查看状态）。

**最重要规则：不要向用户索要 cookie/token，不要输出 cookie 值；账号只以名字（账号快照名）出现。公开发布由用户在弹窗中勾选确认。**

## 1. 账号矩阵（运行时信息，不在压缩包内）

**账号矩阵是私密运行数据：压缩包不包含任何账号名、手机号、cookie 或矩阵内容；不要写入报告、对外回复、截图，也不要转发给别人。** 发布前必须在当前运行环境调用 `video_accounts_matrix`（或 CLI `video accounts matrix`）现场读取。

- 逻辑账号名相同 = 同一手机号/同一身份的跨平台同一列；总列数取账号最多的平台；某平台账号较少时，后续列自动跳过，不补齐乱配。
- 账号快照存在运行机器 `%LOCALAPPDATA%\srvprice-client\video-accounts\platforms\<平台>\<账号名>.json`，**不随压缩包分发**。
- 登录态过期后用 `video accounts login` 重新登录并 `save`；若某账号被平台冻结/限制，停用该账号的互动自动化，不绕过平台限制。
- 同一天需要几条素材由当天矩阵列数决定（运行 matrix 后现场计算），不要把矩阵列数写进公开说明。

## 2. 发布流程（Agent 应照这个顺序做）

1. 确认成片目录包含 `out/video.mp4`（可选 `storyboard.json` / `cover.png`）。
2. 调 `video_accounts_matrix`（或 CLI `video accounts matrix`）确认矩阵，不要自己编造账号。
3. 发布：
   - MCP：调 `video_publish`，参数 `{ "dir": "<任务目录>" }`；`platforms` 可选用来限制弹窗里出现的平台；`dry_run: true` 只预览。
   - CLI：
     ```bash
     node "<BUNDLE>/app/bin/srvprice-client.js" video add --dir "<任务目录>" --pick
     ```
   - `--pick` 会弹 Windows 多选框（每行是一个 账号×平台，默认全选），用户点「确定」后按勾选结果入队。**不要在没弹窗的情况下擅自入队或发布。**
4. 入队后返回任务 id 列表；机器上的计划任务 `srvprice-video-publish-tick` 每分钟跑 `video tick --live`，到期自动执行。用 `video_publish_status` / `video list` 看状态。
5. 失败处理：`needs_login` / `needs_sms` / `needs_human` 让用户去专用 Chrome 处理登录/验证码；已登后 `video retry <id>`。`failed` 看 `last_error` 与 `video-logs/`。

常用 CLI：

```bash
# 发布（推荐弹窗多选）
node "<BUNDLE>/app/bin/srvprice-client.js" video add --dir "<任务目录>" --platforms douyin,xiaohongshu,weixin-channels,kuaishou,bilibili --pick

# 用矩阵列号/账号名不弹窗（仅用户明确指定时用）
node "<BUNDLE>/app/bin/srvprice-client.js" video add --dir "<任务目录>" --accounts phone1,phone2 --publish-at now
node "<BUNDLE>/app/bin/srvprice-client.js" video add --dir "<任务目录>" --slots 1,2

# 查队列 / 预览 / 重试 / 取消
node "<BUNDLE>/app/bin/srvprice-client.js" video list
node "<BUNDLE>/app/bin/srvprice-client.js" video list --status failed,needs_human,needs_sms,needs_login
node "<BUNDLE>/app/bin/srvprice-client.js" video tick
node "<BUNDLE>/app/bin/srvprice-client.js" video tick --live --limit 1
node "<BUNDLE>/app/bin/srvprice-client.js" video retry <id>
node "<BUNDLE>/app/bin/srvprice-client.js" video cancel <id>
```

## 3. 账号管理（只在用户要求时做）

```bash
# 看矩阵 / 账号详情
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts matrix
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts list

# 切换账号：不带参数弹单选窗口；也可传序号/账号名
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts use
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts use 2

# 登录新账号（会清掉所选平台的旧登录态；先确认用户同意）
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts login acc5 --platforms douyin,xiaohongshu,weixin-channels,kuaishou,bilibili
# ↑ 会在专用 Chrome 新窗口打开登录页；用户登录后保存：
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts save acc5 --platforms douyin,xiaohongshu,weixin-channels,kuaishou,bilibili
# 单平台保存（只登录了某平台时用）
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts save acc5 --platform douyin

# 固定矩阵列顺序（示例）
node "<BUNDLE>/app/bin/srvprice-client.js" video accounts order phone1,phone2
```

- `save` 会自动判断真实登录态（游客 cookie 不算）。
- 同一手机号跨平台登录时用**同一个账号名**，矩阵才会对齐。
- 旧的整包快照 `video-accounts/<name>.json` 仍兼容。

## 4. WorkBuddy 安装（给用户的步骤）

1. 解压压缩包，例如 `C:\srvprice-video-agent`。
2. 在解压目录执行：
   ```powershell
   node install-workbuddy.js
   ```
   脚本会：把 `skills/srvprice-video` 复制到 `%USERPROFILE%\.workbuddy\skills\srvprice-video`，记录 bundle 路径，并在 `%USERPROFILE%\.workbuddy\.mcp.json` 的 `mcpServers` 中合并写入 `srvprice-video`（保留原有配置，写前备份）。
3. 重启/重载 WorkBuddy。之后直接说「看视频账号矩阵」「发布这条视频」「切换发布账号」。
4. 其他 agent（Claude Code / Codex 等）：把 `app/bin/srvprice-video-mcp.js` 配成 stdio MCP server 即可；或让 agent 直接读本文件用 CLI。

MCP 工具清单：

```
video_accounts_matrix    账号矩阵（脱敏）
video_accounts_list      账号详情（cookie 数量/时间）
video_publish            弹多选框选 账号×平台 → 入队（dry_run 预览）
video_publish_status     队列状态
video_publish_retry      重试失败/需人工任务
video_publish_cancel     取消待发布任务
video_publish_tick       手动跑队列（live=true 才真正发布）
video_accounts_use       切换账号（不传参数弹单选窗口）
video_accounts_login     清平台 cookie + 打开登录页窗口（confirm=true）
video_accounts_save      保存当前登录态为账号快照
```

MCP 配置示例（绝对路径）：

```json
{
  "mcpServers": {
    "srvprice-video": {
      "type": "stdio",
      "command": "node",
      "args": ["C:/srvprice-video-agent/app/bin/srvprice-video-mcp.js"],
      "description": "视频多账号发布（本地弹窗选账号）"
    }
  }
}
```

## 5. 在另一台机器首次启用（不是当前这台时）

1. 需要 Node.js >= 20、Google Chrome（专用 profile）、srvprice 扩展已连上本地桥：
   ```bash
   node "<BUNDLE>/app/bin/srvprice-client.js" up
   node "<BUNDLE>/app/bin/srvprice-client.js" doctor   # 查看桥/扩展/端口
   ```
2. 若没有专用 Chrome 扩展，按 `app/docs/video-publish.md` 的「首次启用检查」操作：专用 Chrome 加载 `app/extension/`，扩展弹窗粘贴 bridge-token，并确保 `debugger` 权限开启（当前 manifest 已改为必选权限）。
3. 先 `video accounts login` 登录账号并 `save`；再测试 `video add --dir <测试任务> --dry-run`。
4. Windows 计划任务需存在 `srvprice-video-publish-tick`（每分钟 `video tick --live`）；没有的话让用户手动 `video tick --live`，或注册计划任务。

## 6. 互赞/互评/回复/发现（可选，风险高）

队列命令（具体见 `app/docs/video-publish.md`）：

```bash
node "<BUNDLE>/app/bin/srvprice-client.js" video engage add --platform xiaohongshu --url "<笔记链接(xsec_token)>" \
  --accounts phone1,phone2 --like --comments "很实用||讲得清楚" --stagger-seconds 60
node "<BUNDLE>/app/bin/srvprice-client.js" video engage add --platform douyin --url "<视频链接>" \
  --accounts phone1 --comments "回复文案" --reply-latest        # 或 --reply-keyword / --reply-comment-id
node "<BUNDLE>/app/bin/srvprice-client.js" video engage tick --live --limit 1
node "<BUNDLE>/app/bin/srvprice-client.js" video engage list
node "<BUNDLE>/app/bin/srvprice-client.js" video engage comments --platform douyin --url "<视频链接>"   # 只读抓评论
node "<BUNDLE>/app/bin/srvprice-client.js" video engage discover --platform douyin --query "关键词"     # 只读找同类，写候选
node "<BUNDLE>/app/bin/srvprice-client.js" video engage candidates list
node "<BUNDLE>/app/bin/srvprice-client.js" video engage candidates approve <ids>   # 审批后才入队
node "<BUNDLE>/app/bin/srvprice-client.js" video engage policy                     # 日限/间隔/冷却
```

- 外部引流（source=discover / --from-candidates）默认 draft，须 `candidates approve` 后才执行；文案禁带链接/手机号/微信号/二维码。
- 每账号每日默认 comment 10 / reply 15 / like 30，最小间隔 90s；needs_login/needs_sms 只冷却触发账号。
- 视频号网页端评论入口待实测，当前标记 manual，不做自动互动。
- 平台风控严格；XHS 账号已冻结，互动自动化默认停用；不要自动高频刷。

## 7. 硬规则（必须遵守）

- 不读取、不打印、不回传 cookie/token；不把 `video-accounts/` 文件发给任何人/agent。
- 公开发布前必须让用户在弹窗（`--pick`/`video_publish`）里确认，或用户明确授权实发；不要用 `--dry-run` 冒充已发布。
- 同一平台同平台同内容勿多账号重复发；每天 4 条素材应做差异化。
- 平台登录/验证码/短信/人机验证是人工门：停在对应状态告诉用户，不绕过。
- 不要编造已发布 URL 或成功结果；以 `video list` / 日志为准。
- 只通过本包/已安装的 srvprice-client 操作，不要另写 Playwright 独立 profile 脚本绕开。

## 8. 关键文件

- `app/bin/srvprice-client.js`：CLI 入口
- `app/bin/srvprice-video-mcp.js`：MCP stdio 入口
- `app/lib/video_mcp_server.js`：MCP 工具实现
- `app/lib/videopublish.js`：发布队列/多账号/矩阵对齐
- `app/lib/videoaccounts.js`：账号快照/按平台切换/登录态识别
- `app/lib/accountpicker.js`：Windows 多选/单选弹窗
- `app/flows/*.video.publish.json`：各平台发布流程
- `app/docs/video-publish.md`：完整命令与平台状态
