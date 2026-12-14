import { borrador } from '../contenido/borrador.js';

export const portadas = {
  limpia: '',
  especialidades: 'Backend en Java · Análisis de producto',
  breve: 'De los requisitos del producto a la implementación en Java.',
  personaje: '',
  sudadera: '',
  lateral: '',
  arco: '',
  anterior: '',
};

// Se cambia la voz de cada sección sin cambiar los datos del perfil.
export const alternativas = {
  ampliadas: borrador,
  funciones: { ...borrador, experiencia: borrador.fichas },
  proceso: {
    experiencia: {
      banco: {
        principal:
          'Cada propuesta de cambio se revisa con el analista de producto, el responsable técnico y los desarrolladores.',
        detalle:
          'Los acuerdos se traducen en historias de usuario que detallan qué debe cambiar y cómo se espera que funcione.',
        resumen:
          'De la revisión de propuestas con producto y desarrollo a las historias de usuario que guían la implementación.',
      },
      mdc: {
        principal:
          'El contenido de cada sitio se reorganiza según el espacio disponible en computadoras y teléfonos móviles.',
        detalle:
          'En los proyectos de inteligencia artificial, la preparación de datos incluye clasificar y etiquetar las imágenes.',
        resumen:
          'Adaptación de sitios web a distintas pantallas y etiquetado de imágenes para proyectos de IA.',
      },
      globant: {
        principal:
          'Los microservicios en Java y Spring Boot exponen sus operaciones mediante APIs REST. La lógica de negocio se mantiene separada de la infraestructura para facilitar las pruebas.',
        detalle: 'El acceso a cada operación se regula por roles con Spring Security y OAuth 2.0.',
        resumen:
          'Servicios REST en Java con reglas de negocio independientes de la infraestructura y acceso por roles.',
      },
    },
    conocimientos: {
      server:
        'Cada servicio expone operaciones a través de una API. Los permisos asociados al rol determinan cuáles puede ejecutar cada usuario.',
      'messages-square':
        'Una historia de usuario recoge quién necesita el cambio, con qué propósito y cómo debería responder el producto.',
      cloud:
        'La separación entre reglas de negocio e infraestructura permite probar el comportamiento de un servicio de forma aislada.',
      'panels-top-left':
        'La distribución de textos e imágenes cambia con el ancho de la pantalla para mantener el contenido legible.',
      database:
        'Git conserva el historial de cambios del código. Maven y Gradle permiten gestionar las dependencias de los proyectos Java.',
    },
  },
  equipo: {
    experiencia: {
      banco: {
        principal:
          'Con el analista de producto, el responsable técnico y los desarrolladores evaluamos las propuestas de cambio y acordamos cómo debe funcionar cada solución.',
        detalle:
          'A partir de esos acuerdos se redactan las historias de usuario que guían el desarrollo.',
        resumen:
          'Revisión conjunta de propuestas de producto y definición de historias de usuario.',
      },
      mdc: {
        principal:
          'En el equipo de desarrollo web adaptamos los sitios para que el contenido se pudiera consultar desde computadoras y dispositivos móviles.',
        detalle:
          'En proyectos de inteligencia artificial trabajamos en la clasificación y el etiquetado de imágenes.',
        resumen:
          'Desarrollo web para escritorio y móvil, y clasificación de imágenes para inteligencia artificial.',
      },
      globant: {
        principal:
          'En el equipo de backend desarrollamos APIs REST y microservicios en Java con Spring Boot. Separamos la lógica de negocio de la infraestructura para facilitar las pruebas.',
        detalle:
          'Con Spring Security y OAuth 2.0 limitamos el acceso a cada operación según el rol del usuario.',
        resumen:
          'Desarrollo de APIs REST con Spring Boot y definición de permisos de acceso por rol.',
      },
    },
    conocimientos: {
      ...borrador.conocimientos,
      'messages-square':
        'Definición conjunta de requisitos con producto y desarrollo. Las historias de usuario sirven de referencia para implementar los cambios acordados.',
    },
  },
};
