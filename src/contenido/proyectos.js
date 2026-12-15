export const proyectos = [
  {
    id: 'codix',
    vistas: [
      {
        titulo: 'Chat',
        detalle: 'La conversación continúa en segundo plano aunque cierres el panel.',
      },
      {
        titulo: 'Sesiones',
        detalle: 'El historial permite retomar un hilo de Codex desde su carpeta de trabajo.',
      },
      {
        titulo: 'Terminal',
        detalle: 'El chat y la terminal comparten el mismo hilo y las solicitudes de aprobación.',
      },
    ],
    nombre: 'Codix by Mat',
    tipo: 'Plugin de Omarchy',
    resumen:
      'Codex en la barra de Omarchy. Desde un solo panel puedes retomar una conversación, abrir la terminal y aprobar cambios.',
    aporte: 'Adapté Clawdius para conectar el chat y la terminal a la misma sesión de Codex.',
    tecnologias: ['QML', 'Python', 'Quickshell'],
  },
  {
    id: 'mattheme',
    vistas: [
      {
        titulo: 'Escritorio',
        detalle: 'La barra de Omarchy y las ventanas de Hyprland comparten la misma base de color.',
      },
      {
        titulo: 'Paleta',
        detalle:
          'Cinco tonos definen el fondo, las superficies, la selección, los acentos y el texto.',
      },
      {
        titulo: 'Terminal',
        detalle: 'La paleta se extiende a la terminal mediante las plantillas de Omarchy.',
      },
    ],
    nombre: 'MatTheme',
    tipo: 'Tema de Omarchy',
    resumen:
      'Un escritorio en azul profundo y crema. La misma paleta se aplica a la barra, las ventanas y la terminal.',
    aporte:
      'Ajusté los bordes y las transiciones de Hyprland al abrir ventanas y cambiar de escritorio.',
    tecnologias: ['Hyprland', 'Lua', 'TOML'],
    repo: 'mchavez23MC/Mat-Omarchy-Theme',
  },
  {
    id: 'luca',
    vistas: [
      {
        titulo: 'Registro',
        detalle:
          'Luca identifica el importe y la categoría de una compra escrita en lenguaje natural.',
      },
      {
        titulo: 'Balance',
        detalle: 'El saldo tiene en cuenta los ingresos y gastos registrados durante el mes.',
      },
      {
        titulo: 'Alertas',
        detalle: 'Una alerta avisa cuando los gastos se acercan al límite de la categoría.',
      },
    ],
    nombre: 'Luca',
    tipo: 'IA conversacional',
    resumen:
      'Un mensaje de WhatsApp basta para registrar un gasto, consultar el saldo o revisar cuánto queda del presupuesto.',
    aporte:
      'Implementé la memoria semántica y ajusté cuándo se deriva una consulta a soporte humano.',
    tecnologias: ['Python', 'FastAPI', 'Supabase'],
    repo: 'mchavez23MC/asistente-financiero',
  },
  {
    id: 'wellhub',
    vistas: [
      {
        titulo: 'Lecturas',
        detalle:
          'El corte de diciembre evitó leer 999.618 registros de visitas en la prueba incremental.',
      },
      {
        titulo: 'Flujo',
        detalle: 'Pentaho transforma los datos de PostgreSQL antes de cargarlos en el almacén.',
      },
      {
        titulo: 'Validación',
        detalle:
          'Los dos ensayos de diciembre escribieron la misma cantidad de hechos con distinto volumen de lectura.',
      },
    ],
    nombre: 'Wellhub DW',
    tipo: 'Ingeniería de datos',
    resumen:
      'Un almacén de datos reúne visitas, reservas y cobros de un programa de bienestar corporativo.',
    aporte:
      'Preparé la base de origen y comprobé que el filtro por fecha redujo la lectura de 1.031.000 a 31.382 visitas simuladas.',
    tecnologias: ['PostgreSQL', 'SQL', 'Pentaho'],
    repo: 'AlexGamerylo/wellhub-dw-entrega',
    evidencia: [
      'Validación',
      'AlexGamerylo/wellhub-dw-entrega/blob/main/05-documentacion/capturas/mateo/validacion_pentaho.md',
    ],
  },
  {
    id: 'monte',
    vistas: [
      {
        titulo: 'Inicio',
        detalle:
          'El menú permite iniciar una partida o continuar desde el último progreso guardado.',
      },
      {
        titulo: 'Recorrido',
        detalle: 'El camino pasa por el patio y el acantilado antes del duelo en la cima.',
      },
      {
        titulo: 'Progreso',
        detalle: 'El mapa muestra los niveles desbloqueados y el tiempo de cada etapa completada.',
      },
    ],
    nombre: 'Monte Hua',
    tipo: 'Juego de plataformas',
    resumen:
      'Tres niveles de acción en 2D, desde el patio de entrenamiento hasta el duelo en la cima. El juego guarda el progreso en cada altar.',
    aporte: 'Preparé escenas de prueba e integré los efectos de sonido del juego.',
    tecnologias: ['Unity', 'C#', 'JSON'],
    repo: 'mchavez23MC/Monte-Hua-Game',
  },
  {
    id: 'uees',
    vistas: [
      {
        titulo: 'Solicitud',
        detalle: 'El catálogo reúne los requisitos y documentos asociados a cada trámite.',
      },
      {
        titulo: 'Asistente',
        detalle:
          'El asistente combina los datos de Laravel con las reglas de Prolog para orientar al estudiante.',
      },
      {
        titulo: 'Revisión',
        detalle: 'La facultad revisa las solicitudes antes de presentarlas al Consejo.',
      },
    ],
    nombre: 'Trámites UEES',
    tipo: 'Aplicación web',
    resumen:
      'Los estudiantes consultan los requisitos de un trámite con un asistente y envían su solicitud a la facultad.',
    aporte:
      'Integré el catálogo de trámites con Laravel y configuré las categorías y los umbrales del chatbot.',
    tecnologias: ['Laravel', 'PHP', 'Prolog'],
    repo: 'sandbox-lab-david/proyecto-integrador',
  },
  {
    id: 'airport',
    vistas: [
      {
        titulo: 'Embarque',
        detalle: 'Cada maleta queda vinculada al identificador del pasajero y al vuelo de destino.',
      },
      {
        titulo: 'Mostradores',
        detalle: 'Cada pasajero se incorpora a la fila más corta y se respeta el orden de llegada.',
      },
      {
        titulo: 'Equipaje',
        detalle:
          'Tras el registro del pasajero, sus maletas pasan a la lista del vuelo correspondiente.',
      },
    ],
    nombre: 'Airport Flow Manager',
    corto: 'Airport Flow',
    tipo: 'Simulación',
    resumen:
      'Un simulador distribuye pasajeros entre tres mostradores y sigue el recorrido de cada maleta hasta su vuelo.',
    aporte:
      'Las pruebas comprueban que ningún pasajero se pierde al reorganizar las filas en 120 simulaciones.',
    tecnologias: ['Java 21', 'Maven', 'Listas enlazadas'],
    repo: 'mchavez23MC/Proyecto-Estructura',
  },
];
