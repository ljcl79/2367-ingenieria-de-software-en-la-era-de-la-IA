export const people = ['Sofía', 'Mateo', 'Julio', 'Valeria', 'Diego', 'Camila'];

export const tagList = [
  ['front-end', 'Front-end'],
  ['react', 'React'],
  ['accesibilidad', 'Accesibilidad'],
  ['css', 'CSS'],
  ['back-end', 'Back-end'],
  ['ux', 'UX'],
] as const;

export const commentBodies = [
  '¡Muy buen trabajo!',
  'Lo voy a probar en mi proyecto.',
  '¿Tienes el repositorio publicado?',
  'Me gustó cómo resolviste el foco.',
  'Gracias por compartirlo.',
];

interface SeedPost {
  /** Index in `people`. */
  author: number;
  title: string;
  description: string;
  /** Null (or a missing file) exercises the thumbnail placeholder. */
  thumbnail: string | null;
  tags: (typeof tagList)[number][0][];
}

/** Newest first: the first six are the ones in the design. */
export const seedPosts: SeedPost[] = [
  {
    author: 0,
    title: 'Sistema de diseño minimalista para apps móviles',
    description:
      'Componentes reutilizables en React y Tailwind listos para integrar en flujos de autenticación y tarjetas.',
    thumbnail: '/posts/sistema-diseno.webp',
    tags: ['front-end', 'react', 'ux'],
  },
  {
    author: 1,
    title: 'Panel de analíticas en modo oscuro con gráficas',
    description:
      'Estructura modular con carga de archivos, notificaciones en tiempo real y anillos de progreso accesibles.',
    thumbnail: '/posts/panel-analiticas.webp',
    tags: ['front-end', 'react', 'accesibilidad'],
  },
  {
    author: 2,
    title: 'Botones táctiles con estados accesibles en CSS',
    description:
      'Colección de controles circulares con foco visible, transiciones suaves y soporte completo de teclado.',
    thumbnail: '/posts/botones-tactiles.webp',
    tags: ['front-end', 'css', 'accesibilidad'],
  },
  {
    author: 3,
    title: 'Flujo de reservas móvil con selector de horarios',
    description:
      'Interfaz responsiva diseñada para citas rápidas con tarjetas de servicio y calendario semanal interactivo.',
    thumbnail: '/posts/flujo-reservas.webp',
    tags: ['front-end', 'ux'],
  },
  {
    author: 4,
    title: 'Ecualizador y controles deslizantes en tiempo real',
    description:
      'Implementación ligera sin dependencias externas usando Canvas y variables CSS para alto rendimiento.',
    thumbnail: '/posts/ecualizador.webp',
    tags: ['front-end', 'css'],
  },
  {
    author: 5,
    title: 'Librería de componentes ligeros para formularios',
    description:
      'Inputs, interruptores y calendarios con validación nativa y contraste verificado para equipos front-end.',
    thumbnail: '/posts/libreria-formularios.webp',
    tags: ['front-end', 'react', 'accesibilidad'],
  },
  {
    author: 1,
    title: 'API REST con NestJS y validación con Zod',
    description:
      'Plantilla con autenticación JWT, documentación OpenAPI y pruebas de extremo a extremo.',
    thumbnail: null,
    tags: ['back-end'],
  },
  {
    author: 0,
    title: 'Hooks de React para peticiones cancelables',
    description:
      'Evita condiciones de carrera al buscar mientras se escribe usando AbortController.',
    thumbnail: null,
    tags: ['front-end', 'react'],
  },
  {
    author: 4,
    title: 'Guía de contraste para temas oscuros',
    description:
      'Paletas y ejemplos para cumplir WCAG 2.2 AA sin perder identidad visual.',
    // Points to a file that doesn't exist on purpose.
    thumbnail: '/posts/no-existe.webp',
    tags: ['accesibilidad', 'ux'],
  },
  {
    author: 2,
    title: 'Rejillas responsivas sin media queries',
    description:
      'Patrones con CSS Grid, minmax y clamp que se adaptan al espacio disponible.',
    thumbnail: null,
    tags: ['css', 'front-end'],
  },
  {
    author: 3,
    title: 'Migraciones seguras con Drizzle y SQLite',
    description:
      'Cómo evolucionar el esquema sin perder datos y revisar cada cambio en el repositorio.',
    thumbnail: null,
    tags: ['back-end'],
  },
  {
    author: 5,
    title: 'Investigación de usuarios en una tarde',
    description:
      'Un guion corto de entrevistas para validar ideas antes de escribir código.',
    thumbnail: '/posts/flujo-reservas.webp',
    tags: ['ux'],
  },
  {
    author: 1,
    title: 'Modo oscuro con variables CSS y tokens',
    description:
      'Separa la paleta del significado para cambiar de tema sin tocar los componentes.',
    thumbnail: '/posts/panel-analiticas.webp',
    tags: ['css', 'ux'],
  },
  {
    author: 0,
    title: 'Pruebas de accesibilidad en el navegador',
    description:
      'Automatiza foco, teclado y reflow con Playwright además de las reglas de axe.',
    thumbnail: '/posts/botones-tactiles.webp',
    tags: ['accesibilidad', 'front-end'],
  },
];
