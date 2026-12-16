# Cómo añadir un proyecto a Universe

1. Añade una entrada única a `catalog/plugins.json`.
2. Copia `templates/production-assurance.json` a `.github/qa/production-assurance.json` del proyecto.
3. Declara plataformas, versiones de Java y servidores realmente soportados.
4. Inventaría cada comando, permiso, función, GUI, integración, API, listener y clave de configuración.
5. Para cada elemento añade IDs de pruebas concretas; no uses descripciones genéricas como “test all”.
6. Cada escenario debe tener precondiciones, acciones, aserciones de resultado, aserciones negativas y limpieza.
7. Añade pruebas de persistencia y concurrencia para toda operación que cambie datos.
8. Usa el workflow reutilizable como gate base y agrega el adaptador runtime del proyecto.
9. Sube reportes y artefactos con el commit y hashes correspondientes.
10. Actualiza el catálogo solo cuando el contrato esté validado.

Los nuevos proyectos no deben copiar código de un runner antiguo sin verificar su versión y dependencias. El contrato compartido es la interfaz; el motor se versiona por separado.

## Plataformas obligatorias

Toda entrada de plugin Bukkit debe declarar `Paper` y `Spigot` en `plugin.platforms` y aportar pruebas de compilación y runtime para ambas. `Purpur` puede añadirse como objetivo adicional. Si el proyecto incluye un módulo Velocity, decláralo además y pruébalo por separado; no lo uses para sustituir Spigot. El validador del repositorio rechaza catálogos o manifiestos que omitan Paper o Spigot.
