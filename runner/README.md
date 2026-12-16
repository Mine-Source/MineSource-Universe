# Runner de aseguramiento

Este directorio será el hogar del runner compartido y sus adaptadores.

## Estado

El runner Minecraft que se está probando actualmente vive todavía en la rama de trabajo de Source-Core. No se copia ni se convierte en dependencia común hasta corregir sus aserciones fallidas, separar la configuración por ejecución y validar el harness de extremo a extremo.

## Componentes previstos

- `core/`: manifiesto, modelo de aserciones, ejecución de escenarios, captura de evidencia y limpieza.
- `adapters/minecraft/`: arranque de servidores Paper/Spigot/Purpur/Velocity, RCON y clientes sintéticos.
- `adapters/storage/`: SQLite, migraciones, concurrencia y recuperación.
- `adapters/gui/`: inventario, clicks, navegación y validación de estado.
- `reporters/`: JSON, JUnit XML, logs y artefactos con hashes.
- `fixtures/`: datos temporales y escenarios reutilizables.

## Regla para promover código al runner común

1. Debe tener pruebas unitarias propias.
2. Debe ejecutarse sobre un plugin de referencia y producir evidencia verificable.
3. No debe tener puertos, nombres de plugins, rutas o credenciales hardcodeadas.
4. Debe aislar cada ejecución y garantizar limpieza.
5. Debe detectar aserciones fallidas sin falsos positivos y fallar si falta evidencia.
6. Debe fijar dependencias y versión del servidor.
7. Debe mantener compatibilidad hacia atrás o publicar una nueva versión del contrato.

No se debe etiquetar una versión estable del runner hasta cumplir estos requisitos.


## Contratos de manifiesto

Existen dos contratos distintos y no deben mezclarse:

- `schemas/runner-v2-manifest.schema.json` valida el manifiesto heredado que consume el ejecutor Paper/Mineflayer (`runnerContract: 2`). Es el contrato usado por los manifiestos actuales de los ocho plugins.
- `schemas/production-assurance.schema.json` define el manifiesto normalizado de Universe para la siguiente generación de orquestación. No es compatible automáticamente con el ejecutor heredado ni debe usarse para validar sus archivos.

La migración debe hacerse mediante un adaptador versionado y pruebas de equivalencia. No se deben renombrar campos ni cambiar de schema en los repositorios de plugins hasta que el ejecutor central lea ambos formatos y el CI haya validado la matriz completa.
