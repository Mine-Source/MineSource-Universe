# Funcionamiento y operación de MineSourceWeb — 2026-12-31

## 1. Identidad y propósito

- Repositorio: [Mine-Source/minesourceweb](https://github.com/Mine-Source/minesourceweb).
- Rama de publicación: `main`.
- Tipo de proyecto: sitio estático en HTML, CSS y JavaScript; no usa un framework de compilación ni requiere un backend propio para servir el portafolio.
- Dominio configurado: `www.minesource.group`, mediante el archivo `CNAME`.
- Publicación: GitHub Pages, desplegado con GitHub Actions.
- Archivo que realmente se publica: `index.html` en la raíz del repositorio.
- `LEEME.md` describe el uso operativo. Las carpetas `1-repo-portafolio` y `2-repo-de-cada-plugin` conservan material de referencia/original; no son el directorio que el workflow publica.

## 2. Arquitectura de publicación

El workflow `.github/workflows/pages.yml` se llama **Publicar portafolio** y tiene cuatro disparadores:

1. `push` a `main`: publica automáticamente después de los cambios integrados en la rama principal.
2. `workflow_dispatch`: permite ejecutarlo manualmente desde Actions.
3. `repository_dispatch` con el tipo `plugin-release`: permite solicitar una actualización mediante un evento externo autorizado.
4. `schedule` con cron `17,47 * * * *`: ejecuta la actualización dos veces por hora, en los minutos 17 y 47.

El workflow usa permisos mínimos para esta tarea: `contents: read`, `pages: write` e `id-token: write`. La concurrencia se agrupa bajo `pages` y cancela una ejecución anterior si llega otra más reciente.

### Job build

En un runner `ubuntu-latest`:

1. Descarga el repositorio con `actions/checkout@v4`.
2. Crea el directorio `_site`.
3. Copia `index.html` a `_site/index.html` y crea `_site/.nojekyll`.
4. Consulta las últimas releases públicas de diez repositorios de plugins mediante `gh api`, autenticado con el token temporal `${{ github.token }}` del propio workflow.
5. Construye `_site/releases.json` con los datos de release disponibles.
6. Configura Pages con `actions/configure-pages@v5`.
7. Sube `_site` como artefacto de Pages mediante `actions/upload-pages-artifact@v3`.

### Job deploy

Solo después de que `build` termina correctamente:

1. Ejecuta `actions/deploy-pages@v4`.
2. Publica el artefacto en el entorno `github-pages`.
3. Expone la URL de despliegue como salida del paso.

Por tanto, el despliegue normal no requiere compilar localmente ni copiar archivos manualmente al hosting. El repositorio y Actions son el flujo de publicación.

## 3. Catálogo dinámico de releases

El workflow mantiene una lista explícita de repositorios consultados:

- `Source-Core`
- `Source-Chat`
- `Source-Economy`
- `Source-Warp`
- `Source-Admin`
- `Source-Cosmetics`
- `Source-Games`
- `Source-Fishing`
- `Source-Treasure`
- `Source-AnticheatVolt`

Para cada repositorio, intenta leer `repos/Mine-Source/<repo>/releases/latest`. Cuando existe una release pública, añade al JSON:

- etiqueta/tag de versión;
- fecha de publicación;
- descripción de la release;
- URL de la release;
- assets, con nombre, tamaño, URL de descarga y contador de descargas.

Si un repositorio no tiene release pública o la consulta falla, el workflow registra que no encontró una release y continúa con los demás; no debe interpretarse la ausencia de datos como una versión disponible.

El token utilizado es `github.token` (expuesto al comando como `GH_TOKEN`), no un PAT personal que el propietario deba renovar para el funcionamiento normal. Las releases deben ser públicas para que el sitio pueda consultarlas.

## 4. Cómo consume los datos el navegador

El JavaScript de `index.html` intenta cargar primero el archivo estático `releases.json`, generado por Actions. Esto evita lanzar diez consultas simultáneas a la API de GitHub al abrir la página.

Cuando encuentra la entrada correspondiente a un plugin:

- marca su estado como **Disponible**;
- actualiza la versión mostrada;
- muestra los datos de la última release en el modal;
- identifica como descarga principal el primer asset JAR; si no existe, busca un ZIP;
- muestra la fecha, tamaño, descripción y descargas cuando esos datos están disponibles.

Si `releases.json` no existe o no se puede cargar —por ejemplo, al abrir el HTML fuera del despliegue— el sitio usa la API pública de GitHub como respaldo al abrir el detalle del plugin. Ese respaldo guarda temporalmente el resultado en `localStorage` durante diez minutos.

La lista de plugins, sus descripciones, categorías, características, comandos, compatibilidad y enlaces se define en los datos JavaScript dentro de `index.html`. El JSON dinámico aporta el estado de las releases; no reemplaza la ficha editorial del plugin.

## 5. Funciones de la interfaz

La página incluye, implementado en el propio HTML:

- navegación por secciones y diseño adaptable;
- catálogo de plugins con filtros por categoría;
- tarjetas que abren un modal de detalles;
- versión y descarga basadas en la release detectada;
- enlaces a GitHub y a plataformas externas cuando están configurados;
- comandos copiables desde el detalle;
- paleta de navegación/búsqueda activable con `Ctrl+K` o `Cmd+K`;
- animaciones de entrada y contadores;
- respeto a `prefers-reduced-motion`;
- perfil de bajo consumo: detecta memoria limitada, pocos núcleos o ahorro de datos y evita cargar las fuentes externas en ese perfil.

No hay que mantener una base de datos o un proceso de servidor para estas funciones.

## 6. QA automatizado de navegador

El workflow `.github/workflows/browser-qa.yml`, llamado **Browser QA**, se ejecuta en cada `push` a `main` y también permite ejecución manual (`workflow_dispatch`). Tiene permiso `contents: read`, concurrencia propia y un límite de 15 minutos.

El job instala Node.js 22, Playwright, Lighthouse y Chromium; inicia un servidor HTTP local temporal y ejecuta Lighthouse en escritorio y móvil para rendimiento, accesibilidad, buenas prácticas y SEO.

Después realiza pruebas de navegador en cinco tamaños (escritorio, laptop, tablet, móvil y móvil pequeño), incluyendo:

- cantidad esperada de diez tarjetas;
- ausencia de desbordamiento horizontal y navegación fuera del viewport;
- filtro de categoría Chat;
- apertura y cierre del modal con Escape y atributo `aria-modal`;
- paleta `Ctrl+K`, búsqueda de un plugin y estado sin resultados;
- perfil de bajo consumo;
- contenido visible con movimiento reducido;
- errores de JavaScript, consola y solicitudes locales.

**Límite importante del QA actual:** el workflow crea un `releases.json` vacío antes de iniciar el servidor local. Por ello comprueba la interfaz y sus interacciones, pero no valida en esa ejecución la integración real con releases publicadas ni el resultado del despliegue remoto de Pages. Lighthouse se ejecuta contra el servidor local de prueba, no contra el dominio de producción.

## 7. Publicar una versión de un plugin y actualizar el portafolio

El procedimiento descrito en `LEEME.md` es:

1. Verificar que el workflow de compilación del plugin terminó correctamente.
2. En los proyectos Maven, publicar una etiqueta de versión con formato `vX.Y.Z` (por ejemplo, `v1.0.0`); el workflow del plugin compila y adjunta el JAR a una GitHub Release.
3. Excepción: `Source-AnticheatVolt` utiliza Gradle y conserva su workflow específico; no se debe sustituir por el workflow Maven.
4. Mantener las releases públicas si deben aparecer en el catálogo.
5. Esperar la siguiente actualización programada (máximo aproximado de 30 minutos, según el ciclo) o ejecutar manualmente **Publicar portafolio** desde la pestaña Actions del repositorio web.

No se necesita crear una release en el repositorio del portafolio: el catálogo lee las releases de los repositorios de plugins.

No publicar JAR de plugins de pago en repositorios públicos.

## 8. Mantenimiento seguro

- Para cambiar diseño, contenido o lógica del sitio, editar el `index.html` raíz y revisar el resultado del workflow **Browser QA**.
- Para agregar, quitar o renombrar un plugin del catálogo, actualizar su ficha en el arreglo de plugins de `index.html` y revisar también la lista explícita `repos` en `pages.yml`; ambos lados deben coincidir para que los datos de release se resuelvan.
- Para cambiar el dominio, coordinar el archivo `CNAME` con la configuración de dominio personalizado de GitHub Pages y los DNS correspondientes. No borrar el CNAME accidentalmente.
- No confundir el contenido de las carpetas de referencia con el sitio desplegado: el artefacto publicado se construye desde el HTML raíz.
- No introducir tokens personales en el HTML, commits o archivos públicos. Para el catálogo normal ya se usa el token temporal de Actions.
- Si falla la publicación, revisar primero el run de **Publicar portafolio**, especialmente la consulta de releases, la subida del artefacto y el job `deploy`. Si falla el QA, distinguir errores de la interfaz de las limitaciones del entorno de prueba descritas arriba.

## 9. Referencias verificadas

- [Repositorio MineSourceWeb](https://github.com/Mine-Source/minesourceweb)
- [LEEME.md](https://github.com/Mine-Source/minesourceweb/blob/main/LEEME.md)
- [HTML publicado](https://github.com/Mine-Source/minesourceweb/blob/main/index.html)
- [Workflow Publicar portafolio](https://github.com/Mine-Source/minesourceweb/blob/main/.github/workflows/pages.yml)
- [Workflow Browser QA](https://github.com/Mine-Source/minesourceweb/blob/main/.github/workflows/browser-qa.yml)
- [Dominio CNAME](https://github.com/Mine-Source/minesourceweb/blob/main/CNAME)
- [Sitio público](https://www.minesource.group/)

## 10. Alcance de esta documentación

Este documento describe la configuración y el código observados en la rama `main` al 2026-12-31. No afirma que se haya ejecutado una prueba de despliegue en producción durante esta documentación. Los resultados de cada ejecución real deben comprobarse en GitHub Actions y en el sitio publicado.
