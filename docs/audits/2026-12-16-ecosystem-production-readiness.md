# Auditoría de preparación para producción — ecosistema Mine-Source

**Fecha de corte:** 2026-12-16  
**Ámbito:** los ocho plugins de Mine-Source y el sistema común de calidad.  
**Rama de documentación:** audit/ecosystem-production-readiness-2026-12-16  
**Estado global:** **ningún plugin tiene todavía una certificación de producción completa bajo los criterios definidos aquí.**

> Esta auditoría es una línea base de preparación, no una certificación externa ni una revisión manual línea por línea de cada clase. Se basa en los ocho árboles main, manifiestos y workflows, documentación de preproducción, inventario de pruebas, PRs y evidencias de CI inspeccionadas. La revisión detallada de implementación, seguridad y comportamiento continuará plugin por plugin con este backlog como contrato.

## 1. Conclusión ejecutiva

El ecosistema ha avanzado considerablemente en hardening, persistencia, documentación, pruebas unitarias, compatibilidad y automatización. Sin embargo, los resultados disponibles no justifican afirmar que los ocho productos estén listos para producción ni que Source-Core esté certificado de forma definitiva.

| Plugin | Evidencia útil encontrada | Estado de preparación |
|---|---|---|
| Source-Core | 18 archivos detectados en inventario de pruebas; build y smoke tests Paper/Purpur, compilación Spigot y pruebas de carga separadas | **Incompleto**: runner común en PR draft; 61 acciones GUI sin fixture |
| Source-Economy | 8 archivos de prueba; ledger, transacciones, mailbox, migraciones, integraciones, reproducibilidad, crash recovery y matriz x64/ARM64 | **Más avanzado**, pero no certificado: barreras GUI y escenario económico pendientes; PR SQLite y QA abiertos |
| Source-Admin | 25 archivos de prueba; seis workflows; base de datos, permisos, integraciones y staging | **Preproducción/RC**, no certificado: fallo runtime Spigot en una ejecución principal; aceptación de proveedores externos pendiente |
| Source-AnticheatVolt | 70 archivos detectados; pruebas de propiedades, fuzzing, protocolos, Paper y Velocity | **Incompleto/bloqueado por integración**: una aserción de réplica de mundo devolvió UNKNOWN; falta corpus etiquetado de legítimos y trampas |
| Source-Chat | 8 archivos de prueba; hardening de privacidad, regex, filtros, correo y reload | **Incompleto**: inventario de comandos del manifiesto incompleto y escenario privado falla con la configuración actual de la prueba |
| Source-Warp | 6 archivos de prueba; seguridad de comandos, RTP y transacciones | **Incompleto**: workflow main solo compila/verifica; GUI truncada y escenario TPA sin ubicación segura |
| Source-Games | 1 archivo de prueba detectado; hardening de arenas, recuperación y defaults seguros | **Cobertura insuficiente**: no hay runtime multijugador en el workflow principal |
| Source-Cosmetics | 1 archivo de prueba detectado; validación YAML y hardening de defaults | **Incompleto; alerta de prioridad alta**: el diagnóstico reportó 81 errores de formato en el catálogo |

Los estados no son rankings absolutos. Source-Economy aporta la evidencia más fuerte de integridad transaccional; Source-AnticheatVolt tiene una suite amplia de propiedades y fuzzing; Source-Admin tiene mucha lógica de almacenamiento, permisos e integración. Cada uno requiere pruebas propias de su dominio.

### Bloqueos transversales

1. El runner Minecraft compartido **no está consolidado en MineSource-Universe**. La primera implementación vive en el PR #19 de Source-Core.
2. Los manifiestos de QA en las ramas usan el contrato heredado runnerContract 2; el workflow reutilizable de Universe valida otro esquema normalizado. No son intercambiables.
3. Ninguno de los ocho repositorios tiene aún el manifiesto común en main; existe trabajo de incorporación en PRs, pero todavía no es una barrera activa y consolidada.
4. La cobertura GUI actual no equivale a cobertura funcional. Varias ejecuciones llegan al límite de 100/120 botones y dejan estados pendientes; los botones sin fixture se omiten deliberadamente por seguridad.
5. Una acción no clasificada no debe pulsarse a ciegas, pero tampoco puede considerarse cubierta ni permitir la certificación.
6. La matriz de plataformas del catálogo Universe es más amplia que la evidencia documentada para algunos plugins. Debe armonizarse con POM/Gradle, descriptores y smoke tests reales.

## 2. Método y alcance

### Fuentes revisadas

- Árboles recursivos de main: SHA exacto, archivos rastreados, workflows y archivos de prueba.
- Workflows de build, release, runtime, integración y carga; documentación de instalación, preproducción y compatibilidad.
- Los 146 pull requests existentes entre los ocho repositorios. El inventario completo se conserva en [pull-request-ledger](2026-12-16-pull-request-ledger.json).
- Los manifiestos .github/qa/production-assurance.json presentes en ramas QA, no en main; se compararon con los esquemas de Universe.
- Informes JSON y artefactos de QA sintético del 16 de diciembre de 2026.
- Documentación pública de competidores consultada en la fecha de corte. Sus claims son referencias de mercado, no pruebas independientes.

### Estados

- **Not assessed:** evidencia insuficiente.
- **In progress:** hay pruebas/inventario, pero falta cobertura obligatoria.
- **Blocked:** fallo reproducible o requisito obligatorio que no puede completarse.
- **At risk:** evidencia positiva, pero quedan fallos o staging externo sin resolver.
- **Production Assurance Passed:** todos los gates aplicables pasan en el mismo commit, con el mismo artefacto/hash publicado, sin pruebas obligatorias omitidas.
- **Expired:** un cambio de código, dependencia, configuración, plataforma o runner invalida una evaluación previa.

**Ningún workflow verde aislado concede Production Assurance Passed.** Tampoco lo concede un JAR generado, un servidor que arranca o un PR titulado “production”.

### Limitación explícita

El inventario y la comparación de evidencias son profundos, pero todavía no se ha realizado una lectura/revisión manual de cada clase de todos los repositorios ni una explotación de todos los caminos de código. Esa es la siguiente fase de trabajo individual. Los fallos del harness no se atribuyen automáticamente al producto.

## 3. Inventario de main y pruebas

Las rutas completas de pruebas y SHA de los árboles se conservan en [test-inventory](2026-12-16-test-inventory.json).

| Repositorio | SHA main abreviado | Archivos rastreados | Archivos detectados en inventario de pruebas | Enfoque principal |
|---|---:|---:|---:|---|
| Source-Chat | ea390340 | 126 | 8 | filtros, privacidad, reglas, abuso, menú y moderación |
| Source-Economy | bb6ba4cf | 146 | 8 | ledger, dinero, mailbox, migraciones, order book |
| Source-Warp | ddd70d86 | 137 | 6 | descriptor, YAML, comandos, RTP, transacciones y safe spots |
| Source-Games | 3782bd92 | 61 | 1 | SafetyRules |
| Source-Cosmetics | 578aad36 | 36 | 1 | defaults seguros |
| Source-Core | e4a313ae | 140 | 18 | comandos, configuración, persistencia, límites, trackers y load harness |
| Source-Admin | 4c29ca3d | 242 | 25 | DB, migraciones, proveedores, permisos, auditoría, snapshots |
| Source-AnticheatVolt | a4864861 | 967 | 70 | movimiento, protocolo, paquetes, seguridad proxy, réplica y fuzzing |

El conteo es un inventario de archivos, no una medida de calidad o coverage. Una clase puede tener muchas pruebas unitarias sin demostrar un flujo de jugador; un harness externo puede no aparecer como test Java. Las pruebas runtime se registran aparte.

## 4. Auditoría por plugin

## 4.1 Source-Core

**Commit:** e4a313ae528613e6adeb2b6fd60b6d1720947fef  
**POM:** 1.0.11  
**Plataformas declaradas:** Paper, Spigot y Purpur.  
**Evidencia main:** build #49713106218 pasó; load test #49713032183 pasó en un SHA anterior (9ba4b242), no en el mismo SHA del build actual.

### Evidencia sólida

- Pruebas de comandos, configuración, permisos, SQLite, perfiles de jugador, trackers, límites, limpieza y rate-limits.
- Inspección del JAR y dependencias SQLite; compatibilidad de compilación Spigot 1.21.11.
- Smoke tests Paper y Purpur 1.21.11 y matriz adicional Paper 26.3/ARM64 en el workflow.
- Workflow separado de jugadores sintéticos/carga.
- El PR #18 corrigió la serialización/carga Adventure que daba NoSuchMethodError en Paper 26.3.

### Hallazgo del runner

PR #19, [QA: establish reusable Mine-Source disposable-server test bench](https://github.com/Mine-Source/Source-Core/pull/19), sigue draft.

La ejecución #49752567334 terminó con 457 comprobaciones aprobadas y 61 controles GUI sin fixture (62 fallos en el resumen si se cuenta el fatal del runner). Después de corregir la expresión regular del detector de menú de módulos, el falso fallo al abrir /preferences desapareció. Los 61 controles restantes no se pulsaron por falta de fixture segura con precondiciones, postcondiciones y limpieza. Son **cobertura pendiente**, no 61 defectos confirmados de Source-Core.

### Backlog obligatorio

1. Cerrar inventario de cada comando, alias, permiso, módulo, clave de configuración, listener, pantalla y botón.
2. Añadir fixtures para navegación, lectura, edición, confirmación, cancelación y acciones irreversibles; exigir estado observable y cleanup/rollback.
3. Cubrir /preferences, estaciones virtuales, guide, limpieza, presets, backup/restore, módulos, protección, limitadores, entidades y chunks.
4. Validar permisos player/op y que quien no tiene permiso no modifica estado ni obtiene datos.
5. Probar inventario: click, shift-click, drag, hotbar, offhand, cierre, disconnect/reconnect, lleno, duplicación y pérdida de items.
6. Probar configuración por mundo, límites, YAML corrupto y recuperación sin sobrescritura.
7. Medir carga con perfiles de entidades, chunks, redstone, bloques, inventarios y jugadores; recoger MSPT, heap, CPU y allocations.
8. Revisar que no se cargan chunks ni se bloquea el hilo principal en tareas/escaneos.
9. Verificar módulos activos/inactivos, reload, disable y reinicio, sin tareas/listeners/servicios huérfanos.
10. Completar matriz Paper/Spigot/Purpur con runtime real donde se anuncie soporte y el mismo JAR.

**Competencia y diferenciación:** EssentialsX anuncia 160+ comandos y fuerte interoperabilidad Paper/Spigot. Source-Core no debe competir contando comandos, sino con administración poka-yoke, configuración GUI, límites medibles, diagnóstico seguro, aislamiento de fallos y presupuesto de impacto por módulo. Referencia: https://www.essentialsx.net/.

**Estado:** In progress. Es una buena base de build/runtime; aún no hay certificación funcional completa.

## 4.2 Source-Economy

**Commit:** bb6ba4cff82270a55c4ebb5f0b5d87453fc51a65.  
**Plataformas documentadas:** Paper, Spigot y Purpur 1.21.11; Java 21. Folia y varias instancias sobre SQLite compartido no están soportados.

### Evidencia sólida

- 8 archivos de pruebas para Money, LedgerInvariant, MailboxStore, migrations, OrderBook, module startup policy y límites del ecosistema.
- Workflows Paper/Spigot verify, comprobación de SQLite JDBC, reproducibilidad byte a byte, límites del JAR, smoke Paper/Purpur/Spigot, integraciones Vault/PlaceholderAPI/LuckPerms y matriz x64/ARM64.
- Staging documentado para 1.000 transferencias concurrentes, rollback/refund tras crash, evitar doble reembolso, backup/restore y journal recovery.
- Fases 1–7 de hardening integradas mediante PRs #25–#32.
- Main build #49678218068 pasó el 15 de diciembre.

### Hallazgos pendientes

- PR #33, aislamiento del driver SQLite, sigue abierto. Debe revisarse por el classloader/servicio JDBC cuando varios plugins empaquetan SQLite.
- PR #34, adopción del QA sintético común, falla actualmente.
- El informe de esa rama registró 2.801 checks aprobados, 12 fallidos y un fatal. Once fallos son barridos GUI truncados al límite de 100 botones y con estados restantes. Un escenario de transferencia esperaba otro mensaje/estado de saldo; se observó “Saldo de SourceQAGuest ... $100.00”. Revisar fixture, estado inicial y aserción antes de atribuirlo al plugin.
- La guía preproducción reconoce que no hace click-through de todos los botones ni valida todos los plugins externos.

### Backlog obligatorio

1. Revisar PR #33 y demostrar JDBC/classloader con varios plugins que empaquetan SQLite, reinicios y dependencias.
2. Completar fixtures GUI para shop, bazaar, markets, AH, player shops, bank, stocks, company, treasury, analytics y mailbox.
3. Probar invariantes: suma exacta de saldos, débito/crédito atómico, precisión, rounding, impuestos y fees.
4. Probar double-click, retry, replay, concurrencia, cuentas inexistentes, offline, saldo insuficiente y límites.
5. Probar crash en cada frontera de transacción: reserva, commit, journal cleanup y restore.
6. Probar attachments/mail, inventario lleno, PDC/metadata, claim duplicado e idempotencia.
7. Probar backups, restore, migraciones repetidas, disco lleno, WAL, corrupción y rollback.
8. Probar integraciones presentes/ausentes/incompatibles y re-registro tras reload/restore.
9. Exigir todos los jobs x64/ARM64 verdes en el mismo commit de release.
10. Confirmar que sin Vault el ledger interno sigue siendo la fuente de verdad.

**Competencia y diferenciación:** EconomyShopGUI publica integración con varios sistemas de economía y plugins de tienda/spawner, además de API y web editor. Source-Economy debe demostrar invariantes: moneda nunca creada/perdida, journal exactamente-una-vez, compra y entrega atómicas y compatibilidad por versión. Referencias: https://modrinth.com/mod/economyshopgui y https://www.spigotmc.org/resources/economyshopgui.69927/.

**Estado:** At risk / in progress. Es la evidencia transaccional más sólida del ecosistema, pero no está certificada.

## 4.3 Source-Admin

**Commit:** 4c29ca3d514118e807b188613215566e12259856.  
**Versión documentada:** 1.1.0-rc.1.  
**Alcance:** administración de un servidor; LiteBans/AdvancedBan/LibertyBans conservan la autoridad de sanciones.

### Evidencia sólida

- 25 archivos de pruebas y seis workflows.
- Tests de descriptor, service registry, SQLite, migraciones, backup/restore, auditoría, proveedor de sanciones, permisos, snapshots, serialización y rate limiting.
- Checklist de preproducción concreto: restauración de Staff Mode, inventario, apagado abrupto, permisos, auditoría y ausencia/fallo de proveedores.
- Workflows API compatibility, extended staging, integración standalone y runtime Spigot.
- PR #9 integró gran parte de la GUI administrativa y providers.

### Hallazgos pendientes

- Main Spigot runtime #49528381705 falló con IllegalStateException: AsyncStructureSpawnEvent cannot be triggered asynchronously from primary server thread durante generación de estructuras/chunks. No atribuirlo al plugin sin reproducirlo en un servidor de control sin SourceAdmin.
- Manifiesto QA tiene un solo root/probe GUI para cinco grupos de funciones.
- La ejecución del runner de la rama QA reportó un error de cleanup por falta de captura del identificador HelpOP; corregir el fixture antes de usarlo como evidencia.
- Compatibilidad con JARs oficiales de LiteBans, AdvancedBan, LibertyBans, LuckPerms y CoreProtect requiere aceptación por versión exacta. Un mock/fixture no acredita integración externa.

### Backlog obligatorio

1. Reproducir el fallo de world generation con y sin SourceAdmin y aislar servidor, plugin o harness.
2. Ejecutar checklist completo Paper 1.21.11 y Spigot 1.21.11; probar Purpur runtime si permanece en la matriz.
3. Validar recuperación de Staff Mode tras disconnect, crash, DB down, blob corrupto y fallo entre snapshot/restauración.
4. Probar permisos read-only/edit, self/escalate, operator, bypass y revalidación al hacer click.
5. Fixtures GUI para perfil, invsee/endersee, staff mode, vanish, freeze, reports, HelpOP, sugerencias, mantenimiento, whitelist, operadores y backups.
6. Probar doble click/retry de acción crítica: una operación y una entrada de auditoría.
7. Inyectar fallo/timeout de cada API opcional y aislar el provider sin deshabilitar otros módulos.
8. Validar JARs oficiales por versión exacta y guardar hashes. No escribir directamente en DB del proveedor ni reemplazar sus comandos globales.
9. Probar conflictos de comandos, auditoría y exportación CSV con neutralización de fórmulas.
10. Demostrar que la ausencia de provider/Discord/LuckPerms no impide el arranque ni las funciones base.

**Competencia y diferenciación:** StaffHQ documenta un hub multiintegración de anticheats, sanciones, LuckPerms y CoreProtect; LiteBans mantiene su propia autoridad de sanciones cross-server. SourceAdmin debe destacar en operaciones seguras, recuperación exacta, providers fail-closed y auditoría, no duplicar el motor de sanciones. Referencias: https://staffhq.net/docs/integrations y https://www.spigotmc.org/resources/litebans.3715/.

**Estado:** In progress / at risk. Es RC y tiene documentación avanzada; falta evidencia de proveedores exactos y recuperación final.

## 4.4 Source-AnticheatVolt

**Commit:** a486486178ac9ba70989e890c670aabc9037df96.  
**Plataformas:** Paper y Velocity; son componentes separados y deben probarse por separado y juntos.

### Evidencia sólida

- 70 archivos detectados de pruebas, incluidos movimiento, serialización de paquetes, plugin messaging, proxy, mundo replicado y property/fuzz.
- Gradle construye common, Paper y Velocity; runtime smoke comprueba carga Paper 1.21.11 y Velocity 3.4.0-SNAPSHOT.
- Pruebas deterministas/property: 20.000 muestras de movimiento; fuzz de 10.000 primitive payloads y 5.000 payloads por decoders; cobertura IDs protocolo 1.21.11.
- Integración staging Paper + Velocity, clientes sintéticos, packet fuzz y métricas.
- Mensajería Paper→Velocity con HMAC, timestamp, nonce y rechazo de replay; la clave compartida es requisito.

### Fallo concreto de integración

En run #49695062396:
- Paper runtime, Velocity runtime y Paper control pasaron.
- Paper performance comparison pasó.
- Paper–Velocity scripted client integration falló en caso de romper un bloque.
- El artefacto registra el estado del bloque visto por el cliente como UNKNOWN aunque el chunk figure cubierto; el journal no conservó el evento esperado. No hubo export de trazas de movimiento ni revisión de violaciones; la ejecución no completó.

Esto **no prueba que la detección anticheat sea incorrecta**; sí demuestra que la prueba de réplica de mundo no es válida todavía. Hay que aislar captura, decoder, scheduler, presupuesto de paquetes y fixture.

### Backlog obligatorio

1. Resolver la aserción de réplica por jugador con test de control sin plugin; separar paquete perdido, baseline tardío, decoder, presupuesto y fixture.
2. Crear corpus etiquetado legítimo y adversarial por versión/protocolo: caminar, sprint, sneak, salto, knockback, pose, inventarios; deltas imposibles, timer, packet bursts, ordering, malformed packets, reach/place.
3. Guardar seed, versión, mundo, ping, jitter y loss.
4. Calcular false-positive rate solo sobre muestras legítimas etiquetadas y detection recall por check adversarial.
5. Perfiles latency 0/50/100/250/500 ms, jitter, burst y pérdida.
6. Matriz Paper y Velocity con forwarding moderno, clientes a través del proxy, autenticación, origen, nonce, expiración y replay.
7. Fuzz con límites de CPU/memoria; evitar excepciones y colas ilimitadas.
8. Carga 1/20/50/100 jugadores: TPS/MSPT, CPU, heap, GC, allocations, bytes/jugador, journal y drops frente a servidor de control.
9. No activar auto-kick/ban/setback hasta tener corpus benigno suficiente, thresholds calibrados y revisión de falsos positivos.
10. Excluir estados no modelados o validarlos correctamente; no calificarlos con simulación parcial.

**Competencia y diferenciación:** GrimAC publica movimiento predictivo multithread, réplica de mundo por jugador y compensación de latencia/inventario. SourceAnticheatVolt debe competir con precisión medida, trazas reproducibles, baja carga demostrada y false positives publicados por corpus, no con claims de bypass imposible. Referencias: https://grim.ac/page/about y https://github.com/Grim-AC/Grim.

**Estado:** Blocked para la integración de mundo/proxy; in progress para calibración anticheat.

## 4.5 Source-Chat

**Commit:** ea390340f263cd9d5cd2d1294be38cb78dae92c4.  
**Versión indicada en documentación/workflow:** 4.1.1.  
**Plataforma comprobada en main:** Paper 1.21.11; el workflow actual no demuestra runtime equivalente en Spigot/Purpur. PR #51 trabaja el contrato neutral de plataforma. El catálogo Universe debe corregirse o demostrar esas plataformas.

### Evidencia sólida

- 8 archivos de pruebas: abuso, command policy, config safety, regex, clear infractions, menus, safeguards y prioridad.
- Build main ejecuta Maven verify y arranca Paper 1.21.11 con info/reload.
- PRs históricos #13–#41 añadieron hardening: preservación YAML corrupto, límites regex, Unicode/URL, privacidad de comandos, GUIs, lifecycle PlaceholderAPI, worker queue y recovery SourceMail.
- Checklist de preproducción cubre filtros, evasiones, SocialSpy, CommandGuard, Discord, SourceMail, persistencia y reload.

### Hallazgos de QA

El informe PR #52 registró 780 checks aprobados y 15 fallidos más el fatal:
- 10 comandos namespaced expuestos no estaban inventariados en manifiesto: ayuda, comandos, dc, discord, guia, info, pagina, servidor, tienda y web.
- Dos GUI sweeps se cortaron al límite de 100 botones.
- El escenario privado no declaró cleanup.
- El test reply recibió “Ese jugador tiene los mensajes privados desactivados”. El fixture debe probar de forma explícita ambas políticas: PM deshabilitado y PM permitido. No asumir defecto hasta contrastar el contrato y los defaults.

### Backlog obligatorio

1. Inventariar todos los comandos/aliases, incluidos namespaced y admin.
2. Fixtures GUI de canales, mensajes, filtros, moderación, SourceMail, configuración, paginación y respuestas.
3. Corpus filtros ES/EN: Unicode, homoglyphs, invisibles, separadores, dominios, IPv4, TLD, evasión y regex patológicas.
4. Medir ejecución regex con mensajes grandes y ráfagas; límite de consultas no sustituye límite CPU.
5. Validar privacidad PM, reply, canales restringidos, SocialSpy, CommandSpy, logs y Discord; nunca exponer auth/recovery commands ni mensajes privados sin permiso explícito.
6. Probar cooldown, flood, repetición y retry entre disconnect/reconnect/reload.
7. Probar SourceMail attachments: PDC/metadata, stack, inventario lleno, tamaño excesivo, claim duplicado y crash entre commit/marker cleanup.
8. Discord webhook allowlist, destinos bloqueados, TLS, timeout, rate limit, tokens y reconnect.
9. Demostrar aislamiento: fallo Tokens/Discord/PAPI no rompe el pipeline de chat.
10. Resolver soporte real Paper/Spigot/Purpur y actualizar POM, README, catalog y CI.

**Competencia y diferenciación:** VentureChat publica canales, PM, party, mute, cooldown, filter, anti-spam y sincronización Bungee; ChatControl Red publica reglas sobre chat, comandos, signs/books, filtros y canales. SourceChat debe diferenciarse en privacidad, regex con presupuesto CPU, explicabilidad, simulación segura y SourceMail recuperable. Referencias: https://www.spigotmc.org/resources/venturechat.771/ y https://plugins.astroworldmc.com/plugins/chatcontrol (ficha secundaria, no documentación primaria del autor).

**Estado:** In progress / not fully assessed.

## 4.6 Source-Warp

**Commit:** ddd70d86291c3cc3aa2ceeeb3ea6beb9f6db1990.  
**POM:** 1.0.0; Paper API 1.21.11, Java 21; Folia no soportado.  
**Evidencia main:** Maven verify y artifact; no inicia servidor Paper/Spigot/Purpur en el workflow principal.

### Evidencia sólida

- 6 archivos de prueba: descriptor, YAML, command safety, RTP service, DB transaction y safe spot.
- PR #1–#3 integraron SQLite runtime, hardening y SQLite-only.
- Soft-dependencies: Vault, PlaceholderAPI, Multiverse-Core, WorldGuard y WorldEdit.
- Catálogo declara Paper/Spigot/Purpur, pero POM/workflow principal solo prueban Paper; hay que resolverlo.

### Hallazgos QA

Informe QA: 928 checks aprobados y 4 fallidos:
- Tres roots GUI (main, warps, homes) superaron el límite de 100 botones y dejaron estados pendientes.
- TPA llegó a enviar solicitud, pero el mundo test respondió “No se encontró una ubicación segura”. Puede ser fixture flat o lógica de safe spot; repetir con fixture de terreno seguro y mundo generado para clasificarlo.

### Backlog obligatorio

1. Añadir disposable Paper runtime a main; Spigot/Purpur solo cuando la matriz esté declarada/probada.
2. Completar fixtures de todos los menús; sweep de 100 botones no es coverage total.
3. Probar sethome, delete/rename, warps, favoritos, ratings, TPA accept/deny/expire, cooldown y spam.
4. Safe spots en biomas/alturas, agua/lava, cactus, magma, void, world border, WorldGuard, claims, terrain generated y chunks unloaded; no cargar chunks inesperadamente.
5. Cambio de mundo, Multiverse, teleports cross-world, respawn, muerte, offline target, logout durante TPA y rollback.
6. RTP concurrency, timeout, limits, costs y chunk load; medir MSPT.
7. Command ownership con Essentials/CMI y aliases/namespaces.
8. Revisar JDBC y Paper libraries: ausencia, incompatibilidad, bootstrap, reload y coexistencia SQLite.
9. Persistencia, migración, backup/restore y crash.
10. Actualizar Actions y quitar warning Node 20 del PR #5.

**Competencia y diferenciación:** HuskHomes publica homes, warps, public homes, TPA, previous/offline position teleports y amplia matriz de plataformas/versiones. SourceWarp debe competir con safe spots explicables, no chunk loads, protección de claims/worlds y TPA idempotente. Referencia: https://modrinth.com/plugin/huskhomes/.

**Estado:** In progress; runtime main y cobertura funcional insuficientes.

## 4.7 Source-Games

**Commit:** 3782bd92a233d339a19a5c0f30c6eeb19744ee17.  
**POM:** 1.4.4, Java 21, Paper 1.21.11. Folia disabled.  
**Evidencia main:** Maven verify y validación del JAR/JUnit/resources; no hay servidor Paper con jugadores sintéticos en build principal.

### Evidencia sólida

- Un archivo de pruebas detectado: SafetyRulesTest.
- PR #1–#3 añadieron hardening, recuperación fail-closed, validación mapas y safe defaults.
- README documenta arenas, lobby, comandos, juegos, recompensas, eventos y setup.
- Eventos automáticos y cambios globales de tiempo/clima desactivados por defecto; arena debe verificarse antes de activarse.

El informe de la ejecución QA de la rama (#49695052112) registró 309 comprobaciones aprobadas. La única aserción fallida fue el barrido GUI del menú admin: llegó al límite de 100 botones y dejó 8 estados pendientes. No se identificó un defecto funcional confirmado en ese informe; el bloqueo es de cobertura/fixture.

### Backlog obligatorio

1. Añadir unit tests para arena bounds, spawn positions, game rules, rewards, score, stats, commands during game, world management y migration.
2. Paper efímero con 2–50 jugadores y perfiles de arena.
3. Lifecycle: queue/join, countdown, start, play, win/loss, cancel, leave, spectator, disconnect/reconnect, shutdown/recovery.
4. Impedir doble arena por jugador, espectadores modificando juego y edición/borrado de arena activa.
5. Premio y estadísticas exactly-once tras retry, doble click, desconexión y crash.
6. Arenas incompletas, spawns insuficientes, mundo descargado, bounds inválidos, lobby ausente y datos antiguos.
7. Eventos auto con concurrency, cooldown, prioridad, cancelación, scheduler y shutdown.
8. Vault/PAPI presente/ausente/incompatible sin romper el resto.
9. Aislar mundo minijuego para que comandos/inventario/bloques/daño/clima no escapen a survival.
10. Coverage GUI admin/player con fixtures de estado.

**Competencia y diferenciación:** MinigameFramework publica máquina de estados por fases, teams, spectators, world management, GUIs, stats SQL y progression. SourceGames debe competir con creación/validación segura de arenas, lifecycle determinista y premios exactly-once. Referencias: https://modrinth.com/plugin/minigameframework y https://modrinth.com/project/minigames-framework.

**Estado:** In progress; una prueba unitaria no aporta evidencia suficiente para producción.

## 4.8 Source-Cosmetics

**Commit:** 578aad369e472b49cf5554ea2c600f578657c906.  
**POM:** 1.0.0, Java 21, Paper 1.21.11. Descriptor usa api-version 1.21.11. No declarar Spigot/Purpur sin runtime verificado.

### Evidencia sólida

- Un test detectado: SafetyDefaultsTest.
- Workflow valida YAML y ejecuta Maven verify; no inicia Paper runtime ni clientes sintéticos en main.
- PR #1–#3 separaron SourceChat, desacoplaron economy y reforzaron seguridad/persistencia.
- README documenta tienda, monedas, diez tipos cosméticos, placeholders e independencia del chat.

### Hallazgo QA de prioridad alta

El autodiagnóstico /scosmetics check registró **81 entradas con formato inválido o tags no permitidos** en el catálogo, incluidos valores de namecolor/chatcolor como blanco-perla-2, gris-plata-2, marron-tierra-2, blanco, negro-suave y rojo. Es una alerta del diagnóstico del producto en la rama probada y requiere revisar la regla de validación y los valores concretos. No silenciar el diagnóstico ni ocultar entradas por límite: determinar si los datos son inválidos o si el validator rechaza una sintaxis MiniMessage válida.

### Backlog obligatorio

1. Resolver las 81 alertas y añadir regresiones para cada formato permitido/prohibido.
2. Validar semánticamente el catálogo entero de 1.129 elementos: IDs, valores, materiales, precios, permisos y duplicados; YAML parseable no basta.
3. Paper runtime con clientes y pruebas de los diez tipos cosméticos.
4. Compra atómica: débito, ownership persistente y equip/refresh; rollback si falla, sin doble cobro en retry.
5. Probar currency internal/Vault, saldo insuficiente, provider ausente/incompatible, precios negativos/overflow y compras simultáneas.
6. Permisos por cosmético, ownership defaults, límites, exclusividad, cambio de rango e import SourceChat 3.x.
7. SourceChat + un chat plugin de terceros: placeholders, tab, join/quit, formato y autonomía.
8. Budget para partículas/estelas/animaciones; carga con muchos usuarios, toggles, cambios de mundo y cleanup on quit.
9. YAML corrupto, migrations, cache refresh, equip/logout/rejoin y persistencia.
10. Fixtures completas GUI. QA cortó tienda al límite de 120 botones y dejó 56 estados pendientes.

**Competencia y diferenciación:** UltraCosmetics publica gadgets, pets, mounts, morphs, hats y partículas, traducciones y MySQL. SourceCosmetics es más específico en tienda/cosméticos de chat; debe diferenciarse por interoperabilidad, compras seguras, catálogo ES/EN validado y bajo coste de renderizado. Referencia: https://modrinth.com/plugin/ultracosmetics.

**Estado:** In progress, con alerta de catálogo que debe resolverse antes de release estable.

## 5. Registro de pull requests

Se revisaron 146 PRs. El ledger JSON guarda número, título, estado, draft, merge status, head/base y fechas.

| Repositorio | PRs totales | Abiertos | Integrados |
|---|---:|---:|---:|
| Source-Chat | 52 | 8 | 44 |
| Source-Economy | 34 | 2 | 20 |
| Source-Warp | 6 | 3 | 3 |
| Source-Games | 6 | 2 | 3 |
| Source-Cosmetics | 13 | 2 | 11 |
| Source-Core | 19 | 3 | 10 |
| Source-Admin | 11 | 1 | 2 |
| Source-AnticheatVolt | 5 | 2 | 2 |
| **Total** | **146** | **23** | **85** |

Los demás están cerrados sin merge, incluyendo borradores descartados y Dependabot. No asumir que todo PR cerrado se integró; consultar ledger.

### PR abiertos y decisión

- **Source-Chat:** #52 QA; #51 contrato de plataforma; #50 SourceMail GUI; #49 moderación/lexicón; #48 chatbot/Discord; #47 corpus 6.000 entradas; #46 moderación; #45 mover administración a SourceAdmin. PRs #46–#50 están apilados en ramas base encadenadas; revisar orden y dependencias antes de merge.
- **Source-Economy:** #33 aislamiento SQLite JDBC; #34 QA. Revisar #33 y luego resolver runner para #34.
- **Source-Warp:** #4 hardening lifecycle/ownership; #5 warnings CI; #6 QA. Priorizar #4, actualizar Actions y reejecutar con safe spot fixture.
- **Source-Games:** #4 aislamiento integrations/sesiones; #6 QA. PR #5 catálogo de juegos está cerrado sin merge; confirmar si se descarta o vuelve al backlog.
- **Source-Cosmetics:** #12 conflictos de integración/commands/economy/arena; #13 QA. Resolver diagnóstico catálogo antes.
- **Source-Core:** #19 runner shared draft; #16 persistencia concurrente preferencias; #15 runner anterior superado por #19. No fusionar #15.
- **Source-Admin:** #11 QA.
- **Source-AnticheatVolt:** #4 fidelity movimiento; #5 QA. La réplica de mundo debe quedar validada.

## 6. Auditoría del sistema común de Universe

### Lo que ya existe

Universe tiene catálogo, schemas de manifiesto/reporte/runner-v2, plantilla normalizada, validación AJV/JSON, arquitectura, testing levels, release gates, Minecraft harness y operations docs.

El workflow reutilizable actual valida manifiesto, ejecuta Maven clean verify y sube evidencia. **No inicia Minecraft ni conecta clientes sintéticos.** Por sí solo no certifica GUIs, comandos runtime, eventos, proveedores, proxy o recuperación del servidor.

### Desacoplamiento detectado

Los manifiestos QA de PR usan contrato heredado runnerContract 2 y campos como pluginName, descriptor, artifactGlob, guiRoots y featureProbes. El schema normalizado Universe espera plugin, inventory, runtime.serverVersions, scenarios, thresholds y evidence. El workflow reusable valida el esquema normalizado.

Por tanto:
- no conectar los manifiestos legacy directamente al workflow normalizado;
- no renombrar campos en masa sin adaptador;
- versionar runner y schema;
- mantener compatibilidad temporal entre v2 y schema normalizado;
- añadir tests de equivalencia de migración;
- probar runner en plugin piloto y comparar informes;
- publicar tag inmutable y fijarlo desde los plugins, nunca depender de main para release.

### Qué debe vivir en Universe para preservarlo y replicarlo

1. Contratos versionados: schemas, manifests, fixtures, report schemas y migraciones.
2. Runner central: core, adapters Paper/Spigot/Purpur y Velocity, Mineflayer/client protocol harness, SQLite, GUI, chaos, performance y cleanup.
3. Profiles plugin-specific; el core no debe incorporar lógica económica/chat/TP/games/cosmetics/admin/anticheat.
4. Fixtures reutilizables: players, balances, arena templates, worlds, proxy, provider wrappers y labelled traces.
5. Evidence store: JSON/JUnit, logs, JFR, metrics CSV, hashes, versiones server, commit/JAR/runner exactos.
6. Runner self-test en entorno sin plugin y plugin de referencia para detectar bugs del simulador.
7. Workflows reutilizables Java/Maven/Gradle, Paper runtime, Spigot/Purpur, Velocity, bots, performance y release provenance.
8. Seguridad: loopback/offline, entornos efímeros, sin secretos reales, permisos mínimos, PR no confiables sin secretos y cleanup obligatorio.
9. Versioning inmutable, changelog, compatibilidad de manifest y expiración de certificaciones.
10. Knowledge base de decisiones, falsos positivos, límites del harness y guía para nuevos plugins.

## 7. Estándar Poka-Yoke obligatorio

Cada feature debe estar inventariada y enlazada con pruebas concretas. Cada caso stateful exige precondición, acción, resultado observable, aserción negativa cuando aplique y cleanup.

### Controles comunes

- **Fail closed:** ambigüedad, datos corruptos, permiso ausente, provider no aceptado o estado imposible → rechazar sin destruir datos.
- **Revalidación de permisos:** verificar al abrir UI y al ejecutar la acción.
- **Idempotencia:** doble click, retry, replay y reconexión no duplican pagos, premios, sanciones, TP ni operaciones inventory.
- **Límites:** páginas, tamaños, duraciones, argumentos, colas, tareas, paquetes, memoria y scans con presupuestos medidos.
- **Confirmación:** operaciones destructivas muestran preview, confirman y revalidan estado/permisos.
- **Transacciones:** cambios multi-recurso atómicos o con journal/rollback.
- **Persistencia:** restart normal, shutdown abrupto, disco lleno, archivo corrupto, DB lock, restore y migration.
- **Privacidad:** no registrar contraseñas, auth/recovery commands, PM ni datos sensibles sin permiso.
- **Cleanup:** disconnect, cambio de mundo, disable módulo y stop eliminan tasks, listeners, caches y datos temporales.
- **Observabilidad:** logs accionables, diagnósticos sin trabajo síncrono pesado y auditoría de operaciones importantes.
- **Compatibilidad:** dependencia presente/ausente/incompatible/versión no aceptada y service reload.
- **Rollback:** cada fixture de estado modificado restaura; si cleanup falla, el test falla.

### Mínimo de cobertura

- 100% de superficies públicas inventariadas con ID y al menos un caso ejecutable.
- 100% comandos/aliases con validación de permisos, sender, argumentos y salida.
- 100% botones accionables con fixture o N/A justificado; ningún botón se omite silenciosamente.
- 100% acciones críticas con éxito, denegación, replay/doble ejecución y recuperación.
- Cero tests obligatorios skipped, bloqueados o sin evidencia en gate final.
- Cero defectos críticos/altos abiertos; medios solo con aceptación y mitigación documentada.
- Line coverage como métrica secundaria, nunca sustituto de cobertura funcional.

### Rendimiento: medir antes de fijar límites

1. Medir servidor base sin plugin.
2. Medir plugin inactivo y activo.
3. Carga escalonada 1/10/25/50/100 según dominio.
4. Recoger TPS/MSPT p50/p95/p99 cuando estén disponibles, CPU, heap, GC, allocations, tasks/queues, IO y packet drops.
5. Comparar delta frente a baseline y versión anterior.
6. Definir budget por feature y publicar deltas; no imponer una cifra universal sin baseline.

## 8. Benchmark competitivo

Las referencias sirven para paridad/diferenciación; sus descripciones públicas no son pruebas independientes de su calidad real.

| Categoría | Referente público | Capacidades publicadas | Ventaja que Mine-Source debe demostrar |
|---|---|---|---|
| Core utilities | EssentialsX | 160+ comandos, teleports, moderación, utilidades, Paper/Spigot | menor fricción, GUI, integraciones, rendimiento medido y safeguards |
| Chat | VentureChat / ChatControl Red | canales, PM, filtros, anti-spam, reglas, proxy/Discord | privacidad por defecto, reglas explicables, regex con budget, recovery SourceMail |
| Economy | EconomyShopGUI | shop GUI, múltiples economías, API e integraciones | integridad monetaria, exactly-once y crash recovery |
| Warp | HuskHomes | homes, warps, TPA, offline/previous teleport y multiplataforma | safe spots, claims, no chunk-load inesperado, TPA idempotente |
| Games | MinigameFramework | fases, equipos, spectators, world management, GUI, SQL stats/progression | arenas poka-yoke, lifecycle determinista, payouts exactly-once |
| Cosmetics | UltraCosmetics | gadgets/pets/mounts/morphs/hats/particles, translations y MySQL | interoperabilidad, compras seguras, catálogo validado y costo medido |
| Admin | StaffHQ / LiteBans | hub integraciones, reports, punishment sync, permissions, cross-server | operaciones seguras, recovery exacto y adapters fail-closed |
| Anticheat | GrimAC | movement simulation, multithreading, world replication, latency compensation | precisión por corpus, FP medidos y performance reproducible |

**Fuentes públicas consultadas:**
- EssentialsX: https://www.essentialsx.net/
- VentureChat: https://www.spigotmc.org/resources/venturechat.771/
- ChatControl Red (ficha secundaria): https://plugins.astroworldmc.com/plugins/chatcontrol
- EconomyShopGUI: https://modrinth.com/mod/economyshopgui y https://www.spigotmc.org/resources/economyshopgui.69927/
- HuskHomes: https://modrinth.com/plugin/huskhomes/
- MinigameFramework: https://modrinth.com/plugin/minigameframework
- UltraCosmetics: https://modrinth.com/plugin/ultracosmetics
- StaffHQ integrations: https://staffhq.net/docs/integrations
- LiteBans: https://www.spigotmc.org/resources/litebans.3715/
- GrimAC: https://grim.ac/page/about y https://github.com/Grim-AC/Grim

## 9. Orden de ejecución tras documentar

1. **Universe/infra QA:** consolidar runner, adapter v2→schema normalizado, self-tests, report model, fixtures genéricas, version inmutable y gates. Sin eso, las métricas mezclan defectos, errores del harness y coverage pendiente.
2. **Source-Core:** piloto del runner. Resolver 61 controles pendientes y completar inventario GUI/módulos; no certificarlo solo por build.
3. **Source-Economy:** segundo caso de referencia para transacciones, crash recovery, idempotencia y matriz plataformas.
4. **Source-Chat:** corpus moderación/privacidad, cerrar PRs apilados y matriz real de plataforma.
5. **Source-Warp:** safe spots, claims, RTP, teleport lifecycle y runtime.
6. **Source-Games:** lifecycle multijugador, recoveries y premios exactly-once.
7. **Source-Cosmetics:** resolver 81 alertas, validar catálogo y compras/animaciones.
8. **Source-Admin:** providers oficiales, permisos, Staff Mode recovery, GUI y staging.
9. **Source-AnticheatVolt:** carril propio: corpus, FP, replay, world/proxy y métricas. No activar sanciones automáticas sin calibración.

El orden cambia si se descubre un riesgo crítico en otro plugin. Cada plugin solo avanza cuando el informe registra SHA, JAR hash, runner version, pruebas planned/executed/skipped, resultados y limitaciones.

## 10. Reglas de publicación y preservación

- El JAR probado debe ser el mismo JAR publicado; guardar SHA-256.
- El reporte registra commit del plugin, versión/SHA runner, manifest/schema, JDK, server/proxy, dependencias y configuración.
- Cambios de código relevante, dependencia, plataforma, servidor, runner o contrato invalidan certificación previa.
- Conservar reportes/logs grandes como artifacts de Actions; guardar en Universe índice, resumen, hashes y run URL.
- Los plugins fijan tag inmutable del runner; no usar main para releases.
- PRs externos no deben recibir secretos ni acceder al servidor real.
- Preservar fallos/falsos positivos; no editar reportes antiguos para hacerlos verdes.
- Ninguna batería de pruebas garantiza matemáticamente cero bugs ni sustituye staging controlado; sí permite una evaluación reproducible y con alcance definido.

## 11. Enlaces a evidencia

### Repositorios

- [Source-Chat main](https://github.com/Mine-Source/Source-Chat/tree/main)
- [Source-Economy main](https://github.com/Mine-Source/Source-Economy/tree/main)
- [Source-Warp main](https://github.com/Mine-Source/Source-Warp/tree/main)
- [Source-Games main](https://github.com/Mine-Source/Source-Games/tree/main)
- [Source-Cosmetics main](https://github.com/Mine-Source/Source-Cosmetics/tree/main)
- [Source-Core main](https://github.com/Mine-Source/Source-Core/tree/main)
- [Source-Admin main](https://github.com/Mine-Source/Source-Admin/tree/main)
- [Source-AnticheatVolt main](https://github.com/Mine-Source/Source-AnticheatVolt/tree/main)
- [MineSource-Universe main](https://github.com/Mine-Source/MineSource-Universe/tree/main)

### Runs examinados

- [Source-Chat QA #49695041145](https://github.com/Mine-Source/Source-Chat/actions/runs/49695041145)
- [Source-Economy main build #49678218068](https://github.com/Mine-Source/Source-Economy/actions/runs/49678218068)
- [Source-Economy QA #49695035653](https://github.com/Mine-Source/Source-Economy/actions/runs/49695035653)
- [Source-Warp main build #48282941957](https://github.com/Mine-Source/Source-Warp/actions/runs/48282941957)
- [Source-Warp QA #49695047584](https://github.com/Mine-Source/Source-Warp/actions/runs/49695047584)
- [Source-Games main build #48289134128](https://github.com/Mine-Source/Source-Games/actions/runs/48289134128)
- [Source-Games QA #49695052112](https://github.com/Mine-Source/Source-Games/actions/runs/49695052112)
- [Source-Cosmetics main build #48289118015](https://github.com/Mine-Source/Source-Cosmetics/actions/runs/48289118015)
- [Source-Cosmetics QA #49695056787](https://github.com/Mine-Source/Source-Cosmetics/actions/runs/49695056787)
- [Source-Core main build #49713106218](https://github.com/Mine-Source/Source-Core/actions/runs/49713106218)
- [Source-Core load test #49713032183](https://github.com/Mine-Source/Source-Core/actions/runs/49713032183)
- [Source-Core QA runner #49752567334](https://github.com/Mine-Source/Source-Core/actions/runs/49752567334)
- [Source-Admin main build #49528381953](https://github.com/Mine-Source/Source-Admin/actions/runs/49528381953)
- [Source-Admin Spigot runtime #49528381705](https://github.com/Mine-Source/Source-Admin/actions/runs/49528381705)
- [Source-Admin QA #49695025880](https://github.com/Mine-Source/Source-Admin/actions/runs/49695025880)
- [Source-AnticheatVolt QA Paper+Velocity #49695062396](https://github.com/Mine-Source/Source-AnticheatVolt/actions/runs/49695062396)
- [Universe validation #49706169931](https://github.com/Mine-Source/MineSource-Universe/actions/runs/49706169931)

---

**Decisión al corte:** mantener todos los PR de QA sin fusionar hasta que la infraestructura común sea correcta y versionada. Source-Core no debe etiquetarse como “listo para producción definitivo”. Source-Economy es el piloto más avanzado para integridad económica; Source-AnticheatVolt necesita criterios propios de precisión, no solo CI de build. El siguiente trabajo de implementación empieza por consolidar Universe/runner y luego un plugin a la vez.


## 12. Addendum — validación del archivo y límites del catálogo

- El catálogo main de Universe declara los ocho plugins con estado **onboarding**. Esto es coherente con la ausencia de una certificación compartida aprobada.
- El catálogo lista Paper/Spigot/Purpur para Core, Admin, Economy, Chat, Warp, Games y Cosmetics, y Paper/Velocity para AnticheatVolt. Esta lista debe considerarse inventario declarado, no compatibilidad certificada.
- La evidencia main examinada es distinta por producto: Economy posee la matriz Paper/Spigot/Purpur; Core tiene Paper/Purpur runtime y compilación Spigot; Admin tiene pruebas separadas de API/runtime Paper/Spigot pero necesita reconciliar Purpur; Chat, Warp, Games y Cosmetics deben resolver la afirmación de Spigot/Purpur frente a workflows/POM que actualmente se concentran en Paper; AnticheatVolt debe validar Paper y Velocity como componentes separados y en conjunto.
- El ledger registra 146 PRs: 23 abiertos, 85 integrados y 38 cerrados sin merge. El detalle por PR está en el JSON adjunto.
- La documentación de este PR se validó en Universe mediante [Validate Universe #49756022459](https://github.com/Mine-Source/MineSource-Universe/actions/runs/49756022459): catálogo/schema/plantilla, compilación de JSON Schemas y sintaxis JSON completaron correctamente.

## Addendum — política obligatoria Paper + Spigot (2026-12-16)

Por decisión de producto, todos los plugins Bukkit de Mine-Source deben ser compatibles con **Paper y Spigot**. Universe registra ambas como plataformas obligatorias en el catálogo y en el esquema de manifiestos; el validador falla si falta cualquiera. Purpur es adicional. Velocity puede permanecer como plataforma adicional para el módulo proxy de Source-AnticheatVolt, pero no sustituye el requisito Paper + Spigot.

Esta política define el objetivo y el gate futuro; **no convierte la compatibilidad en un hecho certificado**. Cada plugin debe demostrar en CI, con el mismo artefacto/hash, compilación/API compatible y pruebas de carga, enable, comandos, permisos, eventos, GUIs, integraciones, reload y disable en Paper y Spigot. Cualquier dependencia Paper-only en el camino común debe eliminarse, aislarse con fallback Spigot o bloquear el gate hasta corregirse. La matriz y su evidencia se detallan en [platform-compatibility.md](../platform-compatibility.md).
