# Política de compatibilidad Paper + Spigot

## Regla de producto

Todos los plugins de servidor Bukkit de Mine-Source deben ser compatibles con **Paper y Spigot**. Son requisitos simultáneos, no opciones excluyentes.

- **Paper:** plataforma obligatoria.
- **Spigot:** plataforma obligatoria.
- **Purpur:** plataforma adicional opcional; nunca sustituye Spigot.
- **Velocity:** plataforma adicional para un módulo proxy separado; nunca sustituye Paper ni Spigot.

Source-AnticheatVolt puede mantener su módulo Velocity, pero su componente de servidor debe cumplir también Paper + Spigot. Los ocho proyectos del catálogo son plugins del ecosistema y deben satisfacer la regla.

## Qué significa compatibilidad

No basta con compilar contra Paper ni con que el JAR se habilite una vez. Para cada versión soportada se requiere:

1. Compilar contra la API de Spigot y comprobar que el código común no referencia clases Paper-only.
2. Construir el artefacto final una sola vez y probar el mismo JAR/hash en Paper y Spigot.
3. Arrancar un servidor desechable de cada plataforma, instalar el JAR y comprobar load/enable/disable sin errores.
4. Ejecutar smoke tests de comandos, permisos, eventos, listeners, scheduler, GUIs, persistencia e integraciones aplicables.
5. Probar reload, apagado limpio y ausencia de tareas/listeners/servicios huérfanos.
6. Ejecutar escenarios sintéticos críticos con jugadores automatizados en ambas plataformas.
7. Adjuntar versión exacta del servidor, Minecraft, Java, dependencias, commit y SHA-256 del artefacto en el reporte.

## Diseño del código

- El código compartido debe usar APIs Bukkit/Spigot cuando exista funcionalidad equivalente.
- Las funciones Paper-only deben encapsularse en adaptadores detectados en runtime, con fallback Spigot seguro.
- La ausencia de Paper no puede provocar NoClassDefFoundError, NoSuchMethodError, fallo de inicialización ni pérdida de funciones esenciales en Spigot.
- No usar clases Paper en firmas, inicializadores estáticos o rutas comunes que la JVM pueda resolver al cargar el plugin en Spigot.
- Las integraciones opcionales deben fallar de forma aislada y reversible.
- Si una función no puede ofrecerse en Spigot, debe documentarse como limitación localizada; no puede romper el resto del plugin ni permitir anunciar compatibilidad completa si es una función esencial.

## Matriz y resultado

| Plataforma | Build/API | Load/enable/disable | Smoke funcional | Estado |
|---|---|---|---|---|
| Paper | Obligatorio | Obligatorio | Obligatorio | Pendiente hasta evidencia |
| Spigot | Obligatorio | Obligatorio | Obligatorio | Pendiente hasta evidencia |
| Purpur | Si se declara | Si se declara | Si se declara | Adicional |
| Velocity | Si existe módulo proxy | Si se declara | Pruebas proxy específicas | Adicional |

Un fallo o ausencia en Paper o Spigot bloquea el gate de producción. Un resultado Paper exitoso no compensa Spigot pendiente/fallido.

## Catálogo frente a certificación

La lista `platforms` en `catalog/plugins.json` expresa los objetivos de compatibilidad exigidos/declarados. No constituye evidencia de que un plugin ya los soporte. La certificación se concede solo cuando el mismo commit y el mismo artefacto superan los gates en ambas plataformas. La evidencia expira si cambia código, dependencias, versión de servidor o runner de forma relevante.

## Incorporación de plugins nuevos

Toda nueva entrada Bukkit debe incluir `Paper` y `Spigot` en `plugin.platforms`. El esquema de manifiesto y `scripts/validate-universe.mjs` rechazan omisiones. Los proyectos con módulo Velocity deben declararlo adicionalmente y mantener su propia matriz.
