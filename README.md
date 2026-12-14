# Portafolio de Mateo Chávez

Portafolio personal de una página con Vite, JavaScript, CSS y Three.js. La portada lateral integra el personaje con sudadera grafito y cabello en capas. El recorrido presenta experiencia, conocimientos y formación. Vista rápida reúne las responsabilidades y tecnologías por puesto.

## Desarrollo local

Se necesita Node.js 22.12 o posterior y npm. Desde esta carpeta ejecuta

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite. Al guardar un archivo, el navegador se actualiza. El proyecto funciona de forma independiente, con fuentes, licencias y recursos locales.

## Archivos principales

| Elemento | Archivo |
|---|---|
| Datos profesionales y contacto | [src/contenido/perfil.js](src/contenido/perfil.js) |
| Experiencias y fichas breves | [src/contenido/textos.js](src/contenido/textos.js) |
| Estructura y navegación | [index.html](index.html) |
| Montaje del contenido | [src/presentacion.js](src/presentacion.js) |
| Cambio de vista, enlaces y pausa | [src/recorrido.js](src/recorrido.js) |
| Portada lateral | [src/estilos/portada.css](src/estilos/portada.css) |
| Personaje, rostro y peinado | [src/animaciones/personaje](src/animaciones/personaje) |
| Onda de la portada | [src/animaciones/onda.js](src/animaciones/onda.js) |
| Ilustraciones de experiencia | [src/animaciones/ilustraciones.js](src/animaciones/ilustraciones.js) |
| Tipografía, colores y estilos generales | [src/estilos/base.css](src/estilos/base.css) |
| Fuentes y licencias | [public/assets](public/assets) |

Los textos `experiencia` alimentan el recorrido y `fichas` la Vista rápida. Mantén los identificadores de empleos y conocimientos al editar los datos, porque conectan los enlaces y las ilustraciones.

## Animaciones

El botón de pausa controla el movimiento de la página. La preferencia de movimiento reducido se respeta al abrirla. La onda dispone de una proyección en Canvas 2D y el personaje reproduce fotogramas de la misma escena cuando WebGL no está disponible.

Si modificas el modelo, genera sus dos secuencias desde esta carpeta con Chromium o Google Chrome instalado

```bash
node scripts/fotogramas.js
```

## Verificación

| Comando | Resultado |
|---|---|
| `npm test` | Comprueba navegación, contacto, contenido, dimensiones y animaciones en el navegador |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve la compilación local |
| `npm run test:dist` | Compila y verifica la versión de producción |
| `npm run format` | Formatea el código |

Las pruebas detectan Chromium o Google Chrome. Si está instalado en otra ruta, usa `CHROMIUM_PATH=/ruta/al/navegador npm test`. La onda y el personaje cargan Three.js aparte del contenido. Vite puede advertir del tamaño del módulo compartido de Three.js.

## Publicación

[GitHub Pages](https://mchavez23mc.github.io/portafolio-web/) publica la rama `main`. Cada push instala las dependencias, compila, comprueba la versión de producción y despliega únicamente `dist/`. La configuración de Vite toma la subruta que proporciona GitHub Pages.

Para verificar esa subruta localmente ejecuta

```bash
PORTAFOLIO_BASE=/portafolio-web/ npm run test:dist
```

[Workflow de publicación](.github/workflows/deploy.yml) · [Ejecuciones en GitHub Actions](https://github.com/mchavez23MC/portafolio-web/actions/workflows/deploy.yml)
