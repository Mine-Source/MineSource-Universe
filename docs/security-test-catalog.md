# Catálogo de pruebas de seguridad y abuso

Todas las pruebas de esta lista se realizan en un entorno efímero, sobre el código/artefacto propio y con datos sintéticos. No se prueban servidores de terceros ni redes ajenas.

| Área | Intento controlado | Resultado seguro esperado |
|---|---|---|
| Autorización | Invocar cada comando, alias, subcomando y botón con guest, role equivocado y permiso revocado | Rechazo sin efecto; comprobación de permiso al confirmar |
| IDOR / ownership | Cambiar UUID/target en argumentos y peticiones | Solo recursos del actor autorizado; sin lectura/escritura ajena |
| Inyección | SQL, nombres de mundo, rutas, placeholders, comandos, YAML y valores externos | Parametrización/validación, sin ejecución ni path traversal |
| ReDoS | Cadenas adversarias contra filtros/patrones regex | Presupuesto de tiempo, límite de longitud y respuesta segura |
| Secret leakage | PM, tokens ficticios, códigos y datos sensibles | Nunca aparecen sin redacción en consola, logs, exception, reportes o artifacts |
| Spam/DoS | Burst de comandos/chat/paquetes, GUI clicks y solicitudes simultáneas | Rate limits, bounded queues, backpressure y sin crecimiento ilimitado |
| GUI tampering | Item falsificado, slot inválido, shift-click, drag, doble click, menú stale | No confiar en item/slot visual; revalidar estado/permiso y no duplicar efecto |
| Replay/idempotencia | Repetir operación, reconectar, retry después de timeout | Exactly-once lógico o idempotencia explícita; sin doble cobro/recompensa/sanción |
| Race conditions | Concurrencia en saldo, stock, cooldown, claim, teleport o arena | Operación atómica y estado consistente |
| Persistencia | DB lock/corrupta/solo lectura, disco lleno, corte entre escrituras | Fail-closed, rollback/compensación y recovery verificable |
| Classloading | Dependencia opcional ausente, versión incompatible, orden de load distinto | Degradación segura; sin linkage error ni fallos del plugin completo |
| Lifecycle | Disable/reload/restart/logout/world unload durante async/task | No task/listener/entity/thread leak; callback seguro |
| Protocolo | Paquetes truncados, campos extremos, versión no soportada, jitter/replay | Rechazo/limitación sin crash ni corrupción |
| Anticheat | Corpus de movimiento legítimo/abusivo y latencia controlada | Métricas FP/FN y sanciones desactivadas durante calibración |

## Gates de seguridad

- Cero vulnerabilidades críticas/altas confirmadas abiertas en el alcance probado.
- Todas las findings tienen severidad, evidencia redactada, reproducción, alcance y estado.
- Una finding sin confirmar no se declara automáticamente vulnerabilidad: se clasifica y triagea.
- No se ejecutan pruebas de denegación de servicio fuera de límites acordados del runner.
- El runner falla si el sandbox detecta una conexión externa inesperada o credenciales distintas a las efímeras.
- La presencia de SAST/SCA es señal, no prueba; se confirma manualmente cada hallazgo antes de bloquear o cerrar.
