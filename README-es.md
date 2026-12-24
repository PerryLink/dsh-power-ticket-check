# dsh-power-ticket-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,539** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-ticket-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-power-ticket-check` es un plugin de verificación sin conexión para DeepSeek Harness (DSH) que revisa permisos de trabajo eléctrico según la norma GB 26860—2011 (*Código de Seguridad de la Industria Eléctrica — Parte Eléctrica de Centrales y Subestaciones*). A partir de registros JSON/YAML de clave-valor plano, valida tipos de permiso, cronología emisión-permiso-cierre, marcas de tiempo de prórroga, medidas técnicas obligatorias del Capítulo 6 y procedimientos de permiso, con reglas locales opcionales para campos obligatorios y roles mutuamente excluyentes.

> **Aviso de normas y alcance**: Las reglas integradas siguen GB 26860—2011. Según el prefacio de la norma, el Capítulo 5 y la cláusula 7.3.4 son recomendados y el resto obligatorios; en consecuencia, solo `PT-006` (las cinco medidas de seguridad de la cláusula 6.1.1 del Capítulo 6) tiene nivel `error`, y el resto son `warn` o `info`. Se excluyen intencionadamente prácticas sin respaldo normativo («envío el día anterior», «tope de prórrogas» o «permisos de emergencia») y no se cita DL/T 408—2023 al no disponerse de su texto literal. Los hallazgos apoyan la revisión documental y nunca sustituyen la verificación de seguridad en campo ni la autoridad de firma.

![dsh-power-ticket-check tool card screenshot](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/PT-001-unsafe.json`) en el chat o ejecuta el script local de verificación:

```bash
node samples/quickstart/run.mjs --json
```

Salida esperada: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![Quickstart verification output](docs/assets/quickstart.png)

## Capacidades principales

- **Medidas técnicas obligatorias de seguridad (`PT-006`)**: verifica las cinco medidas de la cláusula 6.1.1 del Capítulo 6: desenergización, comprobación de tensión, puesta a tierra, señales de advertencia y barreras (única regla `error`).
- **Tipo de permiso y procedimientos (`PT-002`, `PT-007`)**: coteja tipos de permiso con palabras clave de naturaleza del trabajo y comprueba los tres pasos de permiso (revisión en sitio, identificación de partes energizadas y doble firma).
- **Cronología y prórrogas (`PT-003`, `PT-004`)**: valida el orden emisión → permiso → cierre, comprueba que las prórrogas avancen y no precedan al permiso, y admite límites opcionales de antelación y duración máxima.
- **Extensiones específicas de cada empresa (`PT-001`, `PT-005`)**: admite `requiredFields` y `exclusiveRolePairs` locales (como emisor frente a autorizador) mediante reglas personalizadas.

## Cómo funciona

El plugin lee un permiso de trabajo JSON/YAML plano (o un objeto `material` en línea) en modo local de solo lectura, carga `rules/power-ticket-check.yaml` (`v2026.1`) o un paquete personalizado, evalúa determinísticamente las 7 reglas y devuelve los problemas clasificados y conteos de omisión a la tarjeta de herramienta de DSH.

![dsh-power-ticket-check workflow diagram](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura en DeepSeek Harness y muestra los hallazgos estructurados en la tarjeta:

| Herramienta | Entrada obligatoria | Resumen de salida |
|---|---|---|
| `power_ticket_check` | `file` (ruta local JSON/YAML) o `material` (objeto clave-valor plano) | `issueCount`, desglose por severidad (`error` / `warn` / `info`), hallazgos y `skippedCount` |

La documentación completa de parámetros y el catálogo de 7 reglas están en [docs/configuration.md](docs/configuration.md).

## Configuración

Las comprobaciones principales funcionan de inmediato. Configura `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (predeterminado `120000` ms) para activar campos obligatorios locales (`PT-001`) o exclusiones de roles (`PT-005`):

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

Consulta [docs/configuration.md](docs/configuration.md) para todas las opciones y ejemplos YAML personalizados.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: declara `network: false`, `writes: []` y `external: []`: sin integración con sistemas en producción, sin tráfico saliente y sin modificaciones de archivos.
- **Límite de alcance**: inspecciona solo campos estructurados y marcas de tiempo; no verifica aislamiento físico, estado de puesta a tierra ni certificaciones del personal.
- **Sin citas de DL/T 408—2023**: las cláusulas exclusivas de DL/T 408—2023 se omiten porque no se incluye su texto completo; añade reglas propias vía `rulesFile` si lo requieres.
- **Política de seguridad**: informa vulnerabilidades mediante [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en ejecución)

## Extensiones y uso avanzado

- **Perfiles de seguridad por empresa**: rellena `requiredFields` en `PT-001`, `exclusiveRolePairs` en `PT-005` y `minMinutesBeforeWork`/`maxDurationHours` en `PT-003` dentro de un YAML personalizado.
- **Cribado previo por lotes**: exporta borradores de permisos como JSON y ejecuta `power_ticket_check` para detectar medidas de seguridad faltantes antes del despacho a campo.
- **Solución de problemas**: consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para mapeo de campos y análisis de marcas de tiempo.

## FAQ

**¿Por qué `PT-006` es la única regla de nivel `error`?**
Según el prefacio de GB 26860—2011, el Capítulo 5 y la cláusula 7.3.4 son recomendados mientras el resto son obligatorios. `PT-006` corresponde directamente a la cláusula obligatoria 6.1.1 del Capítulo 6, por lo que solo ella emite `error`.

**¿Por qué `PT-001` y `PT-005` se omiten por defecto?**
Los nombres de campo y reglas de separación de roles varían entre centrales y operadores de red; dejar `requiredFields` y `exclusiveRolePairs` vacíos evita falsos positivos hasta configurarlos.

**¿El plugin exige entrega el día anterior o límite de número de prórrogas?**
No. Esas reglas carecen de respaldo literal en GB 26860—2011 y se omiten intencionadamente; añádelas vía `rulesFile` si tu organización las aplica internamente.

## Ecosistema e interoperabilidad

`dsh-power-ticket-check` forma parte de la familia de plugins PerryLink DeepSeek Harness y complementa `dsh-power-loss-split`, `dsh-emergency-plan` y `dsh-hidden-risk-map`. Consulta los 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Instala dependencias, compila y ejecuta la suite completa de verificación:

```bash
pnpm install
pnpm run build
pnpm run check
```

El historial de versiones se encuentra en [CHANGELOG.md](CHANGELOG.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
