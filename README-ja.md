# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-power-ticket-check` は、GB 26860—2011 に基づいて電気作業票（フラット Key-Value 形式の JSON/YAML）をオフライン検証する DeepSeek Harness（DSH）プラグインです。票種と作業内容の整合、発行—許可—完了の時系列、延長時刻の妥当性、第 6 章の必須安全技術措置および許可手続きの完備を確認し、事業者独自ルールとして必須項目や兼任禁止ロール対の検査も拡張できます。

> **基準と境界に関する注記**：組み込みルールは GB 26860—2011 に準拠しています。同規格のまえがきに従い、第 5 章および 7.3.4 条は推奨条項、その他は強制条項であるため、第 6 章 6.1.1 の 5 つの必須安全技術措置に対応する `PT-006` のみを `error` とし、残りは `warn` または `info` としています。規格根拠のない「前日提出」「延長回数・時間上限」「緊急復旧票」などの慣行や、原文未取得の DL/T 408—2023 は採用していません。検出結果は机上点検の補助であり、現場の安全許可・承認責任を代替しません。

![dsh-power-ticket-check ツールカード](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### インストール直後に試す一言

> 同梱サンプルでチェックを実行し、検出件数と重大度レベルを教えてください。

*(同梱サンプル：`samples/quickstart/input/PT-001-unsafe.json`)*

2. 同梱サンプル（`samples/quickstart/input/PT-001-unsafe.json`）をチャットで試すか、リポジトリ直下でローカルスクリプトを実行します：

```bash
node samples/quickstart/run.mjs --json
```

期待される出力は `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}` です。

![クイックスタート実行結果](docs/assets/quickstart.png)

## 主な機能

- **必須安全技術措置の検証（`PT-006`）**：停電、検電、接地線装着、標識掲出、防護柵設置の 5 項目（第 6 章 6.1.1、唯一の `error` ルール）を検証します。
- **票種・許可手続きの確認（`PT-002`、`PT-007`）**：作業票種と作業性質キーワードの一致、現場確認・活線部明示・双方署名の 3 手続きを確認します。
- **時系列・延長チェック（`PT-003`、`PT-004`）**：発行 → 許可 → 完了の順序と、延長時刻が前進し許可時刻より前にならないことを検証します。
- **事業者向け拡張（`PT-001`、`PT-005`）**：カスタムルールで `requiredFields` と `exclusiveRolePairs` を設定できます。

## 動作の仕組み

フラット Key-Value 形式の JSON/YAML 作業票（またはインライン `material` オブジェクト）をオフライン読み取り専用で読み込み、`rules/power-ticket-check.yaml`（`v2026.1`）またはカスタムルールに沿って 7 ルールを評価し、結果を DSH ツールカードへ返却します。

![dsh-power-ticket-check ワークフロー図](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録します：

| ツール名 | 必須入力 | 出力概要 |
|---|---|---|
| `power_ticket_check` | `file`（ローカル JSON/YAML パス）または `material`（フラット Key-Value オブジェクト） | `issueCount`、重大度集計（`error` / `warn` / `info`）、指摘詳細、`skippedCount` |

全パラメータと 7 ルール詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

票種・時系列・延長・安全措置・許可手続きは既定のまま動作します。`PT-001` や `PT-005` を有効にするには、`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000` ミリ秒）を設定します：

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []` を宣言し、外部通信やファイル書き込みを行いません。
- **適用範囲の境界**：構造化フィールドと時刻論理のみを検証し、現場の検電・接地状態や有資格者確認は代替しません。
- **DL/T 408—2023 非引用**：本文を同梱しないため、固有条項が必要な場合は `rulesFile` で追加してください。
- **セキュリティ報告**：脆弱性の報告は [SECURITY.md](SECURITY.md) に従ってください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **対応環境**：Windows、macOS、Linux（純粋 ESM、実行時外部依存なし）

## 拡張と応用

- **事業者安全プロファイル**：カスタム `rulesFile` で `PT-001` の `requiredFields`、`PT-005` の `exclusiveRolePairs`、`PT-003` の `minMinutesBeforeWork`/`maxDurationHours` を定義できます。
- **発行前バッチ点検**：作業票を JSON 出力して `power_ticket_check` を実行し、`error` を事前ゲートとして活用できます。
- **トラブルシューティング**：フィールド対応や日時形式は [TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。

## FAQ

**なぜ 7 ルールの中で `PT-006` だけが `error` なのですか？**
GB 26860—2011 のまえがきで第 5 章と 7.3.4 は推奨、その他は強制とされているため、第 6 章 6.1.1 に対応する `PT-006` のみを `error` にしています。

**なぜ `PT-001` と `PT-005` は既定でスキップされるのですか？**
必須項目名や兼任禁止ロールは事業者ごとに異なるため、誤検知を防ぐ目的で初期値を空にしています。

**前日提出や延長回数上限は検査されますか？**
いいえ。GB 26860—2011 に直接の根拠がないため組み込んでいません。必要な場合はカスタム `rulesFile` で追加してください。

## エコシステムと相互運用

`dsh-power-ticket-check` は PerryLink の DeepSeek Harness プラグインファミリーの一員で、`dsh-power-loss-split`、`dsh-emergency-plan`、`dsh-hidden-risk-map` と連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

リポジトリ直下でインストール・ビルド・検証を実行します：

```bash
pnpm install
pnpm run build
pnpm run check
```

更新履歴は [CHANGELOG.md](CHANGELOG.md) をご覧ください。[Apache-2.0](LICENSE) ライセンスで公開されています。
