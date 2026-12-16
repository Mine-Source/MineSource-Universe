# MineSource Universal Production Assurance Runner

Este es el hogar permanente del simulador. Los plugins no alojan copias del motor ni mantienen runners divergentes: declaran manifiestos, escenarios y adaptadores pequeños; Universe mantiene contratos, motor, adaptadores y evidencia.

## Estado real

Se incorpora el contrato v3, validación fail-closed, motor de escenarios con cleanup obligatorio, comprobación de política de mensajes y autopruebas. Esto es una base ejecutable, no todavía una certificación total. Los adaptadores completos Paper/Spigot, clientes, GUI, almacenamiento, proxy, caos y carga deben implementarse y validarse antes de declarar la infraestructura lista.

## Componentes previstos

- core/: validación, escenarios, aserciones, Poka-Yoke, mensajería y reportes.
- adapters/minecraft/: servidores Paper/Spigot efímeros; Purpur adicional; proxy solo para Source-AnticheatVolt.
- adapters/clients/: actores sintéticos, comandos, chat, inventarios, clicks, movimiento y desconexiones.
- adapters/storage/: SQLite/JDBC, archivos, migraciones, concurrencia y recuperación.
- adapters/gui/: árbol de menús, slots, variantes de click y fixtures por acción.
- adapters/security/: fuzz/property tests, permisos, injection, replay, carreras y abuso limitado.
- adapters/performance/: baseline, carga escalonada, JFR, spark, heap/GC, MSPT, tareas y colas.
- reporters/: JSON, JUnit XML, logs, métricas, hashes, SBOM y procedencia.
- fixtures/: mundos, actores, balances, arenas, providers y seeds deterministas.

## Contratos

- runner-v2-manifest.schema.json mantiene compatibilidad con manifiestos antiguos.
- production-assurance.schema.json define el manifiesto normalizado v1.
- runner-v3-manifest.schema.json incorpora escenarios, mensajería explícita, seguridad y Poka-Yoke.

No renombrar ni migrar manifiestos masivamente. Se necesita un adaptador versionado, pruebas de equivalencia y piloto con plugins de dominios distintos.

## Autopruebas y comandos

Desde la raíz del repo:

    node --test runner/tests/*.test.mjs
    node runner/cli.mjs validate ruta/al/manifest.json
    node runner/cli.mjs plan ruta/al/manifest.json

## Reglas

1. Sin PASS con inventario incompleto, prueba ausente, skipped requerido, aserción vacía o evidencia faltante.
2. Ningún click destructivo sin fixture aislado, pre/postcondiciones y cleanup.
3. Cada ruta de mensajes declara receptores permitidos y prohibidos; los selectores se comparan como texto literal para evitar ReDoS por regex.
4. Mensajes privados nunca llegan a terceros; contenido sensible a consola solo como auditoría redacted explícita.
5. Pruebas ofensivas solo contra sandbox local efímero y datos sintéticos.
6. El mismo JAR SHA-256 se prueba en Paper y Spigot.
7. Cleanup/teardown fallido bloquea el resultado.
8. Performance se mide contra baseline por plugin/feature, no con un límite universal arbitrario.
9. Versiones del runner, schema, servidor y cliente se fijan por versión/SHA.
10. No existe certificación “cero errores”; se informa evidencia, alcance y riesgo residual.


## Server provisioning

`node runner/tools/provision-servers.mjs <minecraft-version> <output-dir> <BuildTools.jar> <BuildTools-sha256>`

Paper is resolved from the official v3 downloads API using only stable builds and verifies the API-provided SHA-256. Set `PAPERMC_USER_AGENT` to an identifying value with a Mine-Source contact URL. Spigot is generated with a locally supplied BuildTools JAR whose SHA-256 is pinned; the generated server hash and version are recorded in `servers.lock.json`. BuildTools requires network access to retrieve/build Spigot sources; this is not a real user server and does not run against external Minecraft servers.
