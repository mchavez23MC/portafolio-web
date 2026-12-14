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

El recorrido principal usa Funciones ampliadas y la Vista rápida por puesto conserva los textos breves. La portada principal solo muestra nombre y profesión mientras se evalúa el retrato. El comparador se carga únicamente durante el desarrollo con el parámetro `?comparar`.

### Pruebas visuales en desarrollo

- [Portada](http://127.0.0.1:5173/?comparar&portada=personaje) permite probar solo el nombre y la profesión, las áreas de trabajo, una frase breve o el personaje 3D. Pulsa sobre el personaje para ampliar la vista y alternar entre el saco grafito y la [sudadera arena](http://127.0.0.1:5173/?comparar&portada=sudadera). Esc cierra la vista ampliada.
- [Redacción](http://127.0.0.1:5173/?comparar&tono=ampliadas#banco) permite comparar las funciones ampliadas y breves en el recorrido. Las dos mantienen la misma ficha por puesto en la Vista rápida.
- [Vista rápida](http://127.0.0.1:5173/?comparar&vista=tabla#resumen) permite elegir la disposición original, ampliar un puesto con el botón + o ver todas las responsabilidades y tecnologías de una vez.

La barra de revisión, las vistas alternativas de resumen y el personaje están en `src/revision`. No se incluyen en producción.

### Personaje 3D

El rostro y el peinado se modelan en [retrato.js](src/revision/retrato.js). El vestuario, la iluminación y la animación se definen en [personaje.js](src/revision/personaje.js). No se carga ninguna foto. En equipos sin WebGL se reproduce una secuencia de la misma escena. Después de cambiar el modelo, ejecuta `node scripts/fotogramas.js` desde `web/` para regenerar ambos archivos WebP con Chromium.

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

La escena 3D se carga aparte del contenido. Vite avisa del tamaño de ese módulo de unos 533 kB minificados, unos 133 kB con gzip. Antes de publicar conviene medir la carga en una conexión móvil. El sitio se compila para servirlo desde la raíz de un dominio. Solo se debe desplegar el contenido de `dist/`. No edites esa carpeta porque se regenera con cada compilación.

Consulta el [plan de implementación](PLAN.md) para las decisiones pendientes.
