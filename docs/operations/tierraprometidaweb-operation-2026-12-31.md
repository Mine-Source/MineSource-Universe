# Operación y evolución de TierraPrometidaWeb — 2026-12-31

## 1. Identidad y alcance

- Repositorio: [Mine-Source/tierraprometidaweb](https://github.com/Mine-Source/tierraprometidaweb).
- Rama de publicación: `main`.
- SHA de `main` al snapshot: `76fa0307cc96a0102c317f2c22e5446cfddb83e7`.
- Sitio público: [https://www.tierraprometida.info/](https://www.tierraprometida.info/).
- Dominio configurado en `CNAME`: `www.tierraprometida.info`.
- Tipo de proyecto: sitio estático en HTML, CSS, JavaScript e imágenes SVG/bitmap; no requiere un backend propio para servir las páginas.
- Publicación: GitHub Pages mediante `.github/workflows/deploy-website.yml`.
- El proyecto es el sitio público de una network de Minecraft; **no es un plugin Bukkit** y no debe registrarse como plugin certificable en `catalog/plugins.json`.

Este documento conserva las decisiones, el estado final y las lecciones de la modernización trabajada durante diciembre de 2026. Los estados de GitHub y Actions se verificaron al preparar este snapshot.

## 2. Arquitectura del sitio

### Páginas HTML

- `index.html`: portada y secciones principales.
- `contacto.html`: formulario y vías de contacto.
- `reglas.html`: reglas del servidor y de la comunidad.
- `staff.html`: equipo administrativo y constructores.

### CSS

- `css/global.css`: estilos base heredados y variables originales.
- `css/pages/home.css`, `contact.css`, `rules.css`, `staff.css`: reglas específicas de cada página.
- `css/modern.css`: capa compartida de modernización, responsive y tema visual final. Sus reglas tienen que considerarse junto con los estilos base, porque todavía existen selectores antiguos que pueden influir por especificidad y orden de carga.

### JavaScript y configuración

- `js/site-config.js`: **fuente central de configuración editable** para nombre, IP, logo, servicios, enlaces, correo, ID de Discord y personal.
- `js/script.js`: comportamiento del sitio. Lee `window.TIERRA_CONFIG`; no se deben duplicar valores de servidor o enlaces en este archivo.

Las cuatro páginas cargan `js/site-config.js` antes de `js/script.js`. La configuración se aplica en el navegador al cargar el documento.

### Publicación

El workflow:

1. Se ejecuta con `push` a `main` o mediante `workflow_dispatch`.
2. Copia `index.html`, `contacto.html`, `reglas.html`, `staff.html`, `css`, `js`, `images` y `CNAME` a `_site`.
3. Comprueba que existan los archivos y carpetas mínimos.
4. Configura GitHub Pages, sube el artefacto y ejecuta `actions/deploy-pages@v4`.

El despliegue no compila un bundle JavaScript ni genera el HTML: publica los archivos estáticos del repositorio.

## 3. Identidad visual y decisiones confirmadas

### Dirección visual vigente

- Fondo principalmente negro/near-black, no azul oscuro.
- Dorado cálido como acento principal.
- Texto claro y descripciones en gris neutro.
- Tarjetas oscuras, bordes discretos y espacios amplios.
- Diseño responsive para escritorio y móviles.
- La capa visual común vive principalmente en `css/modern.css`.

### Preferencias expresas del propietario

1. Mantener la identidad oscura/negra con detalles dorados.
2. No volver a introducir superficies azul oscuro como color dominante.
3. No cambiar botones o su geometría/estilo por iniciativa propia. Hubo una corrección de botones que se integró y luego se revirtió porque no coincidía con lo que el propietario quería. La apariencia anterior de los botones se restauró antes de la última corrección de iconos.
4. Cuando un icono falta o se muestra como un cuadrado, resolver el recurso visual ausente en su ubicación, sin rediseñar otras partes de la interfaz.
5. Mantener los valores operativos centralizados para que cambiar IP o enlaces no requiera editar varias páginas.

**Regla para trabajo futuro:** ante una solicitud sobre un elemento concreto, modificar ese elemento y sus dependencias directas. No reinterpretar una petición de iconos como autorización para rediseñar botones, ni cambiar otras secciones que no se mencionaron.

## 4. Configuración centralizada

Archivo: [`js/site-config.js`](https://github.com/Mine-Source/tierraprometidaweb/blob/main/js/site-config.js).

Configuración observada en el snapshot:

### Servidor

- `server.name`: `TierraPrometida`.
- `server.ip`: **`mc.tierraprometida.info`**.
- `server.logo`: `images/logo.png`.
- `server.statusApiBase`: `https://api.mcsrvstat.us/3/`.

### Comunidad y enlaces

- ID de Discord para el widget: `648352532766261268`.
- `links.wiki`: `https://wiki.tierraprometida.info`.
- `links.store`: `https://tienda.tierraprometida.info`.
- `links.punishments`: `https://bans.tierraprometida.info`.
- `links.discord`: invitación oficial configurada en el archivo.
- `links.tiktok` y `links.youtube`: perfiles de la network.

### Contacto y equipo

- `contact.email`: correo receptor del formulario.
- `staff`: grupos, nombres de Minecraft, rangos, skin opcional y color de rango.

### Cómo modificar valores

- Para cambiar la IP, editar `server.ip` en `js/site-config.js`. El botón de copiar, los textos con `data-server-ip` y la consulta de estado consumen ese valor.
- Los textos de respaldo de la IP también existen en los HTML. Actualizarlos al cambiarla mantiene el contenido correcto incluso antes de que JavaScript termine de cargar.
- Para cambiar el destino de un enlace gestionado centralmente, editar la clave en `links`. El HTML debe llevar el atributo `data-config-link="<clave>"` para que el script lo actualice.
- Para modificar el correo, editar `contact.email`.
- Para actualizar el equipo, editar los grupos del objeto `staff`.
- Para cambiar el logo, reemplazar el archivo correspondiente o cambiar `server.logo`.

No poner `https://` delante de la IP de Minecraft. Las claves de enlaces sí deben contener URLs completas.

## 5. Secciones y contenido de la portada

La portada incluye:

- Hero de TierraPrometida con IP copiable, estado de servidor y contadores.
- Presentación de la comunidad.
- Modos de juego Survival y ArenaPvP.
- Bloque **HECHO PARA JUGAR / Tu aventura, a tu manera**, con tres tarjetas: explorar, progresar/economía y comunidad.
- Guía **¿Listo para entrar?**, con la dirección de Minecraft y pasos de conexión.
- Banner **La comunidad te espera**, con enlace a Discord.
- Preguntas frecuentes.
- Footer con enlaces a redes.

### Recursos gráficos que se corrigieron

Los siguientes recursos SVG locales se añadieron en `images/icons/` y se usan en la portada:

| Archivo | Uso |
| --- | --- |
| `compass.svg` | Tarjeta «Explora sin límites». |
| `coins.svg` | Tarjeta «Progresa a tu ritmo». |
| `community.svg` | Tarjeta «Juega acompañado». |
| `players.svg` | Indicador «Jugadores». |
| `discord.svg` | Indicador Discord y emblema del banner de comunidad. |

Se eligieron archivos locales para no depender de que un servicio externo de iconos o una fuente web cargue correctamente. El arreglo de diciembre se limitó a estos espacios sin imágenes; no cambió la geometría de los botones.

## 6. Comportamientos y servicios externos

`js/script.js` se encarga de:

- Aplicar el nombre del servidor, logo, IP y año actual.
- Resolver enlaces con `data-config-link`.
- Abrir/cerrar el menú móvil y permitir cerrarlo con Escape.
- Copiar la IP con Clipboard API y fallback.
- Consultar el estado y cantidad de jugadores mediante `server.statusApiBase`.
- Consultar el widget de Discord mediante el ID configurado.
- Generar las tarjetas del staff a partir de `staff`.
- Configurar el formulario de contacto.

Los contadores dependen de APIs/widgets externos y pueden mostrar «No disponible» si un servicio está caído, bloquea la consulta o no permite el widget. No son una fuente local ni una garantía de disponibilidad del servidor.

El formulario usa FormSubmit y la dirección configurada en `contact.email`. La configuración del destino no demuestra por sí sola que la recepción del correo esté activada: el flujo de envío debe comprobarse con un envío de prueba cuando se quiera validar el formulario de extremo a extremo.

## 7. Historial de cambios y decisiones de Pull Requests

Los siguientes PR se verificaron en GitHub:

| PR | Resultado | Resumen |
| --- | --- | --- |
| [#1](https://github.com/Mine-Source/tierraprometidaweb/pull/1) | Merged | Modernización inicial de la portada y páginas interiores. |
| [#2](https://github.com/Mine-Source/tierraprometidaweb/pull/2) | Merged | Tema negro, contraste general y creación de `js/site-config.js`. |
| [#3](https://github.com/Mine-Source/tierraprometidaweb/pull/3) | Closed, no merge | Propuesta duplicada/supersedida para botones e iconos. |
| [#4](https://github.com/Mine-Source/tierraprometidaweb/pull/4) | Merged, luego revertido parcialmente | Intentaba modificar dimensiones/estilo de botones y reemplazar iconos. El propietario indicó que no era el cambio deseado y pidió restaurar la apariencia anterior. |
| [#5](https://github.com/Mine-Source/tierraprometidaweb/pull/5) | Merged | Añade imágenes SVG a los espacios concretos que carecían de imagen y cambia la IP de `.top` a `.info`. |

### Reversión explícita de los botones

El PR #4 no representa el diseño final de botones. Después de su integración, se restauraron `index.html` y `css/modern.css` al estado anterior a esa propuesta en los commits:

- `31d91368da9207fe1b8d6f813c8fc81717621a44`: restauración de `index.html`.
- `5950a60c108b63273372617b025f6621c5285915`: restauración de `css/modern.css`.

Por tanto, el estado final debe leerse desde `main`, no desde el diff histórico del PR #4. No volver a aplicar su rediseño de botones sin una petición expresa.

### Estado final de PR #5

Merge commit: `76fa0307cc96a0102c317f2c22e5446cfddb83e7`.

Cambios finales:
- cinco recursos SVG locales;
- referencias de imagen para las tres tarjetas de características;
- iconos de Jugadores y Discord;
- emblema de Discord en el banner;
- `server.ip = "mc.tierraprometida.info"`;
- textos de respaldo de la IP actualizados en las cuatro páginas.

## 8. Despliegue y evidencia

Workflow de despliegue: [`.github/workflows/deploy-website.yml`](https://github.com/Mine-Source/tierraprometidaweb/blob/main/.github/workflows/deploy-website.yml).

Ejecución final verificada:

- Run ID: `50427232830`.
- Commit: `76fa0307cc96a0102c317f2c22e5446cfddb83e7`.
- Resultado: **completed / success**.
- Job `Publish website`: todos los pasos completados, incluido `Deploy to GitHub Pages`.

[Ver ejecución de GitHub Actions](https://github.com/Mine-Source/tierraprometidaweb/actions/runs/50427232830).

El despliegue exitoso confirma que GitHub Pages publicó el artefacto. No equivale a una prueba manual de todas las interacciones, resoluciones DNS externas ni conexión real de Minecraft.

## 9. Verificación y pendientes

### Comprobaciones realizadas en este trabajo

- Las cuatro páginas cargan `site-config.js` antes de `script.js`.
- La IP `.top` fue retirada de los textos de respaldo de las cuatro páginas.
- La IP central quedó como `mc.tierraprometida.info`.
- Los cinco SVG fueron creados y sus referencias están presentes en `index.html`.
- Se comprobó el workflow de GitHub Pages, con el despliegue final en estado success.

### Pendientes que requieren validación real

1. Probar desde Minecraft que `mc.tierraprometida.info` resuelve y conecta al destino correcto. El cambio de texto/configuración no demuestra que DNS o registros del servidor estén configurados.
2. Revisar el sitio en navegador real, escritorio y móvil, para verificar visualmente los nuevos iconos y el recorte/escala de imágenes.
3. Enviar un formulario real de contacto y confirmar la recepción del correo.
4. Confirmar que el widget de Discord está habilitado y que los contadores externos se actualizan.
5. Considerar una imagen propia para ArenaPvP: en la versión observada, la tarjeta ArenaPvP reutiliza `images/survival-minigames-image.jpg` como imagen. No se cambió en PR #5 porque el pedido de esa intervención era sobre iconos vacíos e IP.

No declarar estas comprobaciones pendientes como aprobadas solo porque GitHub Actions esté verde.

## 10. Reglas operativas para futuras modificaciones

1. Leer `js/site-config.js` antes de cambiar cualquier IP, URL, correo o miembro del staff.
2. No repetir valores configurables por toda la web; utilizar la configuración central y los atributos `data-config-link` / `data-server-ip`.
3. Mantener `CNAME` como `www.tierraprometida.info` salvo una solicitud expresa para cambiar el dominio.
4. Si se pide cambiar una imagen/icono ausente, reparar el recurso visual exacto y sus estilos de tamaño; no rediseñar botones u otras secciones.
5. Respetar el tema negro con dorado y el estilo de botones restaurado.
6. Conservar recursos gráficos locales en `images/` cuando la fiabilidad de carga sea importante.
7. Hacer cambios en una rama, revisar diff, abrir PR y comprobar Actions antes de afirmar que está desplegado.
8. Documentar futuras intervenciones con fecha, SHA de main, PR, workflow run y límites de verificación.
