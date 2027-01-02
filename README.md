# dsh-power-ticket-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,539**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-ticket-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-power-ticket-check` 是面向 DeepSeek Harness（DSH）的电力工作票离线核对插件。它依据 GB 26860—2011《电力安全工作规程 发电厂和变电站电气部分》，对结构化工作票数据（扁平键值 JSON / YAML）校验票种与工作性质匹配、签发—许可—终结时序、延期时间合理性、第 6 章强制性安全技术措施及许可手续齐备性，并支持按单位规程扩展必填栏与互斥角色对检查。

> **依据与边界声明**：内置规则依据 GB 26860—2011 编写。按该标准前言规定，第 5 章与 7.3.4 条为推荐性条款、其余为强制性条款，因此全表仅第 6 章 6.1.1 五项安全技术措施对应的 `PT-006` 设为 `error`，其余规则设为 `warn` 或 `info`。插件不采纳无标准依据的「前一日送达」「延期次数或时长上限」「事故应急抢修单」说法；因未取得并行标准 DL/T 408—2023 原文，不引用其条文。核对结果仅作票面自查提示，不替代现场安全许可与签发责任。

![dsh-power-ticket-check 工具卡片截图](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/PT-001-unsafe.json`，零准备直接可测)*


2. 在对话中试跑自带样例（`samples/quickstart/input/PT-001-unsafe.json`），或在仓库根目录执行本地脚本查看 JSON 报告：

```bash
node samples/quickstart/run.mjs --json
```

预期输出 `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`。

**首跑对话示例**：*「用 `power_ticket_check` 核验 `samples/quickstart/input/PT-001-unsafe.json`，检查五项强制性安全技术措施与签发/许可/终结时间顺序。」*

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **强制性安全技术措施核查（`PT-006`）**：校验停电、验电、装设接地线、悬挂标示牌、装设遮栏五项第 6 章强制性安全技术措施（唯一 `error` 规则）。
- **票种与许可手续核对（`PT-002`、`PT-007`）**：核查工作票种与工作性质关键词是否匹配，以及现场复查、指明带电部位、双方签名三项许可手续是否齐备。
- **全流程时间逻辑校验（`PT-003`、`PT-004`）**：验证签发 → 许可 → 终结时间顺序及延期时间向后推延且不早于许可时间，可选启用提前量与总时长上限。
- **单位规程本地化扩展（`PT-001`、`PT-005`）**：支持在自定义规则中配置本单位必填栏（`requiredFields`）及签发人/负责人/许可人互斥角色对（`exclusiveRolePairs`）。

## 工作原理

插件以离线只读方式读取用户提供的扁平键值 JSON/YAML 电力工作票（或内联 `material` 对象），载入 `rules/power-ticket-check.yaml`（`v2026.1`）或自定义规则集，逐条运行 7 项核查逻辑，并将问题清单、强制/推荐分级计数与跳过项返回至 DSH 工具卡片。

![dsh-power-ticket-check 工作流程图](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在对话界面展示分级核对卡片：

| 工具名 | 必填输入 | 输出摘要 |
|---|---|---|
| `power_ticket_check` | `file`（本地 JSON/YAML 路径）或 `material`（扁平键值对象）二选一 | `issueCount`、分级统计（`error` / `warn` / `info`）、问题详情与 `skippedCount` |

完整输入参数与 7 条内置规则说明请参阅 [配置与规则参考](docs/configuration.md)。

## 配置

插件默认开箱即可校验票种、时序、延期、安全技术措施与许可手续。如需启用单位必填栏（`PT-001`）或互斥角色检查（`PT-005`），可在 DSH 插件配置中设置 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

完整配置项与自定义规则示例详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不接入两票系统、不上传运行票据、不改动原始文件。
- **严守标准条款边界**：仅核对票面结构化字段与时间逻辑，不替代现场验电、接地核实与安规考试资格审查。
- **未覆盖 DL/T 408—2023**：因未取得 DL/T 408—2023 逐字正文，相关特有条文需由单位通过 `rulesFile` 自行补充。
- **安全反馈**：安全问题请遵循 [SECURITY.md](SECURITY.md) 披露。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **配置本单位安规口径**：在自定义 `rulesFile` 中填写 `PT-001` 的 `requiredFields`、`PT-005` 的 `exclusiveRolePairs`，以及 `PT-003` 的 `minMinutesBeforeWork`/`maxDurationHours`。
- **与两票流转衔接**：在票面导出 JSON 后批量运行 `power_ticket_check`，将 `error` 项作为发票前拦截提醒。
- **排错指南**：字段映射与日期格式问题见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**为什么 7 条规则中只有 `PT-006` 是 `error` 级别？**
依据 GB 26860—2011 前言，第 5 章与 7.3.4 为推荐性条款、其余为强制性条款；`PT-006` 对应第 6 章 6.1.1 强制性安全技术措施，因此设为 `error`，其余规则设为 `warn` 或 `info`。

**为什么 `PT-001` 和 `PT-005` 默认被跳过？**
不同发供电企业的必填栏位命名与互斥角色口径存在差异，出厂将 `requiredFields` 与 `exclusiveRolePairs` 置空，避免在未对齐本单位规程前产生误报。

**插件会检查「前一日送达」或「延期次数上限」吗？**
不会。这两项说法缺乏 GB 26860—2011 原文依据，插件刻意未予内置；如本单位有内部考核要求，可通过自定义规则扩展。

## 生态与互操作

`dsh-power-ticket-check` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与线损拆分核对（`dsh-power-loss-split`）、应急预案核对（`dsh-emergency-plan`）与隐患排查台账（`dsh-hidden-risk-map`）协同使用。完整 99 个插件列表见 [docs/family.md](docs/family.md)。

## 开发与许可证

在本地仓库执行以下命令进行安装、构建与全量校验：

```bash
pnpm install
pnpm run build
pnpm run check
```

更新记录见 [CHANGELOG.md](CHANGELOG.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
