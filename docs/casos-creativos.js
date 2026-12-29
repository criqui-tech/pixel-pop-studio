// Cada variante contiene su etiqueta seguida por los valores de los campos en orden.
// Los cambios de plantilla conservan los datos del video y permiten otros usos.
const casosCreativos = {
  post: {
    uso: 'Convierte una foto del café en un anuncio para Instagram.',
    fijate: 'El título queda en la esquina inferior. Así se lee el nombre y se ve el vaso entero.',
    variantes: [
      ['Panadería', 'pan de masa madre', 'Recién horneado cada mañana'],
      ['Taller de cerámica', 'tazas de barro', 'Cada pieza se pinta a mano'],
    ],
    plantilla:
      'Con mi foto de [Producto=Café frío], crea una publicación vertical para Instagram (4:5). Pon el nombre en grande y debajo «[Detalle=Tres ingredientes y mucho hielo]». Deja el producto a la vista.',
  },
  carousel: {
    uso: 'Explica qué lleva el café y presenta la oferta en tres imágenes que se deslizan.',
    fijate:
      'La primera imagen presenta la bebida, la segunda muestra los ingredientes y la última invita a pedirla.',
    variantes: [
      ['Desayuno', 'Tostada de la casa', 'pan de semillas, aguacate y huevo'],
      ['Heladería', 'Helado tropical', 'mango, coco y pulpa de maracuyá'],
    ],
    plantilla:
      'Diseña tres imágenes verticales (4:5) para deslizar en Instagram. Presenta «[Tema=Café frío]» en la primera. En la segunda, muestra qué lleva ([Ingredientes=espresso, avena y canela]). Cierra con una oferta. Pregúntame el precio si falta.',
  },
  'story-frame': {
    uso: 'Pide a tus seguidores que elijan cómo prefieren el café.',
    fijate: 'La pregunta va arriba. Al publicar en Instagram, añade la encuesta en el espacio libre.',
    variantes: [
      ['Tienda de ropa', '¿Azul o verde?'],
      ['Clases de baile', '¿Salsa o bachata?'],
    ],
    plantilla:
      'Prepara una imagen vertical para una historia de Instagram (9:16). Usa mi foto y el título «[Título=¿Frío o caliente?]». Deja espacio para añadir una encuesta al publicar.',
  },
  stories: {
    uso: 'Decide qué grabar para mostrar la bebida del día en tres historias.',
    fijate:
      'Usa la lista al grabar. Empieza con el hielo, sirve el café y termina preguntando si lo quieren con leche.',
    variantes: [
      ['Florería', 'una florería', 'cómo armamos un ramo de cumpleaños'],
      ['Gimnasio', 'un gimnasio', 'la primera clase de baile'],
    ],
  },
  copy: {
    uso: 'Escribe un texto corto para acompañar la foto de la bebida.',
    fijate: '«Mucho hielo. Doble café.» describe la bebida. La pregunta final invita a hacer un pedido.',
    variantes: [
      ['Nuevo sabor', 'helado de pistacho', 'divertido'],
      ['Menú de temporada', 'risotto de setas', 'cálido y elegante'],
    ],
  },
  cta: {
    uso: 'Invita a guardar la receta al terminar el video del café.',
    fijate: '«Guarda la receta» dice qué hacer. «Para tu próximo café» da una razón para hacerlo.',
    variantes: [
      ['Conseguir reservas', 'reservar una mesa', 'el menú del domingo'],
      ['Recibir comentarios', 'comentar su color favorito', 'la nueva colección de esmaltes'],
    ],
  },
  review: {
    uso: 'Comprueba si el descuento se entiende antes de publicar el anuncio.',
    fijate:
      'La revisión propone que el precio anterior se distinga mejor del fondo. Prueba a leerlo en tu teléfono.',
    variantes: [
      ['Curso en oferta', 'mi anuncio del curso de acuarela', 'Facebook'],
      ['Dos por uno', 'mi cartel de dos pizzas por el precio de una', 'WhatsApp'],
    ],
    plantilla:
      'Revisa [Pieza=mi post de café] para [Red=Instagram]. Dime qué oferta entiendes a primera vista y sugiere un cambio concreto para que se lea mejor en un teléfono.',
  },

  type: {
    uso: 'Presenta el tema de la entrevista y muestra lo que dice la invitada.',
    fijate:
      'El título «Tu voz» aparece arriba de la frase. Los dos tamaños ayudan a distinguir el tema de lo que se dice.',
    variantes: [
      ['Receta paso a paso', 'receta-pan.mp4', 'Tu primer pan'],
      ['Video de viaje', 'paseo-por-lima.mp4', 'Un día en Lima'],
    ],
  },
  captions: {
    uso: 'Haz que se entienda una entrevista aunque el público tenga el sonido apagado.',
    fijate:
      'La frase de muestra cambia de color palabra por palabra. En tu video revisa los nombres al leerlos.',
    variantes: [
      ['Clase grabada', 'clase-de-dibujo.mp4', 'estudiantes que repasan la lección'],
      ['Reseña de producto', 'prueba-del-microfono.mp4', 'quienes comparan productos desde el celular'],
    ],
  },
  'captions-classic': {
    uso: 'Haz que la frase de Luna se lea sobre zonas claras y oscuras del retrato.',
    fijate: 'El borde oscuro separa las letras blancas del fondo. El color señala dónde va la lectura.',
    variantes: [
      ['Entrevista en la calle', 'entrevista-en-la-plaza.mp4', 'español'],
      ['Reseña al aire libre', 'prueba-de-bicicleta.mp4', 'español'],
    ],
    plantilla:
      'Subtitula [Archivo=entrevista.mp4] en [Idioma=español]. Usa letras blancas con borde oscuro y resalta cada palabra con el color de mi marca al decirla.',
  },
  'captions-box': {
    uso: 'Guía la lectura de la entrevista una palabra a la vez.',
    fijate: 'El recuadro morado cambia de palabra. Úsalo para que se pueda seguir una explicación rápida.',
    variantes: [
      ['Pasos de una receta', 'como-preparar-sushi.mp4', 'español'],
      ['Curso de inglés', 'verbos-en-ingles.mp4', 'inglés'],
    ],
  },
  'captions-pop': {
    uso: 'Dale un ritmo juguetón a una frase breve de la invitada.',
    fijate: 'Las palabras aparecen con un pequeño salto. Prueba este efecto en una frase corta de sorpresa.',
    variantes: [
      ['Abrir un regalo', 'sorpresa-de-cumpleanos.mp4', 'español'],
      ['Truco de magia', 'truco-de-cartas.mp4', 'español'],
    ],
  },
  'captions-karaoke': {
    uso: 'Ayuda a que el público repita la frase de la entrevista al mismo ritmo.',
    fijate:
      'El color avanza por «Tu voz importa». Puedes seguir la frase completa y saber cuándo decir cada palabra.',
    variantes: [
      ['Practicar pronunciación', 'saludos-en-frances.mp4', 'francés'],
      ['Leer un cuento', 'lectura-en-voz-alta.mp4', 'español'],
    ],
  },
  'captions-impact': {
    uso: 'Haz que el mensaje de la invitada se distinga incluso en una pantalla pequeña.',
    fijate:
      'Las letras ocupan casi todo el ancho. Reserva el espacio debajo del rostro para que se vean bien.',
    variantes: [
      ['Anuncio de rebajas', 'ultimo-dia-de-oferta.mp4', 'español'],
      ['Reto deportivo', 'reto-de-sentadillas.mp4', 'español'],
    ],
  },
  'captions-minimal': {
    uso: 'Deja que se vean los gestos de Luna mientras se lee su frase.',
    fijate:
      'El texto ocupa una sola línea fina. Comprueba que se lea al tamaño de la pantalla de tu celular.',
    variantes: [
      ['Paseo por un museo', 'visita-a-la-galeria.mp4', 'español'],
      ['Recorrido de una casa', 'recorrido-del-apartamento.mp4', 'español'],
    ],
  },
  'captions-typewriter': {
    uso: 'Presenta las palabras de la entrevista como una nota que alguien escribe.',
    fijate: 'El cursor avanza letra a letra. Deja tiempo al final para leer la frase completa.',
    variantes: [
      ['Diario de viaje', 'primer-dia-en-quito.mp4', 'español'],
      ['Reto de adivinanzas', 'primera-pista.mp4', 'español'],
    ],
  },
  'captions-neon': {
    uso: 'Haz que la frase brille sobre el fondo oscuro de la entrevista.',
    fijate:
      'El azul y el rosa iluminan las letras. Coloca el texto sobre una zona oscura para conservar ese brillo.',
    variantes: [
      ['Fiesta nocturna', 'invitacion-a-la-fiesta.mp4', 'español'],
      ['Partida en directo', 'jugada-final.mp4', 'español'],
    ],
  },
  'captions-highlighter': {
    uso: 'Señala la palabra importante de la entrevista como en unos apuntes.',
    fijate: 'El trazo de color pasa por detrás del texto. Úsalo para que destaque un término nuevo.',
    variantes: [
      ['Repaso de historia', 'fechas-de-la-leccion.mp4', 'español'],
      ['Consejo de estudio', 'como-hacer-un-resumen.mp4', 'español'],
    ],
  },
  'captions-bubble': {
    uso: 'Dale a la respuesta de Luna el aspecto de un mensaje de chat.',
    fijate:
      'El globo blanco agrupa la frase y la separa de la ropa de la invitada. Funciona bien con respuestas cortas.',
    variantes: [
      ['Preguntas de clientes', 'cuanto-tarda-el-envio.mp4', 'español'],
      ['Consejo entre amigos', 'consejo-para-la-cita.mp4', 'español'],
    ],
  },
  'captions-behind': {
    uso: 'Coloca la frase detrás de Luna sin taparle el rostro.',
    fijate: 'El cabello queda delante de las letras. Deja aire sobre la cabeza al grabar para que se lean.',
    variantes: [
      ['Presentación de artista', 'conoce-a-la-ilustradora.mp4', 'español'],
      ['Clase de baile', 'bienvenida-al-estudio.mp4', 'español'],
    ],
  },
  'captions-emoji': {
    uso: 'Acompaña una palabra de la entrevista con un gesto visual.',
    fijate:
      'Una llama aparece sobre la frase. Usa un solo símbolo para que se entienda qué palabra quieres reforzar.',
    variantes: [
      ['Probar un plato picante', 'reto-de-salsa-picante.mp4', 'español'],
      ['Celebrar un logro', 'llegamos-a-la-meta.mp4', 'español'],
    ],
  },
  'captions-elegant': {
    uso: 'Dale a la frase de Luna el aspecto de una cita de revista.',
    fijate: 'La palabra que se está diciendo se inclina y cambia de color. Pruébalo en una frase pausada.',
    variantes: [
      ['Boda', 'votos-de-boda.mp4', 'español'],
      ['Presentación de joyas', 'historia-del-anillo.mp4', 'español'],
    ],
  },
  'captions-3d': {
    uso: 'Haz que las palabras de la invitada parezcan salir de la pantalla.',
    fijate:
      'Las sombras y la inclinación dan volumen a las letras. Usa frases breves para dejar sitio al efecto.',
    variantes: [
      ['Reto de patinaje', 'truco-en-la-rampa.mp4', 'español'],
      ['Anuncio de torneo', 'final-del-torneo.mp4', 'español'],
    ],
  },
  'captions-retro': {
    uso: 'Convierte la frase de la entrevista en un texto de videojuego antiguo.',
    fijate:
      'Las letras tienen bordes escalonados y cambian de color. Quedan bien al presentar un juego o un recuerdo.',
    variantes: [
      ['Reseña de consolas', 'mi-primera-consola.mp4', 'español'],
      ['Recuerdos de infancia', 'juegos-del-recreo.mp4', 'español'],
    ],
  },
  'captions-handwritten': {
    uso: 'Haz que la respuesta de Luna parezca una nota escrita a mano.',
    fijate: 'Las letras imitan la escritura de un cuaderno. Prueba este estilo en un consejo personal.',
    variantes: [
      ['Cuaderno de dibujo', 'boceto-del-dia.mp4', 'español'],
      ['Carta de agradecimiento', 'gracias-por-acompanarme.mp4', 'español'],
    ],
  },
  fonts: {
    uso: 'Compara tres estilos de letra antes de elegir el título de la entrevista.',
    fijate: 'Lee «Tu voz» en tres versiones. Elige la que siga siendo clara al alejar el teléfono.',
    variantes: [
      ['Menú de cafetería', 'Café del día', 'Inter y Caveat'],
      ['Cartel de concierto', 'Última función', 'Anton e Inter'],
    ],
  },
  srt: {
    uso: 'Guarda el texto de la entrevista para subirlo por separado a YouTube.',
    fijate:
      'Los dos tiempos marcan cuándo aparece y desaparece la frase. El archivo .srt reúne todas esas líneas.',
    variantes: [
      ['Curso para YouTube', 'español', 'curso-de-fotografia.mp4'],
      ['Conferencia en inglés', 'inglés', 'charla-en-ingles.mp4'],
    ],
  },
  'translate-captions': {
    uso: 'Haz que quienes leen en inglés puedan entender la entrevista en español.',
    fijate:
      '«Tu voz importa» aparece como «Your voice matters». Compara el tiempo de lectura de las dos frases.',
    variantes: [
      ['Viajeros de Brasil', 'guia-de-bogota.mp4', 'portugués'],
      ['Clase en francés', 'curso-en-frances.mp4', 'español'],
    ],
  },
  'name-tag': {
    uso: 'Presenta a Luna y su trabajo en cuanto aparece en la entrevista.',
    fijate:
      'La tarjeta muestra primero el nombre y debajo la ocupación. Usa un cargo corto para que se lea de un vistazo.',
    variantes: [
      ['Programa de cocina', 'receta.mp4', 'Mateo', 'Panadero'],
      ['Visita al taller', 'taller.mp4', 'Valeria', 'Ceramista'],
    ],
    plantilla:
      'Al aparecer la persona en [Archivo=entrevista.mp4], muestra una tarjeta con su nombre «[Nombre=Luna]» y debajo «[Ocupación=Creadora visual]». Colócala sin tapar su cara.',
  },
  'title-behind': {
    uso: 'Abre la entrevista con una palabra grande detrás del retrato.',
    fijate: 'El pelo de Luna cubre parte de «VOZ». Elige un título corto para que se reconozca de inmediato.',
    variantes: [
      ['Perfil de atleta', 'META', 'carrera.mp4'],
      ['Clase de pintura', 'COLOR', 'pintura.mp4'],
    ],
  },
  quote: {
    uso: 'Guarda una frase de la entrevista junto al nombre de quien la dijo.',
    fijate:
      'Las comillas separan la cita del resto del video. Debajo va la firma y al final destaca «importa».',
    variantes: [
      ['Entrevista a una artista', 'Todo empieza con un boceto', 'Clara'],
      ['Consejo de un entrenador', 'Cada paso cuenta', 'Luis'],
    ],
  },
  keyword: {
    uso: 'Haz que se recuerde una sola idea del video de Luna.',
    fijate: '«CREA» llena la parte inferior del retrato. El verde lima separa la palabra del fondo oscuro.',
    variantes: [
      ['Clase de dibujo', 'DIBUJA', 'amarillo'],
      ['Pausa de relajación', 'RESPIRA', 'azul claro'],
    ],
  },
  poll: {
    uso: 'Pregunta si tus seguidores graban con el celular o con una cámara.',
    fijate: 'La tarjeta muestra dos opciones. Es parte del video, así que pide que respondan en comentarios.',
    variantes: [
      ['Elegir una receta', '¿Qué cocinamos mañana?', 'Pasta, Pizza'],
      ['Horario de clase', '¿Cuándo entrenas?', 'Por la mañana, Por la noche'],
    ],
  },

  'studio-setup': {
    uso: 'Comprueba que tu computadora esté lista para crear el anuncio de tenis.',
    fijate:
      'Las marcas de la lista son de ejemplo. En tu diagnóstico, revisa el motor, las letras y la prueba local.',
    variantes: [
      ['Mi primer video', 'recortar una entrevista y añadir subtítulos'],
      ['Imágenes para mi tienda', 'crear un catálogo de fotos y un cartel de ofertas'],
    ],
  },
  brand: {
    uso: 'Haz que todos los anuncios de Salto usen los mismos colores y tono de voz.',
    fijate:
      'El azul y el lima de la lista se repiten en la foto. Usa esos colores en los siguientes anuncios.',
    variantes: [
      ['Cafetería', 'Miga', 'café de especialidad', 'marrón y crema, tono cercano'],
      ['Papelería', 'Trazo', 'cuadernos artesanales', 'coral y azul marino, tono alegre'],
    ],
  },
  studio: {
    uso: 'Organiza el lanzamiento de los tenis Salto aunque sea tu primera campaña.',
    fijate: 'La ruta va de la idea a la foto y de la foto al anuncio. Revisa cada paso antes de seguir.',
    variantes: [
      ['Venta de postres', 'galletas de temporada', 'Instagram'],
      ['Curso de cerámica', 'un taller para principiantes', 'Facebook'],
    ],
    plantilla:
      'Guíame para anunciar [Producto=tenis Salto] en [Canal=Instagram] con mi foto. Primero propón una idea, después diseña la pieza y por último escribe el texto. Pide mi aprobación en cada paso.',
  },
  research: {
    uso: 'Descubre qué dudas conviene resolver antes de vender un par de tenis.',
    fijate:
      'El peso y la talla son preguntas para investigar. Busca respuestas en fuentes reales antes de publicar.',
    variantes: [
      ['Café para casa', 'gente que prepara café en casa', 'un molino manual'],
      ['Regalo artesanal', 'gente que busca regalos de cumpleaños', 'joyas hechas a mano'],
    ],
    plantilla:
      'Mi público es [Audiencia=gente que camina a diario]. Investiga qué dudas suele tener antes de comprar [Producto=tenis]. Cita las fuentes y distingue los datos de las suposiciones.',
  },
  trends: {
    uso: 'Encuentra una idea actual para mostrar varias formas de usar los mismos tenis.',
    fijate:
      'La propuesta combina un par con tres conjuntos. Revisa fechas y fuentes antes de llamarla tendencia.',
    variantes: [
      ['Pastelería', 'TikTok', 'pasteles decorados'],
      ['Decoración', 'Pinterest', 'decoración de espacios pequeños'],
    ],
  },
  ideas: {
    uso: 'Guarda una idea para mostrar los tenis en tres conjuntos diferentes.',
    fijate:
      'La ficha propone grabar los tres conjuntos en una sola sesión. Úsala para preparar la ropa antes de grabar.',
    variantes: [
      ['Receta rápida', 'Tres desayunos con avena en cinco minutos', 'TikTok'],
      ['Cambio de ambiente', 'Un balcón antes y después de poner plantas', 'Instagram'],
    ],
  },
  'content-plan': {
    uso: 'Reparte los anuncios de los tenis durante la semana del lanzamiento.',
    fijate: 'El lunes crea curiosidad, el miércoles muestra detalles y el viernes presenta el producto.',
    variantes: [
      ['Abrir una tienda', 'cinco publicaciones esta semana', 'dar a conocer una nueva librería'],
      [
        'Llenar un taller',
        'dos publicaciones por semana durante un mes',
        'conseguir reservas para un taller de velas',
      ],
    ],
  },
  'ad-angles': {
    uso: 'Prueba dos razones distintas para comprar los mismos tenis.',
    fijate:
      'Un anuncio habla de combinar ropa y otro de recorrer la ciudad. Elige qué beneficio quieres contar primero.',
    variantes: [
      ['Almuerzos', 'menús para llevar', 'personas que almuerzan en la oficina'],
      ['Mochilas', 'mochilas impermeables', 'estudiantes que van en bicicleta'],
    ],
    plantilla:
      'Propón dos anuncios de [Producto=tenis urbanos] para [Público=jóvenes que se mueven a pie]. En cada uno destaca una razón de compra distinta y escribe un título corto.',
  },
  hook: {
    uso: 'Consigue que alguien quiera ver cómo combinar los tenis toda la semana.',
    fijate:
      '«¿Un solo par para toda la semana?» abre una duda. Muestra la primera combinación justo después.',
    variantes: [
      ['Cocina con sobras', 'hacer una cena con el arroz de ayer', 'sorpresa'],
      ['Primer viaje', 'planear un viaje con amigos', 'entusiasmo'],
    ],
    plantilla:
      'Voy a grabar un video corto sobre [Tema=combinar un par de tenis]. Escribe tres posibles frases de inicio que despierten [Emoción=curiosidad].',
  },
  story: {
    uso: 'Convierte tres fotos de ropa en una historia que invita a elegir.',
    fijate: 'El ejemplo empieza con «¿Qué me pongo?». Después enseña tres opciones y pide elegir una.',
    variantes: [
      ['Peinados', 'tres peinados con una sola cinta'],
      ['Decoración de mesa', 'dos formas de decorar una mesa con flores'],
    ],
    plantilla:
      'Organiza una serie de imágenes para deslizar sobre [Tema=tres looks con los mismos tenis]. Abre con una duda, presenta una opción por imagen y termina pidiendo elegir una.',
  },
  script: {
    uso: 'Decide qué grabar en cada parte de un anuncio de tenis de 15 segundos.',
    fijate:
      'Cada cinco segundos cambia la acción. Graba por separado los cordones, la salida y el conjunto completo.',
    variantes: [
      ['Receta de verano', '30 segundos', 'enseñar a preparar limonada de coco'],
      ['Invitación a una feria', '10 segundos', 'invitar a la feria del barrio'],
    ],
    plantilla:
      'Escribe un guion de [Duración=15 segundos] para [Tema=presentar los tenis Salto]. Divide el tiempo en partes y dime qué grabar, qué decir y qué texto poner en cada una.',
  },
  generate: {
    uso: 'Calcula cuánto podría costar crear una imagen de los tenis con IA.',
    fijate:
      'El importe es orientativo. La foto de fondo es material de práctica y la solicitud queda sin enviar.',
    variantes: [
      ['Portada de video', '16:9', 'una cámara sobre una mesa de madera'],
      ['Historia de producto', '9:16', 'una botella de perfume con flores de lavanda'],
    ],
  },
  banner: {
    uso: 'Usa una foto de los tenis como portada horizontal para tu tienda.',
    fijate:
      'La frase corta va a la izquierda y el tenis a la derecha. Comprueba que se vean ambos al recortar la portada.',
    variantes: [
      ['Portada de panadería', 'Miga', 'Pan fresco cada mañana'],
      ['Escuela de baile', 'Compás', 'Tu primera clase de salsa'],
    ],
    plantilla:
      'Diseña una portada horizontal para [Marca=Salto] con mi foto y el mensaje «[Texto=Muévete a tu ritmo]». Deja la frase a un lado y el motivo principal de la foto al otro.',
  },
  thumbnail: {
    uso: 'Haz una portada de YouTube que deje clara la pregunta del video sobre tenis.',
    fijate:
      '«¿Solo un par?» cabe en la esquina. Mira la imagen en pequeño y comprueba que se lea la pregunta.',
    variantes: [
      ['Consejo de fotografía', '¿Móvil o cámara?', 'los dos equipos'],
      ['Receta de pan', '¿Sin horno?', 'el pan recién cortado'],
    ],
  },
  stat: {
    uso: 'Muestra cuántos pedidos recibió la tienda de tenis este mes.',
    fijate: 'El número sube hasta 38. El texto de abajo aclara qué se contó y en qué período.',
    variantes: [
      ['Curso en línea', '120', 'estudiantes inscritos este año'],
      ['Mercado local', '24', 'puestos este sábado'],
    ],
    plantilla:
      'En mi video, muestra un número que suba de cero a [Cifra=38]. Incluye debajo el texto «[Etiqueta=pedidos este mes]» para explicar la cifra.',
  },
  audit: {
    uso: 'Ayuda a quienes visitan tu perfil a saber qué talla de tenis pedir.',
    fijate:
      'El ejemplo detecta que falta una guía de tallas. La propuesta es dejarla fija y visible en el perfil.',
    variantes: [
      ['Tomar reservas', 'las capturas del perfil de mi restaurante', 'la forma de reservar una mesa'],
      [
        'Mostrar envíos',
        'la biografía y las historias destacadas de mi tienda',
        'la información sobre tiempos de entrega',
      ],
    ],
  },
  'media-kit': {
    uso: 'Presenta tu marca de tenis a tiendas que podrían colaborar contigo.',
    fijate:
      'La propuesta ofrece fotos de producto y un video de lanzamiento. Explica a la tienda qué recibiría.',
    variantes: [
      ['Creadora de recetas', 'Cocina con Eva', 'marcas de utensilios de cocina'],
      ['Fotógrafo de viajes', 'Ruta Sur', 'hoteles de la región'],
    ],
  },

  'event-coverage': {
    uso: 'Planifica qué grabar para resumir una sesión de DJ en un video corto.',
    fijate:
      'De la cabina vacía a los aplausos, la lista te recuerda qué imágenes necesitas para contar la noche.',
    variantes: [
      ['Feria artesanal', 'una feria artesanal', 'un resumen en cinco fotos para Instagram'],
      ['Carrera del barrio', 'una carrera de cinco kilómetros', 'un video vertical de 30 segundos'],
    ],
  },
  flyer: {
    uso: 'Anuncia una fiesta con una sola imagen que incluya fecha, hora y lugar.',
    fijate:
      'Primero se lee «Sesión nocturna». Debajo aparecen los datos que el público necesita para asistir.',
    variantes: [
      ['Taller de flores', 'Ramos de primavera', 'sábado a las 10 h', 'Casa Jardín'],
      ['Cine al aire libre', 'Noche de cine', 'domingo a las 19 h', 'Parque Central'],
    ],
    plantilla:
      'Usa mi foto para crear un cartel vertical (4:5) con el título «[Evento=Sesión nocturna]». Añade la fecha y hora «[Fecha=viernes a las 21 h]» y el lugar «[Lugar=Sala Norte]» con letras fáciles de leer.',
  },
  'title-hook': {
    uso: 'Da la bienvenida al público con un título sobre la primera toma del concierto.',
    fijate: '«Única» aparece sobre un fondo de color. Elige la palabra que quieras que la gente recuerde.',
    variantes: [
      ['Video de comida', 'La receta secreta', 'secreta'],
      ['Resumen de viaje', 'Un viaje inolvidable', 'inolvidable'],
    ],
    plantilla:
      'Pon «[Título=Una noche única]» al inicio de mi video. Resalta la palabra «[Palabra=única]» con un fondo de color.',
  },
  countdown: {
    uso: 'Crea expectativa justo antes de que aparezca la DJ.',
    fijate: 'La cuenta comienza en tres. Haz coincidir el final con el instante en que empieza la actuación.',
    variantes: [
      ['Sorpresa de cumpleaños', '5', 'la llegada del pastel'],
      ['Estreno de colección', '3', 'la presentación de la primera prenda'],
    ],
  },
  section: {
    uso: 'Avisa cuándo el video pasa de la cabina de la DJ a las personas que bailan.',
    fijate: '«Parte 2» da el orden y «El público» anuncia el tema. Usa la misma estructura en cada parte.',
    variantes: [
      ['Receta', 'La mezcla', 'Paso 2'],
      ['Visita a una ciudad', 'El mercado', 'Parada 3'],
    ],
    plantilla:
      'Al empezar una nueva parte de mi video, muestra el título «[Título=El público]» acompañado de «[Bloque=Parte 2]». Deja tiempo para leer ambos.',
  },
  'animated-text': {
    uso: 'Invita a subir el volumen en medio del video del concierto.',
    fijate:
      '«Sube el volumen» entra con un rebote. Haz que aparezca justo antes del momento que conviene escuchar.',
    variantes: [
      ['Invitación a un estreno', 'Mañana a las ocho', 'de máquina de escribir'],
      ['Saludo de vacaciones', 'Hola, verano', 'de onda'],
    ],
  },
};

if (typeof module !== 'undefined') module.exports = casosCreativos;
