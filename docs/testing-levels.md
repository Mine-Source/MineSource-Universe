# Niveles de prueba obligatorios

La certificación es acumulativa. Un nivel superior no sustituye a los inferiores.

| Nivel | Qué verifica | Ejecución sin jugadores humanos |
|---|---|---|
| 0. Inventario | Comandos, aliases, permisos, módulos, GUIs, listeners, APIs, configs e integraciones | Sí, estático y reflexión |
| 1. Calidad estática | Formato, análisis, dependencias, secretos, YAML/JSON, descriptores y compatibilidad de API | Sí |
| 2. Unitarias | Reglas, cálculos, validaciones, estados, límites y errores | Sí |
| 3. Contratos | APIs públicas, eventos, persistencia, serialización y compatibilidad | Sí |
| 4. Integración | SQLite/archivos, transacciones, migraciones, reinicios y fallos | Sí, servicios locales efímeros |
| 5. Servidor efímero | Carga, enable/disable, comandos, listeners, scheduler y ciclo de vida | Sí |
| 6. Jugadores sintéticos | Permisos, chat, inventarios, GUI, interacciones, mensajes y flujos entre usuarios | Sí |
| 7. Caos y recuperación | Cierres, reinicios, desconexiones, corrupción controlada, concurrencia y reintentos | Sí, con límites seguros |
| 8. Rendimiento | CPU, memoria, ticks, latencia, carga sostenida y regresiones | Sí, carga sintética |
| 9. Compatibilidad | Matriz de versiones y plataformas realmente declaradas | Sí, con runners separados |
| 10. Release | Artefacto reproducible, hash, dependencias, metadatos y evidencia completa | Sí |

## Cobertura funcional

Cada plugin debe inventariar el 100% de sus superficies observables:

- Cada comando y alias: válido, argumentos faltantes, extras, formato incorrecto, permisos, consola, jugador y límites.
- Cada permiso: permitido, denegado, herencia y comportamiento por defecto.
- Cada GUI: apertura, cada botón/slot accionable, entradas inválidas, navegación, cierre, inventario lleno y permisos.
- Cada módulo/configuración: habilitado, deshabilitado, valores por defecto, valores extremos y recarga.
- Cada API/evento: contrato, orden, nulabilidad, errores y compatibilidad.
- Cada flujo que cambia estado: precondición, resultado, persistencia, idempotencia, concurrencia y rollback/compensación.
- Cada integración opcional: plugin presente, ausente, versión soportada y fallo de inicialización.

La cobertura de líneas no equivale a cobertura funcional. El inventario debe vincular cada elemento con uno o más casos y evidencias.

## Escenarios poka-yoke

Para cada operación crítica se prueban al menos: caso válido, entrada vacía, entrada malformada, límite inferior/superior, falta de permiso, objetivo inexistente, duplicado, repetición, concurrencia, desconexión y fallo durante persistencia, según aplique.

## Límite honesto

Un servidor automatizado puede cubrir la mayor parte de los flujos reproducibles, pero no garantiza ausencia absoluta de errores. No reproduce por completo redes reales, hardware heterogéneo, comportamiento humano, todos los plugins externos ni meses de carga real. Las pruebas controladas en el servidor del usuario siguen siendo una validación final útil.
