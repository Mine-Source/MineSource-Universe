# Política de compatibilidad Paper + Spigot

## Regla de producto

Todos los plugins de servidor Bukkit de Mine-Source deben ser compatibles con **Paper y Spigot**. Son requisitos simultáneos, no opciones excluyentes.

- **Paper:** plataforma obligatoria para los ocho plugins.
- **Spigot:** plataforma obligatoria para los ocho plugins.
- **Purpur:** plataforma adicional opcional; nunca sustituye Spigot.
- **Velocity:** por ahora, permitido exclusivamente para **Source-AnticheatVolt**, como módulo proxy adicional. No se incorpora a los demás plugins ni sustituye Paper o Spigot.

La excepción de Velocity está limitada a Source-AnticheatVolt. No se debe crear infraestructura, dependencias, módulos ni promesas de soporte Velocity para Source-Core, Source-Admin, Source-Economy, Source-Chat, Source-Warp, Source-Games o Source-Cosmetics salvo que la política se cambie expresamente en Universe.

## Qué significa compatibilidad

No basta con compilar contra Paper ni con que el JAR se habilite una vez. Para cada versión soportada se requiere:

1. Compilar contra la API de Spigot y comprobar que el código común no referencia clases Paper-only.
2. Construir el artefacto final una sola vez y probar el mismo JAR/hash en Paper y Spigot.
3. Arrancar un servidor desechable de cada plataforma, instalar el JAR y comprobar load/enable/disable sin errores.
4. Ejecutar smoke tests de comandos, permisos, eventos, listeners, scheduler, GUIs, persistencia e integraciones aplicables.
5. Probar reload, apagado limpio y ausencia de tareas/listeners/servicios huérfanos.
6. Ejecutar escenarios sintéticos críticos con jugadores automatizados en ambas plataformas.
7. Adjuntar versión exacta del servidor, Minecraft, Java, dependencias, commit y SHA-256 del artefacto en el reporte.

El módulo Velocity de Source-AnticheatVolt requiere además su propia matriz y evidencia de integración proxy. Esa matriz es independiente y adicional a las pruebas Paper + Spigot del componente de servidor.

## Diseño del código

- El código compartido debe usar APIs Bukkit/Spigot cuando exista funcionalidad equivalente.
- Las funciones Paper-only deben encapsularse en adaptadores detectados en runtime, con fallback Spigot seguro.
- La ausencia de Paper no puede provocar NoClassDefFoundError, NoSuchMethodError, fallo de inicialización ni pérdida de funciones esenciales en Spigot.
- No usar clases Paper en firmas, inicializadores estáticos o rutas comunes que la JVM pueda resolver al cargar el plugin en Spigot.
- Las integraciones opcionales deben fallar de forma aislada y reversible.
- Si una función no puede ofrecerse en Spigot, debe documentarse como limitación localizada; no puede romper el resto del plugin ni permitir anunciar compatibilidad completa si es una función esencial.

## Matriz y resultado

| Plataforma | Alcance | Requisito |
|---|---|---|
| Paper | Los ocho plugins | Build/API, load/enable/disable y smoke funcional |
| Spigot | Los ocho plugins | Build/API, load/enable/disable y smoke funcional |
| Purpur | Solo si el plugin lo declara | Matriz adicional |
| Velocity | Solo módulo proxy de Source-AnticheatVolt | Matriz proxy adicional |

Un fallo o ausencia en Paper o Spigot bloquea el gate de producción. Un resultado Paper exitoso no compensa Spigot pendiente/fallido.

## Catálogo frente a certificación

La lista `platforms` en `catalog/plugins.json` expresa los objetivos de compatibilidad exigidos/declarados. No constituye evidencia de que un plugin ya los soporte. La certificación se concede solo cuando el mismo commit y el mismo artefacto superan los gates en ambas plataformas. La evidencia expira si cambia código, dependencias, versión de servidor o runner de forma relevante.

## Incorporación de plugins nuevos

Toda nueva entrada Bukkit debe incluir `Paper` y `Spigot` en `plugin.platforms`. `Velocity` solo puede aparecer en la entrada `source-anticheatvolt` del catálogo y solo para su módulo proxy. El esquema de manifiesto y `scripts/validate-universe.mjs` rechazan omisiones de Paper/Spigot y declaraciones de Velocity fuera de esa excepción.
