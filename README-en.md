# dsh-power-ticket-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,539** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-ticket-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-power-ticket-check` is an offline verification plugin for DeepSeek Harness (DSH) that checks electrical work tickets against GB 26860—2011 (*Safety Code of Electric Power Industry — Electric Part of Power Plants and Transformer Substations*). Accepting flat key-value JSON/YAML ticket records, it validates ticket types, issuance-permit-closure chronology, extension timestamps, Chapter 6 mandatory safety measures, and permit procedures, with optional local rules for required fields and mutually exclusive roles.

> **Standards & Boundary Notice**: Built-in rules follow GB 26860—2011. Per the standard's foreword, Chapter 5 and Clause 7.3.4 are recommended while the remaining clauses are mandatory; accordingly, only `PT-006` (Chapter 6 Clause 6.1.1 five safety measures) is set to `error`, and all other rules are `warn` or `info`. Unsupported conventions such as "day-before submission," "extension count/duration caps," and "emergency repair tickets" are intentionally excluded, and DL/T 408—2023 is not cited because its verbatim text is unavailable. Findings assist desk review only and never replace on-site safety verification or sign-off authority.

![dsh-power-ticket-check tool card screenshot](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PT-001-unsafe.json`)*


2. Run the bundled sample (`samples/quickstart/input/PT-001-unsafe.json`) via chat, or execute the local verification script:

```bash
node samples/quickstart/run.mjs --json
```

Expected output: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

**First-run chat prompt:** *"Run `power_ticket_check` on `samples/quickstart/input/PT-001-unsafe.json` to audit the five mandatory safety measures and permit chronology."*

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Mandatory Technical Safety Measures (`PT-006`)**: Verifies all five Chapter 6 Clause 6.1.1 measures—de-energization, voltage testing, grounding, warning signs, and barriers (the sole `error` rule).
- **Ticket Type & Permit Procedures (`PT-002`, `PT-007`)**: Matches ticket kinds against work-nature keywords and checks the three permit steps (on-site review, live-part identification, and dual signatures).
- **Chronology & Extension Checks (`PT-003`, `PT-004`)**: Validates issuance → permit → closure ordering, verifies extensions move forward and never precede permit time, and supports optional lead-time and max-duration bounds.
- **Utility-Specific Extensions (`PT-001`, `PT-005`)**: Supports local `requiredFields` and `exclusiveRolePairs` (such as issuer vs. permitter) via custom rules.

## How It Works

The plugin reads a flat key-value JSON/YAML work ticket (or inline `material` object) in offline read-only mode, loads `rules/power-ticket-check.yaml` (`v2026.1`) or a custom rule pack, evaluates all 7 rules deterministically, and returns graded issues and skip counts to the DSH tool card.

![dsh-power-ticket-check workflow diagram](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness and displays structured findings in the tool card:

| Tool | Required Input | Output Summary |
|---|---|---|
| `power_ticket_check` | Either `file` (local JSON/YAML path) or `material` (flat key-value object) | `issueCount`, severity breakdown (`error` / `warn` / `info`), findings, and `skippedCount` |

Full parameter documentation and the 7-rule catalog are available in [docs/configuration.md](docs/configuration.md).

## Configuration

Core ticket-type, chronology, extension, safety-measure, and permit checks work out of the box. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms) to enable utility-specific required fields (`PT-001`) or role exclusions (`PT-005`):

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

See [docs/configuration.md](docs/configuration.md) for all options and custom YAML examples.

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no integration with live ticket systems, no outbound network traffic, and no file modifications.
- **Scope Boundary**: Inspects structured ticket fields and timestamps only; does not verify physical isolation, grounding state, or personnel certification.
- **No DL/T 408—2023 Citations**: Clauses unique to DL/T 408—2023 are omitted because its full text is not bundled; add site-specific rules via `rulesFile` if required.
- **Security Policy**: Report vulnerabilities via [SECURITY.md](SECURITY.md).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **Utility Safety Profiles**: Populate `requiredFields` in `PT-001`, `exclusiveRolePairs` in `PT-005`, and `minMinutesBeforeWork`/`maxDurationHours` in `PT-003` inside a custom YAML pack.
- **Pre-Issuance Batch Screening**: Export draft work tickets as JSON and run `power_ticket_check` to catch missing Chapter 6 safety measures before field dispatch.
- **Troubleshooting**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for field mapping and timestamp parsing tips.

## FAQ

**Why is `PT-006` the only `error`-level rule?**
Per the GB 26860—2011 foreword, Chapter 5 and Clause 7.3.4 are recommended while the rest are mandatory. `PT-006` maps directly to mandatory Chapter 6 Clause 6.1.1, so only it emits `error`.

**Why are `PT-001` and `PT-005` skipped by default?**
Field names and role-separation rules vary across power plants and grid operators; leaving `requiredFields` and `exclusiveRolePairs` empty by default prevents false positives until configured.

**Does the plugin enforce day-before ticket submission or extension count limits?**
No. Those rules lack verbatim backing in GB 26860—2011 and are intentionally omitted; add them via a custom `rulesFile` if your organization enforces them internally.

## Ecosystem & Interoperability

`dsh-power-ticket-check` is part of the PerryLink DeepSeek Harness plugin family and complements `dsh-power-loss-split`, `dsh-emergency-plan`, and `dsh-hidden-risk-map`. View all 99 family plugins in [docs/family.md](docs/family.md).

## Development & License

Install dependencies, build, and run the full verification suite:

```bash
pnpm install
pnpm run build
pnpm run check
```

Release history is tracked in [CHANGELOG.md](CHANGELOG.md). Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
