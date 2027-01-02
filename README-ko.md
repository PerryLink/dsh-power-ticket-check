# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-power-ticket-check`은 GB 26860—2011에 따라 전기 작업표(플랫 키-값 JSON/YAML)를 오프라인 검증하는 DeepSeek Harness(DSH) 플러그인입니다. 작업표 종류와 작업 성격 일치 여부, 발행—허가—종결 시계열, 연장 시각의 합리성, 제6장 필수 안전기술조치 및 허가 절차 구비 여부를 점검하며 기관 규정에 맞춘 필수 항목과 겸직 금지 역할 쌍 확장을 지원합니다.

> **기준 및 경계 안내**: 내장 규칙은 GB 26860—2011에 근거합니다. 표준 서문에 따라 제5장과 7.3.4조는 권장 조항, 나머지는 강제 조항이므로 제6장 6.1.1 다섯 가지 안전기술조치에 해당하는 `PT-006`만 `error`로 설정하고 나머지는 `warn` 또는 `info`로 둡니다. 표준 근거가 없는 관행 및 원문 미확보 상태인 DL/T 408—2023은 인용하지 않습니다. 결과는 서류 자가 점검 보조용이며 현장 안전 허가 및 서명 책임을 대체하지 않습니다.

![dsh-power-ticket-check 도구 카드](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### 설치 후 바로 해볼 첫 질문

> 내장 샘플로 이 검사를 실행해서 발견된 이슈 개수와 심각도를 알려줘.

*(내장 샘플: `samples/quickstart/input/PT-001-unsafe.json`)*

2. 대화에서 샘플(`samples/quickstart/input/PT-001-unsafe.json`)을 실행하거나 로컬 스크립트로 JSON 보고서를 확인합니다:

```bash
node samples/quickstart/run.mjs --json
```

예상 출력: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **필수 안전기술조치 점검(`PT-006`)**: 정전, 검전, 접지선 설치, 표지판 부착, 방호울타리 설치 등 제6장 6.1.1 다섯 가지 강제 조치(유일한 `error` 규칙)를 검증합니다.
- **표종 및 허가 절차 확인(`PT-002`, `PT-007`)**: 작업표 종류와 작업 성격 키워드 일치 및 현장 확인·충전부 명시·쌍방 서명 절차를 확인합니다.
- **시계열 및 연장 검증(`PT-003`, `PT-004`)**: 발행 → 허가 → 종결 순서와 연장 시각의 순방향성 및 허가 시각 선행 금지를 검증합니다.
- **기관 규정 확장(`PT-001`, `PT-005`)**: 사용자 정의 규칙에서 `requiredFields`와 `exclusiveRolePairs`를 구성할 수 있습니다.

## 작동 방식

플랫 키-값 JSON/YAML 작업표(또는 인라인 `material` 객체)를 오프라인 읽기 전용으로 읽고 `rules/power-ticket-check.yaml`(`v2026.1`) 또는 사용자 정의 규칙 팩으로 7개 규칙을 평가해 DSH 도구 카드로 반환합니다.

![dsh-power-ticket-check 워크플로](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개를 등록합니다:

| 도구명 | 필수 입력 | 출력 요약 |
|---|---|---|
| `power_ticket_check` | `file`(로컬 JSON/YAML 경로) 또는 `material`(플랫 키-값 객체) 중 택1 | `issueCount`, 심각도 통계(`error` / `warn` / `info`), 상세 내역 및 `skippedCount` |

전체 파라미터와 7개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

핵심 표종·시계열·연장·안전조치·허가 절차 점검은 기본으로 동작합니다. `PT-001` 또는 `PT-005`를 활성화하려면 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000` ms)를 설정하세요:

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

모든 옵션과 예시는 [docs/configuration.md](docs/configuration.md)에 정리되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`을 선언하며 외부 연동이나 파일 수정을 하지 않습니다.
- **적용 범위 경계**: 구조화된 필드와 시간 논리만 점검하며 현장 검전·접지 확인이나 자격 심사를 대체하지 않습니다.
- **DL/T 408—2023 미포함**: 원문을 포함하지 않으므로 고유 조항이 필요하면 `rulesFile`로 추가하세요.
- **보안 제보**: 취약점 신고는 [SECURITY.md](SECURITY.md)를 따릅니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux (순수 ESM, 런타임 외부 의존성 없음)

## 확장 및 고급 활용

- **기관 안전 프로파일**: 사용자 정의 `rulesFile`에 `PT-001`의 `requiredFields`, `PT-005`의 `exclusiveRolePairs`, `PT-003`의 `minMinutesBeforeWork`/`maxDurationHours`를 설정할 수 있습니다.
- **발행 전 일괄 사전 점검**: 초안 작업표를 JSON으로 내보낸 뒤 `power_ticket_check`로 `error` 항목을 사전 차단합니다.
- **문제 해결**: 필드 매핑과 날짜 형식 안내는 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 참고하세요.

## FAQ

**왜 7개 규칙 중 `PT-006`만 `error` 수준인가요?**
GB 26860—2011 서문에 따라 제5장과 7.3.4조는 권장 조항이고 나머지는 강제 조항이므로, 제6장 6.1.1에 대응하는 `PT-006`만 `error`로 지정했습니다.

**왜 `PT-001`과 `PT-005`는 기본적으로 건너뛰나요?**
발전·배전 기관마다 필수 항목명과 겸직 금지 역할 기준이 달라 오탐을 방지하기 위해 기본값을 비워 두었습니다.

**전일 제출이나 연장 횟수 상한도 검사하나요?**
아니요. GB 26860—2011 원문 근거가 없어 기본 내장하지 않았으며, 기관 내부 규정이 있다면 `rulesFile`로 확장할 수 있습니다.

## 생태계 및 상호운용성

`dsh-power-ticket-check`은 PerryLink의 DeepSeek Harness 플러그인 패밀리에 속하며 `dsh-power-loss-split`, `dsh-emergency-plan`, `dsh-hidden-risk-map`과 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

저장소 루트에서 설치, 빌드 및 전체 검증을 실행합니다:

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md)에 있으며, [Apache-2.0](LICENSE) 라이선스를 따릅니다.
