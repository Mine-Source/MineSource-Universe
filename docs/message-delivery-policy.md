# Política de entrega de mensajes: consola, privado y público

Toda salida observable del plugin debe declararse como contrato. No se acepta decidir por heurística a partir del texto, el nombre del comando o el color. El manifiesto define qué evento genera la salida, el canal, la audiencia permitida, la obligatoria y la prohibida.

## Canales y reglas

| Tipo | Destino permitido | Destino prohibido por defecto | Aserción mínima |
|---|---|---|---|
| Consola / diagnóstico | Consola del servidor | Jugadores | El log contiene el diagnóstico; ningún jugador recibe ese texto |
| Privado al emisor | Jugador que ejecuta la acción | Target, observadores y resto de jugadores | El emisor lo recibe exactamente una vez; los demás no |
| Privado al objetivo | Jugador objetivo | Emisor y observadores, salvo excepción explícita | Solo el objetivo recibe el contenido |
| Público global | Todos los conectados en ese servidor | Consolas/proxies externos salvo auditoría | Todos reciben; no hay duplicados |
| Público por mundo | Jugadores del mundo/scope objetivo | Otros mundos | Audiencia dentro y fuera del scope verificada |
| Público por permiso | Jugadores con permiso declarado | Jugadores sin permiso | Probar ambos grupos y cambios de permiso durante la sesión |
| Action bar / title / boss bar privado | Jugador destinatario | Todos los demás jugadores | Verificar destinatario y dos observadores |
| Silencioso | Ninguna audiencia | Consola y jugadores | La operación funciona sin salida no declarada |
| Mixto explícito | Cada canal y audiencia enumerada | Todo destino no enumerado | Cada entrega y no-entrega se verifica |

La consola no es un destino “público”. Los logs pueden contener diagnósticos operativos, pero no deben copiar mensajes privados, tokens, contraseñas, códigos de recuperación, IPs privadas ni datos sensibles. Si hace falta auditoría, debe declararse un evento redacted separado del contenido privado.

## Matriz de contexto de ejecución

Cada comando y acción debe probarse cuando aplique desde jugador autorizado, jugador sin permiso, consola, command block, integración programática, objetivo y jugador offline/desconectado. Un comando solo-jugador debe fallar con seguridad desde consola; uno solo-consola no debe revelar ni ejecutar operaciones privilegiadas desde un jugador.

Para cada contexto se comprueban salida correcta, ausencia de ClassCastException, validación de permisos, destino del mensaje y efecto real. Los permisos se revalidan al ejecutar la acción, no solo al abrir una GUI.

## Poka-Yoke de privacidad y routing

1. Mensaje privado: llega al actor esperado y no a otros dos actores conectados.
2. Moderación/sanciones: aviso privado al objetivo y auditoría al staff autorizado; nunca broadcast salvo que se declare.
3. Comando administrativo: respuesta al ejecutor, auditoría de consola según política y ningún mensaje a jugadores ajenos.
4. Broadcast: scope global/mundo/permiso explícito; comprobar no duplicación y exclusión fuera del scope.
5. Error interno: detalle seguro en consola/log protegido y texto comprensible al jugador; sin stack trace ni rutas internas.
6. Operación silenciosa: no enviar chat/title/actionbar por efectos colaterales.
7. Mensaje sensible: no guardar contenido en logs, excepciones, métricas, reportes, artifacts ni capturas sin redacción.

## Implementación en el runner

Los adaptadores deben capturar eventos por destinatario y canal, no comparar una única secuencia de chat. Cada observación incluye role, channel y estado de redacción. El motor comprueba allowedRecipients, requiredRecipients y forbiddenRecipients. El reporte conserva el identificador de política y el resultado, no el contenido privado.

Las pruebas deben distinguir chat normal, action bar, title, boss bar, consola/RCON y logs del proceso. RCON administra el servidor; nunca debe hacerse pasar por jugador.
