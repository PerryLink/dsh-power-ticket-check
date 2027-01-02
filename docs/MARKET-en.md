# Power Work Ticket Check (`dsh-power-ticket-check`)

An offline, read-only verification plugin for DeepSeek Harness (DSH) that checks electrical work tickets (flat key-value JSON/YAML) against GB 26860—2011 (*Safety Code of Electric Power Industry — Electric Part of Power Plants and Transformer Substations*), auditing ticket kinds, issuance-permit-closure chronology, extension timestamps, Chapter 6 mandatory safety measures, and permit procedures.

## Core Capabilities

- **Mandatory Technical Safety Measures (`PT-006`)**: Audits the five Chapter 6 Clause 6.1.1 measures—de-energization, voltage testing, grounding, warning signs, and barriers (the sole `error` rule).
- **Ticket Type & Permit Procedures (`PT-002`, `PT-007`)**: Checks ticket kind vs. work-nature keywords and verifies on-site review, live-part identification, and dual signatures.
- **Chronology & Extension Validation (`PT-003`, `PT-004`)**: Confirms issuance → permit → closure ordering and forward-moving extensions not preceding permit time, with optional lead-time and max-duration bounds.
- **Utility-Specific Extensions (`PT-001`, `PT-005`)**: Supports local `requiredFields` and `exclusiveRolePairs` via custom `rulesFile`.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

Run the bundled sample (`samples/quickstart/input/PT-001-unsafe.json`) in chat right after installation:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`; never connects to live ticket systems, uploads data, or modifies local files.
- **GB 26860—2011 Scope**: Per the standard's foreword, only `PT-006` emits `error` while remaining rules emit `warn`/`info`. Unsupported conventions ("day-before submission," "extension count/duration caps," "emergency repair tickets") and uncited DL/T 408—2023 text are excluded. Findings assist desk review only and never replace on-site safety sign-off.
