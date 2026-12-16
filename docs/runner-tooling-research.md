# Investigación técnica del runner (revisión 16-12-2026)

## Decisiones de herramienta

- **Paper runtime:** descarga mediante servicio oficial de builds estables y verifica SHA-256 antes de ejecutar.
- **Spigot runtime:** construir con BuildTools o usar distribución reproducible autorizada; fijar build y checksum. El job debe fallar si Spigot no pudo obtenerse, nunca convertir el caso en skipped verde.
- **Cliente sintético:** Mineflayer ofrece API de alto nivel para chat, inventario, movimiento y clicks; node-minecraft-protocol aporta el nivel de paquetes. La compatibilidad del cliente debe registrarse por separado de la versión del servidor.
- **RCON:** se limita a gestión/configuración/consultas; la interacción de usuario se ejecuta desde un cliente real de protocolo.
- **MockBukkit:** capa de test rápida para lógica Bukkit; no sustituye servidores reales ni prueba por sí sola compatibilidad de classloader, scheduler, protocolo, inventario y ciclo de vida.
- **Profiling:** spark para Paper y Java Flight Recorder para JVM; conservar mediciones y comparar con baseline. Timings no es señal primaria.
- **JVM security:** SpotBugs/FindSecBugs, reglas específicas, Semgrep/CodeQL y análisis de dependencias/SBOM; sus findings requieren triage.
- **Fuzz/property/mutation:** jqwik/Jazzer/PIT según el módulo y coste. El seed y los límites quedan en la evidencia.
- **Supply chain:** SHA-256 de JAR y dependencias, SBOM, permisos mínimos, acciones fijadas por SHA y attestations cuando las capacidades/plan lo permitan.

## Hallazgo de compatibilidad que el motor debe resolver

La documentación pública consultada devuelve Paper 26.3 como la línea actual, mientras que la ficha de Mineflayer consultada declara soporte hasta 26.1. Por tanto, no debe asumirse que el cliente sintético soporta automáticamente la última versión del servidor. La matriz debe seleccionar una versión de Minecraft soportada por ambos o incorporar/validar un cliente alternativo. Esta divergencia bloquea un test protocol-level de la versión no soportada; no se oculta como PASS.

## Restricciones de calidad

- Usar builds estables fijados, no “latest” mutable dentro de una ejecución reproducible.
- Registrar Java requerido por cada línea Minecraft/servidor.
- Test de cada acción desde protocolo cliente, no solo llamadas directas a listeners.
- Separar rendimiento del servidor base, plugin inactivo y plugin activo.
- No extrapolar TPS de un test corto a capacidad de producción; ejecutar pruebas sostenidas y perfilar hotspots.
- Actualizar este documento mediante PR cuando cambien las versiones o herramientas elegidas.
