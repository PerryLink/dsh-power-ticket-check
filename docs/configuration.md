# dsh-power-ticket-check 配置与规则参考

本文档汇总 `dsh-power-ticket-check` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/power-ticket-check.yaml`，版本 `v2026.1`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-power-ticket-check` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | 内置 `rules/power-ticket-check.yaml` | 自定义规则集 YAML 文件路径，用于配置单位必填栏、互斥角色或时长限制 |
| `disabledRules` | `string[]` | `[]` | 按规则编号屏蔽不需要执行的规则（如 `["PT-001"]`） |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；非空时优先于 `disabledRules` |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过规则补充单位内部口径说明，原样写入报告 |
| `timeoutMs` | `number` | `120000` | 单次核对执行的超时上限（毫秒） |

## 工具输入参数（`power_ticket_check`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地电力工作票扁平键值文件路径（JSON / YAML） |
| `material` | `object` | 与 `file` 二选一 | 直接传入的电力工作票扁平键值对象 |

## 内置规则清单

> 依据 GB 26860—2011《电力安全工作规程 发电厂和变电站电气部分》编写。依据该标准前言，第 5 章与 7.3.4 为推荐性条款、其余为强制性条款，因此仅第 6 章 6.1.1 对应的 `PT-006` 设为 `error`，其余规则设为 `warn` 或 `info`。本插件不采纳无标准依据的「前一日送达」「延期次数/时长上限」「事故应急抢修单」说法；因未取得 DL/T 408—2023 正文，不引用其条文。

| 规则编号 | 默认级别 | 依据来源 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `PT-001` | `info` | local | 核查单位指定的必填栏位是否齐备 | `requiredFields: []`（出厂留空，默认 `skipped`） |
| `PT-002` | `warn` | direct | 核查工作票种是否属于受控列表并与工作性质关键词匹配 | `ticketKinds`、`kindRules` |
| `PT-003` | `warn` | principle | 核查签发 → 许可 → 终结的时间顺序 | 可选 `minMinutesBeforeWork`、`maxDurationHours` |
| `PT-004` | `warn` | direct | 核查延期时间是否向后推延且不早于许可时间 | 无额外参数 |
| `PT-005` | `warn` | direct | 核查签发人、负责人、许可人等互斥角色不得由同一人兼任 | `exclusiveRolePairs: []`（出厂留空，默认 `skipped`） |
| `PT-006` | `error` | direct | 核查第 6 章 6.1.1 五项强制性安全技术措施（停电、验电、装设接地线、悬挂标示牌、装设遮栏） | 无额外参数（唯一 `error` 规则） |
| `PT-007` | `warn` | direct | 核查三项许可手续（现场复查、指明带电部位、双方签名）是否齐备 | 无额外参数 |

## 自定义规则示例

```yaml
# custom-power-ticket-rules.yaml
rules:
  - id: PT-001
    severity: warn
    params:
      requiredFields:
        - ticketNo
        - issuer
        - workLeader
        - permitter
  - id: PT-005
    severity: error
    params:
      exclusiveRolePairs:
        - [issuer, permitter]
        - [workLeader, permitter]
```
