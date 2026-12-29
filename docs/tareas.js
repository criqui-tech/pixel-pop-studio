// Índice por objetivos. El orden de los proyectos en video no limita el del catálogo.
const grupos = [
  ['publicar', 'Diseñar imágenes', 'post carousel story-frame banner flyer thumbnail generate'],
  ['escribir', 'Escribir para redes', 'copy hook cta stories script story ad-angles'],
  [
    'organizar',
    'Planear tu contenido',
    'studio-setup brand studio ideas content-plan event-coverage research trends audit review media-kit',
  ],
  ['editar', 'Editar y unir videos', 'video-edit video-assemble video video-carousel b-roll video-generate'],
  ['cortes', 'Crear transiciones', 'transition whip-pan zoom-transition flash glitch'],
  ['audio', 'Mejorar el sonido', 'clean-voice cut-silences music sfx audio-library'],
  [
    'camara',
    'Mover la cámara y encuadrar',
    'zoom-in zoom-out zoom-soft beat-zoom dolly-zoom shake stabilize reframe reframe-object parallax-3d',
  ],
  ['ritmo', 'Cambiar la velocidad', 'slow-mo speed-up speed-ramp freeze rewind echo'],
  [
    'fondo',
    'Cambiar el fondo y el color',
    'remove-bg replace-bg green-screen blur-bg color-auto color-match look film-look grain color-pop',
  ],
  [
    'destacar',
    'Destacar un detalle',
    'spotlight magnify pixelate track-label callouts sticker neon-outline collage-halftone',
  ],
  [
    'venta',
    'Mostrar productos y datos',
    'price-pop product-card sizes-colors cta-button location before-after compare steps ui-mockup tier-list data-chart glass-widgets',
  ],
  [
    'marca',
    'Dar forma a un programa',
    'chapter-card lower-third progress-bar social-banner logo-sting end-screen',
  ],
  [
    'voz',
    'Poner y traducir subtítulos',
    'captions srt translate-captions captions-classic captions-box captions-pop captions-karaoke captions-impact captions-minimal captions-typewriter captions-neon captions-highlighter captions-bubble captions-behind captions-emoji captions-elegant captions-3d captions-retro captions-handwritten',
  ],
  [
    'titulos',
    'Animar títulos y textos',
    'type animated-text fonts title-hook title-behind name-tag keyword quote stat section countdown poll',
  ],
].map(([id, titulo, lista]) => ({ id, titulo, ids: lista.split(' ') }));

// Las tres demostraciones encadenan efectos de Pixel Pop, uno cada tres segundos.
const primeras = [
  {
    id: 'oferta',
    nombre: 'Una oferta',
    foto: 'cafe',
    original: 'Foto del café frío',
    titulo: 'Anuncia un descuento',
    prepara: 'Una foto de tu producto y los dos precios.',
    pasos: [
      ['Presenta el producto', 'El nombre aparece sobre la foto del café.'],
      ['Muestra el ahorro', 'El precio baja de $15.000 a $12.000 y aparece el descuento.'],
      ['Invita a comprar', 'El mensaje «Pide el tuyo» indica qué hacer después.'],
    ],
    prompt:
      'Con mi foto de [Producto=Café frío], crea un video vertical de 9 segundos con Pixel Pop. Anima el nombre en la parte superior. A los 3 segundos tacha [Precio anterior=$15.000] y muestra [Oferta=$12.000] con el descuento. A los 6 segundos añade un botón que diga «[Invitación=Pide el tuyo]». Mantén el producto visible y exporta el video en MP4.',
  },
  {
    id: 'portada',
    nombre: 'Una portada',
    foto: 'voz',
    original: 'Retrato con audífonos',
    titulo: 'Presenta tu programa',
    prepara: 'Un retrato y el nombre de tu programa.',
    pasos: [
      ['Cambia el fondo', 'El retrato queda en primer plano sobre las luces desenfocadas.'],
      ['Añade el título', 'Las letras pasan por detrás del pelo y dejan la cara libre.'],
      ['Presenta a la persona', 'Su nombre y ocupación aparecen juntos en una etiqueta.'],
    ],
    prompt:
      'Con el retrato adjunto, crea una portada animada vertical de 9 segundos en Pixel Pop. Pon [Fondo=luces desenfocadas] detrás de la persona. A los 3 segundos añade «[Programa=VOZ]» en letras grandes por detrás de su cabeza. A los 6 segundos muestra el nombre [Nombre=Luna] y debajo [Ocupación=Creadora visual]. Exporta el video y guarda el fotograma del segundo 8 como portada.',
  },
  {
    id: 'evento',
    nombre: 'Una invitación',
    foto: 'noche',
    original: 'Foto del público de un concierto',
    titulo: 'Invita a tu evento',
    prepara: 'Una foto del evento, la fecha, la hora y el lugar.',
    pasos: [
      ['Despierta curiosidad', 'La cuenta atrás de tres segundos anuncia que algo va a pasar.'],
      ['Revela el evento', 'El nombre entra en dos líneas con una palabra en verde.'],
      ['Da los detalles', 'El horario y el lugar se leen juntos al final del video.'],
    ],
    prompt:
      'Con la foto adjunta, prepara en Pixel Pop una invitación vertical de 9 segundos para [Evento=Sesión nocturna]. Abre con una cuenta atrás de 3 a 1, anima el nombre en letras blancas y verde lima y en los últimos 3 segundos añade «[Día y hora=Viernes · 21 h]» y «[Lugar=Sala Norte]». Entrega el video en MP4.',
  },
];
if (typeof module !== 'undefined') module.exports = { grupos, primeras };
