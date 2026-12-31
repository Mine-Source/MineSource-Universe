# Auditoría, integración y limpieza de Source-Core — 2026-12-31

**Repositorio:** [Mine-Source/Source-Core](https://github.com/Mine-Source/Source-Core)  
**Rama principal:** `main`  
**PR de mantenimiento:** [#23 — Recover preference load coverage and update artifact actions](https://github.com/Mine-Source/Source-Core/pull/23)  
**Objetivo:** recuperar selectivamente cobertura de persistencia de preferencias, modernizar acciones de artefactos y dejar el repositorio sin ramas auxiliares, preservando el historial y el release estable.

## 1. Resultado final verificado

- PR #23 fue integrado mediante **squash merge**.
- Merge commit en `main`: `431fe71532b6009b5fe8839f3c69bc1175434aa1`.
- La rama principal quedó en ese SHA.
- La rama de trabajo `maintenance/recover-preference-load-ci-20261231` fue eliminada después de la integración.
- La rama temporal usada para ejecutar la limpieza también se autoeliminó.
- La consulta final de ramas devolvió exactamente una rama: `main`.
- El tag `v1.0.11` se conservó en su SHA original: `e4a313ae528613e6adeb2b6fd60b6d1720947fef`.
- No se creó ni eliminó ningún release.
- No se reescribió el historial de PR ni se borró el historial de commits.
- No se hizo ningún cambio adicional sobre `main` para ejecutar la limpieza de ramas.

El resultado de la limpieza se verificó consultando nuevamente el endpoint de ramas de GitHub: solo aparecía `main`, apuntando a `431fe71532b6009b5fe8839f3c69bc1175434aa1`.

## 2. Estado estable previo y protección del release

Antes del trabajo de PR #23, tanto `main` como el tag `v1.0.11` apuntaban a:

```text
e4a313ae528613e6adeb2b6fd60b6d1720947fef
```

Ese commit se trató como baseline estable. La actualización de mantenimiento se trabajó en una rama separada; no se movió el tag ni se publicó una versión nueva.

Después del merge:

| Referencia | Estado |
|---|---|
| `main` | `431fe71532b6009b5fe8839f3c69bc1175434aa1` |
| `v1.0.11` | `e4a313ae528613e6adeb2b6fd60b6d1720947fef` |
| PR #23 | Cerrado e integrado |
| Rama de PR #23 | Eliminada |
| Ramas remotas restantes | Solo `main` |

## 3. Cambios incluidos en PR #23

Rama de trabajo original:

```text
maintenance/recover-preference-load-ci-20261231
```

SHA de la cabeza revisada antes del merge:

```text
6d78cee5d9d7ce33e400cf7fef300652b348cb08
```

Cambios incluidos:

1. **`test/load/mineflayer-load.mjs`**
   - Los jugadores simulados ejecutan `/ptime night`, `/pweather rain` y `/language en_US`.
   - Se amplía la carga simulada para ejercitar cambios reales de preferencias de jugador.

2. **`.github/workflows/load-test.yml`**
   - Se añadieron aserciones SQLite para comprobar que las preferencias se escriben y persisten.
   - Las comprobaciones abarcan antes y después del reinicio del servidor, para detectar pérdidas de estado durante el ciclo de vida.

3. **Actualización de acciones de artefactos**
   - En `.github/workflows/build.yml`: `upload-artifact` v6 → v7 y `download-artifact` v6 → v8.
   - En `.github/workflows/load-test.yml`: `upload-artifact` v6 → v7.

La recuperación fue selectiva: se recuperó cobertura útil de persistencia/load relacionada con el trabajo anterior de PR #16, sin reabrir ni integrar ciegamente el PR antiguo completo.

## 4. Verificaciones CI observadas antes del merge

Los checks de PR #23 finalizaron correctamente:

- Build: success.
- Paper 26.3 smoke: success.
- ARM64 smoke: success.
- Spigot smoke: success.
- Simulated-player load: success (dos ejecuciones).
- Release: skipped, esperado para una rama de mantenimiento que no publica una versión.

La condición de mergeabilidad fue positiva. El merge se realizó contra la cabeza esperada `6d78cee5d9d7ce33e400cf7fef300652b348cb08`, evitando integrar una cabeza distinta a la revisada.

**Alcance de la evidencia:** estos checks prueban los escenarios ejecutados en CI para ese commit; no equivalen a una certificación de todos los comportamientos posibles ni sustituyen pruebas manuales de producción.

## 5. Integración

PR #23 se integró con squash. Resultado:

```text
PR:           #23
Merge commit: 431fe71532b6009b5fe8839f3c69bc1175434aa1
Main previo:  e4a313ae528613e6adeb2b6fd60b6d1720947fef
Tag estable:  v1.0.11 (sin mover)
```

El merge incorporó los cambios de pruebas de persistencia y mantenimiento de acciones. El tag `v1.0.11` no se recreó, no se movió y no se eliminó. No se publicó una versión nueva como parte de esta operación.

## 6. Limpieza de ramas desde GitHub Actions

### Por qué se utilizó Actions

La integración disponible permitió crear ramas y archivos y consultar GitHub, pero no expuso una acción directa de eliminación de ramas. Eso no impedía realizar la operación desde GitHub: el repositorio ya había demostrado que GitHub Actions podía borrar ramas usando su token de ejecución.

Se utilizó una rama temporal independiente, sin modificar `main`, con un workflow efímero:

```text
Rama temporal:
maintenance/delete-merged-branch-20261231

Workflow temporal:
.github/workflows/temporary-branch-cleanup.yml

Ejecución:
https://github.com/Mine-Source/Source-Core/actions/runs/52949754140

SHA de la rama temporal:
5cbd466d2bf5922f0bfcba1d4071382b33d9ea2e
```

### Mecanismo ejecutado

El workflow se disparó mediante un evento `push` a la rama temporal. Declaró:

```yaml
permissions:
  contents: write
```

Usó el token automático `${{ secrets.GITHUB_TOKEN }}` como `GH_TOKEN` y el repositorio como `GH_REPO`. El job ejecutó las operaciones de GitHub CLI equivalentes a:

```bash
gh api --method DELETE "repos/${GH_REPO}/git/refs/heads/maintenance/recover-preference-load-ci-20261231"
gh api --method DELETE "repos/${GH_REPO}/git/refs/heads/maintenance/delete-merged-branch-20261231"
```

La primera operación eliminó la rama ya integrada del PR #23. La segunda eliminó la propia rama temporal después de ejecutar la limpieza.

La ejecución de Actions terminó con conclusión `success`. La consulta posterior de ramas confirmó que solo quedaba `main`.

### Lecciones operativas

- No es correcto afirmar que borrar ramas desde GitHub sea imposible solo porque una integración no tenga una herramienta directa `delete_branch`.
- Si el repositorio permite GitHub Actions con `contents: write`, un workflow temporal o permanente puede ejecutar la API oficial de eliminación de refs.
- Una limpieza temporal debe apuntar a nombres de ramas explícitos; nunca usar comodines que puedan alcanzar `main`, tags u otras referencias.
- El workflow efímero debe ejecutarse en una rama separada, no integrarse en `main`, y eliminar su propia rama al terminar.
- Siempre se debe verificar el resultado con una consulta nueva de ramas. El éxito del job por sí solo no sustituye la comprobación del estado remoto.
- No confundir eliminación de una referencia de rama con borrado de commits, PR, tags o releases. Los objetos que sigan siendo alcanzables desde `main`, tags u otras referencias conservan su historial.

## 7. Qué se preservó y qué no se hizo

Se preservó:

- El historial de PR #23 y su estado merged.
- El historial de commits alcanzable desde `main`.
- El tag `v1.0.11` y su SHA original.
- Los releases existentes.
- La rama `main` y su contenido integrado.

No se hizo:

- No se borró ni reescribió el historial de Pull Requests.
- No se eliminó ningún tag.
- No se eliminó ningún release.
- No se hizo force-push a `main`.
- No se integró la rama temporal de limpieza.
- No se consolidaron plugins distintos dentro de Source-Core.

## 8. Límites y reglas para futuras limpiezas

Esta auditoría cubre PR #23 y las ramas auxiliares creadas para ese trabajo. No es una autorización para borrar cualquier rama futura sin revisar su contenido.

Para futuras operaciones:

1. Consultar primero la rama por defecto y el SHA de `main`.
2. Enumerar todas las ramas y PR abiertos.
3. Clasificar cada rama: integrada, descartada, pendiente o huérfana.
4. Verificar que cualquier cambio aprobado esté realmente integrado antes de borrar su rama.
5. No borrar la rama head de un PR abierto.
6. Mantener tags/releases intactos salvo solicitud expresa y auditoría independiente.
7. Usar Actions con permisos mínimos y una lista explícita de refs.
8. Verificar al final ramas, PR, tags, releases y SHA de `main`.
9. Documentar en Universe los SHAs, PR, checks, ramas retiradas y evidencia de ejecución.

**Estado final Source-Core (2026-12-31):** PR #23 integrado; CI aprobado; solo `main` permanece como rama remota; `v1.0.11` intacta.
