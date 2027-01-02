# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-power-ticket-check` é um plugin offline de verificação para DeepSeek Harness (DSH) que audita ordens/permissões de trabalho elétrico (JSON/YAML chave-valor plano) segundo a GB 26860—2011. Ele verifica o tipo de ordem, a cronologia emissão–permissão–encerramento, prorrogações, as cinco medidas técnicas obrigatórias do Capítulo 6 e os trâmites de permissão, com suporte a regras locais de campos obrigatórios e papéis mutuamente exclusivos.

> **Aviso de normas e limites**: As regras embutidas seguem a GB 26860—2011. Conforme o prefácio da norma, o Capítulo 5 e a cláusula 7.3.4 são recomendados e o restante obrigatório; assim, apenas `PT-006` (cinco medidas da cláusula 6.1.1) emite `error`, enquanto as demais emitem `warn` ou `info`. Convenções sem respaldo normativo e citações à DL/T 408—2023 (sem texto literal) são excluídas. Os achados auxiliam a revisão documental e nunca substituem a liberação de segurança em campo.

![Cartão da ferramenta dsh-power-ticket-check](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### Experimente logo após instalar

> Execute esta verificação no exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.

*(Exemplo incluído: `samples/quickstart/input/PT-001-unsafe.json`)*

2. Execute o exemplo (`samples/quickstart/input/PT-001-unsafe.json`) no chat ou rode o script local em JSON:

```bash
node samples/quickstart/run.mjs --json
```

Saída esperada: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![Resultado de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Medidas técnicas obrigatórias (`PT-006`)**: Verifica desenergização, teste de tensão, aterramento, sinalização e barreiras (cláusula 6.1.1, única regra `error`).
- **Tipo de ordem e permissão (`PT-002`, `PT-007`)**: Valida tipo vs. natureza do serviço e os três passos de permissão (inspeção local, indicação de partes energizadas e dupla assinatura).
- **Cronologia e prorrogações (`PT-003`, `PT-004`)**: Confirma emissão → permissão → encerramento e prorrogações progressivas nunca anteriores à permissão.
- **Extensões internas (`PT-001`, `PT-005`)**: Suporta `requiredFields` e `exclusiveRolePairs` via `rulesFile` customizado.

## Como funciona

O plugin lê um registro JSON/YAML chave-valor plano (ou objeto `material` inline) em modo offline somente leitura, avalia `rules/power-ticket-check.yaml` (`v2026.1`) ou um pacote customizado de 7 regras e retorna os resultados ao cartão de ferramentas do DSH.

![Fluxograma dsh-power-ticket-check](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura no DeepSeek Harness:

| Ferramenta | Entrada obrigatória | Resumo de saída |
|---|---|---|
| `power_ticket_check` | `file` (caminho local JSON/YAML) ou `material` (objeto chave-valor plano) | `issueCount`, contagem por severidade (`error` / `warn` / `info`), achados e `skippedCount` |

Documentação completa de parâmetros e das 7 regras em [docs/configuration.md](docs/configuration.md).

## Configuração

As verificações centrais funcionam prontas para uso. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) para ativar `PT-001` ou `PT-005`:

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

Veja todas as opções e exemplos YAML em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []` e `external: []`—sem tráfego externo nem escrita em arquivos.
- **Limite de escopo**: Inspeciona apenas campos estruturados e timestamps; não verifica isolamento físico nem habilitação de pessoal.
- **Sem citações da DL/T 408—2023**: Cláusulas exclusivas não são incluídas por ausência do texto integral; adicione via `rulesFile` se necessário.
- **Política de segurança**: Relate vulnerabilidades em [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS e Linux (ESM puro, zero dependências em runtime)

## Extensões e uso avançado

- **Perfis internos de segurança**: Defina `requiredFields` em `PT-001`, `exclusiveRolePairs` em `PT-005` e `minMinutesBeforeWork`/`maxDurationHours` em `PT-003`.
- **Triagem pré-emissão em lote**: Exporte rascunhos em JSON e execute `power_ticket_check` para barrar falhas do Capítulo 6 antes da liberação.
- **Solução de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para mapeamento de campos e datas.

## Perguntas frequentes

**Por que `PT-006` é a única regra `error`?**
Segundo o prefácio da GB 26860—2011, o Capítulo 5 e a cláusula 7.3.4 são recomendados e o restante obrigatório; `PT-006` corresponde diretamente à cláusula 6.1.1.

**Por que `PT-001` e `PT-005` são ignoradas por padrão?**
Nomes de campos obrigatórios e regras de segregação de funções variam entre concessionárias; mantê-las vazias evita falsos positivos.

**O plugin exige entrega no dia anterior ou limite de prorrogações?**
Não. Essas exigências não têm respaldo literal na GB 26860—2011; adicione-as via `rulesFile` se forem regras internas.

## Ecossistema e interoperabilidade

`dsh-power-ticket-check` faz parte da família de plugins DeepSeek Harness da PerryLink e complementa `dsh-power-loss-split`, `dsh-emergency-plan` e `dsh-hidden-risk-map`. Lista completa em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

Instale dependências, compile e execute a suíte completa de verificação:

```bash
pnpm install
pnpm run build
pnpm run check
```

Histórico de versões em [CHANGELOG.md](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).
