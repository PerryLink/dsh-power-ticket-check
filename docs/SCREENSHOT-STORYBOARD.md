# `dsh-power-ticket-check` 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场展示与 README 视觉资产补拍（推荐分辨率 `1440×900`，脱敏样例数据）。

## 镜头 1：工具卡片与强制性条款拦截（已有实拍：`docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png`）
- **输入样例**：`samples/quickstart/input/PT-001-unsafe.json`
- **展示重点**：`power_ticket_check` 工具卡片呈现 `issueCount: 2`（`error: 1, warn: 1, info: 0`、`skippedCount: 5`），高亮 `PT-006`（GB 26860—2011 第 6 章五项强制性安全技术措施）的 `error` 告警。

## 镜头 2：快速上手首跑与 JSON 报告（已有实拍：`docs/assets/quickstart.png`）
- **操作步骤**：发送首跑提示词或运行 `node samples/quickstart/run.mjs --json`。
- **展示重点**：直观展示票面时序与安全措施核对结果，以及未配置单位口径时 `PT-001`/`PT-005` 自动跳过的零误报设计。

## 镜头 3：单位安规本地化扩展（可选补拍）
- **操作步骤**：在自定义 `rulesFile` 中补充 `requiredFields` 与 `exclusiveRolePairs`（签发人/负责人/许可人互斥角色对）后复核样例。
- **展示重点**：体现发供电企业按内部安规本地化扩展与纯离线只读（`network: false`）边界。
