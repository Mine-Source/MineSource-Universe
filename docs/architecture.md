# Arquitectura de MineSource Universe

## Modelo

Universe separa el **motor común** de las **pruebas propias del producto**.

- **Control plane (este repositorio):** catálogo, contratos, esquemas, workflows reutilizables, herramientas de validación y formato de evidencia.
- **Plugin bajo prueba:** código, pruebas unitarias, adaptadores, manifiesto funcional y escenarios de aceptación.
- **Runner efímero:** crea el entorno aislado, inicia el servidor compatible, instala el artefacto construido, conecta clientes sintéticos, ejecuta acciones y destruye el entorno.
- **Evidence store:** reportes JSON/JUnit, logs, volcados, métricas, artefactos y metadatos del commit.

## Contrato de ejecución

Cada ejecución debe registrar como mínimo:

- Repositorio, commit SHA, rama, versión del runner y versión del manifiesto.
- JDK, versión de servidor, plataforma, dependencias e integraciones disponibles.
- Pruebas planificadas, ejecutadas, aprobadas, fallidas, omitidas y bloqueadas.
- Escenarios, actores, acciones, precondiciones, postcondiciones y limpieza.
- Logs del servidor y clientes, excepciones, timings y métricas.
- Artefactos exactos sometidos a prueba y sus hashes.

## Separación de responsabilidades

El runner genérico no debe codificar supuestos de economía, chat, teleportación o menús. Cada plugin aporta escenarios declarativos y, cuando sea necesario, adaptadores pequeños y auditables. Los helpers comunes resuelven conexión, actores sintéticos, ejecución, aserciones, capturas, limpieza y evidencia.

Los escenarios que cambian estado deben declarar cómo lo restauran. Si la limpieza falla, el escenario y la ejecución se consideran fallidos.

## Evolución del contrato

Los manifiestos y reportes tienen versión explícita. Los cambios incompatibles requieren nueva versión del esquema, migración de plantillas y actualización coordinada de los consumidores. No se debe actualizar el runner de todos los plugins sin validar primero el propio runner en un proyecto de referencia.

## Seguridad

- No imprimir secretos, tokens ni datos privados en logs.
- No ejecutar comandos arbitrarios recibidos desde pull requests no confiables con credenciales privilegiadas.
- Usar permisos mínimos de GitHub Actions.
- Separar pruebas de fork de las tareas que requieren secretos.
- Mantener entornos efímeros sin acceso a servidores de producción.

## Compatibilidad obligatoria Paper + Spigot

Los ocho plugins Bukkit de Mine-Source deben mantener compatibilidad funcional con **Paper y Spigot**. Universe trata ambas plataformas como requisitos obligatorios, no como alternativas. El artefacto debe compilar contra las APIs adecuadas y cargar/ejecutar sus flujos críticos en servidores efímeros separados de Paper y Spigot.

- Evitar dependencias directas de clases o métodos exclusivos de Paper en el código común del plugin.
- Si una función requiere API exclusiva de Paper, aislarla detrás de un adaptador opcional y mantener una ruta funcional en Spigot; si no existe alternativa, esa función no puede bloquear el arranque ni romper el resto del plugin en Spigot.
- Purpur es una matriz adicional, no reemplaza la prueba Spigot.
- **Velocity está autorizado únicamente para el módulo proxy de Source-AnticheatVolt** y siempre es complementario. Ningún otro plugin incorpora soporte Velocity por ahora.
- Los módulos proxy requieren su propio artefacto/matriz; no reemplazan el requisito Paper + Spigot del componente de servidor.
- La compatibilidad solo se declara aprobada después de compilar, cargar, habilitar, probar comandos/eventos/GUIs y deshabilitar en ambas plataformas con la misma versión del artefacto.

La entrada del catálogo expresa el objetivo de soporte. El estado de certificación se mantiene separado y requiere evidencia por plataforma.
