# dsh-power-ticket-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,539** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-ticket-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-power-ticket-check` é um plugin de verificação offline para DeepSeek Harness (DSH) que checa ordens de serviço elétrico segundo a norma GB 26860—2011 (*Código de Segurança da Indústria Elétrica — Parte Elétrica de Usinas e Subestações*). Recebendo registros JSON/YAML planos de chave-valor, valida tipos de ordem, cronologia emissão-permissão-encerramento, horários de prorrogação, medidas técnicas obrigatórias do Capítulo 6 e procedimentos de permissão, com regras locais opcionais para campos obrigatórios e papéis mutuamente exclusivos.

> **Aviso de normas e limites**: As regras embutidas seguem a GB 26860—2011. Conforme o prefácio da norma, o Capítulo 5 e a cláusula 7.3.4 são recomendados e o restante obrigatório; portanto, apenas `PT-006` (as cinco medidas de segurança da cláusula 6.1.1 do Capítulo 6) tem nível `error`, enquanto as demais são `warn` ou `info`. Convenções sem respaldo na norma («envio no dia anterior», «limite de prorrogações» ou «ordens de emergência») são excluídas intencionalmente, e a DL/T 408—2023 não é citada por falta de texto literal. Os achados auxiliam a revisão documental e nunca substituem a verificação de segurança em campo nem a assinatura responsável.

![dsh-power-ticket-check tool card screenshot](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

2. Execute o exemplo incluído (`samples/quickstart/input/PT-001-unsafe.json`) no chat ou rode o script local de verificação:

```bash
node samples/quickstart/run.mjs --json
```

Saída esperada: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![Quickstart verification output](docs/assets/quickstart.png)

## Principais recursos

- **Medidas técnicas obrigatórias de segurança (`PT-006`)**: verifica as cinco medidas da cláusula 6.1.1 do Capítulo 6 — desenergização, teste de tensão, aterramento, placas de aviso e barreiras (única regra `error`).
- **Tipo de ordem e procedimentos de permissão (`PT-002`, `PT-007`)**: compara tipos de ordem com palavras-chave da natureza do serviço e verifica as três etapas de permissão (revisão em campo, identificação de partes energizadas e dupla assinatura).
- **Cronologia e prorrogações (`PT-003`, `PT-004`)**: valida a ordem emissão → permissão → encerramento, confirma que prorrogações avançam e não precedem a permissão, e suporta limites opcionais de antecedência e duração máxima.
- **Extensões específicas da concessionária (`PT-001`, `PT-005`)**: suporta `requiredFields` e `exclusiveRolePairs` locais (como emissor vs. autorizador) via regras personalizadas.

## Como funciona

O plugin lê uma ordem de trabalho JSON/YAML plana (ou objeto `material` inline) em modo offline somente leitura, carrega `rules/power-ticket-check.yaml` (`v2026.1`) ou um pacote customizado, avalia deterministicamente as 7 regras e retorna problemas classificados e contagens de omissão no cartão de ferramenta do DSH.

![dsh-power-ticket-check workflow diagram](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura no DeepSeek Harness e exibe achados estruturados no cartão:

| Ferramenta | Entrada obrigatória | Resumo de saída |
|---|---|---|
| `power_ticket_check` | `file` (caminho local JSON/YAML) ou `material` (objeto chave-valor plano) | `issueCount`, contagem por severidade (`error` / `warn` / `info`), achados e `skippedCount` |

Documentação completa de parâmetros e catálogo das 7 regras estão em [docs/configuration.md](docs/configuration.md).

## Configuração

As verificações centrais funcionam de imediato. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) para ativar campos obrigatórios locais (`PT-001`) ou exclusões de papéis (`PT-005`):

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

Veja [docs/configuration.md](docs/configuration.md) para todas as opções e exemplos YAML personalizados.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: declara `network: false`, `writes: []` e `external: []` — sem integração com sistemas ao vivo, sem tráfego de rede e sem alterações de arquivos.
- **Limite de escopo**: inspeciona apenas campos estruturados e horários; não verifica isolamento físico, estado de aterramento nem certificações da equipe.
- **Sem citações da DL/T 408—2023**: cláusulas exclusivas da DL/T 408—2023 são omitidas por falta de texto completo; adicione regras locais via `rulesFile` se necessário.
- **Política de segurança**: relate vulnerabilidades via [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências de execução)

## Extensões e uso avançado

- **Perfis de segurança da concessionária**: preencha `requiredFields` em `PT-001`, `exclusiveRolePairs` em `PT-005` e `minMinutesBeforeWork`/`maxDurationHours` em `PT-003` em um YAML personalizado.
- **Triagem em lote pré-emissão**: exporte rascunhos em JSON e execute `power_ticket_check` para detectar medidas de segurança ausentes antes da liberação em campo.
- **Solução de problemas**: consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para mapeamento de campos e dicas de horários.

## FAQ

**Por que `PT-006` é a única regra de nível `error`?**
Segundo o prefácio da GB 26860—2011, o Capítulo 5 e a cláusula 7.3.4 são recomendados e o restante obrigatório. `PT-006` mapeia diretamente para a cláusula obrigatória 6.1.1 do Capítulo 6, sendo a única a emitir `error`.

**Por que `PT-001` e `PT-005` são ignoradas por padrão?**
Nomes de campos e regras de segregação de funções variam entre usinas e operadoras; manter `requiredFields` e `exclusiveRolePairs` vazios evita falsos positivos antes da configuração.

**O plugin exige entrega no dia anterior ou limite de prorrogações?**
Não. Essas práticas não têm respaldo literal na GB 26860—2011 e foram omitidas intencionalmente; adicione-as via `rulesFile` se sua organização as adotar.

## Ecossistema e interoperabilidade

`dsh-power-ticket-check` faz parte da família de plugins PerryLink DeepSeek Harness e complementa `dsh-power-loss-split`, `dsh-emergency-plan` e `dsh-hidden-risk-map`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Instale dependências, compile e execute a suíte completa de verificação:

```bash
pnpm install
pnpm run build
pnpm run check
```

O histórico de versões está em [CHANGELOG.md](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
