// Las fichas por puesto conservan la redacción breve.
const fichas = {
  banco: {
    principal:
      'Apoyo al analista de producto en la evaluación de propuestas de cambio junto con el responsable técnico y el equipo de desarrollo.',
    detalle:
      'Redacción de historias de usuario a partir de los acuerdos sobre cómo debe funcionar cada solución.',
    resumen:
      'Evaluación de cambios en productos bancarios y redacción de historias de usuario para el equipo de desarrollo.',
  },
  mdc: {
    principal:
      'Desarrollo y adaptación de interfaces web para computadoras y dispositivos móviles.',
    detalle: 'Clasificación y etiquetado de imágenes para proyectos de inteligencia artificial.',
    resumen:
      'Interfaces web adaptables y preparación de imágenes para proyectos de inteligencia artificial.',
  },
  globant: {
    principal:
      'Desarrollo de APIs REST y microservicios con Java y Spring Boot. Aplicación de arquitectura hexagonal para separar las reglas de negocio de la infraestructura.',
    detalle: 'Configuración de permisos por rol con Spring Security y OAuth 2.0.',
    resumen:
      'Microservicios en Java y Spring Boot con arquitectura hexagonal y control de acceso por rol.',
  },
};

export const borrador = {
  portada: '',
  fichas,
  experiencia: {
    banco: {
      ...fichas.banco,
      principal:
        'Apoyo al analista de producto en la evaluación de propuestas de cambio. Participación en reuniones con el responsable técnico y los desarrolladores para acordar el alcance de cada cambio.',
      detalle:
        'Redacción de historias de usuario que recogen los acuerdos del equipo y detallan cómo debe funcionar la solución.',
    },
    mdc: {
      ...fichas.mdc,
      principal:
        'Desarrollo de interfaces web para computadoras y dispositivos móviles. Ajuste de la distribución de textos e imágenes para facilitar la lectura en distintos tamaños de pantalla.',
      detalle:
        'Preparación de datos para proyectos de inteligencia artificial mediante la clasificación y el etiquetado de imágenes.',
    },
    globant: {
      ...fichas.globant,
      principal:
        'Desarrollo de APIs REST y microservicios con Java y Spring Boot. Aplicación de arquitectura hexagonal para separar las reglas de negocio de la infraestructura y facilitar las pruebas de cada servicio.',
      detalle:
        'Configuración de permisos con Spring Security y OAuth 2.0 para definir qué operaciones puede ejecutar cada usuario según su rol.',
    },
  },
  conocimientos: {
    server: 'Diseño de operaciones REST y control de acceso según los permisos de cada rol.',
    'messages-square':
      'Análisis de requisitos y definición del comportamiento esperado de cada funcionalidad mediante historias de usuario.',
    cloud:
      'Arquitectura hexagonal para facilitar las pruebas de la lógica de negocio. Formación en arquitectura de aplicaciones en AWS.',
    'panels-top-left':
      'Maquetación adaptable a distintos tamaños de pantalla con HTML, CSS y JavaScript.',
    database:
      'Bases de datos relacionales, etiquetado de imágenes, control de versiones con Git y gestión de dependencias en Java.',
  },
};
