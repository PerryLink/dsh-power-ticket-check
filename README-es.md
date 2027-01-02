# dsh-power-ticket-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-power-ticket-check` es un plugin de verificación sin conexión para DeepSeek Harness (DSH) que audita permisos de trabajo eléctricos (JSON/YAML clave-valor plano) conforme a GB 26860—2011. Valida el tipo de permiso, la cronología emisión–permiso–cierre, las prórrogas, las medidas técnicas de seguridad obligatorias del Capítulo 6 y los trámites de permiso, admitiendo reglas locales opcionales para campos obligatorios y roles incompatibles.

> **Aviso de normas y alcance**: Las reglas integradas siguen GB 26860—2011. Según su prefacio, el Capítulo 5 y la cláusula 7.3.4 son recomendados mientras que el resto es obligatorio; por ello solo `PT-006` (cinco medidas obligatorias de la cláusula 6.1.1) emite `error`, y el resto emite `warn` o `info`. Se excluyen prácticas sin respaldo normativo y citas de DL/T 408—2023 al no disponerse de su texto literal. Los resultados apoyan la revisión documental y nunca sustituyen la autorización de seguridad en campo.

![Tarjeta de herramienta dsh-power-ticket-check](docs/assets/dsh-power-ticket-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el plugin en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-power-ticket-check
```

### Prueba esto primero tras instalar

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas encontró y de qué gravedad son.

*(Ejemplo incluido: `samples/quickstart/input/PT-001-unsafe.json`)*

2. Ejecuta el ejemplo (`samples/quickstart/input/PT-001-unsafe.json`) en el chat o mediante el script local en JSON:

```bash
node samples/quickstart/run.mjs --json
```

Salida esperada: `{"tool":"power_ticket_check","issueCount":2,"summary":{"error":1,"warn":1,"info":0},"skippedCount":5}`.

![Resultado de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Medidas técnicas obligatorias (`PT-006`)**: Verifica desenergización, prueba de tensión, puesta a tierra, señalización y barreras (cláusula 6.1.1, única regla `error`).
- **Tipo de permiso y trámites (`PT-002`, `PT-007`)**: Comprueba correspondencia tipo–trabajo y los tres pasos de permiso (inspección en sitio, identificación de partes energizadas y doble firma).
- **Cronología y prórrogas (`PT-003`, `PT-004`)**: Valida emisión → permiso → cierre y que las prórrogas avancen sin preceder al permiso.
- **Extensiones internas (`PT-001`, `PT-005`)**: Soporta `requiredFields` y `exclusiveRolePairs` mediante un `rulesFile` personalizado.

## Cómo funciona

El plugin lee un permiso de trabajo JSON/YAML clave-valor plano (o un objeto `material` en línea) sin conexión y en solo lectura, evalúa `rules/power-ticket-check.yaml` (`v2026.1`) o un paquete personalizado de 7 reglas y devuelve los hallazgos a la tarjeta DSH.

![Diagrama de flujo dsh-power-ticket-check](docs/assets/dsh-power-ticket-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura en DeepSeek Harness:

| Herramienta | Entrada obligatoria | Resumen de salida |
|---|---|---|
| `power_ticket_check` | `file` (ruta local JSON/YAML) o `material` (objeto clave-valor plano) | `issueCount`, desglose por gravedad (`error` / `warn` / `info`), hallazgos y `skippedCount` |

Consulta todos los parámetros y las 7 reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Las comprobaciones principales funcionan sin configuración adicional. Configura `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (`120000` ms por defecto) para activar `PT-001` o `PT-005`:

```yaml
dsh-power-ticket-check:
  rulesFile: ./custom-power-ticket-rules.yaml
```

Todas las opciones y ejemplos YAML están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []` y `external: []`—sin tráfico externo ni modificaciones de archivos.
- **Límite de alcance**: Solo audita campos estructurados y marcas de tiempo; no verifica aislamiento físico ni certificaciones del personal.
- **Sin citas de DL/T 408—2023**: Las cláusulas exclusivas de DL/T 408—2023 no se incluyen; añádelas vía `rulesFile` si tu organización las exige.
- **Política de seguridad**: Reporta vulnerabilidades en [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS y Linux (ESM puro, cero dependencias en tiempo de ejecución)

## Extensiones y uso avanzado

- **Perfiles internos de seguridad**: Define `requiredFields` en `PT-001`, `exclusiveRolePairs` en `PT-005` y `minMinutesBeforeWork`/`maxDurationHours` en `PT-003`.
- **Revisión previa por lotes**: Exporta borradores a JSON y ejecuta `power_ticket_check` para detectar omisiones del Capítulo 6 antes de la emisión.
- **Solución de problemas**: Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md) para mapeo de campos y fechas.

## Preguntas frecuentes

**¿Por qué `PT-006` es la única regla de nivel `error`?**
El prefacio de GB 26860—2011 marca el Capítulo 5 y la cláusula 7.3.4 como recomendados y el resto como obligatorio; `PT-006` corresponde directamente a la cláusula obligatoria 6.1.1.

**¿Por qué se omiten `PT-001` y `PT-005` por defecto?**
Los nombres de campos obligatorios y reglas de separación de roles varían entre operadores; dejarlos vacíos evita falsos positivos hasta configurarlos.

**¿Comprueba entrega el día anterior o límite de prórrogas?**
No. Esas reglas carecen de respaldo literal en GB 26860—2011; añádelas con un `rulesFile` si tu normativa interna las requiere.

## Ecosistema e interoperabilidad

`dsh-power-ticket-check` pertenece a la familia de plugins DeepSeek Harness de PerryLink y se integra con `dsh-power-loss-split`, `dsh-emergency-plan` y `dsh-hidden-risk-map`. Lista completa en [docs/family.md](docs/family.md).

## Desarrollo y licencia

Instala dependencias, compila y ejecuta la verificación completa:

```bash
pnpm install
pnpm run build
pnpm run check
```

Historial de cambios en [CHANGELOG.md](CHANGELOG.md). Licenciado bajo [Apache-2.0](LICENSE).
