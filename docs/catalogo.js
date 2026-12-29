// Cada fila es un capítulo de 3 s. Los campos entre corchetes son editables.
// comando | título | instrucción | resultado en pantalla (si es texto)
const projects = [
  [
    'cafe',
    'Un reel para tu café',
    'De una foto a una oferta animada',
    'Café frío',
    `
post|Diseñar un post|Crea un post vertical 4:5 con mi foto de [Producto=Café frío]. Destaca [Detalle=Tres ingredientes y mucho hielo].|CAFÉ FRÍO
carousel|Crear un carrusel|Diseña tres láminas 4:5 sobre [Tema=Café frío]. Presenta el producto, explica [Ingredientes=espresso, avena y canela] y cierra con una oferta.
video-carousel|Convertir fotos en reel|Convierte [Material=las tres láminas de café] en un reel vertical. Pasa cada imagen con un gesto de deslizar.
price-pop|Animar un precio|En mi video muestra [Producto=Café frío]. Tacha [Precio anterior=$15.000] y anima el precio nuevo [Precio nuevo=$12.000]. Añade «[Mensaje=Solo hoy]».
callouts|Señalar ingredientes|Señala en la foto de [Producto=café frío] estos detalles con líneas y etiquetas: [Etiquetas=hielo, avena].
product-card|Mostrar un producto|Sobre mi video, presenta [Producto=Latte frío] en una ficha con [Detalles=doble espresso, leche de avena] y [Precio=$12.000].
steps|Explicar una receta|En el reel de [Producto=café frío] muestra estos pasos en orden: [Pasos=pon hielo, agrega café, vierte la leche].
compare|Comparar dos opciones|Compara en mi video [Opción A=Latte con leche de avena] y [Opción B=Americano con agua y hielo] en dos columnas.
location|Mostrar una dirección|Añade al final del video un mapa con [Local=Café Sol], [Dirección=Calle 8, local 2] y [Horario=8 a 18 h].
ui-mockup|Animar una conversación|Crea un chat animado sobre el anuncio. Pregunta: [Pregunta=¿Te guardo uno?] Respuesta: [Respuesta=¡Sí, con hielo!]
cta-button|Añadir un botón|Cierra el video con un botón de enlace que diga [Texto=Pide tu café] y muestre [Enlace=example.com/cafe].
story-frame|Diseñar una historia|Prepara una historia 9:16 con mi foto y el título [Título=¿Frío o caliente?]. Deja espacio para una encuesta.|¿FRÍO O CALIENTE?
stories|Planear historias|Para [Negocio=una cafetería] organiza tres historias sobre [Tema=la bebida del día]. Termina con una pregunta.|01 · Muestra el hielo~02 · Sirve el café~03 · ¿Con leche?
copy|Escribir la descripción|Escribe una descripción breve para Instagram sobre [Producto=café frío]. Usa un tono [Tono=cercano] y termina invitando a probarlo.|Mucho hielo. Doble café.~¿Te guardamos uno?
cta|Cerrar con una invitación|Dame tres formas de invitar a [Acción=guardar la receta] al final de un reel sobre [Tema=café frío].|Guarda la receta~para tu próximo café.
review|Revisar una publicación|Revisa [Pieza=mi post de café] antes de publicarlo en [Red=Instagram]. Evalúa si se entiende la oferta y sugiere un cambio concreto.|Oferta clara ✓~Sube el contraste~del precio anterior.
`,
  ],
  [
    'voz',
    'Subtítulos con estilo',
    'Una misma frase en 16 estilos',
    'Mi primera entrevista',
    `
type|Combinar títulos y subtítulos|En [Archivo=entrevista.mp4] combina un título inicial «[Título=Tu voz]» y subtítulos con énfasis en las palabras clave.
captions|Subtitular automáticamente|Transcribe [Archivo=entrevista.mp4] y añade subtítulos sincronizados para [Público=personas que ven el reel sin sonido]. Confirma los nombres conmigo.
@captions
fonts|Elegir una tipografía|Enséñame cómo queda «[Texto=Tu voz]» en [Fuentes=Anton, Inter y Caveat] para elegir una fuente de títulos.
srt|Exportar subtítulos|Crea un archivo SRT en [Idioma=español] de [Archivo=entrevista.mp4] con los tiempos de cada frase.|00:00:00 → 00:00:03~Tu voz importa
translate-captions|Traducir subtítulos|Traduce los subtítulos de [Archivo=entrevista.mp4] a [Idioma=inglés]. Mantén los tiempos y deja el audio original.
name-tag|Presentar a alguien|Al aparecer en [Archivo=entrevista.mp4] muestra [Nombre=Luna] y debajo [Ocupación=Creadora visual].
title-behind|Poner el título detrás|Coloca «[Título=VOZ]» detrás de la persona al inicio de [Archivo=entrevista.mp4].
quote|Resaltar una cita|En mi entrevista muestra la frase «[Frase=Tu voz importa]» con la firma de [Autor=Luna] y destaca la última palabra.
keyword|Destacar una palabra|En el video destaca «[Palabra=CREA]» al decirla con letras grandes en [Color=verde lima].
poll|Simular una encuesta|En mi video muestra la pregunta «[Pregunta=¿Cómo grabas?]» con dos opciones: [Opciones=Con móvil, Con cámara].
`,
  ],
  [
    'pasos',
    'Lanza tus tenis',
    'Del concepto a la campaña',
    'Colección de tenis',
    `
studio-setup|Preparar el estudio|Revisa la instalación para [Objetivo=editar videos y crear imágenes]. Haz la prueba local y explícame qué falta. Omite la generación de pago.|Motor de video ✓~Tipografías ✓~Prueba local ✓
brand|Definir tu identidad|Crea un perfil para [Marca=Salto], una marca de [Sector=tenis urbanos]. Usa [Estilo=azul eléctrico y lima, tono directo]. Pregunta por lo que falte.|SALTO~Azul + lima~Voz directa
studio|Crear una campaña|Guíame desde la idea hasta la publicación de [Producto=tenis Salto] en [Canal=Instagram]. Usa mi foto y muéstrame cada decisión.|Idea → Foto → Anuncio~SALTO
research|Investigar al público|Investiga con fuentes qué preguntas hace [Audiencia=gente que camina a diario] antes de comprar [Producto=tenis]. Separa hipótesis de datos.|Guía de búsqueda~¿Pesan mucho?~¿Cómo elijo talla?
trends|Buscar tendencias|Busca formatos recientes en [Red=Instagram] para [Sector=calzado urbano]. Incluye fechas y enlaces. Sugiere una prueba con mi material.|Idea para probar~Un par de tenis~Tres looks
ideas|Guardar ideas|Guarda la idea «[Idea=Tres looks con un par de tenis]» para [Canal=Reels] y ordénala según su esfuerzo y utilidad.|Banco de ideas~3 looks · 1 par~Una sola sesión
content-plan|Planear la semana|Crea un calendario de [Frecuencia=tres publicaciones] para [Objetivo=lanzar los tenis Salto]. Reparte formatos y objetivos.|Lun · Anticipo~Mié · Detalles~Vie · Lanzamiento
ad-angles|Probar enfoques de anuncio|Propón dos ángulos de anuncio para [Producto=tenis urbanos] dirigidos a [Público=jóvenes que se mueven a pie].|A · Combina tu look~B · Recorre tu ciudad
hook|Escribir el inicio|Dame tres primeras frases para un reel sobre [Tema=combinar un par de tenis] que despierten [Emoción=curiosidad].|¿Un solo par~para toda la semana?
story|Contar una historia|Estructura un carrusel de [Tema=tres looks con los mismos tenis]. Abre con la duda y cierra con una elección.|¿Qué me pongo?~Un par, tres looks~¿Cuál eliges?
script|Preparar un guion|Guion de [Duración=15 segundos] para [Tema=presentar los tenis Salto]. Separa tomas, locución y texto en pantalla.|0 s · Ata los cordones~5 s · Sal a la calle~10 s · Enseña el look
generate|Presupuestar una imagen|Estima el costo de una imagen [Formato=4:5] de [Escena=tenis lima sobre azul] a 1K. Solo muestra el presupuesto. Espera mi aprobación antes de gastar.|GPT Image 2 · 1K~Estimación · USD 0,01~Sin generar
video-generate|Presupuestar un clip|Prepara una toma de [Duración=8 segundos] de [Escena=tenis girando] para un video vertical. Calcula el costo y espera mi aprobación sin generar nada.|Veo 3.1 Fast · 8 s~Estimación sin verificar~USD 0,50 · Sin generar
banner|Crear un banner|Diseña un banner horizontal para [Marca=Salto] con mi foto y el mensaje «[Texto=Muévete a tu ritmo]».|MUÉVETE A TU RITMO
thumbnail|Hacer una miniatura|Crea una miniatura de YouTube 16:9 con mi foto y «[Título=¿Solo un par?]». Destaca [Detalle=la suela].|¿SOLO UN PAR?
sizes-colors|Enseñar las tallas|En el video de [Producto=tenis Salto] muestra [Tallas=38, 39, 40, 41] y [Colores=negro y lima]. Marca [Agotada=39] como agotada.
tier-list|Ordenar favoritos|En mi reel ordena estas opciones por preferencia: [Lista=negro en S, lima en A, blanco en B]. Título: [Título=Mis favoritos].
data-chart|Animar cifras|Traza barras en mi video para [Indicador=pedidos por mes] con estos datos: [Datos=Ene 12, Feb 23, Mar 38].
glass-widgets|Mostrar métricas|Añade dos tarjetas translúcidas al video con [Métrica=38 pedidos] y una meta alcanzada del [Porcentaje=76%].
stat|Animar un número|En el video anima de cero a [Cifra=38] con el rótulo «[Etiqueta=pedidos este mes]».
audit|Analizar una cuenta|Analiza [Fuente=las capturas de mi perfil] para mejorar [Objetivo=las consultas sobre tallas]. Señala qué datos faltan.|Perfil de ejemplo~Falta la guía de tallas~Fíjala en el perfil.
media-kit|Armar un dossier|Prepara una presentación de [Nombre=Salto] para [Destinatario=tiendas locales]. Usa solo mis cifras verificadas y enumera opciones de colaboración.|SALTO × TIENDAS~Fotos de producto~Reel de lanzamiento
`,
  ],
  [
    'skate',
    'Un clip de skate',
    'Cámara, ritmo y velocidad',
    'Salto en el parque',
    `
video|Combinar efectos|En mi clip de [Escena=skate] combina un acercamiento y un destello sobre [Momento=el salto].
zoom-in|Acercar la cámara|Acércate a [Sujeto=la tabla] en [Momento=el despegue] para destacar el truco.
zoom-out|Abrir el plano|Empieza cerca de [Detalle=la tabla] y abre el plano para revelar [Escena=todo el salto].
zoom-soft|Crear un zoom suave|Acércate poco a poco a [Sujeto=la persona] durante [Duración=tres segundos].
beat-zoom|Seguir el ritmo|En mi video marca los golpes de [Audio=la pista adjunta] con pequeños acercamientos de [Intensidad=10%].
shake|Vibrar con el impacto|Añade una vibración breve al [Momento=aterrizar] con intensidad [Fuerza=media].
reframe|Adaptar a vertical|Convierte [Archivo=salto horizontal.mp4] a vertical siguiendo a [Sujeto=la persona del centro].
reframe-object|Seguir un objeto|Reencuadra mi video en vertical manteniendo [Objeto=la tabla] en [Posición=el centro].
stabilize|Estabilizar una toma|Suaviza el movimiento de [Archivo=parque.mp4] sin perder de vista [Sujeto=al patinador].
slow-mo|Usar cámara lenta|Reduce a [Velocidad=la mitad] la velocidad de [Momento=la parte más alta del salto].
speed-up|Acelerar un tramo|Acelera [Momento=la aproximación a la rampa] a [Velocidad=doble velocidad].
speed-ramp|Variar la velocidad|En [Escena=el salto] acelera la entrada, ralentiza [Momento=el punto más alto] y vuelve al ritmo normal.
freeze|Congelar la imagen|Congela [Momento=el salto en el aire] durante [Duración=un segundo] con una etiqueta que diga «[Texto=¡Aquí!]».
rewind|Rebobinar la acción|Reproduce al revés [Escena=el salto] durante [Duración=los últimos dos segundos] con efecto de cinta.
echo|Dejar una estela|Deja una estela de [Cantidad=tres siluetas] detrás de [Sujeto=la persona en movimiento].
transition|Unir dos planos|Une [Toma A=el salto] y [Toma B=los tenis] con una transición [Tipo=de fundido].
whip-pan|Cambiar con un barrido|Une [Planos=el salto y los tenis] con un barrido rápido hacia [Dirección=la derecha].
zoom-transition|Entrar al siguiente plano|Pasa de [Origen=la tabla] a [Destino=los tenis] con un zoom rápido en el corte.
flash|Crear un destello|Añade un destello [Color=blanco] en [Momento=el cambio de toma].
glitch|Crear interferencias|En [Momento=el cambio de plano] aplica una interferencia digital [Intensidad=breve y marcada].
`,
  ],
  [
    'camara',
    'Retratos de estudio',
    'Recortes, fondos y color',
    'Sesión de retratos',
    `
before-after|Comparar antes y después|Muestra en pantalla dividida [Antes=mi retrato original] y [Después=la versión con fondo lima].
remove-bg|Quitar el fondo|Recorta [Sujeto=a la modelo] en mi video y exporta [Formato=una versión con transparencia].
replace-bg|Cambiar el fondo|Reemplaza el fondo de [Archivo=retrato.mp4] por [Fondo=verde lima]. Cuida los bordes del pelo.
green-screen|Eliminar la pantalla verde|Quita la pantalla [Color=verde] de mi toma y coloca detrás [Fondo=una foto de concierto].
blur-bg|Desenfocar el entorno|Mantén nítida a [Sujeto=la modelo] y desenfoca el fondo con intensidad [Nivel=alta].
sticker|Crear una pegatina|Haz que [Sujeto=la modelo] parezca una pegatina con borde [Color=blanco].
neon-outline|Perfilar con neón|Dibuja un contorno de neón [Color=lima] alrededor de [Sujeto=la modelo].
collage-halftone|Hacer un collage|Convierte el retrato en un recorte de revista con trama de puntos. Titúlalo «[Título=En foco]».
spotlight|Iluminar un detalle|Resalta [Detalle=la cara de la modelo] y oscurece el resto del encuadre.
magnify|Ampliar un detalle|Añade una lupa sobre [Objeto=el lente de la cámara] con la etiqueta [Texto=Óptica].
pixelate|Ocultar una zona|Oculta con pixelado [Zona=los ojos] durante [Intervalo=toda la toma]. Revisa el primer y último fotograma.
track-label|Seguir con una etiqueta|Añade la etiqueta «[Texto=Lente]» y haz que siga [Objeto=el objetivo de la cámara] durante la toma.
dolly-zoom|Cambiar la perspectiva|Aplica un efecto de vértigo a [Sujeto=la modelo] durante [Duración=tres segundos], manteniendo su tamaño.
parallax-3d|Dar profundidad a una foto|Separa [Sujeto=el retrato] del fondo y crea un movimiento de cámara hacia [Dirección=la derecha].
color-auto|Corregir iluminación|Corrige luz y balance de blancos en [Archivo=retrato.mp4]. Mantén [Prioridad=tonos de piel naturales].
color-match|Igualar dos tomas|Ajusta [Toma=el retrato] al color de [Referencia=mi foto de referencia cálida] sin cambiar su encuadre.
look|Aplicar un estilo de color|Dale a [Archivo=retrato.mp4] un acabado [Estilo=vintage].
film-look|Dar aspecto de cine|Transforma [Archivo=retrato.mp4] con barras de cine y [Acabado=color cinematográfico].
grain|Añadir grano|Añade grano [Intensidad=visible] a [Archivo=retrato.mp4] para darle textura analógica.
color-pop|Aislar el color|Deja [Sujeto=a la modelo] en color y lleva el fondo a blanco y negro en [Archivo=retrato.mp4].
`,
  ],
  [
    'noche',
    'Después del concierto',
    'Del cartel al video resumen',
    'Sesión nocturna',
    `
event-coverage|Planear la cobertura|Arma un plan de fotos y video antes, durante y después de [Evento=una sesión de DJ]. Entrega [Resultado=un reel resumen].|Antes · Cabina vacía~Durante · Público~Cierre · Aplausos
flyer|Diseñar un cartel|Crea un cartel 4:5 con mi foto de [Evento=Sesión nocturna], [Fecha=viernes a las 21 h], en [Lugar=Sala Norte].|SESIÓN NOCTURNA
video-edit|Editar un video completo|Edita [Archivo=concierto.mp4] para [Red=Reels]. Limpia el audio, corta pausas y añade un título.
video-assemble|Montar varios clips|Combina [Material=la cabina, el público y el cierre] en un resumen de [Duración=15 segundos] en vertical.
title-hook|Abrir con un título|Abre mi reel con «[Título=Una noche única]». Resalta [Palabra=única].
countdown|Crear una cuenta atrás|Añade una cuenta atrás desde [Número=3] antes de [Momento=la entrada de la DJ].
chapter-card|Separar capítulos|Presenta el capítulo [Número=01] con el título «[Título=La cabina]» en pantalla completa.
lower-third|Identificar al invitado|En la parte inferior de mi video muestra [Nombre=DJ Sol] y [Descripción=Artista invitada].
section|Introducir un bloque|Señala el inicio de [Título=El público] en mi reel como [Bloque=Parte 2].
b-roll|Insertar planos de apoyo|Mientras se habla de [Tema=los preparativos], intercala [Planos=mis tomas de la cámara y la cabina]. Usa solo mis archivos.
clean-voice|Limpiar la voz|Reduce [Ruido=el ruido de fondo] en [Archivo=entrevista.mp4]. Iguala el volumen de la voz.
cut-silences|Cortar silencios|Recorta pausas de más de [Pausa=0,6 segundos] en [Archivo=entrevista.mp4]. Conserva una respiración natural.
audio-library|Buscar sonidos|Busca en [Biblioteca=mis archivos locales] un sonido de [Efecto=obturador] y muéstrame su licencia antes de usarlo.|Biblioteca local~Efecto · Obturador~shutter.wav
music|Poner música|Acompaña [Archivo=concierto.mp4] con [Pista=mi instrumental original]. Baja el volumen cuando alguien hable.
sfx|Sincronizar sonidos|Añade un sonido [Efecto=de obturador] cuando [Momento=aparezca la foto].
animated-text|Animar una frase|Anima «[Frase=Sube el volumen]» en el centro del video con efecto [Estilo=de rebote].
progress-bar|Mostrar el progreso|Añade una barra de avance [Color=lima] en [Zona=la parte superior] del reel.
social-banner|Mostrar tus redes|Invita a seguir a [Cuenta=@sesion.nocturna] en [Red=Instagram] al final del reel.
logo-sting|Animar un logo|Haz aparecer [Marca=el logo de Pixel Pop] en el centro con una entrada [Estilo=elástica].
end-screen|Cerrar el video|Crea una pantalla final con «[Mensaje=¿Repetimos?]» y la invitación «[Acción=Guarda esta sesión]».
`,
  ],
];

const styles = {
  classic: 'Clásicos|Resalta cada palabra con el color de tu marca.',
  box: 'En caja|Encierra la palabra activa en un rectángulo de color.',
  pop: 'Con rebote|Haz que cada palabra aparezca con un salto.',
  karaoke: 'Karaoke|Colorea la frase siguiendo el ritmo de la voz.',
  impact: 'De impacto|Destaca una o dos palabras gigantes por bloque.',
  minimal: 'Minimalistas|Usa letras finas y movimientos discretos.',
  typewriter: 'Máquina de escribir|Escribe letra a letra con un cursor.',
  neon: 'De neón|Ilumina las palabras sobre un fondo oscuro.',
  highlighter: 'Con marcador|Desliza un trazo de color bajo cada palabra.',
  bubble: 'En burbuja|Coloca la frase dentro de un globo de chat.',
  behind: 'Detrás de la persona|Pasa letras enormes detrás de la persona.',
  emoji: 'Con emojis|Añade un emoji animado en la palabra clave.',
  elegant: 'Elegantes|Resalta la palabra activa en cursiva dorada.',
  '3d': 'En 3D|Da volumen e inclinación a cada palabra.',
  retro: 'Retro|Usa letras pixeladas con cambios de color.',
  handwritten: 'A mano|Subraya las palabras con un trazo manuscrito.',
};

const families = {
  Studio:
    'studio-setup brand studio research trends ideas content-plan event-coverage audit hook story cta copy script stories post carousel story-frame banner flyer thumbnail generate ad-angles media-kit review'.split(
      ' ',
    ),
  Type: 'type captions title-hook title-behind name-tag stat quote keyword section countdown poll animated-text fonts srt translate-captions'.split(
    ' ',
  ),
};
const seconds = 3;
const courses = projects.map(([key, title, description, example, raw]) => {
  const subtitles = Object.entries(styles).map(([code, pair]) => {
    const [label, detail] = pair.split('|');
    return (
      'captions-' +
      code +
      '|Subtítulos · ' +
      label +
      '|Subtitula [Archivo=entrevista.mp4] en [Idioma=español]. ' +
      detail +
      '|' +
      detail
    );
  });
  const items = raw
    .trim()
    .replace('@captions', subtitles.join('\n'))
    .split('\n')
    .map((row, i) => {
      const [id, name, prompt, sample] = row.split('|');
      const family = families.Studio.includes(id)
        ? 'Studio'
        : families.Type.includes(id) || id.startsWith('captions-')
          ? 'Type'
          : 'Video';
      return { id, name, prompt, sample, family, key, start: i * seconds };
    });
  return { key, title, description, example, items };
});
if (typeof module !== 'undefined') module.exports = { courses, seconds };
