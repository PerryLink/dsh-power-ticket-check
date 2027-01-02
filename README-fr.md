# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Aperçu

`dsh-power-ticket-check` est un plugin de vérification hors ligne pour DeepSeek Harness (DSH) qui contrôle les permis de travail électrique (JSON/YAML clé-valeur plat) selon la norme GB 26860—2011. Il vérifie le type de permis, la chronologie émission–autorisation–clôture, les prolongations, les cinq mesures techniques obligatoires du Chapitre 6 et les procédures d'autorisation, avec règles locales optionnelles pour champs requis et rôles incompatibles.

> **Avis sur les normes et limites** : Les règles intégrées suivent GB 26860—2011. D'après son avant-propos, le Chapitre 5 et la clause 7.3.4 sont recommandés tandis que le reste est obligatoire ; ainsi seule `PT-006` (cinq mesures obligatoires de la clause 6.1.1) émet `error`, les autres émettent `warn` ou `info`. Les pratiques sans base normative et les citations à DL/T 408—2023 (texte intégral indisponible) sont exclues. Les résultats facilitent la revue documentaire sans jamais remplacer la validation sécurité sur site.

![Carte d'outil dsh-power-ticket-check](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### À essayer juste après l'installation

> Lance cette vérification sur l'exemple fourni et indique-moi combien d'anomalies sont détectées et leur niveau de gravité.

*(Exemple fourni : `samples/quickstart/input/PT-001-unsafe.json`)*

2. Testez l'exemple (`samples/quickstart/input/PT-001-unsafe.json`) dans le chat ou via le script local en JSON :

```bash
node samples/quickstart/run.mjs --json
```

Sortie attendue : `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Capacités principales

- **Mesures techniques obligatoires (`PT-006`)** : Vérifie mise hors tension, vérification d'absence de tension, mise à la terre, signalisation et balisage (clause 6.1.1, seule règle `error`).
- **Type de permis et autorisation (`PT-002`, `PT-007`)** : Contrôle l'adéquation type–travaux et les trois étapes d'autorisation (vérification sur site, désignation des parties sous tension, double signature).
- **Chronologie et prolongations (`PT-003`, `PT-004`)** : Vérifie l'ordre émission → autorisation → clôture et l'avancement cohérent des prolongations.
- **Extensions locales (`PT-001`, `PT-005`)** : Prend en charge `requiredFields` et `exclusiveRolePairs` via un `rulesFile` personnalisé.

## Fonctionnement

Le plugin lit un permis JSON/YAML clé-valeur plat (ou un objet `material` en ligne) hors ligne et en lecture seule, évalue `rules/power-ticket-check.yaml` (`v2026.1`) ou un jeu personnalisé de 7 règles et renvoie le bilan dans la carte DSH.

![Diagramme de flux dsh-power-ticket-check](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule dans DeepSeek Harness :

| Outil | Entrée requise | Résumé de sortie |
|---|---|---|
| `power_ticket_check` | `file` (chemin local JSON/YAML) ou `material` (objet clé-valeur plat) | `issueCount`, répartition (`error` / `warn` / `info`), anomalies et `skippedCount` |

Tous les paramètres et les 7 règles sont décrits dans [docs/configuration.md](docs/configuration.md).

## Configuration

Les contrôles principaux fonctionnent immédiatement. Configurez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (`120000` ms par défaut) pour activer `PT-001` ou `PT-005` :

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

Voir [docs/configuration.md](docs/configuration.md) pour toutes les options et exemples YAML.

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : Déclare `network: false`, `writes: []` et `external: []`—aucun trafic réseau ni écriture de fichier.
- **Périmètre** : Vérifie uniquement les champs structurés et horodatages ; ne vérifie pas l'isolement physique ni les habilitations.
- **Sans citation DL/T 408—2023** : Les clauses propres à DL/T 408—2023 ne sont pas intégrées ; ajoutez-les via `rulesFile` si besoin.
- **Sécurité** : Signalez les vulnérabilités via [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et utilisation avancée

- **Profils sécurité d'exploitation** : Renseignez `requiredFields` (`PT-001`), `exclusiveRolePairs` (`PT-005`) et `minMinutesBeforeWork`/`maxDurationHours` (`PT-003`).
- **Contrôle par lots avant émission** : Exportez les brouillons en JSON et lancez `power_ticket_check` pour intercepter les manquements du Chapitre 6.
- **Dépannage** : Consultez [TROUBLESHOOTING.md](TROUBLESHOOTING.md) pour le mappage de champs et les dates.

## FAQ

**Pourquoi `PT-006` est-elle la seule règle `error` ?**
L'avant-propos de GB 26860—2011 classe le Chapitre 5 et la clause 7.3.4 comme recommandés et le reste comme obligatoire ; `PT-006` correspond directement à la clause 6.1.1.

**Pourquoi `PT-001` et `PT-005` sont-elles ignorées par défaut ?**
Les champs obligatoires et règles de séparation de rôles varient selon les exploitants ; les laisser vides évite les faux positifs.

**Le plugin vérifie-t-il la remise la veille ou le nombre maximal de prolongations ?**
Non. Ces règles ne figurent pas dans GB 26860—2011 ; ajoutez-les dans un `rulesFile` si votre organisation les impose.

## Écosystème et interopérabilité

`dsh-power-ticket-check` fait partie de la famille de plugins DeepSeek Harness de PerryLink et complète `dsh-power-loss-split`, `dsh-emergency-plan` et `dsh-hidden-risk-map`. Liste complète dans [docs/family.md](docs/family.md).

## Développement et licence

Installez les dépendances, compilez et exécutez la suite complète :

```bash
pnpm install
pnpm run build
pnpm run check
```

Historique dans [CHANGELOG.md](CHANGELOG.md). Sous licence [Apache-2.0](LICENSE).
