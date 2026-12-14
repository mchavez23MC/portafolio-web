# Plan de implementación del portafolio

## Decisión

El diseño tiene suficiente definición para construir la aplicación. La siguiente etapa consiste en trabajar sobre una única base ejecutable. Las pruebas anteriores permanecen en las carpetas hermanas `prototipo/` y `prototipo-3d/`. El proyecto en `web/` debe funcionar sin depender de ellas, del CV ni de los videos.

## 1. Base local completada

- Configurar Vite, módulos de JavaScript, CSS, Three.js y dependencias reproducibles con npm.
- Conservar la paleta grafito y arena, Manrope, Space Grotesk, los iconos de contorno y las fuentes locales.
- Separar contenido, presentación y animaciones. Compartir los datos entre Recorrido y Vista rápida.
- Integrar el mapa de conocimientos y la versión editorial de Formación. Mantener la onda, los tres dibujos, el diálogo de contacto, los enlaces directos y los controles de movimiento.
- Verificar el arranque en desarrollo, la compilación y el resultado compilado en Chromium, con pantalla grande, móvil y movimiento reducido.

**Criterio de cierre** — Una instalación limpia permite arrancar la web. El diseño funciona sin modificar los prototipos. La comparación de textos está disponible en desarrollo y se excluye de la compilación.

**Resultado** — Comprobado con Node.js 26.13.1 y Chromium. Las seis pruebas pasaron en desarrollo y sobre el sitio compilado con una instalación limpia. Las instrucciones de ejecución están en el [README](README.md).

## 2. Contenido y ajustes visuales

**Decisiones** — La Vista rápida definitiva es Por puesto. El recorrido usa Funciones ampliadas y las fichas por puesto conservan la versión breve. El personaje lleva sudadera grafito y corte clásico en capas. La portada publicada lo integra en un círculo entre nombre y apellido.

1. Revisar primero la portada. Elegir qué debe recordar un reclutador de la combinación de desarrollo backend y análisis de producto.
2. Revisar cada puesto por separado. En Banco Guayaquil, distinguir el apoyo al analista de producto, la evaluación con el responsable técnico y los desarrolladores, y las historias de usuario que se entregan.
3. Resumir las capacidades en Conocimientos sin repetir los párrafos de Experiencia. Comprobar que los enlaces conduzcan al caso correcto.
4. Ajustar longitud de líneas, espacios y ritmo de las animaciones con textos reales. Revisar Formación, Contacto y Vista rápida en escritorio y móvil.

**Criterio de cierre** — Mateo aprueba un texto por sección en el estilo de Funciones, y se confirman los cargos, fechas e insignias. Las descripciones de las tres experiencias ya están aprobadas.

## 3. Proyectos universitarios

Seleccionar uno o dos proyectos con evidencia disponible. Documentar el problema, la contribución individual, las decisiones técnicas y el resultado. Añadir una sección compacta después de Conocimientos y un enlace desde Vista rápida si aporta información nueva. Mantener el protagonismo de la experiencia profesional. No publicar repositorios privados ni capturas de terceros sin autorización.

## 4. Preparación para publicación

- Probar navegación con teclado, zoom, contraste, lectores de pantalla y movimiento reducido. Revisar el funcionamiento en Safari, Firefox y dispositivos físicos.
- Medir carga y fluidez en móvil, con WebGL y con la alternativa de canvas. Optimizar según los resultados.
- Validar título, descripción, imagen de vista previa, enlaces y datos de contacto. Decidir si se ofrecerá una versión pública del CV.
- Elegir dominio y alojamiento, desplegar una versión de prueba y revisar antes de publicar.

**Pendiente opcional** — El comparador conserva las propuestas Lateral y Arco, además de la posición anterior.
