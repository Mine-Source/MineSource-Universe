# Estado de implementación del simulador universal

Actualizado: 17-12-2026, última validación CI SHA `6a31cbf3ac9bac5eab3e9121308c267867c0e0ac` (91/91 autopruebas). Repositorio: MineSource-Universe. Rama de desarrollo: `feat/universal-production-assurance-runner-v1`.

## Qué está implementado en Universe

| Capacidad | Estado | Alcance real |
|---|---|---|
| Contrato v3 y validación fail-closed | Implementado | Inventario, capabilities, trazabilidad, escenarios, Poka-Yoke, audiencias, budgets y evidencia |
| Motor de escenarios | Implementado | Steps, timeouts, deadlines, assertions, cleanup obligatorio y bloqueo por cleanup fallido |
| Mensajería y privacidad | Implementado | Consola RCON vs proceso log, jugador emisor/objetivo/observador, broadcast, mundo, permiso, title/actionbar/bossbar y silent |
| JAR discovery | Implementado | Extrae plugin.yml/paper-plugin.yml, compara comandos, aliases, permisos, children y dependencias declaradas |
| Runtime Paper/Spigot | Adaptador inicial implementado | Directorios temporales, JARs hash-pinned, RCON local, startup, enable, shutdown y limpieza |
| Clientes sintéticos | Adaptador inicial implementado | Chat, comandos, inventarios, slots, clicks, title/actionbar/bossbar, disconnect/reconnect |
| Puente Bukkit de QA | Implementado | Consulta permisos y mundo reales, configura perfiles de permiso, world fixtures, métricas y limpieza |
| GUI | Parcial | Aserciones de ventana/título/slots/cantidad/click; no hace aún un crawler autónomo de cada árbol GUI |
| Fuzzing | Inicial | Corpus determinista de comandos con Unicode, límites, rutas y cadenas hostiles; no cubre todavía todos los paquetes/protocolos |
| Perfiles de carga | Inicial | Comando explícito con jugadores sintéticos y frecuencia objetivo; presupuesto acotado y métricas al terminar |
| Rendimiento | Parcial | Heap, hilos, tasks, entidades/chunks, Paper MSPT p95 y Spigot tick interval p95; faltan campañas largas con carga escalonada, CPU/GC/JFR attribution y comparación estadística de builds |
| Reportes y procedencia | Implementado | JSON conforme al schema Universe, JUnit, logs/client events redactados, métricas, JFR disponible y SHA-256 |
| Perfiles por dominio | Contrato implementado | Chat/economy/warp/games/cosmetics/admin/core/anticheat; los escenarios concretos del plugin deben proporcionarse y ejecutarse |
| CI de Universe | Implementado | Schema AJV, catalog validation, build del puente, node self-tests y npm audit alto/crítico |
| CodeQL | Aprobado en el último SHA validado | JavaScript y puente Java completaron CodeQL sin errores de workflow; esto analiza Universe, no el código de todos los plugins |

## Qué no se debe dar por certificado todavía

1. **Plugins reales:** no se ha ejecutado aún un manifiesto v3 completo contra el JAR real de cada plugin en Paper y Spigot. El adaptador de runtime existe, pero necesita esos artefactos y manifiestos específicos para producir evidencia del plugin.
2. **GUI exhaustiva:** falta descubrir automáticamente todos los menús/estados de cada plugin y recorrer todas las rutas con fixtures y rollback. Las aserciones actuales son declarativas.
3. **Persistencia/chaos:** falta un adaptador de SQLite/JDBC/archivos que inyecte lock, corrupción, disco lleno, interrupción de migración, fallo durante commit y recuperación verificable.
4. **Red/protocol abuse:** falta el adaptador de packet replay/rate flood específico; el fuzz actual actúa sobre comandos de jugador sintético.
5. **Security per plugin:** CodeQL en Universe analiza el runner, no reemplaza SAST/SCA del código fuente de cada plugin. Cada plugin debe someter su propio source y dependencias a los workflows equivalentes.
6. **Anticheat:** hace falta corpus de movimiento legítimo/abusivo, jitter/latencia/replay y medición FP/FN por implementación.
7. **Integraciones externas:** los JARs presentes se validan por SHA; providers opcionales ausentes se registran, pero las matrices y fixtures de versiones/provider deben declararse por plugin.
8. **Performance de producción:** una medición corta no prueba capacidad máxima. Hace falta cargar escalonadamente y sostener perfiles con players/actions, CPU, GC, heap allocation, MSPT p95/p99 y JFR.

## Criterio de salida

El PR del motor puede pasar a release solo después de que el CI de Universe esté verde, CodeQL haya terminado, el runner se pruebe contra dos plugins de dominios distintos y cada gate esté respaldado por artefactos con hash. Un plugin solo se marca listo para producción cuando su inventario real está completo y su runtime end-to-end pasa Paper y Spigot con el mismo JAR SHA-256.

El resultado siempre será una evaluación de alcance explícito y riesgo residual, nunca una promesa de cero defectos.
