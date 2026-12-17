# Catálogo de pruebas de seguridad y abuso

Todas las pruebas se realizan en un entorno efímero, sobre código/artefactos propios y con datos sintéticos. No se prueban servidores de terceros ni redes ajenas.

| Área | Intento controlado | Resultado seguro esperado |
|---|---|---|
| Autorización | Invocar comandos, aliases, subcomandos y botones con guest, rol incorrecto y permiso revocado | Rechazo sin efecto; permiso revalidado al confirmar |
| IDOR / ownership | Cambiar UUID/target en argumentos y peticiones | Solo recursos autorizados; sin lectura/escritura ajena |
| Inyección | SQL, nombres de mundo, rutas, placeholders, comandos, YAML y valores externos | Parametrización/validación, sin ejecución ni path traversal |
| ReDoS | Cadenas adversarias contra filtros/patrones regex | Presupuesto de tiempo, límite de longitud y respuesta segura |
| Secret leakage | PM, tokens ficticios, códigos y datos sensibles | Redacción en consola, logs, exceptions, reportes y artifacts |
| Spam/DoS | Burst de comandos/chat, GUI clicks y solicitudes simultáneas | Rate limits, bounded queues, backpressure y sin crecimiento ilimitado |
| GUI tampering | Ítem falsificado, slot inválido, shift-click, drag, doble click y menú stale | No confiar en item/slot visual; revalidar estado/permiso y evitar doble efecto |
| Replay/idempotencia | Repetir operación, reconectar, retry después de timeout | Exactly-once lógico o idempotencia explícita; sin duplicar efectos |
| Race conditions | Concurrencia en saldo, stock, cooldown, claim, teleport o arena | Operación atómica y estado consistente |
| Persistencia SQLite (implementado parcialmente) | Mantener un write-lock SQLite sobre un fichero existente dentro de `plugins/<plugin>/`; probar escritura competidora y liberación | Escritura bloqueada mientras dura el lock; escritura posterior vuelve a funcionar; lock siempre liberado por cleanup |
| Persistencia/chaos (pendiente) | DB corrupta/solo lectura, disco lleno, migración o commit interrumpido, reinicio durante escritura | Fail-closed, rollback/compensación y recovery verificable |
| Classloading | Dependencia opcional ausente, versión incompatible y orden de carga distinto | Degradación segura sin linkage error |
| Lifecycle | Disable/reload/restart/logout/world unload durante async/task | Sin task/listener/entity/thread leak; callback seguro |
| Protocolo (inicial) | Corpus pequeño de handshakes malformados contra 127.0.0.1 del servidor efímero; sin destinos externos y con presupuestos estrictos | El servidor no se cae ni emite errores fatales; cierre/rechazo controlado. No sustituye packet replay, fuzz de estados ni flood tests |
| Anticheat (pendiente) | Corpus de movimiento legítimo/abusivo y latencia controlada | Métricas FP/FN y sanciones desactivadas durante calibración |

## Gates de seguridad

- Cero vulnerabilidades críticas/altas confirmadas abiertas en el alcance probado.
- Toda finding incluye severidad, evidencia redactada, reproducción, alcance y estado.
- Una finding sin confirmar se clasifica y triagea; no se declara automáticamente vulnerabilidad.
- No se ejecutan pruebas destructivas fuera del sandbox y de presupuestos limitados.
- El runner debe fallar ante conexiones externas inesperadas o credenciales distintas a las efímeras.
- SAST/SCA es señal, no prueba; los hallazgos se confirman y clasifican.
- Ninguna prueba ausente, bloqueada o no aplicable sin justificación debe contabilizarse como PASS.
