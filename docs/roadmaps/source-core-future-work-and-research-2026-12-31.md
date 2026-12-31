# Source-Core — actualizaciones futuras, plan de continuidad e investigación

**Corte documental:** 2026-12-31  
**Repositorio revisado:** https://github.com/Mine-Source/Source-Core  
**Main revisado:** `e4a313ae528613e6adeb2b6fd60b6d1720947fef`  
**Versión Maven en main:** `1.0.11`  
**Rama de trabajo adicional observada:** `maintenance/recover-preference-load-ci-20261231`  
**HEAD de esa rama:** `6d78cee5d9d7ce33e400cf7fef300652b348cb08`  
**Propósito:** guardar las mejoras futuras que sí correspondan a Source-Core y archivar la investigación histórica. La consolidación de todos los plugins en Source-Core está cancelada permanentemente y queda excluida de cualquier roadmap.

> **DECISIÓN PERMANENTE — UNIFICACIÓN CANCELADA:** nunca se volverá a unificar el ecosistema Mine-Source en un único JAR, plugin, repositorio o ciclo de módulos dentro de Source-Core. La propuesta fue cancelada y no forma parte del trabajo futuro. La PR #21 y sus ramas son exclusivamente antecedentes archivados: no reabrirlas, no continuarlas, no hacer cherry-pick de su arquitectura y no convertirlas en un plan de implementación. Cada plugin seguirá siendo independiente. Este documento no autoriza fusiones, releases ni cambios de código.

## 1. Decisión permanente de arquitectura — no unificar

**DECISIÓN DEFINITIVA — NO SE HARÁ**

**La unificación de todos los plugins en Source-Core está cancelada y no se hará nunca.** No es una pausa, no está aplazada y no es una opción futura. No volver a proponer una migración global hacia un único JAR SourceCore, una base de código monolítica o un ciclo de módulos compartidos que absorba los demás plugins.

La arquitectura vigente y permanente de Mine-Source es **mantener cada plugin separado**, con su propio repositorio, identidad, ciclo de vida, responsabilidades y releases.

- Source-Core se mantiene como plugin propio para sus responsabilidades de núcleo, utilidades, rendimiento y protección.
- Source-Economy, Source-Chat, Source-Warp, Source-Admin, Source-Games, Source-Cosmetics y los demás plugins conservan su repositorio, identidad, ciclo de vida y alcance.
- Prohibición permanente: no reintroducir, reiniciar, reconstruir ni sustituir por otro nombre el proyecto de migración que pretendía convertir todo el ecosistema en un único JAR SourceCore.
- No convertir integraciones entre plugins ni problemas de conflictos cruzados en fases de desarrollo de Source-Chat o Source-Economy. Los conflictos entre plugins se investigan y resuelven por separado.
- Una API compartida o una integración opcional no justifica acoplar los plugins ni trasladar sus módulos a Source-Core.

Esta decisión es definitiva y prevalece sobre cualquier documento, prompt de Claude, investigación, rama o PR anterior que propusiera unificar plugins. La propuesta se conserva únicamente para explicar el historial y evitar repetir ese trabajo. **No debe aparecer como tarea pendiente, fase futura, alternativa arquitectónica ni recomendación.**

## 2. Estado del repositorio al corte

### Main

- Rama predeterminada: `main`.
- HEAD revisado: `e4a313ae528613e6adeb2b6fd60b6d1720947fef`.
- Versión Maven declarada: `1.0.11`.
- La línea principal contenía el ajuste de estabilidad de mensajería Adventure para Paper 26.3 y trabajo de CI para tolerar límites de Maven Central.
- El repositorio no tenía PR abiertas al momento de la consulta.

### Rama de mantenimiento pendiente de auditar

`maintenance/recover-preference-load-ci-20261231`

- HEAD: `6d78cee5d9d7ce33e400cf7fef300652b348cb08`.
- Comparación con main: 4 commits por delante, 0 por detrás.
- Los cuatro commits cambian únicamente:
  - `.github/workflows/build.yml`
  - `.github/workflows/load-test.yml`
  - `test/load/mineflayer-load.mjs`
- Los commits documentan actualizaciones de acciones de artefactos compatibles con Node 24, y pruebas de escrituras concurrentes de preferencias de jugadores con persistencia tras reinicio.
- No se observó una PR abierta asociada a esta rama. No se debe borrar ni integrar automáticamente. Cuando se retome el trabajo, auditar los cuatro commits contra main, inspeccionar los runs y decidir si se abre/actualiza una PR.

### Cambios recientes que siguen sin integrar

- La PR #22, `fix: stabilize Adventure class loading on Paper 26`, está cerrada sin merge. Su descripción registra builds y simulated-player load test exitosos para el HEAD de esa propuesta, pero ese resultado no demuestra que el cambio esté integrado en main.
- La rama temporal de esa PR no aparece en la lista actual de ramas; no reutilizarla ni aplicar commits antiguos sin comparar contra main.
- La corrección de Adventure para Paper 26 debe volver a evaluarse desde main si continúa siendo necesaria. No asumir que la PR #22 está integrada.

## 3. Investigación histórica y siguiente actualización de Source-Core

### Resultado de investigación recuperado

Se recuperó de los archivos históricos de trabajo el informe **“Auditoría de integración de Mine-Source en SourceCore”**, creado el 2026-12-19. El informe auditaba la rama histórica `integration/unified-platform-foundation`.

El alcance que se puede reconstruir con evidencia es:

1. Revisar, plugin por plugin, la funcionalidad original de Mine-Source y su estado en SourceCore.
2. Clasificar cada área como completa, parcial, ausente o no verificable.
3. Anotar clases/servicios/comandos de origen y destino cuando el informe los identificaba.
4. Enumerar brechas funcionales, dependencias, riesgos de datos/compatibilidad y prioridades.
5. Analizar importación de datos y contratos económicos, de permisos, comandos, GUI y servicios.
6. Excluir explícitamente Source-AnticheatVolt.
7. Tomar Paper/Spigot como plataformas objetivo en aquella auditoría, sin declarar soporte Folia ni forks.

**Nota de estado:** el usuario definió el prompt **“SOURCECORE — ÚLTIMAS CORRECCIONES Y AUDITORÍA”** como la **siguiente actualización de Source-Core**. Es el próximo bloque de trabajo pendiente para el repositorio independiente `Mine-Source/Source-Core`; no es una tarea histórica ni una actualización ya ejecutada. El contenido literal se conserva a continuación como especificación de esa próxima actualización. La copia del prompt que originó el informe de integración del 2026-12-19 sigue sin localizarse y es un asunto distinto.

### 3.1 Próxima actualización de Source-Core — alcance pendiente

<badge>PRÓXIMA ACTUALIZACIÓN · PENDIENTE DE EJECUCIÓN</badge>

Este prompt define el siguiente trabajo que debe realizarse sobre el Source-Core actual. Debe retomarse como un bloque de correcciones y auditoría estática, respetando el código y las funcionalidades existentes. No se ha declarado completado ni se ha aplicado todavía.

```text
# SOURCECORE — ÚLTIMAS CORRECCIONES Y AUDITORÍA

Trabaja sobre el proyecto actual. NO lo rehagas desde cero ni elimines funcionalidades existentes.

Corrige exclusivamente los problemas encontrados y revisa las áreas relacionadas para evitar errores similares.

## 1. CORREGIR RENDERIZADO DE MENÚS

Revisa `Menu.java`.

Actualmente `fillEmpty()` se ejecuta durante la construcción antes de `decorate()`, por lo que los cristales de relleno ocupan los espacios y las decoraciones configuradas en `menus.yml` no pueden colocarse.

Corrige el orden de renderizado:

1. Construir los botones.
2. Aplicar decoraciones.
3. Rellenar los espacios restantes.

Conserva el funcionamiento actual de todos los menús.

Verifica que `filler: false`, los materiales personalizados y las decoraciones funcionen correctamente.

## 2. PERSONALIZACIÓN GUI COMPLETA

Revisa todos los menús y todos sus elementos.

Actualmente `Menu.java` aplica la personalización de `menus.yml` principalmente a elementos creados mediante `icon()` e `iconGlow()`.

Hay elementos construidos directamente con `ItemBuilder` que no reciben esa configuración.

Corrige esto.

Quiero que todos los elementos visuales personalizables tengan identificadores estables y admitan, cuando corresponda:

- Material.
- Posición.
- Visibilidad.
- Brillo.
- Clave de idioma.
- Nombre y descripción mediante traducciones.
- Título y filas del menú.

Incluye elementos dinámicos como opciones de idiomas, perfiles, módulos e indicadores de rendimiento.

No dupliques textos en Java ni rompas los callbacks de los botones.

No es necesario crear un editor YAML dentro de Minecraft.

## 3. CICLO DE VIDA DE TAREAS

Audita todas las tareas programadas por los módulos.

### ItemStackingModule

Actualmente utiliza `runTaskLater()` directamente y no guarda las tareas.

Corrige:

- Registrar las tareas pendientes.
- Cancelarlas al desactivar el módulo.
- Comprobar que el módulo sigue activo antes de fusionar.
- Evitar fusiones después de desactivar o recargar el módulo.
- Evitar referencias innecesarias a entidades y jugadores.

### GuideModule

La apertura automática de `/guide` después de entrar debe cancelarse o ignorarse si el módulo se desactiva antes de ejecutar la tarea.

### Auditoría general

Busca otros casos similares en todos los módulos.

Ninguna tarea de un módulo desactivado debe seguir ejecutando funcionalidades de ese módulo.

Utiliza `AbstractModule` siempre que sea apropiado y mejora su gestión de tareas si resulta necesario.

No canceles tareas globales que pertenezcan al ciclo de vida completo del plugin.

## 4. ENTITYTRACKER

Mejora la previsibilidad del seguimiento.

- Revisa el límite de 1.000 entidades por tick.
- Evita que el ciclo real exceda excesivamente `tracker-cycle-ticks` en servidores grandes.
- Mantén un límite de trabajo seguro por tick.
- Mejora el presupuesto de la carga inicial para que también tenga en cuenta el procesamiento de entidades dentro de cada chunk.
- No escanees globalmente todas las entidades cada tick.
- No fuerces cargas de chunks.
- Conserva el seguimiento incremental y los índices espaciales.

Expón claramente cuándo termina la población inicial.

Los consumidores del tracker deben conocer si los datos están completos o todavía se están inicializando.

## 5. ENTITYLIMITER

Corrige el período de inicialización.

EntityLimiter no debe aplicar límites utilizando contadores incompletos del tracker sin contemplar la población inicial.

Busca una solución eficiente que no realice escaneos globales ni cargue chunks.

Revisa también el cálculo de `per-radius`.

Actualmente el radio configurado en bloques se redondea a chunks y se recorre un cuadrado de chunks. Debe coincidir con la semántica que se muestra al administrador.

No bloquees más apariciones de las configuradas.

Mantén:

- Solo criaturas vivas.
- Solo los motivos de aparición configurados.
- NATURAL como comportamiento predeterminado.
- Exenciones por tipo y mundo.
- Configuración por chunk, radio y mundo.
- Límites conservadores.

## 6. PROTECCIÓN DE OBJETOS

Revisa nuevamente `ProtectionModule`.

- Comprueba los inventarios principales, armadura, mano secundaria y cursor.
- No pierdas unidades.
- No dupliques objetos.
- No modifiques inventarios dentro de eventos cuando pueda producir duplicaciones.
- Conserva la entrega segura de sobrantes.
- Mantén el comportamiento de detección y división configurable.
- Corrige el contador `oversizeSplits` para que no contabilice como divisiones los casos donde solo se detecta un stack.

No añadas escaneos globales de inventarios.

## 7. DOCUMENTACIÓN Y CONFIGURACIÓN

En `README.md` y `README.en.md`:

- Cambia las 73 opciones por los 94 ajustes registrados actualmente, si se mantiene ese número después de la revisión.
- Describe correctamente las capacidades reales de `menus.yml`.
- Documenta el retraso y las limitaciones reales del seguimiento de entidades.
- No anuncies garantías que el código no pueda ofrecer.
- Mantén Paper 1.21.11 y Java 21 como requisitos.
- Mantén declarada la incompatibilidad con Spigot.

Revisa también entradas obsoletas o sin uso en `menus.yml`, sin eliminar configuraciones válidas.

## 8. REGLAS DE TRABAJO

- No rehacer el proyecto.
- No añadir funcionalidades nuevas innecesarias.
- No añadir Mob Stacking.
- No añadir JUnit, Mockito, Surefire ni `src/test`.
- No añadir pruebas automatizadas.
- No ejecutar Maven ni Gradle.
- No generar JAR local.
- No afirmar que se compiló.
- GitHub Actions sigue siendo responsable de la compilación real.
- Realiza una auditoría estática de imports, clases, métodos, dependencias, recursos y ciclo de vida.

Conserva SQLite, Shade, ServicesResourceTransformer y la configuración actual del workflow.

## 9. ENTREGA

Actualiza el proyecto completo y genera `SourceCore.zip`.

Comprueba que el ZIP contiene el código fuente, pom.xml, configuraciones, traducciones, README, LICENSE y GitHub Actions.

No envíes avances ni explicaciones largas.

Entrega únicamente el ZIP actualizado y una confirmación breve.
```

### Limitación temporal

La auditoría evaluaba un diseño de SourceCore que pretendía absorber funcionalidades de otros plugins. Sus etiquetas “parcial/ausente” describen ese snapshot, no el estado actual de los repositorios autónomos. En particular, no deben utilizarse como una lista de defectos actuales de Source-Economy: el plugin independiente avanzó y tiene su propio historial y documentación.

## 4. Archivo histórico — propuesta de unificación cancelada permanentemente (PR #21)

**REGISTRO HISTÓRICO: CANCELADA DEFINITIVAMENTE — PROHIBIDO RETOMAR**

Esta sección existe solo como registro histórico. **El proyecto está descartado definitivamente y no debe ejecutarse, reabrirse, continuarse ni usarse como arquitectura objetivo en el futuro.** Se documenta el contenido únicamente para reconocer cambios antiguos y prevenir que se incorporen accidentalmente.

**PR #21:** [feat(core): establish unified service and module lifecycle foundation](https://github.com/Mine-Source/Source-Core/pull/21)  
Estado consultado: cerrada sin merge el 2026-12-20.  
Rama histórica: `integration/unified-platform-foundation`.

La propuesta cancelada pretendía reunir el ecosistema en un solo JAR, con módulos configurables y servicios comunes. El siguiente inventario describe lo que se llegó a proponer; no es backlog, recomendación ni especificación para construirlo:

### Plataforma compartida

- Ciclo de vida de módulos con dependencias.
- Registro de servicios tipados y API pública SourceCore.
- Puente de permisos Bukkit, registro de comandos, localización y GUI centralizada.
- SQLite compartido con cola serializada y acotada, WAL, busy timeout, foreign keys, rollback y cierre ordenado.
- Migraciones ordenadas; el checkpoint de la PR indicaba 74.
- Ledger/escrow económico, journal de auditoría, perfiles/preferencias, mailbox idempotente, importadores legacy y diagnósticos.

### Dominios que la propuesta intentaba absorber

- Economy: wallets, monedas, historial, bancos, tesorería, impuestos, recompensas.
- Mercado del servidor, tiendas de jugadores, comerciantes y base de subastas.
- Minions virtuales: miner, farmer, lumberjack y fisher; producción offline acotada, almacenamiento conservativo, mejoras y entregas por mailbox.
- Warp: homes, warps de servidor/jugador, portales, RTP, TPA y coordinador de pagos.
- Admin/comunidad: permisos, reportes, HelpOP, sugerencias, mantenimiento, staff mode, freeze, notas, snapshots y sanciones.
- Chat, cosméticos, preferencias, utilidades e información del jugador.
- Rendimiento/protección: EntityLimiter, ItemStacking, MobStacking opt-in, RedstoneLimiter, BlockLimiter, cleanup y protección.

### Límites y trabajo incompleto reconocidos en esa PR

- La paridad funcional completa y la certificación de producción no estaban afirmadas.
- Market: compra por material, pero no venta de vuelta ni pagos a tiendas de jugadores.
- Trader: solo ofertas monetarias; ofertas de objetos y ejecución arbitraria de comandos desactivadas.
- Auction: compra inmediata, cancelación, expiración, entrega de ítems y codec seguro de ítems legacy pendientes.
- Minions: generación matemática de recursos configurados; no minaban bloques reales ni modificaban el mundo.
- Migración de SourceAdmin: quedaban staff-mode recovery state e historial de sanciones de proveedores externos.
- SourceChat: mensajes con adjuntos y transacciones de adjuntos no terminadas quedaban en la base antigua para una migración de protocolo posterior.
- Paper era la plataforma principal; Spigot requería QA final y no se afirmaba Folia ni Purpur/Pufferfish para ese estado.
- Build, escenarios con jugadores simulados, inyección de fallos de migración/recuperación, fuzz/seguridad, soak de rendimiento y matriz de compatibilidad aún eran puertas de validación.
- El último intento automático de build/load se canceló al avanzar la rama. La PR no afirmó certificación final.

**Resolución definitiva:** PR #21 permanece como antecedente cerrado sin merge. No reabrirla, no reconstruir la rama `integration/unified-platform-foundation`, no migrar plugins al JAR de Source-Core y no implementar la plataforma unificada. Si alguna idea técnica aislada sigue siendo útil, solo podrá evaluarse dentro del repositorio independiente al que pertenezca; nunca como paso para unificar plugins.

## 5. QA reutilizable: investigación y decisiones

Las siguientes propuestas históricas ayudan a diseñar una estrategia QA, pero ninguna debe convertirse automáticamente en dependencia activa:

### PR #15 — runner compartido de Production Assurance

[PR #15](https://github.com/Mine-Source/Source-Core/pull/15), cerrada sin merge.

Proponía una composite action fail-closed para ejecutar:
- auditoría de descriptor y contenido del JAR;
- paridad de comandos, aliases y permisos;
- validación YAML;
- arranque de Paper desechable;
- clientes sintéticos Mineflayer;
- probes de puntos de entrada GUI;
- carga sostenida;
- persistencia y reinicio;
- informe legible por máquina y evidencias.

La propia PR advertía que era solo la primera capa: faltaban fixtures transaccionales y de botones destructivos específicos de cada dominio.

### PR #19 — banco desechable de pruebas

[PR #19](https://github.com/Mine-Source/Source-Core/pull/19), cerrada sin merge.

Proponía:
- arrancar servidores Paper aislados;
- conectar jugadores sintéticos;
- descubrir comandos/GUI sin ejecutar acciones no seguras;
- ejecutar carga acotada;
- conservar logs/JFR y evidencias por arranque;
- validar reinicios.

Decisiones de seguridad valiosas:
- No ejecutar todos los comandos descubiertos; solo probes explícitamente marcados como seguros.
- No hacer clic en controles GUI desconocidos.
- Requerir fixtures con precondiciones, resultados observables y cleanup para acciones no triviales.
- Comprobar el número real de clientes sintéticos conectados, no inferirlo de RCON `list`.
- Clasificar fallos como defecto del plugin, expectativa incorrecta, entorno o cobertura incompleta.

### Criterio para retomar QA en el futuro

Antes de reutilizar una acción:
1. Elegir una sola fuente de distribución: action compartida versionada e inmutable o kit local mantenido. No duplicar ambas.
2. Fijar acciones externas a SHA inmutable o release estable, nunca a una rama mutable.
3. Completar pruebas por dominio; inventariar comandos/GUI no equivale a probar su comportamiento.
4. Probar resultados, persistencia y recuperación, no solo arranque.
5. Guardar evidencia por commit exacto, servidor y arquitectura.
6. Mantener la afirmación de producción separada del éxito de build/smoke test.

El main de Source-Core ya tenía una prueba de carga simulada básica integrada en la línea principal mediante PR #13. La ampliación propuesta por #14 y los bancos compartidos de #15/#19 quedaron cerrados sin merge. No afirmar que esos diseños amplios estén en uso.

## 6. MobStacking: investigación comparativa y diseño candidato

Se recuperó también el estudio **“Plugins de apilamiento (Mob Stacker) para Paper/Spigot”**. Comparaba RoseStacker, WildStacker, UltimateStacker, MobStacker (Rinth), VortexStacker y StackMob-5, y proponía una arquitectura conservadora.

### Conclusiones del estudio

- El objetivo principal es reducir entidades activas y el coste de IA/pathfinding en granjas.
- El enfoque recomendado es stacking virtual: una entidad visible representa un grupo lógico y guarda el contador; el enfoque físico deja muchas entidades reales y reduce menos el coste.
- Debe existir lógica explícita de merge y split.
- La política debe ser configurable por tipo de entidad, mundo y origen (natural/spawner).
- Excluir por defecto bosses, aldeanos, mascotas/domesticados, NPCs y entidades con metadata, equipo, efectos, targets, pasajeros o leash cuando su comportamiento pueda romperse.
- La muerte del stack requiere reglas inequívocas: multiplicar drops/XP o split-on-death. Debe impedir duplicación o pérdida de recompensas.
- Persistir el conteo a través de descarga de chunks, reinicio y crash usando PDC y/o almacenamiento durable.
- No forzar la carga de chunks.
- Usar procesamiento acotado por eventos/lotes y límites de candidatos; evitar escanear todo el mundo o ejecutar trabajo pesado cada tick.
- Exponer eventos/API para compatibilidad con protección, economía, skills y CoreProtect.
- Medir MSPT, CPU, memoria, stacks activos, entidades reducidas, merges/splits y drops.

### Arquitectura sugerida por la investigación

- Modelo `StackGroup`: tipo, cantidad, ubicación, límites y entidad cabeza.
- Servicio `StackManager`: merge/split y políticas de compatibilidad.
- Servicio de persistencia: guardar y restaurar conteos ante unload/restart.
- Política `StackPolicy`: reglas por mundo/tipo, límites, IA, drops y exclusiones.
- Índice espacial por chunk/grupo para limitar búsquedas cercanas.
- Comandos de consulta/administración y permisos específicos.
- Eventos públicos de merge/split.
- Métricas y alertas de rendimiento.

### Plan incremental recomendado por la investigación

1. Mobs naturales primero; stacking virtual, disabled por defecto y exclusiones seguras.
2. Configuración granular por mundo/tipo/origen.
3. Persistencia/recovery de stacks y reglas de muerte/split.
4. Ítems en el suelo como módulo separado.
5. Spawners/bloques solo después de definir balance y límites.
6. API, eventos, comandos y GUI.
7. Optimización y stress/soak con evidencia.

### Estado del código relacionado

[PR #20 — feat: add conservative virtual mob stacking](https://github.com/Mine-Source/Source-Core/pull/20) quedó cerrada sin merge. Proponía:
- conteo respaldado por PDC;
- procesamiento por eventos acotado y scan manual solo de chunks ya cargados;
- fusiones únicamente entre mobs compatibles y saludables, sin metadata/equipo/efectos/targets/pasajeros/leash/nombre personalizado;
- drops/XP multiplicados;
- settings GUI, `/sourcecore stacker stats|scan` y evento cancelable;
- módulo desactivado por defecto;
- sin carga forzada de chunks;
- sin añadir JUnit/Surefire/`src/test` en aquella propuesta.

No asumir que el MobStacking está instalado en main. Antes de retomarlo, comprobar si el objetivo debe pertenecer a Source-Core o a un plugin independiente como Source-MobStacking. La separación de repositorios sigue siendo la regla.

## 7. Matriz histórica de brechas por plugin

Esta matriz resume el informe de auditoría de integración del 2026-12-19. Describe lo que aquel informe veía en la rama unificada, no una auditoría actual de cada repositorio independiente.

### Source-Economy

El informe histórico veía multi-moneda y cuentas parcialmente incorporadas, comandos básicos e historial disponibles, escrow existente pero con flujos todavía sin conectar, subastas incompletas, y bazaar/tiendas de jugadores, empresas/bolsa y trade ausentes en aquella rama. También marcaba importadores de datos parciales.

**Prioridad histórica propuesta:** completar subastas/comercio y recuperación con escrow/mailbox; terminar importadores; preservar precisión/monedas y seguridad transaccional.

**Estado actual de ownership:** las capacidades económicas deben continuar en Source-Economy independiente. No copiar el estado antiguo de la rama unificada como backlog actual: el Source-Economy independiente ya tiene su propio ledger, API, 16 módulos y documentación de evolución.

### Source-Warp

La investigación identificó spawn/setspawn/back/top como implementados en el snapshot, pero warps públicos, homes, TPA/TPAHere, permisos y configuración de costes/límites como brechas.

**Prioridad histórica propuesta:** warps públicos y homes primero; después TPA; cerrar configuración de costes, límites, cooldowns y seguridad de destinos.

El trabajo de warp debe pertenecer a Source-Warp independiente.

### Source-Admin

El informe marcó sanciones básicas (ban/kick/mute/warn/unban/tempban), herramientas esenciales de staff (tp/tphere/tpall, give/clear, heal/feed, freeze/vanish, invsee/endersee) e importación de sanciones como incompletas o no verificables. También señaló historial de CoreProtect y canales/reportes de staff como áreas de comprobación.

**Prioridad histórica propuesta:** cerrar comandos de sanción y fidelidad del importador (autor, razón, timestamps, expiración); después herramientas de staff e inventarios; proteger acceso, auditoría y recuperación.

El trabajo de administración debe pertenecer a Source-Admin independiente.

### Source-Chat

El informe encontraba anuncios programados, pero marcaba formateo/canales como parciales y mensajes privados/Discord como áreas sin verificar.

**Prioridad histórica propuesta:** mensajería privada (/msg, /reply), integración Discord y mejoras de formateo/canales.

La mensajería y moderación de chat continúan dentro de Source-Chat; no trasladar esas funciones a Source-Core.

### Source-Cosmetics

El informe describía 12 patrones de partículas y estelas de proyectiles, minions/pet temporal y loadouts, pero señalaba GUI y catálogo incompletos: sombreros, monturas, mascotas adicionales y gadgets; además proponía optimizar efectos.

**Prioridad histórica propuesta:** GUI funcional y catálogo faltante primero; después rendimiento/telemetría de efectos.

El ownership es Source-Cosmetics.

### Source-Games

El informe no identificaba minijuegos concretos completos y sugería 1v1, duelos, spleef o PvP por arenas; también advertía que el MobStacking solo tenía parte de la lógica anti-daño y no un sistema completo en aquel snapshot.

**Prioridad histórica propuesta:** cerrar MobStacking o decidir una solución externa; después uno o dos minijuegos prioritarios y sus reglas de arenas, inventario, score y premios.

Los modos de juego pertenecen a Source-Games.

## 8. Orden recomendado para futuras sesiones de Source-Core independiente

Cuando el usuario decida retomar el trabajo propio de Source-Core, seguir este orden sin abrir ramas/PR por duplicado y sin alterar la independencia de los demás plugins:

### Bloque A — reanudar desde el estado real

1. Confirmar SHA de main, releases, tags, PRs y ramas.
2. Auditar `maintenance/recover-preference-load-ci-20261231` (4 commits) contra main y revisar sus ejecuciones.
3. Revisar la compatibilidad de Adventure en Paper 26 desde main; la PR #22 cerrada sin merge no es fuente de integración automática.
4. Actualizar continuidad y checklist a partir de los hallazgos comprobados.

### Bloque B — aseguramiento de calidad reutilizable

1. Diseñar el banco aislado de servidor/pruebas de jugadores simulados.
2. Elegir una única distribución para el runner reusable.
3. Añadir fixtures explícitos para comandos, GUIs, persistencia, recuperación y acciones destructivas.
4. Añadir escenarios específicos por plugin sin crear dependencias de runtime entre ellos.
5. Guardar evidencia y clasificar fallos.

### Bloque C — mejoras funcionales elegidas por ownership

- Source-Core: utilidades generales, rendimiento, protección, operación y módulos que realmente le pertenezcan.
- Source-MobStacking (si se decide mantenerlo independiente): mob stacking virtual.
- Source-Warp: warps/homes/TPA.
- Source-Admin: sanciones/herramientas de staff/importación.
- Source-Chat: mensajería privada/Discord/formateo/canales.
- Source-Cosmetics: GUI y catálogo cosmético.
- Source-Games: arenas y minijuegos.
- Source-Economy: cualquier mejora económica en el repo de Source-Economy.

No trasladar código entre repositorios en bloque. Comparar siempre con el main del plugin dueño y rescatar solo cambios necesarios.

### Bloque D — validación final

Mantener pruebas de servidor, stress, crash/recovery, compatibilidad y soak para el cierre, después de completar la programación y con autorización del usuario. No llamar “listo para producción” al plugin por compilar o arrancar en un smoke test.

## 9. Reglas de continuidad y preferencias del proyecto

- Mantener plugins independientes como decisión permanente e irreversible del roadmap. Nunca consolidar el ecosistema en Source-Core ni trasladar a Source-Core los módulos que pertenecen a otros plugins.
- No modificar main, cerrar PR, borrar ramas, integrar cambios ni publicar releases como efecto colateral de documentar.
- Auditar checkpoints existentes antes de crear una nueva rama o PR.
- No cherry-pickear ramas históricas en bloque.
- Programar de menor a mayor complejidad y reportar por bloques/hitos.
- Dejar pruebas de servidor para la etapa final, después de completar la programación.
- Diferenciar implementado, propuesto, integrado, probado en CI, probado en servidor real y certificado.
- No ocultar los límites conocidos ni afirmar cobertura inexistente.

## 10. Fuentes primarias y registros relacionados

### Source-Core
- [Repositorio Source-Core](https://github.com/Mine-Source/Source-Core)
- [README](https://github.com/Mine-Source/Source-Core/blob/main/README.md)
- [Plan de pruebas preproducción](https://github.com/Mine-Source/Source-Core/blob/main/PREPRODUCTION-TEST-PLAN.md)
- [PR #13 — simulated-player load testing](https://github.com/Mine-Source/Source-Core/pull/13)
- [PR #15 — shared production assurance runner](https://github.com/Mine-Source/Source-Core/pull/15)
- [PR #19 — disposable-server test bench](https://github.com/Mine-Source/Source-Core/pull/19)
- [PR #20 — virtual MobStacking](https://github.com/Mine-Source/Source-Core/pull/20)
- [PR #21 — unified service/module foundation](https://github.com/Mine-Source/Source-Core/pull/21)
- [PR #22 — Adventure class loading for Paper 26](https://github.com/Mine-Source/Source-Core/pull/22)

### Investigación archivada
- “Auditoría de integración de Mine-Source en SourceCore” — informe histórico de 2026-12-19, conservado en los archivos de trabajo.
- “Plugins de apilamiento (Mob Stacker) para Paper/Spigot” — comparación competitiva y diseño técnico, conservado en los archivos de investigación.
- El texto literal del prompt Claude no fue localizado; el alcance reconstruido está descrito en la sección 3.

---
**Política de actualización:** cada futura modificación del roadmap debe añadir fecha, fuente, estado y evidencia. Mantener los snapshots históricos. La decisión de no unificar es permanente: no se modifica mediante una actualización ordinaria del roadmap. Las mejoras nuevas deben asignarse al plugin independiente que sea su dueño. Antes de implementar una sugerencia antigua, revalidarla contra el repositorio independiente actual. La PR #21 solo puede citarse como historial cancelado, nunca como tarea futura.
