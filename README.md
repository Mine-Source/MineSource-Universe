# MineSource Universe

Centro de calidad, pruebas, simulación y automatización del ecosistema Mine-Source.

> Objetivo: que cada plugin tenga pruebas repetibles, evidencia verificable y una barrera de publicación común, sin depender de jugadores humanos ni de un servidor físico.

## Qué es

MineSource Universe será el **control plane de calidad** de los proyectos Mine-Source:

- Catálogo central de plugins y compatibilidades.
- Contrato común de pruebas y esquema versionado para manifiestos.
- Plantillas para declarar comandos, permisos, módulos, GUIs, integraciones, escenarios y criterios de aceptación.
- Automatización reutilizable en GitHub Actions.
- Evidencia por ejecución: logs, reportes, artefactos, cobertura y resultados de simulación.
- Historial de calidad para comparar versiones y detectar regresiones.

## Principios

1. **Fail closed:** una prueba obligatoria ausente, omitida o sin evidencia no se considera aprobada.
2. **Poka-yoke:** probar entradas inválidas, permisos, duplicados, límites, estados imposibles y operaciones repetidas.
3. **Prueba por capas:** análisis estático, compilación, unitarias, integración, servidor efímero, jugadores sintéticos, persistencia, compatibilidad, rendimiento y recuperación.
4. **Evidencia, no suposiciones:** cada gate produce un reporte ligado al commit exacto.
5. **Sin falsos certificados:** CI verde no demuestra ausencia absoluta de errores ni reemplaza pruebas controladas en producción.
6. **Reusable:** el motor común no contiene reglas específicas de un plugin; estas viven en sus manifiestos y adaptadores.

## Estructura

- `catalog/plugins.json`: inventario oficial de repositorios.
- `schemas/`: contratos versionados para manifiestos y reportes.
- `templates/`: punto de partida para nuevos plugins.
- `docs/`: arquitectura, niveles de prueba, operación y criterios de salida.
- `scripts/`: validadores y utilidades compartidas.
- `.github/workflows/`: automatizaciones centrales.

## Estado inicial

El repositorio se está preparando como infraestructura común. La existencia del catálogo o de una plantilla **no certifica** por sí sola ningún plugin. Cada proyecto debe completar su inventario funcional y ejecutar sus pruebas específicas antes de poder superar el gate de producción.

## Uso

1. Registrar el plugin en `catalog/plugins.json`.
2. Incorporar `.github/qa/production-assurance.json` usando `templates/production-assurance.json`.
3. Inventariar el 100% de comandos, permisos, módulos, GUIs, integraciones y rutas críticas.
4. Implementar pruebas unitarias y de integración para la lógica interna.
5. Añadir escenarios de servidor efímero con jugadores sintéticos y limpieza garantizada.
6. Ejecutar el workflow común y corregir todos los fallos.
7. Publicar solo cuando todos los gates obligatorios estén aprobados y los artefactos correspondan al mismo commit.

Consulta [la arquitectura](docs/architecture.md), [los niveles de prueba](docs/testing-levels.md), [la política de certificación](docs/release-gates.md), [la operación](docs/operations.md), [el harness Minecraft](docs/minecraft-harness.md), [cómo contribuir](docs/contribution.md) y el nuevo apartado [Futuro laboratorio](docs/futuro-laboratorio.md), que define la visión integral de simulación de jugadores, comandos, consola, GUIs, seguridad, rendimiento y certificación automatizada.

## Auditoría y roadmap de producción

La auditoría de los ocho plugins, el backlog por producto y el estándar poka-yoke están documentados en [Auditoría de preparación para producción](docs/audits/2026-12-16-ecosystem-production-readiness.md).

Se conservan también:
- [Ledger de los 146 pull requests](docs/audits/2026-12-16-pull-request-ledger.json).
- [Inventario de archivos de prueba, workflows y SHA main](docs/audits/2026-12-16-test-inventory.json).
- [Índice de auditorías](docs/audits/README.md).

El estado al 16 de diciembre de 2026 es de evaluación en curso: ningún plugin tiene todavía Production Assurance Passed con el estándar completo. El informe diferencia defectos potenciales del producto, fallos de harness y cobertura pendiente.

## Política obligatoria de plataformas

Los ocho plugins Bukkit del ecosistema deben soportar **Paper y Spigot**. Ambos son objetivos obligatorios de compilación y pruebas de runtime; declarar una plataforma en el catálogo expresa el objetivo requerido, no una certificación ya obtenida. **Purpur** puede añadirse como plataforma adicional. **Velocity está permitido únicamente para el módulo proxy de Source-AnticheatVolt** y no se habilita para los otros siete plugins por ahora. Ninguna plataforma adicional sustituye Paper o Spigot. Consulta [la política de compatibilidad](docs/platform-compatibility.md).


## Operación de sitios web del ecosistema

- [TierraPrometidaWeb — operación, configuración y despliegue (2026-12-31)](docs/operations/tierraprometidaweb-operation-2026-12-31.md): decisiones visuales, IP final, configuración central, enlaces, activos SVG, PRs, reversión de botones, publicación GitHub Pages y pendientes de validación.
