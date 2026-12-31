# Operación y automatización

## Incorporar un plugin

1. Añadirlo al catálogo con plataformas reales, repositorio y ruta de manifiesto.
2. Copiar la plantilla al repositorio del plugin.
3. Completar inventario desde el código y descriptores; no rellenar listas por intuición.
4. Relacionar cada elemento del inventario con pruebas concretas.
5. Probar el manifiesto y ejecutar el workflow en una rama.
6. Revisar reportes y artefactos; corregir fallos antes de abrir la barrera para releases.

## Automatización futura

La arquitectura permite dos modos:

- **Pull:** el workflow del plugin llama a un workflow reutilizable de Universe. Es la vía preferida para mantener permisos y resultados ligados al commit que se está construyendo.
- **Dispatch:** Universe solicita una evaluación de un repositorio registrado. Para escribir en otros repositorios o disparar workflows externos se requiere un token de máquina/secret con permisos mínimos. No se deben guardar tokens en archivos del repositorio.

## Gestión de versiones

El runner debe publicarse con tags inmutables (por ejemplo, `v1.0.0`) y cada reporte debe registrar su versión. Los plugins deben fijar una versión conocida y actualizarla deliberadamente, no descargar `main` sin control en builds de producción.

## Retención

Conservar reportes de cada release y de cada regresión. Para cargas grandes, guardar artefactos en GitHub Actions y mantener en este repositorio solo índices, resúmenes y contratos; evitar subir logs enormes o binarios al historial Git.


## Auditorías de operaciones realizadas

- [Source Economy — consolidación y limpieza del repositorio (2026-12-31)](operations/source-economy-repository-consolidation-2026-12-31.md).
- [Source-Core — mantenimiento, PR #23 y limpieza de ramas (2026-12-31)](operations/source-core-maintenance-and-branch-cleanup-2026-12-31.md).


- [TierraPrometidaWeb — operación del sitio y despliegue (2026-12-31)](operations/tierraprometidaweb-operation-2026-12-31.md): documentación del sitio estático de la network, valores configurables, páginas, recursos gráficos, historial de PR, IP final y ejecución de GitHub Pages.
