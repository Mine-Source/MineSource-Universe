# Source Economy — historial técnico, decisiones y lecciones reutilizables

**Fecha de corte:** 2026-12-31  
**Repositorio:** https://github.com/Mine-Source/Source-Economy  
**Rama observada:** `main`  
**HEAD observado:** `4c8d184028619ea8eccf5382bb1fdb00b0dc2f61`  
**Versión Maven observada:** `1.0.3`  
**API Bukkit:** SemVer independiente `1.1.0`  
**Propósito:** conservar decisiones, soluciones, límites y evidencia que puedan reutilizarse en otros plugins Mine-Source. No sustituye la documentación viva del plugin.

> Este informe distingue el estado actual observado, el trabajo que se integró y las propuestas que se cerraron sin integrar. La existencia de una clase, configuración o documento no equivale por sí sola a soporte certificado.

## 1. Resumen ejecutivo

Source Economy evolucionó desde EconomyCore hasta una suite económica independiente bajo la identidad **Source Economy by Mine Source**. El resultado actual es un plugin modular para Paper/Spigot/Purpur 1.21.11, Java 21, con una economía multi-moneda, ledger transaccional, módulos de mercado y administración, API pública, integraciones opcionales, persistencia SQLite y proveedores SQL remotos opt-in.

El trabajo de mayor valor para reutilizar en el ecosistema fue:

- endurecimiento contable y de concurrencia con operaciones idempotentes, ledger y recibos persistentes;
- entrega de objetos y reembolsos recuperables después de crashes, sin duplicar ni perder ítems;
- migraciones versionadas, backups verificados y restauración conservadora;
- separación entre el núcleo económico y módulos opcionales, con política fail-closed;
- contratos claros para API, Vault, PlaceholderAPI y permisos;
- pruebas de integración en servidores reales de CI, carga concurrente y recuperación tras fallos;
- certificación aislada de MySQL/MariaDB, TLS, reconexión, resultados de COMMIT ambiguos y conservación del dinero;
- ingeniería de releases reproducibles, checksums y limpieza de ramas con allowlist.

## 2. Identidad, alcance y decisiones de producto

### Rebranding

- Nombre público: **Source Economy by Mine Source**.
- Coordenadas Maven observadas: `com.minesource.economy:SourceEconomy`.
- Paquete Java principal: `com.minesource.economy`.
- La implementación histórica procedía de EconomyCore/`com.economycore`; el rebranding se trató como cambio integral de identidad y mantenimiento, no como una consolidación en Source-Core.
- Source Economy conserva su propia responsabilidad y ciclo de vida. No debe fusionarse con otros plugins Mine-Source para compartir módulos económicos.

### Autoridad económica única

Source Economy debe ser la autoridad única para balances, pagos, mercados y proveedor de economía Vault. Otros plugins pueden consumir su API o Vault, pero no deben mantener una segunda economía paralela ni apropiarse de comandos económicos globales.

La independencia entre plugins es intencional: no introducir dependencias duras o blandas entre plugins Mine-Source para hacer funcionar la economía central. Las integraciones externas son opcionales y se registran solo cuando están presentes.

### Límites de alcance

- No compartir un archivo SQLite entre servidores.
- No afirmar compatibilidad con Folia.
- No habilitar PostgreSQL por la mera presencia de clases o dialectos.
- No habilitar cluster/Redis por la mera presencia de código.
- Cambiar `database.provider` no migra automáticamente datos de una base a otra.
- Los backups de archivo y la restauración documentada son para SQLite; MySQL/MariaDB requieren backups nativos de sus motores.

## 3. Capacidades del producto

El repositorio actual declara 16 módulos configurables:

1. Economy: saldos, monedas, transferencias, historial, comisiones, impuestos.
2. Shop: tienda del servidor y venta de inventario.
3. Markets: mercados configurables, horarios, rotación, moneda y permisos.
4. Auction: BIN, subastas, pujas, anti-sniping y reclamación de resultados.
5. Bazaar: libro de órdenes de compra/venta por producto.
6. Traders: comerciantes/NPCs y ofertas.
7. Trade: intercambios entre jugadores.
8. Player Shops: tiendas de jugadores.
9. Bank: cuentas personales/compartidas, miembros, roles e intereses opcionales.
10. Stocks: bolsa de valores y acciones.
11. Company: empresas, productos, capital, nóminas, dividendos y acciones.
12. Treasury: impuestos, presupuestos, subsidios, recompensas y proyectos con votación.
13. Analytics: masa monetaria, circulación, rankings y alertas.
14. Sinks: sumideros económicos.
15. Vault: bóveda personal de objetos.
16. Showcase: vitrinas físicas que exponen productos o subastas.

Los módulos se activan/desactivan desde `config.yml`. Los cambios de módulos activos requieren reiniciar. Los menús incorporan paginación, búsqueda cuando aplica, navegación atrás/cerrar y confirmación para acciones destructivas.

## 4. Arquitectura y contratos que conviene preservar

### Capas principales observadas

- `core`: plugin lifecycle, configuración, dinero/monedas, base de datos, transacciones, ledger, migraciones, mailbox, auditoría, integridad, operaciones y coordinación.
- `api`: contrato público, implementación del servicio, referencias de cuenta/escrow, recibos y errores tipados.
- Paquetes de módulos: economía, mercados, subastas, bazaar, comerciantes, trade, player shops, bancos, bolsa, empresas, tesorería, analítica, sinks, vault y showcase.
- `gui`: menús, acciones, formularios, prompts, paginación y confirmaciones.
- `events`: eventos posteriores a operaciones/transacciones.

Los paquetes internos y las clases de implementación no son API pública. Los consumidores deben depender solo de los tipos públicos documentados.

### Dinero y ledger

- Usar `BigDecimal` para todos los importes. No convertir dinero a `double`.
- Los saldos y asientos deben cambiar en una transacción atómica.
- Los recibos de operación, mutación de balance y entradas de journal deben confirmarse juntos.
- Reintentar una operación requiere reutilizar el mismo operation ID y exactamente los mismos argumentos.
- Reutilizar un ID con otro payload debe fallar con `OPERATION_ID_CONFLICT`, no reportarse como éxito.
- La API distingue operaciones ya aplicadas de reintentos: `OperationReceipt.applied() == false` indica que esa misma operación ya estaba confirmada.
- Las operaciones de depósito/retiro representan explícitamente creación/destrucción desde una cuenta SYSTEM; son una frontera privilegiada para plugins confiables, nunca una interfaz para comandos controlados por jugadores.

### API Bukkit pública

- Tipo: `com.minesource.economy.api.SourceEconomyAPI`.
- Registro: Bukkit `ServicesManager`.
- Versión API documentada: `1.1.0`, independiente de la versión del JAR.
- El servicio se registra después de iniciar correctamente los módulos configurados y se desregistra al deshabilitar el plugin.
- Las operaciones de base de datos devuelven `CompletableFuture`; nunca hacer `get()`/`join()` en el hilo principal.
- Los métodos que reciben `Player` se invocan con el jugador online desde el hilo principal; no retener referencias Player. Conservar UUID.
- Los callbacks que manipulen entidades, inventarios o UI deben volver al hilo principal.
- Los módulos deshabilitados deben producir `ApiException(MODULE_DISABLED)`.
- La API ofrece cuentas, monedas, balances, historial, recibos idempotentes, escrow, bancos, mercados, subastas, bazaar, empresas, tesorería, impuestos, entregas y eventos post-commit.
- Los errores tipados son parte del contrato; no analizar mensajes localizados para detectar fallos.
- La API es una frontera privilegiada. Solo integrar plugins confiables y añadir autorización propia antes de exponerla a comandos, webhooks o scripts no confiables.

### Integraciones

- Vault es opcional; puede registrar Source Economy como proveedor de economía y soporta cuentas compartidas de banco para plugins compatibles con la extensión de Vault.
- `force-priority` permanece desactivado por defecto; no desregistrar otros proveedores sin decisión explícita del administrador.
- PlaceholderAPI es opcional; expansión y placeholders se documentan por separado.
- LuckPerms se trata como integración opcional/soft dependency para el entorno de compatibilidad.
- Los conflictos de comandos/aliases y proveedores Vault competidores deben detectarse o documentarse, no resolverse silenciosamente.
- Si otro plugin registra `/pay` o `/balance`, hay que desactivar el comando duplicado en ese plugin.

## 5. Persistencia, transacciones y recuperación

### SQLite — base local predeterminada

SQLite es el proveedor predeterminado y el modo de persistencia local para una sola instancia.

Decisiones relevantes:
- WAL, foreign keys, busy timeout y conexiones de lectura `query_only`.
- Un solo escritor serializado; lecturas analíticas separadas.
- Colas acotadas: el límite observado para escrituras es 2.048 operaciones pendientes y la cola de lectura 256.
- `synchronous: FULL` prioriza durabilidad frente a rendimiento.
- Las migraciones son versionadas y se ejecutan antes de habilitar módulos.
- Los backups deben verificarse antes de rotarlos/conservarlos.
- Si no se puede crear o verificar un backup previo a migración, fallar de forma cerrada: no continuar con una migración irreversible.
- La restauración exige consola y servidor sin jugadores, crea backup de seguridad previo y contempla rollback si el arranque posterior falla.
- No reemplazar silenciosamente un backup válido con una copia parcial o corrupta.

### Mailbox y objetos recuperables

El buzón no es un simple inventario alternativo: forma parte del protocolo de entrega durable.

Patrones integrados:
- recibos versionados e idempotentes para operaciones de entrega;
- journal durable de refunds antes de reintentar cambios económicos;
- tokens únicos en PersistentDataContainer para identificar objetos entregados;
- proteger el inventario durante la entrega y guardar playerdata de Paper antes de confirmar el recibo SQL;
- reconciliar claims interrumpidos al entrar el jugador;
- poner en cuarentena los casos ambiguos, en vez de duplicar objetos o bloquear permanentemente al jugador;
- no usar un fallback inseguro que inserte objetos directamente sin reconciliación;
- conservar filas ilegibles para recuperación manual: nunca convertir una deuda de objetos en un ítem sustituto que destruya la evidencia.

La semántica correcta es recuperación idempotente y conservadora. Un caso ambiguo debe detenerse para reconciliación, no improvisar una segunda entrega.

### Migraciones y backups

- Rechazar versiones de esquema malformadas o superiores a la versión soportada antes de cambiar datos.
- Usar nombres de backup resistentes a colisiones.
- Verificar integridad SQLite y foreign keys antes de instalar una copia.
- Comprobar compatibilidad de esquema, reemplazar atómicamente y limpiar sidecars WAL.
- Mantener migraciones idempotentes y con pruebas específicas.
- No inferir que cambiar el proveedor SQL migra el contenido. La migración entre motores requiere un procedimiento separado con conteo y conciliación de saldos, operaciones, mailbox, módulos e historiales.

## 6. MySQL, MariaDB, PostgreSQL, Redis y cluster: estado real

### MySQL y MariaDB

A 1.0.3 existen proveedores remotos opt-in y certificación CI para:
- MySQL 8.0.17.
- MariaDB 10.8.
- usuarios de aplicación limitados al schema;
- modo SQL estricto, InnoDB, enforcement de foreign keys/CHECK;
- TLS con validación de CA y hostname;
- rechazo de CA no confiable, hostname incorrecto y conexiones en claro cuando TLS es obligatorio;
- migraciones con journal InnoDB, fingerprints y estados recuperables;
- lock de migración en la misma conexión física que journal, DDL y avance de `schema_version`;
- recuperación después de reiniciar la base remota sin reiniciar Paper;
- no reejecutar automáticamente escrituras interrumpidas;
- manejo idempotente de COMMIT no recibido y de COMMIT confirmado cuyo ACK se pierde;
- carga con 5.000 transferencias concurrentes por motor mediante el writer real dentro de Paper;
- conservación del valor total `100.00` y saldo final esperado `50.00` en la cuenta fuente;
- corrección de una diferencia MariaDB en el auditor de integridad: predicado binario `REGEXP` en MariaDB y `REGEXP_LIKE` en MySQL.

La certificación es de escenarios aislados y reproducibles en CI. No equivale a soak test en una red real ni a ajuste de rendimiento para un cliente concreto.

### PostgreSQL

Hay clases y dialectos independientes en el árbol actual, pero PostgreSQL está deshabilitado y no figura como motor certificado. No anunciarlo ni habilitarlo hasta contar con dialecto completo, migraciones, constraints/triggers equivalentes, TLS, recuperación, concurrencia y matriz de pruebas específica.

### Redis y cluster

- Redis es una señal Pub/Sub opcional para despertar consumidores; SQL outbox sigue siendo la fuente de verdad.
- No almacena saldos ni sustituye el ledger/outbox.
- El modo cluster permanece deshabilitado en configuración.
- Hay infraestructura de heartbeats, leases, fencing, outbox, recibos de consumidores e invalidación de caché; su presencia no certifica operación multi-nodo.
- El contrato del outbox es at-least-once. Los recibos SQL deduplican efectos SQL solo si se escriben en la misma transacción. No convierten llamadas externas ni eventos Bukkit en exactly-once.
- No habilitar cluster hasta probar dos o más nodos, particiones, reinicios, leases, fencing, lock contention, pérdida de eventos y failover.

## 7. Seguridad, concurrencia y Poka-Yoke

Lecciones técnicas que deben trasladarse a otros plugins:

1. **No tocar Bukkit Player desde workers.** Capturar UUID/nombre y verificaciones de permisos en el hilo principal antes de enviar trabajo a DB. No llamar `Player#getName`, permisos o inventario dentro de lambdas de transacción ejecutadas en worker.
2. **Colas acotadas.** Rechazar explícitamente sobrecarga en vez de permitir crecimiento ilimitado de memoria.
3. **Fail closed en persistencia.** Si faltan backups, esquema válido, recursos o cleanup crítico, no continuar ofreciendo un sistema parcialmente seguro.
4. **Aislamiento de módulos.** Un módulo opcional que falla debe liberar listeners, cancelar tareas y deshabilitar sus comandos. Si falla el core económico o el cleanup es incompleto, deshabilitar el plugin para proteger balances.
5. **No tragarse errores fatales de JVM.** La política de aislamiento no debe capturar indiscriminadamente errores fatales.
6. **Validación en el borde.** Rechazar cantidades negativas/excesivas, moneda desconocida, tipos de producto inválidos, órdenes malformadas, roles/membresías inválidos, tasas fiscales negativas y lados de orden desconocidos.
7. **Contabilidad de comisiones.** Normalizar o rechazar fees/impuestos cuyo total exceda el bruto; evitar que tasas negativas creen dinero.
8. **Locks deterministas.** Adquirir locks de cuentas en orden lexicográfico en operaciones que afectan varias cuentas, para reducir deadlocks entre instancias.
9. **Permisos de GUI y comandos.** Comprobar permiso del módulo antes de abrir menús; restringir acciones de consola a administradores; filtrar tab completion por permiso y tipo de sender.
10. **Auditoría y recuperación.** Conservar recibos y journal suficientes para determinar qué se confirmó después de una caída; no resolver incertidumbre mediante reintentos ciegos.

## 8. Rendimiento: cambios que merecen conservarse

- Bazaar: reemplazar consultas N+1 de resúmenes por lecturas agrupadas y acotadas de asks, bids y latest trades.
- Índice `(product,id)` para lookup de trades recientes; el plan SQLite debe demostrar que se usa.
- La microprueba SQLite es sintética y no debe presentarse como garantía end-to-end de rendimiento del servidor.
- En cualquier optimización, medir consultas, plan, límites de lote y concurrencia; mantener invariantes contables.
- El trabajo de rendimiento de Bazaar quedó asociado a PR #41 y #42, y la publicación 1.0.2 a PR #43.

## 9. Pruebas y evidencia de CI

La suite de CI actual es una de las mayores aportaciones del proyecto. Según el workflow observado:

- Maven `clean verify` con Java 21 para perfil Paper y perfil Spigot.
- Tests unitarios para dinero, ledger, mailbox, migraciones, order book, startup policy, límites del ecosistema y SQL remoto.
- Verificación del JAR sombreado: descriptor, configuración, mensajes y driver JDBC.
- Comparación byte-a-byte de builds reproducibles.
- Verificación de límites del JAR para evitar sombrear APIs del servidor e integraciones que deben ser provided.
- Smoke tests de Paper, Purpur y Spigot 1.21.11.
- Staging de ledger concurrente y crash recovery del mailbox.
- Pruebas MySQL 8.0.17/MariaDB 10.8.
- Matriz de seis combinaciones: Paper/Purpur/Spigot × x86_64/ARM64.
- Verificación SHA-256 del artefacto descargado antes de usarlo/publicarlo.
- Publicación de artefacto y checksum.

Cobertura específica importante:
- 1.000 transferencias concurrentes SQLite en staging.
- crashes en puntos antes/después del commit de operaciones de ítems, verificando reembolso o no reembolso según el estado durable.
- 5.000 transferencias concurrentes por cada motor SQL remoto en PR #44.
- reinicio de MySQL/MariaDB mientras Paper permanece activo.
- proxy de fallos de red para separar COMMIT perdido de ACK perdido.

**No inferir:** CI verde no prueba soak prolongado en una red productiva, todos los plugins externos posibles, ni cluster multi-nodo. Un smoke test de arranque tampoco prueba todos los flujos de gameplay.

## 10. Compatibilidad y dependencias

Matriz declarada y ejecutada por CI:
- Java 21.
- Paper 1.21.11.
- Purpur 1.21.11.
- Spigot 1.21.11.
- x86_64 y ARM64.

No anunciar Folia ni otras versiones mayores sin pruebas explícitas.

Dependencias observadas en el POM al corte:
- PlaceholderAPI 2.12.3 como provided.
- SQLite JDBC 3.55.0.0.
- MySQL Connector/J 9.3.0.
- MariaDB Java Client 3.5.3.
- JUnit Jupiter 6.1.3.
- compilador Maven 3.16.0; Surefire 3.7.0; Shade 3.6.2.

Los drivers JDBC se empaquetan para los proveedores implementados. Las APIs de Bukkit/Paper/Spigot, Adventure y las integraciones externas deben mantenerse como dependencias provided/no sombreadas según el perfil. Mantener metadatos SPI/service files cuando se sombrean drivers.

## 11. Ingeniería de releases y repositorio

- SemVer; la revisión Maven es la fuente de verdad.
- Tag oficial debe ser exactamente `v<revision>`.
- Solo publicar tras validación completa del commit de main.
- No crear release de prueba desde eventos pull_request.
- Build con permisos mínimos y credenciales persistentes desactivadas.
- El pipeline descarga el artefacto de ese run, verifica SHA-256 y publica el JAR y checksum.
- Mantener changelog, README, versión del plugin y POM sincronizados.
- No reemplazar ni retaggear una release publicada; corregir con PATCH nuevo.
- La limpieza automatizada de ramas debe usar allowlist, preservar tags/releases y saltar ramas con PR abiertos.

### Estado de repositorio observado al corte

- Rama por defecto: `main`.
- La búsqueda de branches devolvió únicamente `main`.
- No había PR abiertos en el inventario consultado.
- 44 PR históricos consultados: 25 merged y 19 closed sin merge.
- PR merged: #1–#8, #16, #22–#32, #40–#44.
- PR closed sin merge: #9–#15, #17–#21, #33–#39.
- Los PR cerrados sin merge no deben describirse como cambios integrados. Algunos objetivos se reimplementaron o consolidaron después: por ejemplo, el aislamiento de módulos de #17 quedó reconciliado mediante #24; las actualizaciones de CI/dependencias revisadas se consolidaron mediante #25; las propuestas #33/#34 y bumps #35–#39 no se integraron como esos PR.
- La antigua rama de trabajo `work/phase1-p0` ya no aparece en la búsqueda de ramas al corte. No reutilizar sus SHAs históricos como si fueran HEAD actual.

## 12. Cronología resumida de fases y PR

| Fase / PR | Resultado registrado |
|---|---|
| Auditoría inicial / Fase 0 | Auditoría de base y plan de rebranding. El punto de partida histórico era EconomyCore; se trabajó en `work/phase1-p0`. |
| Fase 1 | Identidad Maven `com.minesource.economy`, autoría Mine Source, documentación, prefijos y compatibilidad de identidad. |
| PR #1–#8 | Acceso Bukkit seguro desde workers, recuperación de mailbox, Vault accounts, CI de PR, tests monetarios, verificación JAR, smoke Paper, PlaceholderAPI opcional, hardening SQLite y validaciones Poka-Yoke. |
| PR #16 | Guía de preproducción y backup al apagar. |
| PR #22–#26 | Pipeline único tag-only, documentación de release/recuperación, aislamiento de módulos, refresh de dependencias/acciones, permisos GUI/commands. |
| PR #27 — Fase 2 | Entregas de mailbox y refunds recuperables ante crash, receipts, PDC tokens y reconciliación. |
| PR #28 — Fase 3 | Migraciones, backups verificados y restore seguro. |
| PR #29 — Fase 4 | Vault, cuentas offline, integraciones y compatibilidad de plataformas. |
| PR #30 — Fase 5 | Estrés concurrente y crash-recovery staging. |
| PR #31 — Fase 6 | Documentación de producción y builds/releases reproducibles. |
| PR #32 — Fase 7 | Límites de arquitectura, JAR boundaries y matriz Paper/Purpur/Spigot × x64/ARM64. |
| PR #40 | Release 1.0.1. |
| PR #41–#42 | Lecturas agrupadas y optimización de latest trades de Bazaar. |
| PR #43 | Release 1.0.2. |
| PR #44 | Certificación operacional MySQL/MariaDB; base de release 1.0.3. |

La auditoría inicial y los checkpoints tempranos se recuperaron de los registros de trabajo; la integración final de las fases 2–7 se contrasta con los PR merged indicados.

## 13. PRs cerrados sin merge: cómo interpretarlos

Los siguientes grupos quedaron cerrados sin merge y no deben contarse como cambios integrados:

- #9–#15: actualizaciones iniciales de Actions, PlaceholderAPI y Paper API; varias actualizaciones posteriores se consolidaron o sustituyeron.
- #17: propuesta inicial de aislamiento de módulos; la solución final se reconcilió en #24.
- #18–#21: refresh de Actions/SQLite que fue consolidado en #25.
- #33: propuesta de relocalizar el paquete SQLite; el release 1.0.1 documenta una solución distinta de carga aislada/child-first para el namespace original y retención del classloader para evitar cargar JNI dos veces.
- #34: adopción de un action compartido de Production Assurance; cerrado sin merge. No afirmar que Source Economy dependa de ese action.
- #35–#39: bumps de Adventure, Paper y Surefire cerrados sin merge; no asumir que esos upgrades concretos quedaron aplicados.

Este ledger es importante para no reabrir trabajo obsoleto ni aplicar commits de ramas antiguas sobre el estado actual.

## 14. Lecciones generales para Mine-Source

1. **Primero invariantes, luego features.** En economía, objetos y datos persistentes, diseñar la recuperación antes de exponer la operación.
2. **Idempotencia con identidad durable.** Cada operación externa/reintentable necesita una clave estable y recibo persistente; el mismo ID con otro payload debe fallar.
3. **No confundir exactamente-una-vez con reintentos.** En sistemas distribuidos se necesita outbox at-least-once más deduplicación transaccional en el consumidor.
4. **El hilo principal es una frontera Bukkit.** Capturar datos del jugador antes de entrar al worker; volver al hilo principal para UI/inventario/entidades.
5. **Fallar cerrado ante incertidumbre destructiva.** Es preferible cuarentena/manual recovery a duplicar dinero/objetos o destruir evidencia.
6. **Módulos opcionales necesitan ownership y cleanup.** Registrar listeners/tareas/comandos por módulo y revertirlos si el módulo falla.
7. **Permisos deben cubrir GUI, comandos y tab completion.** Ocultar un comando no sustituye comprobar autorización al ejecutar la acción.
8. **Migraciones no son solo DDL.** Requieren backups, fingerprints, locks, estados recuperables y prueba de interrupciones.
9. **No declarar soporte por tener un adapter.** Cada motor/plataforma necesita matriz, smoke, integración y escenarios de fallo.
10. **La release debe ser reproducible y verificable.** SHA-256, artefacto del mismo run, tag igual a Maven y gates completos.
11. **Optimizar con evidencia.** Batching e índices deben acompañarse de plan de consulta y benchmark, sin exagerar el resultado.
12. **Mantener el ledger de PR.** Merged, closed-unmerged y open son estados distintos; una rama eliminada no significa que su PR se integrara.

## 15. Discrepancias y pendientes documentales al corte

- `docs/STORAGE.md` todavía contiene frases que indican que MySQL/MariaDB esperan certificación final, mientras que el changelog 1.0.3 y `docs/REMOTE_SQL_CI_CERTIFICATION.md` registran la certificación CI completada. Actualizar esos textos en el repositorio fuente en una tarea documental posterior para evitar mensajes contradictorios.
- Algunas notas históricas de la subfase 6.5 describían la certificación como pendiente porque fueron escritas antes de PR #44. Conservarlas como snapshots históricos, pero añadir una referencia posterior al resultado de #44.
- El inventario de SQL remoto documenta infraestructura de PostgreSQL, pero POM/configuración y documentación actual lo mantienen deshabilitado. No elevarlo a soporte.
- Cluster/Redis, failover multi-nodo y soak testing prolongado siguen fuera del alcance certificado de 1.0.3.
- La matriz CI cubre las versiones/plataformas descritas; no sustituye validación en cada combinación concreta de plugins de terceros de una red.

## 16. Fuentes primarias

### Repositorio y documentación viva
- [Source-Economy](https://github.com/Mine-Source/Source-Economy)
- [README](https://github.com/Mine-Source/Source-Economy/blob/main/README.md)
- [Changelog](https://github.com/Mine-Source/Source-Economy/blob/main/CHANGELOG.md)
- [Release procedure](https://github.com/Mine-Source/Source-Economy/blob/main/RELEASE.md)
- [API Bukkit](https://github.com/Mine-Source/Source-Economy/blob/main/docs/API.md)
- [Storage](https://github.com/Mine-Source/Source-Economy/blob/main/docs/STORAGE.md)
- [Remote SQL CI certification](https://github.com/Mine-Source/Source-Economy/blob/main/docs/REMOTE_SQL_CI_CERTIFICATION.md)
- [MySQL/MariaDB migration and recovery](https://github.com/Mine-Source/Source-Economy/blob/main/docs/MYSQL_MARIADB_MIGRATION_RECOVERY.md)
- [Build & Release workflow](https://github.com/Mine-Source/Source-Economy/blob/main/.github/workflows/build.yml)

### Pull requests de fases y decisiones principales
- [PR #1](https://github.com/Mine-Source/Source-Economy/pull/1) — seguridad de acceso Bukkit, mailbox y Vault.
- [PR #8](https://github.com/Mine-Source/Source-Economy/pull/8) — auditoría Poka-Yoke/SQLite.
- [PR #24](https://github.com/Mine-Source/Source-Economy/pull/24) — aislamiento de módulos.
- [PR #26](https://github.com/Mine-Source/Source-Economy/pull/26) — permisos de GUI/comandos.
- [PR #27](https://github.com/Mine-Source/Source-Economy/pull/27) — mailbox crash-recovery.
- [PR #28](https://github.com/Mine-Source/Source-Economy/pull/28) — migraciones/backups/restore.
- [PR #29](https://github.com/Mine-Source/Source-Economy/pull/29) — integraciones/compatibilidad.
- [PR #30](https://github.com/Mine-Source/Source-Economy/pull/30) — stress/crash recovery.
- [PR #31](https://github.com/Mine-Source/Source-Economy/pull/31) — docs/reproducible builds.
- [PR #32](https://github.com/Mine-Source/Source-Economy/pull/32) — matriz de certificación final.
- [PR #41](https://github.com/Mine-Source/Source-Economy/pull/41) y [PR #42](https://github.com/Mine-Source/Source-Economy/pull/42) — rendimiento Bazaar.
- [PR #44](https://github.com/Mine-Source/Source-Economy/pull/44) — certificación MySQL/MariaDB.

---
**Regla de mantenimiento de Universe:** actualizar este documento solo con un nuevo corte fechado o una sección de adenda con SHA y evidencia. No reescribir el historial para borrar estados anteriores; mantener separadas implementación, validación CI, validación en servidor real y soporte de producción.
