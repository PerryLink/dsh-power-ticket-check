# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-power-ticket-check` ist ein Offline-Prüfplugin für DeepSeek Harness (DSH), das elektrische Arbeitserlaubnisscheine (flache Key-Value-JSON/YAML-Daten) gegen GB 26860—2011 prüft. Es validiert Scheintyp, Ausstellung–Freigabe–Abschluss-Chronologie, Verlängerungen, die fünf zwingenden Sicherheitsmaßnahmen aus Kapitel 6 sowie Freigabeverfahren und unterstützt optionale interne Regeln für Pflichtfelder und getrennte Rollen.

> **Norm- und Abgrenzungshinweis**: Die integrierten Regeln folgen GB 26860—2011. Gemäß Vorwort sind Kapitel 5 und Abschnitt 7.3.4 Empfehlungen und der Rest verbindlich; daher meldet nur `PT-006` (fünf Maßnahmen aus Abschnitt 6.1.1) `error`, alle übrigen Regeln melden `warn` oder `info`. Unbelegte Gepflogenheiten sowie Zitate aus DL/T 408—2023 (Volltext nicht enthalten) sind ausgeschlossen. Befunde unterstützen die Dokumentenprüfung und ersetzen niemals die Sicherheitsfreigabe vor Ort.

![dsh-power-ticket-check Werkzeugkarte](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### Direkt nach der Installation ausprobieren

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/PT-001-unsafe.json`)*

2. Das Beispiel (`samples/quickstart/input/PT-001-unsafe.json`) im Chat oder per lokalem JSON-Skript ausführen:

```bash
node samples/quickstart/run.mjs --json
```

Erwartete Ausgabe: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![Schnellstart-Ergebnis](docs/assets/quickstart.png)

## Kernfunktionen

- **Verbindliche Sicherheitsmaßnahmen (`PT-006`)**: Prüft Freischalten, Spannungsfreiheit feststellen, Erden, Hinweisschilder und Abschrankungen (Abschnitt 6.1.1, einzige `error`-Regel).
- **Scheintyp & Freigabeverfahren (`PT-002`, `PT-007`)**: Prüft Scheintyp gegen Tätigkeitsart sowie Vor-Ort-Prüfung, Kennzeichnung unter Spannung stehender Teile und Doppelunterschrift.
- **Chronologie & Verlängerungen (`PT-003`, `PT-004`)**: Validiert Ausstellung → Freigabe → Abschluss und vorwärts gerichtete Verlängerungen nicht vor Freigabezeit.
- **Betreiber-Erweiterungen (`PT-001`, `PT-005`)**: Unterstützt `requiredFields` und `exclusiveRolePairs` über eine eigene `rulesFile`.

## Funktionsweise

Das Plugin liest einen flachen Key-Value-JSON/YAML-Arbeitserlaubnisschein (oder ein Inline-`material`-Objekt) offline und schreibgeschützt ein, wertet `rules/power-ticket-check.yaml` (`v2026.1`) oder ein eigenes Regelpaket mit 7 Regeln aus und liefert das Ergebnis an die DSH-Werkzeugkarte.

![dsh-power-ticket-check Ablaufdiagramm](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

Das Plugin registriert 1 Nur-Lese-Werkzeug in DeepSeek Harness:

| Werkzeug | Erforderliche Eingabe | Ausgabekurzfassung |
|---|---|---|
| `power_ticket_check` | `file` (lokaler JSON/YAML-Pfad) oder `material` (flaches Key-Value-Objekt) | `issueCount`, Schweregrade (`error` / `warn` / `info`), Befunde und `skippedCount` |

Alle Parameter und 7 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Die Kernprüfungen funktionieren direkt ohne Konfiguration. Nutzen Sie `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms), um `PT-001` oder `PT-005` zu aktivieren:

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

Alle Optionen und Beispiele finden sich in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & Nur-Lese**: Deklariert `network: false`, `writes: []` und `external: []`—kein Netzwerkverkehr, keine Dateischreibvorgänge.
- **Prüfgrenzen**: Prüft nur strukturierte Felder und Zeitstempel; ersetzt keine physische Trennung, Erdungsprüfung oder Qualifikationskontrolle.
- **Keine DL/T 408—2023-Zitate**: Spezifische Klauseln sind nicht enthalten und können bei Bedarf über `rulesFile` ergänzt werden.
- **Sicherheitsrichtlinie**: Schwachstellen bitte über [SECURITY.md](SECURITY.md) melden.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, keine Laufzeitabhängigkeiten)

## Erweiterungen & fortgeschrittene Nutzung

- **Betreiber-Sicherheitsprofile**: Hinterlegen Sie `requiredFields` (`PT-001`), `exclusiveRolePairs` (`PT-005`) und `minMinutesBeforeWork`/`maxDurationHours` (`PT-003`) in einer eigenen YAML-Datei.
- **Vorab-Stapelprüfung**: Entwürfe als JSON exportieren und mit `power_ticket_check` vor Ausgabe auf fehlende Kapitel-6-Maßnahmen prüfen.
- **Fehlerbehebung**: Tipps zu Feldzuordnung und Zeitformaten in [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Warum ist `PT-006` die einzige `error`-Regel?**
Laut Vorwort von GB 26860—2011 sind Kapitel 5 und 7.3.4 Empfehlungen und der Rest verbindlich; `PT-006` entspricht unmittelbar dem verbindlichen Abschnitt 6.1.1.

**Warum werden `PT-001` und `PT-005` standardmäßig übersprungen?**
Pflichtfeldnamen und Rollentrennungsregeln unterscheiden sich je Betreiber; leere Standardwerte verhindern Fehlalarme.

**Prüft das Plugin Vortagsabgabe oder maximale Verlängerungszahl?**
Nein. Diese Regeln haben keine wörtliche Grundlage in GB 26860—2011 und können bei Bedarf über `rulesFile` ergänzt werden.

## Ökosystem & Interoperabilität

`dsh-power-ticket-check` gehört zur PerryLink-Pluginfamilie für DeepSeek Harness und ergänzt `dsh-power-loss-split`, `dsh-emergency-plan` und `dsh-hidden-risk-map`. Übersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

Abhängigkeiten installieren, bauen und die vollständige Prüfung ausführen:

```bash
pnpm install
pnpm run build
pnpm run check
```

Änderungshistorie in [CHANGELOG.md](CHANGELOG.md). Lizenziert unter [Apache-2.0](LICENSE).
