# Adaptador de pruebas Minecraft

Universe usa un contrato común, pero la simulación de un plugin Minecraft necesita un adaptador real de servidor.

## Arquitectura del harness

1. Descargar el JAR producido por el build, sin recompilarlo para la prueba.
2. Crear un directorio temporal por ejecución y generar una configuración aislada.
3. Iniciar la versión exacta de Paper/Spigot/Purpur/Velocity declarada.
4. Instalar solo el plugin y las dependencias declaradas para ese escenario.
5. Esperar el estado de readiness y comprobar enable/disable sin errores.
6. Conectar jugadores sintéticos con identidades y permisos controlados.
7. Ejecutar comandos, chat, movimiento, inventario, clics, desconexiones y reconexiones.
8. Consultar el estado por API/RCON/SQLite cuando sea necesario.
9. Recoger logs, excepciones, métricas y evidencia.
10. Ejecutar limpieza y destruir el entorno incluso si falla un paso.

## Herramientas por capa

- MockBukkit: lógica rápida y pruebas unitarias de Bukkit API. No sustituye un servidor real.
- Paper/Spigot/Purpur headless: ciclo de vida, comandos, eventos, scheduler, inventarios y comportamiento real.
- Clientes sintéticos compatibles con el protocolo: pruebas de varios jugadores, GUI, movimiento y flujos de usuario.
- RCON: configuración y consultas administrativas; no sustituye la interacción de jugador.
- SQLite temporal: transacciones, migraciones, reinicios, concurrencia y recuperación.
- Java Flight Recorder y métricas: memoria, CPU, pausas y carga.

## Requisitos del adaptador

- Aislamiento por ejecución; puertos y directorios únicos.
- Timeout en arranque, cada paso y apagado.
- Limpieza garantizada con finally; si no puede limpiar, la ejecución falla.
- Logs separados por servidor y actor sintético.
- Sin acceso a datos ni credenciales de producción.
- Versiones de servidor y cliente fijadas y registradas.
- Escenarios repetibles con semillas controladas.
- Ningún escenario pasa solo porque el comando existe: debe comprobar efectos y postcondiciones.

## GUI

Para menús e inventarios, el cliente sintético debe abrir el inventario, inspeccionar título/tamaño/slots, hacer clic en cada elemento accionable y verificar el efecto real. Un test de título o una llamada directa al listener no cubre el flujo completo.

Los elementos visuales que no puedan validarse semánticamente deben producir capturas comparables, con tolerancia documentada y sin depender de coordenadas de pantalla frágiles.
