# Portafolio de Mateo Chávez

Sitio de una página con Vite, JavaScript en módulos, CSS y Three.js. La aplicación vive en esta carpeta. Los dos prototipos, el CV y los videos que se encuentran fuera de ella no son necesarios para ejecutarla.

## Arranque local

En esta máquina ya están instaladas las dependencias. Para iniciar una nueva sesión, abre una terminal y ejecuta

```bash
cd /home/mchavez/Documents/Portafolio/web
npm run dev
```

Abre [el portafolio](http://127.0.0.1:5173/). Si ya hay un proceso en ese puerto, Vite mostrará otro en la terminal. Detén el servidor con Ctrl+C. Deja la terminal abierta mientras editas el proyecto. Vite actualiza el navegador al guardar.

En otra máquina se necesita Node.js 22.12 o posterior y npm. Para una instalación limpia ejecuta `npm ci` en la carpeta `web` antes de `npm run dev`. El archivo `package-lock.json` fija las versiones.

## Primera edición

1. Abre [src/contenido/borrador.js](src/contenido/borrador.js).
2. Cambia la frase de `portada` entre las comillas y guarda.
3. Revisa [Inicio](http://127.0.0.1:5173/#inicio). Puedes abrir [la comparación de tonos](http://127.0.0.1:5173/?comparar) y alternar entre Funciones ampliadas, Funciones breves, Proceso y En equipo. La selección es temporal. Para conservar una frase, edítala en el borrador.
4. En cada empleo, `principal` y `detalle` aparecen en Recorrido. [Vista rápida](http://127.0.0.1:5173/#resumen) usa los textos breves de `fichas` y las etiquetas por puesto. El campo `resumen` se reserva para las variantes de revisión. Los campos de `conocimientos` alimentan el mapa.

El recorrido principal usa Funciones ampliadas y la Vista rápida por puesto conserva los textos breves. La portada presenta el nombre con el retrato circular, el corte en capas y la sudadera grafito. El comparador se carga únicamente durante el desarrollo con el parámetro `?comparar`.

### Pruebas visuales en desarrollo

- El menú Portada permite alternar entre [Círculo](http://127.0.0.1:5173/?comparar&portada=sudadera), [Lateral](http://127.0.0.1:5173/?comparar&portada=lateral), [Arco](http://127.0.0.1:5173/?comparar&portada=arco) y la posición anterior. Pulsa el personaje para probar otro corte o color. Los parámetros `corte` y `color` conservan la selección al compartir el enlace. Esc cierra la vista ampliada.
- [Redacción](http://127.0.0.1:5173/?comparar&tono=ampliadas#banco) permite comparar las funciones ampliadas y breves en el recorrido. Las dos mantienen la misma ficha por puesto en la Vista rápida.
- [Vista rápida](http://127.0.0.1:5173/?comparar&vista=tabla#resumen) permite elegir la disposición original, ampliar un puesto con el botón + o ver todas las responsabilidades y tecnologías de una vez.

La versión publicada incluye el personaje y la portada circular. La barra de revisión, el visor de vestuario y las composiciones alternativas solo se cargan en desarrollo.

### Personaje 3D

El rostro y el peinado original se modelan en [retrato.js](src/revision/retrato.js). El corte clásico se ajusta en [capas.js](src/revision/capas.js) y los colores de la sudadera en [paleta.js](src/revision/paleta.js). El vestuario, la iluminación y la animación se definen en [personaje.js](src/revision/personaje.js). No se carga ninguna foto. En equipos sin WebGL se reproduce una secuencia de la misma escena. Después de cambiar el modelo, ejecuta `node scripts/fotogramas.js` desde `web/` para regenerar los archivos WebP en `src/revision/frames/` con Chromium. El navegador combina dos secuencias sincronizadas para el peinado y la ropa.

## Mapa del código

| Cambio | Archivo |
|---|---|
| Datos de contacto, puestos, fechas, áreas, educación e idiomas | [src/contenido/perfil.js](src/contenido/perfil.js) |
| Textos actuales y resúmenes | [src/contenido/borrador.js](src/contenido/borrador.js) |
| Propuestas de texto para comparar | [src/revision/alternativas.js](src/revision/alternativas.js) |
| Estructura, títulos, navegación y plantillas de los puestos | [index.html](index.html) |
| Orden de montaje de la página | [src/main.js](src/main.js) |
| Uso de los datos en ambas vistas | [src/presentacion.js](src/presentacion.js) |
| Desplazamiento, pausa, contacto y cambio de vista | [src/recorrido.js](src/recorrido.js) |
| Onda de Three.js y alternativa de Canvas 2D | [src/animaciones/onda.js](src/animaciones/onda.js) |
| Dibujos y secuencias de los tres empleos | [src/animaciones/ilustraciones.js](src/animaciones/ilustraciones.js) |
| Mapa, etiquetas y cambio de área | [src/conocimientos.js](src/conocimientos.js) |
| Colores y fuentes en `:root`, portada y experiencia | [src/estilos/base.css](src/estilos/base.css) |
| Estilos por sección | [Conocimientos](src/estilos/conocimientos.css) y [Formación](src/estilos/formacion.css) |
| Fuentes locales, monograma y licencias | [public/assets](public/assets) |

Mantén los identificadores de los empleos y de las áreas al editar sus nombres. Conectan los datos, los textos, las ilustraciones y los enlaces internos.

## Comprobación y entrega

| Comando | Resultado |
|---|---|
| `npm test` | Pruebas de navegador con un servidor temporal de desarrollo |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve la compilación en [127.0.0.1:4174](http://127.0.0.1:4174/) |
| `npm run test:dist` | Compila y ejecuta las pruebas sobre el resultado en Linux o macOS |
| `npm run format` | Formatea el código con Prettier |

Las pruebas usan Chromium a través de Playwright Core. En esta máquina detectan `/usr/bin/chromium`. Si está en otra ruta, indica `CHROMIUM_PATH=/ruta/al/navegador npm test`. Los tamaños probados van desde 320 hasta 1280 píxeles. Las pruebas automatizadas no sustituyen la revisión de diseño en dispositivos físicos.

La onda y el personaje se cargan aparte del contenido y comparten Three.js. Solo se despliega el contenido de `dist/`, que se regenera con cada compilación.

### Publicación en GitHub Pages

El repositorio publica con GitHub Actions como origen de GitHub Pages. Con cada push a `main`, el flujo de publicación obtiene la subruta de Pages, instala las dependencias, compila, ejecuta las pruebas de producción y despliega `dist/`. También puedes ejecutarlo manualmente desde la pestaña Actions.

- [Sitio publicado](https://mchavez23mc.github.io/portafolio-web/)
- [Flujo de publicación en Actions](https://github.com/mchavez23MC/portafolio-web/actions/workflows/deploy.yml)

Para comprobar localmente la compilación con la misma subruta, ejecuta desde la carpeta del proyecto

```bash
PORTAFOLIO_BASE=/portafolio-web/ npm run test:dist
```

La variable se aplica a la compilación y a su servidor de pruebas. El servidor de desarrollo usa la raíz por defecto.

Consulta el [plan de implementación](PLAN.md) para las decisiones pendientes.
