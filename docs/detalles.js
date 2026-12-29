// Descripciones adaptadas del manual de Pixel Pop Studio.
const details = {
  'studio-setup':
    'Comprueba el equipo e instala lo que necesitan los plugins. Al final verás qué funciona y qué queda por preparar.',
  brand: 'Define el tono, los colores y las tipografías que Pixel Pop reutilizará en tus piezas.',
  studio: 'Coordina un proyecto desde la primera idea hasta la revisión final. Tú apruebas cada decisión.',
  research:
    'Reúne fuentes sobre tu público, la competencia, las tendencias y las próximas fechas de interés.',
  trends: 'Busca tendencias recientes y fechas relevantes para tu sector y propone cómo aprovecharlas.',
  ideas: 'Guarda las ideas que se te ocurran y te ayuda a decidir cuál vale la pena producir primero.',
  'content-plan':
    'Distribuye tus ideas en un calendario y te ayuda a organizar qué necesitas para producir cada pieza.',
  'event-coverage':
    'Organiza qué grabar y cuándo hacerlo para que puedas publicar antes, durante y después del evento.',
  audit: 'Evalúa una cuenta y propone mejoras concretas ordenadas por importancia.',
  hook: 'Propone frases, imágenes y sonidos para captar la atención en los primeros segundos.',
  story: 'Da forma a tu historia. Conecta el problema con una solución y cierra con una invitación concreta.',
  cta: 'Propone una sola acción para tu público y tres formas de pedirla con la voz de tu marca.',
  copy: 'Redacta títulos, descripciones y etiquetas con el tono de tu marca.',
  script: 'Prepara un guion para grabar con tiempos, texto, encuadres y gráficos.',
  stories: 'Planifica una secuencia de historias conectadas por un objetivo.',
  post: 'Convierte una foto y una frase en una publicación para redes con los colores de tu marca.',
  carousel:
    'Divide un tema en imágenes que se deslizan. Abre con una pregunta, explica una idea por lámina y cierra con una invitación.',
  'story-frame': 'Diseña una historia vertical con el texto lejos de los botones de la aplicación.',
  banner:
    'Crea una portada o anuncio horizontal. Mantiene la información importante a salvo de recortes y fotos de perfil.',
  flyer: 'Reúne el título, la foto, la fecha y el lugar de tu evento en un cartel para compartir o imprimir.',
  thumbnail:
    'Diseña una portada que se lea incluso en pequeño y deja libre la esquina donde YouTube muestra la duración.',
  generate: 'Describe una imagen y elige el formato para calcular el costo antes de encargarla.',
  'ad-angles': 'Explora distintos motivos de compra para probar varias versiones de un anuncio.',
  'media-kit':
    'Presenta tu marca, tu audiencia y tus propuestas de colaboración con datos que puedas respaldar.',
  review: 'Revisa una pieza terminada y ordena las correcciones por importancia.',
  'video-edit':
    'Edita una grabación completa. Ajusta la voz, recorta silencios y propone efectos, títulos y subtítulos en los momentos clave.',
  video: 'Combina varios efectos en un único video y ajusta en qué momento aparece cada uno.',
  'video-generate':
    'Prepara la descripción y la duración de una toma de video para estimar cuánto costaría generarla con IA.',
  'video-assemble': 'Une clips, fotos, voz y gráficos en un video continuo con transiciones.',
  'video-carousel':
    'Convierte tu carrusel en un video con un gesto de deslizar entre imágenes y un indicador de página.',
  'clean-voice': 'Reduce el ruido de fondo y suaviza los sonidos fuertes para que la voz se entienda mejor.',
  'cut-silences':
    'Recorta las pausas largas de una conversación y cambia el encuadre en los cortes para disimular los saltos.',
  music:
    'Pone música de fondo que baja sola cuando hablas y sube en las pausas, con entrada y salida suaves.',
  sfx: 'Coloca sonidos breves en momentos precisos, por ejemplo el disparo de una cámara cuando aparece una foto.',
  'audio-library':
    'Busca sonidos y música en tus carpetas y te ayuda a revisar los créditos y los permisos de uso.',
  'zoom-in': 'Zoom marcado y suave hacia la cara en una palabra clave.',
  'zoom-out': 'Empieza con un detalle y abre el plano hasta mostrar la escena completa.',
  'zoom-soft': 'Acercamiento lento y cinematográfico hacia la cara durante una frase.',
  'beat-zoom': 'Acerca brevemente la imagen con cada golpe de la música.',
  'dolly-zoom': 'Efecto vértigo: la persona queda del mismo tamaño mientras el fondo se estira o se encoge.',
  shake: 'Sacudida de cámara en un golpe o momento fuerte.',
  reframe: 'Convierte un video horizontal en vertical 9:16 siguiendo la cara automáticamente.',
  'reframe-object':
    'Pasa un video horizontal a vertical 9:16 siguiendo un objeto (un producto, un plato, una mascota) en vez de la cara.',
  stabilize:
    'Estabiliza un video grabado a mano: quita el temblor y deja un movimiento suave, con un zoom mínimo para que no se vean bordes.',
  'parallax-3d':
    'Convierte un momento del video (o una foto) en una escena 3D: separa por profundidad lo cercano del fondo y mueve la cámara, como una foto que cobra vida.',
  'slow-mo': 'Pone un tramo en cámara lenta, con movimiento suave y el audio estirado o en silencio.',
  'speed-up': 'Acelera un tramo (x2, x4…) para pasar rápido una parte larga, como un timelapse.',
  'speed-ramp':
    'Cambia la velocidad en un mismo plano. Puedes acelerar la carrera y mostrar el salto a cámara lenta.',
  freeze:
    'Congela la imagen unos segundos y agrega un texto con una flecha dibujada a mano que señala a la persona.',
  rewind: 'Rebobinado: el video se devuelve rápido con look de cinta VHS y repite el tramo.',
  echo: 'Deja una estela de la persona o de un objeto en movimiento: copias que se desvanecen detrás.',
  'color-auto':
    'Corrige automáticamente la exposición y el balance de blancos de un video oscuro, amarillento o azulado.',
  'color-match': 'Usa una imagen de referencia para dar a tu video el mismo tono y ambiente.',
  look: 'Convierte a Rec.709 con tu LUT de cámara y prueba seis estilos de color. Si el video ya está corregido, puedes aplicar solo el estilo.',
  'film-look':
    'Look de película completo: color de cine, halo en las luces, leve vaivén de la imagen, grano, viñeta y barras negras.',
  grain: 'Agrega grano de película para dar textura análoga o de cine.',
  'color-pop':
    'Deja a la persona a color y pone el fondo en blanco y negro durante un tramo, sin pantalla verde.',
  transition: 'Une dos tomas con un fundido, un barrido o un cambio de escala.',
  'whip-pan':
    'Barrido: la imagen sale disparada hacia un lado con desenfoque de movimiento y vuelve a entrar.',
  'zoom-transition':
    'Transición de zoom: la cámara se mete en la imagen hasta el corte y sale abriendo, como atravesando la pantalla.',
  flash: 'Destello blanco (o de color) en un corte o un cambio de idea.',
  glitch: 'Falla digital en un tramo corto: los colores se separan y la imagen salta en franjas.',
  'remove-bg':
    'Quita el fondo y entrega el video con transparencia (.mov ProRes 4444 o .webm) para usar a la persona o el producto en cualquier editor.',
  'replace-bg': 'Recorta a la persona y le pone otro fondo (una foto, un video o un color).',
  'green-screen':
    'Elimina una pantalla verde (o azul) y pone otro fondo: una foto, un video, un color o transparencia.',
  'blur-bg': 'Desenfoca el fondo y deja a la persona nítida, como el modo retrato del celular.',
  sticker:
    'Convierte a la persona o un objeto en sticker: borde blanco, sombra y un pequeño salto hacia adelante.',
  'neon-outline':
    'Dibuja una línea de luz de neón alrededor de la persona o de un objeto y lo sigue cuadro a cuadro.',
  'collage-halftone':
    'Convierte a la persona en un recorte de papel impreso con trama de puntos sobre papel kraft, con borde blanco, papeles rasgados y movimiento stop-motion.',
  spotlight: 'Oscurece todo menos un objeto o una persona, como un reflector que lo sigue.',
  magnify: 'Pone una lupa que agranda un detalle (una costura, una etiqueta, un ingrediente) y lo sigue.',
  pixelate:
    'Pixela o desenfoca algo que no debe verse (un documento, una placa, una pantalla, una cara, un logo) y lo sigue aunque se mueva.',
  'track-label':
    'Pone una etiqueta con un nombre (y un dato corto) unida a un objeto por una línea, y lo sigue cuando se mueve.',
  callouts:
    'Etiquetas con punto y línea que señalan, una por una, las partes o ingredientes de un producto o un plato.',
  'price-pop': 'Tacha el precio anterior y anima las cifras hasta mostrar la oferta.',
  'product-card': 'Presenta el nombre, el precio y los detalles de un producto en una tarjeta que lo señala.',
  'sizes-colors': 'Tarjeta animada con las tallas y los colores disponibles, marcando los agotados.',
  steps: 'Lista numerada de pasos que aparecen y se marcan justo cuando dices cada uno.',
  compare: 'Presenta dos opciones en columnas y muestra sus diferencias una a una.',
  'tier-list': 'Ordena tus favoritos en una tabla animada por niveles de preferencia.',
  'data-chart':
    'Gráfico animado con datos reales (barras, línea o dona) que crece mientras hablas de los resultados.',
  'glass-widgets':
    'Tarjetas de vidrio esmerilado con datos (cifras, progreso, mini gráficos) flotando alrededor de la persona.',
  'ui-mockup':
    'Recrea una conversación o una notificación en pantalla con mensajes que aparecen uno tras otro.',
  'before-after':
    'Antes y después en pantalla dividida con una barra deslizante, usando dos momentos del mismo video o dos fotos o videos tuyos.',
  location:
    'Muestra la ubicación de un negocio: mini mapa ilustrado con ruta y pin, nombre, dirección y horario. El mapa es ilustrativo, no un mapa real.',
  'cta-button': 'Simula un toque sobre un botón de contacto, llamada o enlace dentro del video.',
  'lower-third':
    'Nombre y cargo (o un tema) que entra de lado, con los colores y las fuentes de tu marca, sin tapar la cara.',
  'chapter-card':
    'Tarjeta de capítulo o sección ("01 · El problema") a pantalla completa o como banda sobre el video.',
  'progress-bar':
    'Barra de progreso fina que se llena durante el video (o un tramo), con marcas opcionales por paso.',
  'social-banner':
    'Muestra tus usuarios de redes con una invitación a seguir sin presión (nunca "sígueme para más"), tomados de la configuración de tu marca.',
  'logo-sting':
    'Anima la entrada del logo: a pantalla completa con fondo de color y un brillo, o pequeño en una esquina.',
  'end-screen': 'Cierra el video con tu logo, el nombre de tu cuenta y una acción para el público.',
  'b-roll': 'Intercala imágenes de lo que estás contando mientras la voz sigue sonando.',
  type: 'Combina subtítulos, títulos y palabras destacadas en un mismo video.',
  captions:
    'Subtítulos animados palabra por palabra en uno de los 16 estilos, elegido según tu marca y tu nicho.',
  'title-hook':
    'Título grande al inicio que aparece palabra por palabra, con una palabra clave resaltada en una caja de color, ubicado encima de la cara.',
  'title-behind':
    'Título gigante detrás de la persona, que queda delante del texto (recorte sin pantalla verde).',
  'name-tag': 'Tarjeta de nombre y cargo para videos verticales, con @usuario opcional.',
  stat: 'Una cifra que cuenta hacia arriba en pantalla con su etiqueta, sincronizada con el momento en que se dice.',
  quote: 'Frase destacada con comillas grandes, entrada palabra por palabra y línea de autor.',
  keyword:
    'Una palabra enorme que golpea la pantalla con una sacudida, opcionalmente sobre un color a pantalla completa.',
  section:
    'Separador de sección ("Parte 2", "Paso 3") como etiqueta encima de la cara o como telón a pantalla completa.',
  countdown: 'Cuenta regresiva 3-2-1 con un anillo, o un reloj de oferta (HH:MM:SS) que va bajando.',
  poll: 'Tarjeta tipo encuesta con 2 a 4 opciones que invita a comentar, con porcentajes animados y un toque en una opción, ambos opcionales.',
  'animated-text': 'Anima una frase para que aparezca con un salto, una onda o un efecto de escritura.',
  fonts: 'Compara cómo se ve una misma frase con las fuentes incluidas en Pixel Pop y con las de tu marca.',
  srt: 'Guarda las frases y sus tiempos en un archivo de subtítulos .srt que puedes usar en YouTube o en otro editor.',
  'translate-captions':
    'Traduce los subtítulos respetando los tiempos de la grabación. Puedes integrarlos en el video o guardarlos en un archivo aparte.',
};
if (typeof module !== 'undefined') module.exports = details;
