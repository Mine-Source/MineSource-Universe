# Procedimiento de consolidación y limpieza de repositorio — Source Economy

**Snapshot:** 2026-12-31  
**Repositorio auditado:** [Mine-Source/Source-Economy](https://github.com/Mine-Source/Source-Economy)  
**Rama principal:** `main`  
**Propósito:** conservar en `main` el trabajo válido, retirar referencias de ramas obsoletas y dejar el repositorio sin ramas de trabajo residuales, sin destruir el historial de Pull Requests ni los tags/releases.

## 1. Resultado verificado

En la revisión del 2026-12-31 se comprobó:

- La rama por defecto del repositorio es `main`.
- La búsqueda completa de ramas devolvió únicamente `main`.
- La búsqueda de Pull Requests abiertos devolvió cero resultados.
- Los PR #43 y #44 figuran como integrados (merged), no simplemente cerrados.
- El historial de PR permanece disponible en GitHub. No se borraron los PR: GitHub conserva sus registros; la acción correcta para propuestas descartadas es cerrarlas.
- El procedimiento de limpieza preserva tags y releases. La eliminación se limita a refs de ramas explícitamente auditadas.

Este snapshot describe el estado observado y no debe interpretarse como una garantía permanente: cualquier branch o PR nuevo posterior requiere una nueva auditoría.

## 2. Secuencia aplicada

### Paso A — Inventariar antes de borrar

1. Consultar la rama por defecto y confirmar que es `main`.
2. Enumerar todas las ramas remotas.
3. Enumerar los PR abiertos y relacionar cada uno con su `headRefName`.
4. Revisar el destino, el estado, los commits y el contenido de cada rama.
5. Comparar el trabajo con `main` para determinar si ya fue integrado, si está completamente detrás o si contiene cambios todavía únicos.
6. Registrar una lista cerrada (allowlist) de ramas candidatas a eliminación. No usar un borrado indiscriminado por prefijo o antigüedad.

### Paso B — Clasificar el trabajo

Cada rama se asigna a una de estas categorías:

- **Integrada:** su cambio ya está en `main`; la rama es redundante después de confirmar el merge.
- **Descartada:** su PR fue cerrado sin merge y la propuesta fue revisada como obsoleta, incompatible con Paper/Spigot 1.21.11, dependiente de Source-Core o basada en el árbol de paquetes anterior. No se debe integrar código rechazado solo para conservar la rama.
- **Huérfana/atrasada:** no tiene trabajo único pendiente y está completamente detrás de `main`.
- **Pendiente:** tiene un PR abierto o cambios únicos no resueltos; se conserva y bloquea la limpieza hasta tomar una decisión explícita.

En la auditoría del 2026-12-29, el release PR documentó ramas de trabajo ya integradas, ocho propuestas cerradas sin merge que fueron rechazadas por las razones anteriores y una rama huérfana completamente detrás de `main`.

### Paso C — Consolidar en main

1. Integrar únicamente los cambios aprobados y revisados mediante PR.
2. Resolver conflictos en la rama de trabajo, revisar el diff resultante y verificar que el resultado correcto esté en `main`.
3. No asumir que una rama es redundante solo porque su PR aparece cerrado: comprobar si fue **merged** o cerrado sin merge.
4. Usar una candidatura de release basada en `main`, con versión, changelog y documentación alineados.
5. Ejecutar el gate de CI sobre el SHA exacto de `main` antes de publicar.

Hitos identificables en el cierre de Source Economy:

- PR #41: lecturas Bazaar agrupadas para evitar el patrón N+1.
- PR #42: índice `(product,id)` para consultas de últimas operaciones Bazaar.
- PR #43, **[release] Source Economy 1.0.2**: integró la candidatura de release basada en `main`; merge commit `d49799e1b4ff3be2719bfb96877049fd0f9f5565` (2026-12-29).
- PR #44: certificación operativa adicional MySQL/MariaDB; merge commit `dee9fd6a2f866b114d954fdaf25a0aed818c0182` (2026-12-30).

Los PR #41 y #42 fueron descritos en el PR #43 como mejoras ya validadas independientemente en `main`. El PR #44 se integró posteriormente. No se debe confundir el cierre de una propuesta rechazada con un merge.

### Paso D — Cerrar PRs que ya no deben permanecer abiertos

- Si el cambio ya fue integrado, el PR queda en estado **merged**.
- Si la propuesta fue rechazada o quedó obsoleta, se cierra sin merge y se conserva su registro histórico.
- Antes de eliminar una rama, comprobar que no sea la rama head de un PR abierto.
- No existe una operación normal para borrar el registro histórico de un PR de GitHub. La limpieza correcta es dejar cero PR abiertos, manteniendo el historial cerrado/integrado.

### Paso E — Eliminar branches obsoletos con protección

Source Economy incorporó el script:

`.github/scripts/delete-audited-obsolete-branches.sh`

El script usa `set -euo pipefail`, requiere `GH_TOKEN` y `GH_REPO`, y aplica una allowlist explícita de ramas auditadas. Para cada rama:

1. Consulta los PR abiertos y se niega a borrar la rama si alguno la utiliza.
2. Verifica que la rama exista antes de solicitar el borrado de `refs/heads/<branch>`.
3. Trata un 404 como rama ya ausente; otros errores hacen fallar el proceso.
4. Al terminar, enumera todas las ramas remotas y falla si queda cualquier rama fuera de `main` que no haya sido incluida en la allowlist.

La limpieza está conectada al workflow de publicación: se ejecuta después de que la publicación oficial haya tenido éxito. De esta manera no se borran ramas antes de confirmar la release. El script nunca borra `main`, tags ni releases.

### Paso F — Verificación final

No declarar la limpieza terminada hasta comprobar:

- `main` sigue siendo la rama por defecto.
- Todas las ramas que contienen trabajo aprobado están representadas en `main`.
- No quedan PR abiertos.
- No queda ninguna rama remota distinta de `main`, salvo que exista una excepción documentada y aprobada.
- Los tags y releases siguen presentes.
- Los PR integrados y rechazados siguen disponibles como historial.
- El script termina con código cero y reporta que `main` es la única rama restante.

**Resultado observado en Source Economy al 2026-12-31:** cero PR abiertos y una sola rama remota: `main`.

## 3. Allowlist auditada de ramas retiradas

La lista que utiliza el script de Source Economy es explícita y reproducible:

```text
audit/poka-yoke-production-hardening
ci/paper-server-smoke-test
ci/pull-request-validation
dependabot/github_actions/softprops/action-gh-release-3.0.5
dependabot/maven/io.papermc.paper-paper-api-26.3.build.273-stable
dependabot/maven/net.kyori-adventure-text-minimessage-5.2.0
dependabot/maven/net.kyori-adventure-text-serializer-legacy-5.2.0
docs/pre-production-readiness
docs/release-pipeline-and-recovery-clarity
fix/audit-thread-mailbox-vault
fix/ci-node24-source-economy
fix/final-compatibility-ci-guard
fix/isolate-sqlite-driver
hardening/async-player-access
hardening/money-input-validation
hardening/unit-tests-and-mailbox-review
maintenance/phase1-dependency-refresh
perf/market-read-batching
production/ci-single-release-pipeline
production/phase1-command-ownership-audit
production/phase1-reconciled
production/phase2-economic-integrity
production/phase3-persistence-migrations
production/phase4-compatibility-integrations
production/phase5-stress-staging
production/phase6-documentation-release-engineering
production/phase7-release-certification
production/sql-operational-certification
qa/universal-production-assurance
work/block2-bazaar-index
work/phase1-p0
release/v1.0.2-main-cleanup
```

La allowlist no es una plantilla para copiar ciegamente a otro plugin. Cada repositorio debe generar su propia lista después de auditar sus PR, commits y diferencias con `main`.

## 4. Reutilización segura en otros repositorios Mine Source

Aplicar el mismo método, no necesariamente la misma lista:

1. Congelar temporalmente nuevas integraciones mientras se hace el inventario.
2. Identificar el último estado estable y proteger `main`.
3. Clasificar cada PR como integrado, rechazado, pendiente o reemplazado.
4. Llevar a `main` solo los cambios aprobados que todavía falten.
5. Cerrar PR obsoletos; nunca describirlos como eliminados.
6. Construir una allowlist exacta y revisada de ramas candidatas.
7. Ejecutar la limpieza después de la validación/publicación requerida.
8. Confirmar cero PR abiertos y solo `main` como rama remota, si ese es el objetivo aprobado.
9. Guardar en Universe la fecha, SHA de main, PR afectados, ramas retiradas, resultado de CI y evidencia final.

## 5. Referencias y evidencia

- [Source Economy — script de limpieza](https://github.com/Mine-Source/Source-Economy/blob/main/.github/scripts/delete-audited-obsolete-branches.sh)
- [Source Economy — procedimiento de publicación](https://github.com/Mine-Source/Source-Economy/blob/main/RELEASE.md)
- [PR #43 — release basada en main y auditoría de branches](https://github.com/Mine-Source/Source-Economy/pull/43)
- [PR #44 — certificación MySQL/MariaDB](https://github.com/Mine-Source/Source-Economy/pull/44)
- [Source Economy — ramas](https://github.com/Mine-Source/Source-Economy/branches)
- [Source Economy — Pull Requests](https://github.com/Mine-Source/Source-Economy/pulls)

## 6. Límites de esta documentación

Este documento registra el procedimiento y el estado que pudo verificarse en GitHub. No afirma que los PR cerrados hayan sido borrados, ni que todos los commits históricos se hayan reescrito dentro de un único commit. La consolidación significa que el trabajo aprobado quedó alcanzable desde `main`; la eliminación de ramas retira referencias redundantes, no borra el historial de commits que siga siendo alcanzable por `main`, tags o releases.


## 7. Ejecución desde GitHub Actions (sin ordenador local)

**Sí: la limpieza de Source Economy se ejecutó mediante GitHub Actions dentro del propio GitHub**, usando el workflow del repositorio y el token automático `GITHUB_TOKEN`. No depende de que una persona clone el proyecto ni ejecute comandos desde su PC.

Workflow real:
`.github/workflows/publish-release.yml`

Archivo de limpieza real:
`.github/scripts/delete-audited-obsolete-branches.sh`

### Cómo se dispara

El workflow de publicación escucha el evento `workflow_run` cuando termina `Build & Release`. El job solo continúa si se cumplen todas estas condiciones:

- El workflow que terminó fue disparado por un `push`.
- La rama del commit es `main`.
- La conclusión del workflow es `success`.

El job comprueba el SHA exacto de `main`, valida la versión y el JAR, verifica el SHA-256 y publica el tag/release. **Después de publicar correctamente**, ejecuta el paso:

```yaml
- name: Delete audited obsolete branches after successful publication
  env:
    GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    GH_REPO: ${{ github.repository }}
  shell: bash
  run: bash .github/scripts/delete-audited-obsolete-branches.sh
```

Por tanto, en esta implementación no se añadió un botón `workflow_dispatch`: la limpieza es automática y queda condicionada a una publicación válida desde `main`. No se debe afirmar que este workflow concreto puede lanzarse manualmente desde el botón Run workflow.

### Permisos que hacen posible borrar ramas

El job `publish` declara permisos específicos:

```yaml
permissions:
  actions: read
  contents: write
  pull-requests: read
```

- `contents: write`: permite crear el tag/release y borrar referencias de ramas.
- `pull-requests: read`: permite consultar PR abiertos y proteger sus ramas head.
- `actions: read`: permite descargar/consultar el artefacto del workflow de compilación.

El script utiliza `gh api --method DELETE repos/$GH_REPO/git/refs/heads/$encoded` para borrar cada referencia de rama aprobada. Es una operación oficial de la API de GitHub ejecutada desde el runner de GitHub Actions. No es una limitación técnica que requiera hacerlo desde una computadora local.

### Cómo replicar el mecanismo en otro plugin

1. Incorporar un script de limpieza específico del repositorio con allowlist revisada; no copiar nombres de ramas de Source Economy.
2. Crear o adaptar un workflow que se ejecute con el evento y las condiciones adecuadas para ese proyecto.
3. Dar al job `contents: write` y, si consulta PR, `pull-requests: read`.
4. Pasar `GITHUB_TOKEN` como `GH_TOKEN` y el nombre del repositorio como `GH_REPO`.
5. Hacer que el script compruebe PR abiertos antes de borrar y falle ante ramas no auditadas.
6. Ejecutar la limpieza solo después del gate que el proyecto haya elegido (por ejemplo, CI verde y publicación correcta).
7. Revisar el log del job en la pestaña **Actions** y verificar al final las páginas **Branches** y **Pull requests**.

También se pueden borrar ramas individualmente desde la interfaz web de GitHub en **Branches**, usando el control de eliminación de cada rama, y cerrar PR desde su página. Para limpiezas masivas, repetibles y protegidas, el workflow automatizado anterior es preferible porque deja logs y aplica las mismas comprobaciones en cada ejecución.

**Regla operativa para Mine Source:** no decir que ChatGPT no puede limpiar ramas o PR por principio. Si hay acceso autorizado al repositorio mediante las herramientas/conexiones disponibles, o si el repositorio tiene un workflow con permisos suficientes, se puede realizar la auditoría y la limpieza desde GitHub. Si falta autorización, token o permiso, se debe identificar exactamente qué acceso falta; no presentar la operación como imposible.
