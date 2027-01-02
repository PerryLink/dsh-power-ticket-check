# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-power-ticket-check` 是面向 DeepSeek Harness（DSH）的電力工作票離線核對外掛。本外掛依據 GB 26860—2011《電力安全工作規程 發電廠和變電站電氣部分》，對結構化工作票資料（扁平鍵值 JSON / YAML）檢核票種與工作性質匹配、簽發—許可—終結時序、延期時間合理性、第 6 章強制性安全技術措施及許可手續齊備性，並支援依單位規程擴充必填欄與互斥角色對檢查。

> **依據與邊界聲明**：內建規則依據 GB 26860—2011 編寫。依該標準前言規定，第 5 章與 7.3.4 條為推薦性條款、其餘為強制性條款，因此全表僅第 6 章 6.1.1 五項安全技術措施對應的 `PT-006` 設為 `error`，其餘規則設為 `warn` 或 `info`。外掛不採納無標準依據的「前一日送達」「延期次數或時長上限」「事故應急搶修單」說法；因未取得並行標準 DL/T 408—2023 原文，不引用其條文。核對結果僅作票面自查提示，不替代現場安全許可與簽發責任。

![dsh-power-ticket-check 工具卡片截圖](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### 裝完後第一句試試

> 用內建範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(內建範例路徑：`samples/quickstart/input/PT-001-unsafe.json`，零準備直接可測)*

2. 在對話中試跑內建範例（`samples/quickstart/input/PT-001-unsafe.json`），或在儲存庫根目錄執行本機腳本查看 JSON 報告：

```bash
node samples/quickstart/run.mjs --json
```

預期輸出 `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **強制性安全技術措施核查（`PT-006`）**：檢核停電、驗電、裝設接地線、懸掛標示牌、裝設遮欄五項第 6 章強制性安全技術措施（唯一 `error` 規則）。
- **票種與許可手續核對（`PT-002`、`PT-007`）**：核查工作票種與工作性質關鍵字是否匹配，以及現場複查、指明帶電部位、雙方簽名三項許可手續是否齊備。
- **全流程時間邏輯檢核（`PT-003`、`PT-004`）**：驗證簽發 → 許可 → 終結時間順序及延期時間向後推延且不早於許可時間，可選啟用提前量與總時長上限。
- **單位規程本機化擴充（`PT-001`、`PT-005`）**：支援在自訂規則中設定本單位必填欄（`requiredFields`）及簽發人／負責人／許可人互斥角色對（`exclusiveRolePairs`）。

## 工作原理

外掛以離線唯讀方式讀取使用者提供的扁平鍵值 JSON/YAML 電力工作票（或內聯 `material` 物件），載入 `rules/power-ticket-check.yaml`（`v2026.1`）或自訂規則集，逐條執行 7 項核查邏輯，並將問題清單、強制／推薦分級計數與跳過項回傳至 DSH 工具卡片。

![dsh-power-ticket-check 工作流程圖](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，並在對話介面展示分級核對卡片：

| 工具名 | 必填輸入 | 輸出摘要 |
|---|---|---|
| `power_ticket_check` | `file`（本機 JSON/YAML 路徑）或 `material`（扁平鍵值物件）二選一 | `issueCount`、分級統計（`error` / `warn` / `info`）、問題詳情與 `skippedCount` |

完整輸入參數與 7 條內建規則說明請參閱 [docs/configuration.md](docs/configuration.md)。

## 設定

外掛預設開箱即可檢核票種、時序、延期、安全技術措施與許可手續。如需啟用單位必填欄（`PT-001`）或互斥角色檢查（`PT-005`），可在 DSH 外掛設定中設定 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（預設 `120000` 毫秒）：

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

完整設定項與自訂規則範例詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線零外聯**：`network: false`、`writes: []`、`external: []`，不接入兩票系統、不上傳運行票據、不改動原始檔案。
- **嚴守標準條款邊界**：僅核對票面結構化欄位與時間邏輯，不替代現場驗電、接地核實與安規資格審查。
- **未涵蓋 DL/T 408—2023**：因未取得 DL/T 408—2023 逐字正文，相關特有條文需由單位透過 `rulesFile` 自行補充。
- **安全回報**：安全問題請遵循 [SECURITY.md](SECURITY.md) 揭露。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部相依）

## 擴充與進階

- **設定本單位安規口徑**：在自訂 `rulesFile` 中填寫 `PT-001` 的 `requiredFields`、`PT-005` 的 `exclusiveRolePairs`，以及 `PT-003` 的 `minMinutesBeforeWork`/`maxDurationHours`。
- **與兩票流轉銜接**：在票面匯出 JSON 後批次執行 `power_ticket_check`，將 `error` 項作為開票前攔截提醒。
- **排錯指南**：欄位對應與日期格式問題見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**為何 7 條規則中只有 `PT-006` 是 `error` 級別？**
依據 GB 26860—2011 前言，第 5 章與 7.3.4 為推薦性條款、其餘為強制性條款；`PT-006` 對應第 6 章 6.1.1 強制性安全技術措施，因此設為 `error`，其餘規則設為 `warn` 或 `info`。

**為何 `PT-001` 和 `PT-005` 預設被跳過？**
不同發供電企業的必填欄位命名與互斥角色口徑存在差異，出廠將 `requiredFields` 與 `exclusiveRolePairs` 置空，避免在未對齊本單位規程前產生誤報。

**外掛會檢查「前一日送達」或「延期次數上限」嗎？**
不會。這兩項說法缺乏 GB 26860—2011 原文依據，外掛刻意未予內建；如本單位有內部考核要求，可透過自訂規則擴充。

## 生態與互操作

`dsh-power-ticket-check` 屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與線損拆分核對（`dsh-power-loss-split`）、應急預案核對（`dsh-emergency-plan`）與隱患排查台帳（`dsh-hidden-risk-map`）協同使用。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

在本機儲存庫執行以下命令進行安裝、建置與全量驗證：

```bash
pnpm install
pnpm run build
pnpm run check
```

更新紀錄見 [CHANGELOG.md](CHANGELOG.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
