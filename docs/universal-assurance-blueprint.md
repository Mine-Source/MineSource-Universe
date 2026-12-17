# Blueprint del simulador universal de producción

## Objetivo y límite verificable

MineSource Universe será el hogar permanente del simulador que prepara, somete a abuso controlado, observa, recupera y evalúa plugins Minecraft sin utilizar un servidor real del usuario. El motor es común; los inventarios y adaptadores de dominio se ajustan a cada plugin. “Completo” significa que todas las superficies inventariadas y escenarios aplicables tienen evidencia ejecutable. Una prueba ausente, sin aserciones, omitida o sin adaptador queda BLOCKED/INCOMPLETE, nunca PASS.

No es posible prometer ausencia matemática de defectos. Sí es posible reducir muchísimo el riesgo mediante cobertura trazable, pruebas de ataque reproducibles, compatibilidad real, perfiles de carga y evidencia vinculada al SHA exacto.

## Arquitectura\n\nEl repositorio mantiene el código fuente del kit; `scripts/export-assurance-kit.mjs` genera una copia autocontenida para instalar en cada plugin. La versión exportada se registra por commit y se actualiza de forma explícita.

1. **Discovery e inventario:** extrae plugin.yml/paper-plugin.yml, comandos, aliases, permisos y children, dependencias, APIs, listeners cuando sean descubribles, configuraciones, módulos, GUIs y salidas. Contrasta descriptor, manifiesto, bytecode y runtime.
2. **Compilador de contratos:** convierte manifiestos legacy v2 y normalizados v1 a un plan de ejecución v3. Adaptadores versionados y pruebas de equivalencia; no cambiar ocho plugins de golpe.
3. **Static assurance:** compilación reproducible, warnings, YAML/JSON/XML, descriptor/JAR parity, API compatibility, dependency tree, SBOM, SAST, secret scanning y reglas propias de Minecraft.
4. **Unit/contract/property tests:** lógica, límites, invariantes, serialización, permisos, transacciones, eventos y APIs. Fuzzing basado en propiedades y mutation testing en código crítico.
5. **Runtime:** servidores Bukkit efímeros (Paper, Spigot y Purpur) seleccionados por la matriz declarada en cada plugin, con versión/build/Java fijados. Se ejecutan todos los targets requeridos y nunca se sustituye silenciosamente una plataforma. Velocity requiere un adaptador proxy separado para Source-AnticheatVolt.
6. **Clientes sintéticos:** identidades separadas (console/admin/moderator/player/guest/target/bystander). Ejecutan comandos, chat, tab completion, inventarios, clicks, movimiento, cambio de mundo y desconexiones/reconexiones. RCON administra; no sustituye interacción de jugador.
7. **Adaptadores de dominio:** economía/transacciones, teleport/world/claims, chat/moderación, arenas/recompensas, cosméticos/partículas, admin/providers y anticheat/packet replay.
8. **Chaos y seguridad:** inputs adversarios, fuzz, carreras, replay, GUI stale state, persistencia interrumpida, reinicios, desconexiones, rate/packet floods con límites de tiempo/CPU/memoria. Solo sandbox local.
9. **Rendimiento:** baseline sin plugin, plugin instalado/inactivo y plugin activo. Carga escalonada y métricas MSPT p50/p95/p99, CPU, heap, GC, allocation, tasks/queues, I/O, paquetes y JFR/spark.
10. **Evidence/gates:** JSON validado, JUnit, logs separados, métricas, JFR cuando aplique, SHA-256 del JAR/servidor/runner, dependencias, SBOM y provenance.

## Cobertura funcional total

Cada superficie tiene ID estable, descripción, riesgo y tests enlazados. Categorías obligatorias:

- Comandos, aliases, subcomandos, completions y sender types.
- Permisos, defaults, children, herencia, bypasses y cambios de grupo.
- Features/módulos, estados ON/OFF, dependencias, enable/disable/reload.
- GUIs: cada raíz/estado/botón/slot accionable, variantes de click, permisos y postcondiciones.
- Integraciones: provider presente, ausente, incompatible, versión no soportada y cambios de ciclo de vida.
- Eventos, listeners, callbacks, APIs públicas, placeholders y extensiones.
- Configuración: defaults, migration, missing, malformed, bounds, reload y claves desconocidas.
- Persistencia, scheduler/tasks, worlds/chunks/entities, packet/chat y mensajes.

La métrica principal es superficie funcional cubierta sobre superficie aplicable. La cobertura de líneas es secundaria. No se resuelve un cuello subiendo límites de escaneo: se explica qué estados faltan y se crean fixtures.

## Matriz Poka-Yoke

Para cada función crítica, aplicar cuando corresponda:
- valores válidos, vacíos, nulos, malformados, Unicode, espacios, IDs/path canonizados, longitud enorme y overflow/underflow;
- límites 0/1/max/max+1 en duración, precio, cantidad, página, distancia, velocidad y tamaño;
- permiso ausente/sustituido, sender incorrecto, jugador offline, mundo no permitido y cambio de permiso entre abrir y confirmar;
- duplicado, doble click, shift-click, tecla numérica, drop, drag, retry, rejoin, replay y concurrencia;
- estado obsoleto, menú cerrado, item falsificado, objeto duplicado y TOCTOU;
- disconnect/cambio de mundo/disable/restart durante operación asíncrona;
- BD bloqueada/corrupta, fichero solo lectura, disco lleno, migración interrumpida, rollback y reintento;
- rate/queue/task/packet flood y verificación de backpressure;
- fail-closed ante provider ausente, permisos ambiguos o datos corruptos;
- cleanup de tasks, listeners, caches, referencias, entidades y mundos temporales.

## Red team defensivo y autorizado

Baterías: escalada horizontal/vertical, bypass de alias/subcomando, permisos revalidados, SQL/command/path injection, YAML/config abuse, regex ReDoS, log forging, secretos en logs, classloading/reflection insegura y CVEs; clicks/items/paquetes falsificados; spam de comandos/chat/paquetes; carreras de saldo/stock/recompensa; replay y desconexiones; corrupción controlada de DB/config y recuperación después de restart.

Todos los ataques se ejecutan contra servidores efímeros, código y datos sintéticos, sin tokens reales ni objetivos externos. Se fijan seed, límites, timeouts, recursos y snapshot. Destructivos solo sobre fixtures descartables.

## Mensajes, privacidad y audiencia

Ver message-delivery-policy.md. Toda salida debe clasificarse: console-only, private-player, private-target, public-global, public-world, public-permission, actionbar/title/bossbar privado, silent o mixed-explicit. Se prueba tanto quién debe recibirla como quién no. Contenido sensible no se replica a logs/artifacts sin política redacted.

## Especialización por dominio

| Plugin/familia | Pruebas que no sustituye un test genérico |
|---|---|
| Chat/moderation | privacidad PM, canales, bypass, filtros, spam, ReDoS, sanciones y routing |
| Economy | atomicidad, double-spend, importes negativos/NaN/infinity/overflow, retry, crash consistency y provider |
| Warp/teleport | safe spot, border/claims, chunk loading, async completion, logout/cancel, cooldown y no cobro en fallo |
| Games | lifecycle lobby/start/round/end, equipos, spectators, disconnect/rejoin, rollback y payout exactly-once |
| Cosmetics | ownership, purchase/equip/unequip, rollback, catálogo, particle budget y cleanup |
| Admin | roles/permisos, console/player routing, audit trail, confirmación y providers |
| Core | cooldowns, items/inventarios, recipes, entities, scheduler, limits, world unload y task leaks |
| Anticheat | replay corpus, movement simulation, latency, world replication, FP/FN y throughput |

El manifiesto puede agregar/quitar escenarios por dominio, versión o feature. No puede omitir un control común aplicable sin razón documentada y aprobada.

## Autopruebas del simulador

El runner también se trata como producto. Necesita tests propios de timeout, cleanup, aislamiento, RCON, bots, GUI traversal, message router, redactor, reportes y crash recovery. Las fixtures deben detectar errores conocidos del harness: identidad de menú, cristales decorativos, locale/estado compartido, navegación, slots omitidos, reconnect y permisos incorrectos. Las mutaciones deliberadas deben demostrar que el self-test detecta aserciones rotas. El piloto debe cubrir al menos dos dominios distintos, no solo Source-Core.

## Herramientas y versionado

- JVM/static: compiler warnings, jdeps, SpotBugs + FindSecBugs, PMD, Semgrep/CodeQL, Dependency Review/OSV/OWASP Dependency-Check y SBOM.
- Java tests: JUnit donde el proyecto ya lo use, jqwik/property-based, Jazzer para fuzz JVM y PIT para mutation testing crítico.
- Runtime: MockBukkit es capa rápida, nunca reemplaza Paper/Spigot real.
- Clientes: Mineflayer/minecraft-protocol, siempre fijando versiones compatibles con la versión efectiva del servidor.
- Perfil: spark en Paper y Java Flight Recorder; no usar Timings como única fuente.
- Supply chain: hashes, SBOM, permisos mínimos, actions pinned SHA y attestations cuando plan/permisos GitHub lo permitan.

El runner se releasea con tag inmutable. Manifiesto fija contrato, schema, runner, servidor/build, JDK, cliente y hashes. No desplegar main mutable en ocho plugins: primero self-tests, dos pilotos, comparación v2/v3, después tag.

## Sin usar el servidor del usuario

Se cubrirá lo reproducible con servidores efímeros, clientes sintéticos, fixtures y servicios simulados. Los límites inevitables (hardware/red/hosting específico, conducta humana no modelada o plugins externos sin implementación/licencia disponible) se registran como riesgos residuales. No se exige que el usuario levante staging para cada release.
