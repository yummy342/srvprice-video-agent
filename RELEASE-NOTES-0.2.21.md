# srvprice-video-agent 0.2.21（2026-12-19）

发布流程修复（app/flows/*.video.publish.json）：

- 小红书：正文编辑器改为 `div.ProseMirror[contenteditable="true"]`；发布按钮 `xhs-publish-btn` 点击点 pct_x=0.603 / pct_y=0.5。
- B站：封面流程补齐（添加封面 → 上传 cover.png → 双比例同步改动 → 完成）；创作声明先点下拉「请选择符合您视频内容的创作声明」再选「含AI生成内容」；成功文案兼容「上传成功」。
- 抖音：删除会卡死的 `wait_upload_done`，由 `wait_title` 等表单。
- 快手：上传前等待 `input[type=file]`；删除 `wait_upload_done`；若弹「请在视频上传完成后再点击发布」，点「确 认」后等上传完成再点发布。
- 视频号：`click_publish` 改为 `last:true` 点最后一个同名按钮；短标题不能带中文逗号（用空格替代）。
- 通用：cookie 快照中过期 cookie 会导致导入失败（unknown），导入前先清理 `expires>0 && expires<now`。

说明：本包不含任何账号 cookie / 登录态；账号快照请单独保存，不要随包分发。
