# Futuro laboratorio

> Estado: **propuesta de arquitectura y especificación futura**. Esta página documenta el laboratorio que MineSource Universe deberá construir; no afirma que el motor, los adaptadores o las certificaciones ya existan.

## 1. Visión y objetivo

Crear un laboratorio automatizado de aseguramiento de calidad y seguridad para todos los plugins de Mine-Source. Debe reproducir, de forma aislada, repetible y observable, las operaciones que realizarían:

- Un jugador normal, un jugador nuevo, un jugador con permisos parciales y un jugador malicioso.
- Un moderador, administrador y operador con distintos niveles de permisos.
- Un administrador que ejecuta comandos desde el chat del juego.
- Un operador que ejecuta comandos desde la consola del servidor.
- Varios jugadores que interactúan simultáneamente y se afectan entre sí.
- Clientes automatizados que envían entradas válidas, inválidas, extremas o deliberadamente hostiles.

El laboratorio debe comprobar no solo que un comando responde, sino que **hace exactamente lo que debe hacer, solo a quien debe afectar, sin filtrar información, sin efectos secundarios, sin spam, sin corrupción de datos y sin dejar errores o tareas colgadas**.

La meta operativa es eliminar la necesidad de que una persona tenga que jugar manualmente cada flujo para certificarlo. El laboratorio deberá ejecutar automáticamente las pruebas funcionales, de integración, compatibilidad, carga, recuperación y seguridad que puedan reproducirse en un entorno controlado.

## 2. Límite de la certificación: rigor sin falsas garantías

No existe una prueba finita que demuestre que un plugin está libre de todos los bugs o vulnerabilidades posibles. Tampoco un laboratorio virtual reproduce a la perfección todas las redes, sistemas operativos, JVM, proveedores de hosting, clientes modificados, combinaciones de plugins y comportamientos humanos.

Por tanto:

1. Universe debe aspirar a sustituir las pruebas manuales rutinarias y la necesidad de un servidor físico dedicado para la certificación automatizada.
2. Debe ejecutar servidores reales de software en contenedores/VM efímeras, no limitarse a mocks.
3. Debe simular clientes y jugadores mediante conexiones de protocolo, no solo invocar métodos internos.
4. Debe separar claramente **certificación automatizada**, **compatibilidad declarada** y **observación posterior al despliegue**.
5. Nunca debe emitir “100 % seguro”, “sin bugs” o “probado en todos los escenarios”. El certificado significa que el alcance documentado pasó la batería versionada y reproducible sobre el commit y artefacto indicados.
6. Cualquier cambio relevante de código, dependencias, configuración, versión de servidor o runner puede invalidar el certificado y exigir una nueva ejecución.

La ausencia de un servidor físico no debe ser una excusa para omitir pruebas: el runner debe levantar Paper y Spigot efímeros y aislados. Una prueba de campo opcional puede aportar evidencia adicional, pero no sustituye ni altera los gates automatizados.

## 3. Arquitectura objetivo

El laboratorio se construirá como subsistema de MineSource Universe con responsabilidades separadas:

| Componente | Responsabilidad |
|---|---|
| Control plane Universe | Catálogo, manifiestos, esquemas, políticas, orquestación y estado de certificación. |
| Plugin bajo prueba (DUT) | JAR exacto generado por CI, manifiesto funcional, adaptadores y escenarios propios. |
| Orquestador | Planifica la matriz, crea entornos, aplica límites, coordina actores y recoge resultados. |
| Runner efímero | Arranca un servidor aislado por escenario/matriz, instala artefactos y destruye el entorno. |
| Minecraft server adapter | Controla ciclo de vida, readiness, consola, RCON y observación del servidor. |
| Synthetic client fleet | Conecta múltiples clientes y ejecuta acciones reales de protocolo/jugador. |
| Security test engine | Ejecuta análisis de dependencias, SAST, fuzzing, pruebas negativas y abuso controlado. |
| Evidence store | Conserva reportes, logs, métricas, capturas, trazas, hashes y metadatos. |
| Certification gate | Evalúa reglas fail-closed y publica el resultado ligado al commit. |

### Aislamiento obligatorio

Cada ejecución debe tener:

- Contenedor o VM efímera, usuario sin privilegios y límites de CPU, memoria, procesos, disco y tiempo.
- Red privada aislada, sin rutas a servidores de producción, paneles, bases de datos ni redes internas.
- Puertos aleatorios/aislados; RCON y servicios auxiliares ligados a interfaces privadas.
- Datos ficticios y secretos efímeros. Nunca credenciales reales.
- Sistema de archivos temporal; no montar directorios sensibles del host.
- Egress bloqueado por defecto. Permitir solo mirrors/repositorios explícitos cuando una prueba lo necesite.
- Límites de jugadores sintéticos, paquetes, frecuencia, tamaño de payload y duración.
- Destrucción garantizada aun si el plugin bloquea, crashea o intenta escapar del escenario.
- Pull requests no confiables sin secretos ni permisos privilegiados; jobs de publicación separados.

El motor debe tratar el plugin como código no confiable: una prueba de seguridad debe asumir que el JAR podría bloquear hilos, llenar disco, abrir sockets, crear procesos o intentar acceder a archivos fuera de su directorio.

## 4. Simulación completa de actores

### Perfiles de jugador

Como mínimo, crear actores sintéticos con:

- Sin permisos especiales.
- Permisos de jugador estándar.
- Permisos parciales y combinaciones de permisos.
- Moderador.
- Administrador con permisos explícitos.
- Operador/OP, solo cuando la función lo requiera.
- Jugador objetivo distinto del ejecutor.
- Jugador desconectado, reconectado, recién conectado o con datos aún no cargados.
- Dos o más jugadores con estado independiente y datos compartidos.

Cada actor tendrá UUID determinista por escenario, nombre de prueba, inventario, ubicación, mundo, permisos, estado de conexión y almacenamiento aislado. Las identidades ficticias no se reutilizan entre ejecuciones que puedan contaminarse.

### Acciones reales

Los clientes sintéticos deberán poder:

- Conectarse, autenticarse en el entorno de prueba, moverse y desconectarse.
- Enviar comandos, chat y mensajes con caracteres especiales y Unicode.
- Abrir inventarios, leer títulos y slots, hacer clic, arrastrar, cerrar y volver a abrir.
- Interactuar con bloques/entidades cuando el protocolo y el escenario lo permitan.
- Cambiar de mundo/posición, morir/respawnear y reconectar.
- Ejecutar acciones simultáneas y repetirlas bajo concurrencia.
- Enviar secuencias inválidas, duplicadas, fuera de orden y de frecuencia elevada, dentro de límites de seguridad.

No basta con llamar directamente a un método Java o a un listener: eso prueba una unidad interna, no el flujo real del jugador. Se combinarán pruebas unitarias, integración y clientes de protocolo.

## 5. Matriz exhaustiva de comandos

El inventario se extraerá de plugin.yml, registros dinámicos, código, aliases y manifiesto. Cada comando y alias tendrá un identificador único y casos enlazados.

Para **cada comando**, ejecutar según corresponda:

1. Ejecución válida por jugador autorizado.
2. Ejecución válida por consola.
3. Ejecución por jugador sin permiso.
4. Ejecución por moderador/admin con permisos mínimos.
5. Argumentos ausentes, extra, malformados, con espacios, comillas y Unicode.
6. Nombres/UUID inexistentes, objetivos offline y objetivos que se desconectan durante la operación.
7. Números negativos, cero, máximos, desbordamientos, decimales y valores enormes.
8. Subcomandos desconocidos, aliases y mayúsculas/minúsculas.
9. Ejecuciones repetidas, simultáneas y spam dentro de límites definidos.
10. Estado antes/después, persistencia, mensajes y efectos sobre terceros.
11. Fallos de dependencias, almacenamiento o servicios externos.
12. Tab-completion: opciones permitidas, filtrado por permisos y no divulgación de datos privados.

Las pruebas verificarán tanto el resultado positivo como el negativo: no basta con que un jugador autorizado pueda ejecutar la acción; un usuario no autorizado debe ser incapaz de producir el mismo efecto por cualquier alias, subcomando, GUI, API o evento alternativo.

### Consola frente a jugador

La consola no es un jugador. El laboratorio comprobará que:

- Comandos exclusivos de jugador rechazan la consola con un mensaje claro y sin stack trace.
- Comandos administrativos compatibles con consola no dependan de Player, ubicación o inventario.
- Un comando de consola no envíe mensajes a jugadores por accidente.
- Un mensaje privado o respuesta de comando llegue solo al emisor/objetivo correcto.
- El formato de salida sea correcto en ambos contextos.

## 6. Aislamiento de mensajes y auditoría de logs

Este apartado es un gate de primera clase, no una revisión cosmética.

### Mensajes dentro del juego

Para cada acción, capturar el canal de salida de cada jugador y comprobar:

- El ejecutor recibe su confirmación o error.
- El objetivo recibe solo la notificación prevista.
- Los jugadores ajenos no reciben mensajes privados, resultados administrativos ni información de otros usuarios.
- Los mensajes globales solo aparecen cuando la funcionalidad los declara expresamente.
- No hay duplicados, mensajes contradictorios, placeholders sin resolver, colores/códigos rotos ni texto truncado.
- Los mensajes de permiso denegado no revelan rutas internas, stack traces, datos privados ni configuración sensible.
- Idioma, formato y variables corresponden al actor correcto.

### Consola y archivos de log

El laboratorio capturará stdout/stderr, consola del servidor, logs del plugin y logs de dependencias. Cada línea se clasificará como:

- Error/excepción/stack trace.
- Advertencia.
- Mensaje operativo esperado.
- Mensaje de depuración.
- Mensaje de usuario que se filtró indebidamente a consola.
- Mensaje de consola que se filtró indebidamente al chat.
- Ruido repetitivo o spam.

Reglas:

- Mensajes dirigidos exclusivamente a un jugador no deben imprimirse como si fueran mensajes de consola ni broadcast.
- No se permiten stack traces, NullPointerException, errores de scheduler, tareas rechazadas o warnings inesperados en escenarios aprobados.
- No se permite spam de logs por tick, por jugador o por cada repetición de una acción.
- Mensajes de arranque/apagado y auditoría operativa sí pueden registrarse cuando aporten valor.
- Los logs deben ser útiles, estructurados cuando proceda y no contener contraseñas, tokens, datos privados o payloads sensibles.
- Los inputs hostiles con CR/LF, códigos de color o texto largo no deben falsificar líneas ni inundar logs.

Se establecerá una **baseline de logs permitidos** por escenario. Cualquier línea nueva no clasificada será revisada; las excepciones permitidas deben estar documentadas y acotadas. El objetivo no es silenciar errores, sino eliminar ruido sin ocultar fallos reales.

## 7. GUIs, inventarios, eventos y estado

Cada GUI deberá probarse mediante un cliente sintético:

- Apertura con permisos y sin permisos.
- Título, tipo, tamaño, slots y contenido.
- Cada botón/slot interactivo, incluyendo clic izquierdo/derecho, shift-click, número de hotbar, doble clic y arrastre cuando aplique.
- Clicks en slots vacíos, fuera del inventario, duplicados y muy rápidos.
- Intentos de mover, extraer, insertar o duplicar ítems no permitidos.
- Cierre durante una operación, desconexión y reconexión.
- Inventario lleno, stack máximo, ítems similares y metadatos especiales.
- Paginación, navegación atrás/adelante y datos que cambian mientras el menú está abierto.
- Confirmación de que el evento vanilla queda cancelado o permitido según contrato.
- Confirmación de que un jugador no puede modificar la GUI o estado de otro.

Para cada evento/listener: orden, prioridad, cancelación, duplicados, reentrada, excepciones y efectos secundarios. Probar también eventos disparados por otros plugins simulados cuando haya integración.

## 8. Seguridad: intentar romper el plugin

El laboratorio incluirá una campaña ofensiva controlada, repetible y autorizada contra el plugin y su entorno efímero. Su objetivo es descubrir defectos, no atacar servidores externos ni infraestructura real.

### 8.1 Descubrimiento y revisión estática

- Inventario de endpoints/superficies: comandos, aliases, permisos, GUIs, canales plugin-message, listeners, APIs, placeholders, archivos, bases de datos, sockets y tareas.
- SAST y reglas específicas Java/Bukkit/Paper.
- Detección de secretos, credenciales, claves privadas y datos sensibles en repositorio, JAR y logs.
- Análisis de dependencias directas, transitivas, sombreadas y empaquetadas dentro del JAR.
- SBOM CycloneDX o SPDX con coordenadas, versiones y hashes.
- Escaneo de licencias, dependencias abandonadas, repositorios no confiables y artefactos sin procedencia.
- Verificación de permisos excesivos y APIs peligrosas.

### 8.2 Fuentes de vulnerabilidades y actualización continua

No se mantendrá una lista cerrada de exploits. Antes de cada release y periódicamente, el sistema consultará y registrará:

- NVD/CVE: https://nvd.nist.gov/
- OSV: https://osv.dev/
- GitHub Advisory Database: https://github.com/advisories
- GitHub Security Advisories de Paper: https://github.com/PaperMC/Paper/security/advisories
- Política de seguridad de Paper: https://github.com/PaperMC/Paper/security
- CISA Known Exploited Vulnerabilities: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- OWASP Web Security Testing Guide: https://owasp.org/www-project-web-security-testing-guide/
- Repositorios de investigación y bases comunitarias de exploits Minecraft, por ejemplo https://github.com/jok-dev/minecraft-server-exploits (fuente comunitaria; validar cada entrada antes de convertirla en regla).

Cada hallazgo debe registrar fuente, fecha de consulta, identificador CVE/GHSA/OSV cuando exista, producto/componente afectado, rango de versiones, severidad, exploitabilidad, mitigación y decisión de aplicabilidad. Una entrada comunitaria o un scanner no es prueba suficiente por sí solo: verificar contra advisory primario, versión y código realmente incluido.

La búsqueda debe cubrir vulnerabilidades nuevas y antiguas: una vulnerabilidad antigua sigue siendo relevante si la dependencia vulnerable sigue empaquetada. La base de conocimiento debe actualizarse sin convertir automáticamente rumores, PoC no verificados o falsos positivos en bloqueos.

### 8.3 Familias de ataques que deben cubrirse

| Superficie | Casos de prueba |
|---|---|
| Autorización | Bypass de permisos, wildcard accidental, herencia, alias/subcomando olvidado, escalada de privilegios, IDOR lógico entre jugadores. |
| Entrada y parsing | Argumentos malformados, Unicode, CR/LF, secuencias de control, longitud extrema, números fuera de rango, regex costosas. |
| Inyección | SQL/JPQL, comandos del sistema, rutas/archivos, placeholders, expresiones, logs y mensajes. Solo probar sinks presentes en el plugin. |
| Deserialización | Java serialization, YAML, JSON/XML y formatos de terceros; tipos inesperados, profundidad, referencias cíclicas y límites de recursos. |
| Archivos | Path traversal, symlinks, escritura fuera del directorio, sobrescritura, nombres colisionados, permisos y archivos corruptos. |
| Red/protocolo | Plugin messaging, paquetes malformados, tamaño/frecuencia, estado inesperado, desconexiones y reintentos. |
| DoS lógico | Bucles, regex ReDoS, tareas ilimitadas, explosión de entidades/ítems, colas sin límite, memoria/disco y spam de logs. |
| Concurrencia | Race conditions, doble ejecución, duplicación de recompensas/ítems/dinero, deadlocks, condiciones TOCTOU. |
| Persistencia | Manipulación de datos, corrupción, migraciones, rollback, transacciones parciales, pérdida/duplicación tras reinicio. |
| Economía/recursos | Valores negativos, overflow, doble gasto, duplicación, operaciones repetidas y desincronización entre saldo e inventario. |
| Integraciones | Dependencia ausente, versión incompatible, API nula, fallo durante enable/disable, datos falsificados y degradación segura. |
| Información | Filtración de UUID/datos privados, stack traces, rutas, secretos, permisos, tab-completion y mensajes a terceros. |
| Supply chain | Dependencias comprometidas, CVEs transitivas, JAR sombreado vulnerable, checksum/procedencia y build no reproducible. |

Las técnicas se seleccionarán según la superficie real del plugin. Por ejemplo, no se reportará una SQL injection si no existe una ruta SQL alcanzable; sí se exigirá revisar cualquier parser, archivo o consulta que reciba datos no confiables.

### 8.4 Fuzzing y pruebas basadas en propiedades

Aplicar fuzzing a parsers, codecs, serializadores, validadores, comandos y funciones puras que procesen datos externos. Usar corpus de casos conocidos y generación/mutación de entradas.

Propiedades mínimas:

- La entrada inválida nunca debe tumbar el servidor.
- Decodificar datos válidos no debe perder información fuera de las transformaciones documentadas.
- Serializar y deserializar debe preservar invariantes.
- Límites y capacidades nunca se exceden.
- Repetir una operación idempotente no duplica efectos.
- Un actor no modifica estado ajeno sin autorización.
- Una operación fallida no deja estado parcialmente aplicado.
- El consumo de CPU/memoria/tiempo permanece dentro de límites.

Cada crash o fallo debe guardar la semilla y el input mínimo reproducible. Reducir automáticamente el caso cuando sea posible.

### 8.5 Pruebas de intrusión seguras

Ejecutar únicamente contra el runner aislado, con límites y datos descartables. Incluir abuso de permisos, spam, payloads malformados, archivos corruptos, fallos de base de datos, desconexiones, carga concurrente y ataques de denegación de servicio controlados. No ejecutar exploits destructivos contra servidores públicos ni sistemas de terceros.

## 9. Persistencia, fallos y recuperación

Para cada backend (archivos, SQLite, PostgreSQL u otro declarado):

- Crear, actualizar, borrar, consultar y migrar datos.
- Reiniciar antes, durante y después de una operación.
- Simular disco lleno, permisos denegados, archivo truncado/corrupto, DB no disponible y timeout.
- Ejecutar escrituras concurrentes y operaciones duplicadas.
- Verificar transacciones, atomicidad, consistencia, backups y restauración.
- Confirmar que datos de un jugador nunca se mezclan con otro UUID.
- Comprobar límites, valores nulos, entradas antiguas y migraciones desde versiones previas.
- Confirmar que disable cancela tareas y cierra conexiones sin pérdida de datos.

Un escenario de recuperación solo pasa si el estado final coincide con una regla de negocio explícita y se puede demostrar mediante lectura independiente.

## 10. Compatibilidad y ciclo de vida

Para los plugins Bukkit de Mine-Source, Paper y Spigot son plataformas obligatorias. Ejecutar matrices separadas con versiones exactas de Minecraft, servidor y Java declaradas. El mismo JAR sometido a prueba debe instalarse en ambas plataformas.

Por plataforma, probar:

- Descarga/verificación del artefacto y dependencias.
- Primer arranque, carga, enable y readiness.
- Comandos, permisos, eventos, GUIs y flujos críticos.
- Integraciones presentes, ausentes e incompatibles.
- Recarga de configuración soportada, disable y apagado limpio.
- Reinicio y persistencia.
- Ausencia de clases/métodos exclusivos de Paper en la ruta común de Spigot.
- Ausencia de errores, warnings inesperados, tareas huérfanas y conexiones abiertas.

Purpur es una matriz adicional si se declara. Velocity solo se permite como matriz adicional para el módulo proxy de Source-AnticheatVolt y nunca sustituye Paper o Spigot.

También probar combinaciones de dependencias declaradas y versiones soportadas. No es viable probar todas las combinaciones de todos los plugins del ecosistema; usar una matriz priorizada por integración real, contratos y riesgo.

## 11. Rendimiento y estabilidad

Medir con carga progresiva, sostenida y de ráfaga:

- Tiempo de tick, TPS/MSPT y picos.
- CPU por proceso y, cuando sea posible, por hilo.
- Heap, memoria nativa, GC, asignaciones y retención.
- Número y duración de tareas programadas.
- Consultas DB, bloqueos, colas y conexiones.
- Tiempo de respuesta de comandos y operaciones.
- Throughput y latencia bajo concurrencia.
- Crecimiento de logs y disco.
- Degradación después de varias horas simuladas y reinicios repetidos.

Los umbrales deben ser específicos por plugin y escenario, medidos en un runner con recursos fijos. Comparar con baseline versionada; no imponer un número universal que penalice funciones legítimamente costosas. Detectar regresiones y memory leaks mediante repeticiones y perfiles.

## 12. Detección de errores y reglas de consola

El motor de observabilidad debe:

- Capturar logs desde antes del arranque hasta después del apagado.
- Asociar cada línea a timestamp, servidor, plugin, actor y escenario cuando sea posible.
- Detectar excepciones, stack traces, warnings, mensajes repetidos, spam y errores de scheduler.
- Fallar ante errores inesperados; las excepciones permitidas requieren patrón, motivo, propietario y vencimiento.
- Comparar salida de cada jugador con la salida esperada.
- Distinguir mensajes de juego, mensajes administrativos y logs internos.
- Detectar secretos y datos sensibles en cualquier artefacto.
- Guardar fragmentos relevantes y contexto sin almacenar secretos.

No se debe aprobar un escenario por el mero hecho de que el servidor siga encendido: un comando puede fallar silenciosamente, afectar a otro jugador o producir una respuesta equivocada.

## 13. Manifiesto declarativo por plugin

Cada proyecto declarará un manifiesto versionado que describa qué debe probarse. El manifiesto será validado contra un JSON Schema común.

Campos conceptuales mínimos:

- Identidad del plugin, repositorio, commit y artefacto.
- Versiones de Java, Minecraft, Paper y Spigot.
- Dependencias obligatorias/opcionales y combinaciones soportadas.
- Comandos, aliases, contextos permitidos y permisos.
- Roles/actores y matriz de autorización.
- Mensajes esperados por actor y salida esperada de consola.
- GUIs, slots accionables y efectos esperados.
- Eventos, APIs, integraciones, placeholders y canales.
- Configuración y límites.
- Backends de persistencia y migraciones.
- Escenarios de seguridad, fuzzing, concurrencia y rendimiento.
- Aserciones, timeouts, limpieza y evidencias requeridas.
- Excepciones justificadas y pruebas no aplicables.

No se aceptarán listas genéricas como “probar todos los comandos”. Cada comando/permiso/GUI debe tener ID y casos concretos. El validador debe detectar elementos del código o descriptor sin cobertura declarada.

## 14. Reporte y evidencia de certificación

Cada ejecución generará un reporte consolidado, JSON versionado y JUnit XML, con:

- Repositorio, commit SHA, rama, versión/tag y hash SHA-256 del JAR.
- Hash y versión del manifiesto, esquema, runner y adaptadores.
- Matriz de plataformas, Java, servidor, dependencias y configuración.
- Total de pruebas planificadas, ejecutadas, aprobadas, fallidas, bloqueadas y omitidas.
- Cobertura por comandos, permisos, módulos, GUI, APIs e integraciones.
- Hallazgos de seguridad con severidad, evidencia, reproducibilidad y estado.
- Errores de consola, mensajes por jugador y clasificación.
- Métricas, perfiles, logs, trazas y capturas relevantes.
- Limpieza del entorno y estado final.
- Limitaciones conocidas y riesgos aceptados con responsable.

La evidencia debe ser inmutable por ejecución y estar vinculada al commit exacto. Nunca publicar tokens, UUID reales de usuarios, direcciones privadas, datos de producción o archivos de configuración con secretos.

## 15. Severidad y política de bloqueo

- **Critical:** ejecución remota, escalada grave, pérdida masiva/corrupción explotable, bypass total de permisos o compromiso del host. Bloqueo absoluto.
- **High:** acceso no autorizado a datos/acciones, duplicación explotable de recursos, DoS alcanzable, pérdida de datos o bypass de seguridad importante. Bloqueo.
- **Medium:** fallo reproducible con impacto limitado, fuga acotada, corrupción recuperable o degradación relevante. Bloquea salvo excepción formal con mitigación y fecha.
- **Low:** defecto menor sin impacto de seguridad relevante. Se registra y prioriza; no debe ocultarse.
- **Informational:** hardening, observación o mejora. No es vulnerabilidad confirmada.

La severidad se decide por impacto y explotabilidad real, no solo por el número CVSS. Un CVE de una dependencia no aplicable al código alcanzable se documenta como no aplicable con evidencia; no se ignora silenciosamente.

## 16. Gates de certificación

El estado **Production Assurance Passed** requiere todos los puntos aplicables:

1. Inventario funcional completo y validado.
2. 100 % de comandos, aliases, permisos, GUIs y rutas críticas vinculados a pruebas.
3. Análisis estático, secretos, licencias, SBOM y dependencias sin bloqueos.
4. Pruebas unitarias, contratos e integración aprobadas.
5. Servidor efímero y clientes sintéticos aprobados.
6. Aislamiento de mensajes y logs aprobado.
7. Pruebas negativas, abuso, fuzzing y seguridad aprobadas; ningún hallazgo bloqueante abierto.
8. Persistencia, concurrencia, idempotencia y recuperación aprobadas.
9. Paper y Spigot aprobados sobre el mismo artefacto.
10. Rendimiento dentro de los límites versionados.
11. Cero pruebas obligatorias omitidas, bloqueadas o sin evidencia.
12. Limpieza completa y reporte íntegro ligado al commit.

Los escenarios marcados como no aplicables requieren justificación revisable. Una prueba que no pudo ejecutarse es **Blocked**, nunca Passed. Cualquier fallo obligatorio bloquea el certificado.

## 17. Fases futuras de construcción

El laboratorio se implementará por etapas para evitar construir una plataforma enorme sin validar sus cimientos.

### Fase A — Contratos e inventario
- Definir esquema del manifiesto y reporte.
- Crear validador de cobertura e inventario automático.
- Normalizar actores, permisos, mensajes y resultados esperados.
- Crear baseline de logs y reglas fail-closed.

### Fase B — Motor Minecraft efímero
- Orquestador y ciclo de vida de contenedores/VM.
- Adaptadores Paper y Spigot.
- Captura de consola, logs y errores.
- Clientes sintéticos, comandos y GUIs.
- Evidencia y limpieza garantizada.

### Fase C — Seguridad y resiliencia
- SBOM, SCA, SAST y fuentes de advisories.
- Fuzzing y property-based testing.
- Campañas de abuso/penetración controladas.
- Fallos de persistencia, caos, concurrencia y recuperación.

### Fase D — Rendimiento y certificación
- Carga progresiva y sostenida, perfiles y regresiones.
- Matrices de compatibilidad ampliadas.
- Reporte consolidado y dashboard/historial.
- Gate de release reusable y firma/procedencia de artefactos.

### Fase E — Cobertura del ecosistema
- Incorporar plugins uno por uno.
- Adaptadores específicos solo cuando el contrato genérico no alcance.
- Pruebas de integración entre plugins realmente compatibles.
- Auditoría periódica de cobertura y actualización de reglas.

## 18. Criterio de éxito del futuro laboratorio

El laboratorio se considerará listo para uso general cuando pueda tomar un JAR y su manifiesto, crear entornos Paper y Spigot aislados, conectar actores sintéticos, recorrer toda la superficie funcional declarada, verificar los efectos y mensajes de cada actor, inspeccionar consola y logs, ejecutar campañas de seguridad pertinentes, probar persistencia y recuperación, medir rendimiento, destruir el entorno y producir un reporte reproducible.

El laboratorio no certificará funcionalidades que no estén inventariadas ni afirmará que cubre un riesgo que no ha probado. La certificación será tan amplia como la evidencia real y siempre mostrará sus límites.

## 19. Referencias de investigación

Fuentes primarias y guías vivas que el futuro motor debe consultar y versionar:

- Paper — ciclo de vida y arquitectura de plugins: https://docs.papermc.io/paper/dev/how-do-plugins-work/
- Paper — comandos y permisos en plugin.yml: https://docs.papermc.io/paper/dev/plugin-yml/
- Paper — scheduler y seguridad de hilos: https://docs.papermc.io/paper/dev/scheduler/
- Paper — política de seguridad y reporte de exploits: https://github.com/PaperMC/Paper/security
- Paper — advisories: https://github.com/PaperMC/Paper/security/advisories
- OWASP — Java Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Java_Security_Cheat_Sheet.html
- OWASP — Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP — Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- OWASP — Deserialization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html
- OWASP — Fuzz Testing: https://owasp.github.io/DevSecOpsGuideline/2-Process/2-4-Test/2-4-7-Fuzz-Testing/
- NVD: https://nvd.nist.gov/
- OSV: https://osv.dev/
- GitHub Advisory Database: https://github.com/advisories
- CISA KEV: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- Minecraft server/plugin exploit index (comunitario, requiere verificación): https://github.com/jok-dev/minecraft-server-exploits

Las referencias son fuentes de investigación, no una afirmación de que exista una lista completa de todos los exploits. El motor debe guardar fecha de consulta y validar cada advisory contra las versiones y componentes realmente incluidos.
