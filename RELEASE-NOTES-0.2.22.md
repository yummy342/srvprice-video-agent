# srvprice-video-agent 0.2.22（2026-12-20）

互动评论与引流能力（`video engage`）：

- 队列模型（`lib/videoengage.js`）：新增 `reply` 动作，支持 `--reply-latest` / `--reply-keyword` / `--reply-comment-id`；job 增加 `approval`（默认 approved，外部引流可 draft）与 `source`（manual/discover）；幂等 key 加入回复目标；`executeJob` 透传 `comment / reply_mode / reply_keyword / reply_comment_id / reply_latest / url`。
- 限速与审批（新增 `lib/engagepolicy.js`）：读取 `engage-policy.json`；缺省每账号每日 comment 10 / reply 15 / like 30、最小间隔 90s、同视频同账号最多 1 条评论、外部引流需审批、文案禁带链接/手机号/微信号/二维码；`tick --live` 执行前检查，超限或未审批保持 pending 并写 `engage-logs/policy-decisions.jsonl`；`needs_login` / `needs_sms` 写入账号冷却（只影响该账号互动任务）。
- 发现与候选（新增 `lib/engagediscover.js`）：`engage discover` 只读抓同类视频写入 `engage-candidates.json`；`candidates approve` 才转成 comment/reply 任务入队（已有同 key draft 会直接转 approved），`reject` 只改状态。
- 扩展动作（`extension/background.js`）：新增 `engage_reply`、`engage_scrape_comments`、`engage_discover`；沿用 `pickVendorTab` 与 `fail_when` 保护。
- 平台 flow：抖音/小红书/B站/快手新增 `.engage.reply.json`、`.engage.comments.json`、`.engage.discover.json`（draft，选择器需实测校准）。视频号网页端评论入口待实测，`weixin-channels` 在 `PLATFORMS` 标 `manual`，CLI 明确拒绝自动互动，不硬造流程。
- 测试：`test/videoengage.test.js`（队列/幂等/回复参数/审批/限速/冷却/候选审批/CLI dry-run）。

说明：本包不含任何账号 cookie / 登录态；账号快照请单独保存，不要随包分发。
