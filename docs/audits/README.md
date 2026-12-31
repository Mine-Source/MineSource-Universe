# Auditorías del ecosistema Mine-Source

Los informes de esta carpeta son snapshots fechados. Cada actualización debe generar una nueva versión o un commit de actualización con su fecha y SHA; no se deben reescribir informes anteriores para ocultar fallos.

## Snapshot 2026-12-16

- [Auditoría de preparación para producción](2026-12-16-ecosystem-production-readiness.md): estado de ocho plugins, evidencias, riesgos, backlog por dominio, benchmark competitivo y orden de ejecución.
- [Ledger de pull requests](2026-12-16-pull-request-ledger.json): los 146 PR existentes en los ocho repositorios al corte, incluyendo estado, draft, branch head/base y timestamps.
- [Inventario de pruebas](2026-12-16-test-inventory.json): SHA de main, número de archivos, paths de tests, workflows y scripts/harness detectados. Los conteos son inventario, no coverage.

## Procedimientos operativos documentados — 2026-12-31

- [Consolidación y limpieza de Source Economy](../operations/source-economy-repository-consolidation-2026-12-31.md): procedimiento aplicado para auditar PR y branches, consolidar cambios aprobados en `main`, cerrar propuestas obsoletas, retirar ramas mediante allowlist protegida y verificar que no queden PR abiertos ni ramas residuales.
- [Funcionamiento y operación de MineSourceWeb](../operations/minesourceweb-operation-2026-12-31.md): arquitectura del sitio estático, publicación con GitHub Pages/Actions, catálogo automático de releases, fallback del navegador, QA de Playwright/Lighthouse, mantenimiento y límites de las pruebas.

## Historial técnico de plugins — 2026-12-31

- [Historial técnico, decisiones y lecciones de Source Economy](source-economy-engineering-history-2026-12-31.md): evolución desde EconomyCore, arquitectura, ledger/API, mailbox y recuperación, persistencia, SQL remoto, seguridad, CI, releases, fases, PR merged/cerrados sin merge y pendientes documentales al corte.

## Planificación y trabajo futuro — 2026-12-31

- [Roadmaps y trabajo futuro](../roadmaps/README.md): índice de propuestas e investigación que se retomarán más adelante. El [roadmap e investigación de Source-Core](../roadmaps/source-core-future-work-and-research-2026-12-31.md) registra el plan histórico, las PR no integradas, MobStacking, QA reutilizable y las mejoras pendientes por ownership, respetando la decisión de mantener plugins separados.

## Reglas de mantenimiento

1. Mantener cada snapshot asociado a una fecha y a los SHAs revisados.
2. Registrar nuevos PRs y runs en la siguiente actualización, no alterar los datos históricos del snapshot anterior.
3. Separar defectos de producto, errores del harness y cobertura pendiente.
4. No elevar un plugin a Production Assurance Passed hasta satisfacer los release gates de Universe.
5. Enlazar los artefactos completos de Actions; conservar en Universe el índice, resumen, hashes y limitaciones.


- [TierraPrometidaWeb — operación, configuración y despliegue](../operations/tierraprometidaweb-operation-2026-12-31.md): snapshot del sitio estático, diseño acordado, fuente central de configuración, IP `mc.tierraprometida.info`, recursos SVG locales, historial de PR, despliegue y tareas pendientes.
