// Los valores de cada caso siguen el orden de los campos editables de catalogo.js.
const casosVideo = {
  'video-carousel': {
    uso: 'Aprovecha las fotos de tu menú para publicar un video sin grabar nada nuevo.',
    fijate: 'Un dedo pasa de una lámina a otra. Los puntos de abajo indican cuántas quedan.',
    variantes: [
      ['Viaje', 'cinco fotos de mi viaje en orden cronológico'],
      ['Portafolio', 'las imágenes de mis tres últimos trabajos de cerámica'],
    ],
  },
  'price-pop': {
    uso: 'Enseña cuánto ahorra quien pida el café de hoy.',
    fijate: 'El precio baja de $15.000 a $12.000 y el sello señala el 20 % de descuento.',
    variantes: [
      ['Peluquería', 'Corte y peinado', '$50.000', '$40.000', 'Reserva este martes'],
      ['Taller', 'Clase de acuarela', '$80.000', '$60.000', 'Inscripción anticipada'],
    ],
  },
  callouts: {
    uso: 'Explica qué lleva el café sin tapar el vaso con una lista.',
    fijate: 'Sigue las líneas desde las palabras «Hielo» y «Avena» hasta los puntos del vaso.',
    variantes: [
      ['Mochila', 'la mochila abierta', 'bolsillo para portátil, cierre interior'],
      ['Planta', 'la orquídea', 'brote nuevo, raíces sanas'],
    ],
  },
  'product-card': {
    uso: 'Responde en una sola imagen qué bebida es, qué lleva y cuánto cuesta.',
    fijate: 'Una línea une el vaso con una tarjeta que reúne el nombre, dos ingredientes y el precio.',
    variantes: [
      ['Artesanía', 'Taza de barro', 'capacidad de 300 ml, asa de madera', '$35.000'],
      ['Ropa', 'Camisa Brisa', 'cuello redondo, talla M', '$85.000'],
    ],
  },
  steps: {
    uso: 'Ayuda a que cualquiera prepare el café en el orden correcto.',
    fijate: 'Los números indican qué va primero. Cada acción queda en una línea corta.',
    variantes: [
      ['Jardinería', 'trasplante de albahaca', 'llena la maceta, planta el brote, riega'],
      ['Manualidad', 'una tarjeta de regalo', 'dobla el papel, escribe el mensaje, pega el lazo'],
    ],
  },
  compare: {
    uso: 'Ayuda a elegir entre dos cafés al mostrar qué cambia en cada receta.',
    fijate: 'Las columnas ponen los ingredientes a la misma altura para comparar las dos bebidas.',
    variantes: [
      ['Clases', 'clase grupal de 45 minutos', 'clase individual de 60 minutos'],
      ['Envíos', 'retiro gratis en tienda', 'entrega a domicilio por $5.000'],
    ],
  },
  location: {
    uso: 'Indica a dónde ir y a qué hora encontrar abierta la cafetería.',
    fijate: 'Debajo del mapa ilustrativo se leen Calle 8, local 2 y el horario de 8 a 18 h.',
    variantes: [
      ['Feria', 'Feria del Parque', 'Plaza Central, puesto 14', 'sábado de 9 a 16 h'],
      ['Taller', 'Taller Rueda', 'Avenida 5, local 3', 'lunes a viernes de 8 a 17 h'],
    ],
  },
  'ui-mockup': {
    uso: 'Muestra cómo sería pedir un café por mensaje.',
    fijate:
      'Primero aparece la pregunta y después la respuesta en otra burbuja. Es una conversación de ejemplo.',
    variantes: [
      ['Reservas', '¿Tienen mesa para cuatro?', 'Sí, a las ocho. ¿Te la reservamos?'],
      ['Tutorías', '¿Qué debo llevar a clase?', 'Solo tu cuaderno y un lápiz.'],
    ],
  },
  'cta-button': {
    uso: 'Termina el anuncio indicando dónde hacer el pedido.',
    fijate: 'El botón imita un toque. Para recibir pedidos, coloca también el enlace real en tu publicación.',
    variantes: [
      ['Concierto', 'Consigue tu entrada', 'example.com/entradas'],
      ['Recetario', 'Descarga el recetario', 'example.com/recetas'],
    ],
  },
  'video-generate': {
    uso: 'Calcula cuánto costaría mostrar unos tenis girando antes de encargar el video.',
    fijate:
      'La tarjeta muestra una estimación para ocho segundos. La foto ilustra la idea y el pedido queda pendiente.',
    variantes: [
      ['Naturaleza', '5 segundos', 'un bosque al amanecer con niebla entre los árboles'],
      ['Repostería', '8 segundos', 'chocolate cayendo sobre una torta vista de cerca'],
    ],
  },
  'sizes-colors': {
    uso: 'Evita consultas por tallas agotadas al mostrar los tenis disponibles.',
    fijate: 'Entre las tallas del 38 al 41, la 39 aparece tachada. Los círculos representan los colores.',
    variantes: [
      ['Camisetas', 'camisetas de algodón', 'S, M, L, XL', 'blanco y azul', 'M'],
      ['Anillos', 'anillos de acero', '12, 14, 16, 18', 'dorado y plateado', '16'],
    ],
  },
  'tier-list': {
    uso: 'Ordena los colores de los tenis según tus favoritos para abrir un debate.',
    fijate: 'El negro queda arriba, en S. El lima ocupa la fila A y el blanco, la B.',
    variantes: [
      ['Sabores', 'mango en S, fresa en A, coco en B', 'Mis helados de verano'],
      ['Excursión', 'lago en S, mirador en A, bosque en B', 'Paseos del domingo'],
    ],
  },
  'data-chart': {
    uso: 'Explica cómo crecieron los pedidos de tenis en tres meses.',
    fijate: 'Cada barra corresponde a un mes. La de marzo es la más alta, con 38 pedidos.',
    variantes: [
      ['Club de lectura', 'libros leídos por mes', 'abril 4, mayo 6, junio 9'],
      ['Ciclismo', 'kilómetros por día', 'lunes 12, miércoles 20, viernes 18'],
    ],
  },
  'glass-widgets': {
    uso: 'Cuenta cuántos pedidos llevas y qué parte de la meta ya cumpliste.',
    fijate:
      'Una tarjeta muestra 38 pedidos. La barra de la otra indica que ya se alcanzó el 76 % de la meta.',
    variantes: [
      ['Evento', '90 entradas vendidas', '90%'],
      ['Lectura', '6 libros leídos', '50%'],
    ],
  },
  video: {
    uso: 'Haz que el salto destaque al combinar dos efectos en el mismo instante.',
    fijate: 'El plano se acerca y un destello breve marca el momento de mayor atención.',
    variantes: [
      ['Cocina', 'repostería', 'el corte de la primera porción'],
      ['Baile', 'salsa', 'el giro de la pareja'],
    ],
  },
  'zoom-in': {
    uso: 'Acerca el salto para que se aprecie la posición de los pies.',
    fijate: 'La tabla y los pies ocupan más espacio en pantalla justo después de empezar el clip.',
    variantes: [
      ['Magia', 'las manos', 'el instante en que desaparece la moneda'],
      ['Fútbol', 'los pies', 'el momento del regate'],
    ],
  },
  'zoom-out': {
    uso: 'Crea sorpresa al enseñar primero la tabla y después la altura del salto.',
    fijate: 'Al abrirse el plano aparecen más cielo, la rampa y el espacio entre la tabla y el suelo.',
    variantes: [
      ['Arte', 'una pincelada azul', 'el mural completo'],
      ['Inmobiliaria', 'la ventana del salón', 'la sala y la terraza'],
    ],
  },
  'zoom-soft': {
    uso: 'Da movimiento a una foto de skate sin cambiar de imagen.',
    fijate: 'La figura crece poco a poco y se ve cada vez menos del fondo.',
    variantes: [
      ['Entrevista', 'la invitada', 'los cuatro segundos de su frase final'],
      ['Receta', 'la textura del pan', 'dos segundos'],
    ],
  },
  'beat-zoom': {
    uso: 'Haz que el encuadre del patinador siga el pulso de la música.',
    fijate: 'Mira el borde de la tabla. Da pequeños saltos de tamaño a intervalos regulares.',
    variantes: [
      ['Rutina', 'mis palmas grabadas', '6%'],
      ['Pasarela', 'mi pista de percusión', '12%'],
    ],
  },
  shake: {
    uso: 'Transmite el golpe de la tabla contra el suelo con una sacudida breve.',
    fijate: 'El patinador y el fondo tiemblan juntos y luego la imagen recupera la estabilidad.',
    variantes: [
      ['Deporte', 'golpear el balón', 'suave'],
      ['Suspenso', 'cerrar la puerta de golpe', 'fuerte'],
    ],
  },
  reframe: {
    uso: 'Adapta una toma ancha al teléfono sin perder al protagonista.',
    fijate:
      'El rótulo «Sigue el rostro» explica qué parte de la persona sirve de guía para el recorte vertical.',
    variantes: [
      ['Entrevista', 'charla.mp4', 'la invitada de la derecha'],
      ['Escenario', 'ensayo.mp4', 'la bailarina del vestido rojo'],
    ],
  },
  'reframe-object': {
    uso: 'Mantén la tabla dentro del video vertical para explicar el truco.',
    fijate: 'La indicación «Sigue la tabla» señala qué objeto debe permanecer visible durante el movimiento.',
    variantes: [
      ['Cocina', 'el plato terminado', 'el centro'],
      ['Mascotas', 'la pelota amarilla', 'la mitad inferior'],
    ],
  },
  stabilize: {
    uso: 'Suaviza el temblor de una toma grabada a mano en el parque.',
    fijate: 'Compara las primeras sacudidas con el recorrido más suave de la segunda mitad.',
    variantes: [
      ['Viaje', 'paseo.mp4', 'el faro'],
      ['Desfile', 'pasarela.mp4', 'a la modelo'],
    ],
  },
  'slow-mo': {
    uso: 'Da tiempo a ver cómo se coloca la tabla en el aire.',
    fijate: 'El indicador × 0,5 representa la mitad de la velocidad normal. La foto se mueve más despacio.',
    variantes: [
      ['Repostería', 'un cuarto', 'la caída del azúcar sobre el pastel'],
      ['Mascotas', 'la mitad', 'la toma del perro atrapando el disco'],
    ],
  },
  'speed-up': {
    uso: 'Acorta el recorrido hasta la rampa para llegar antes al salto.',
    fijate:
      'El indicador × 2 ilustra el doble de velocidad. En tu video, diez segundos pasarían a durar cinco.',
    variantes: [
      ['Pintura', 'la aplicación de la primera capa', 'cuatro veces su velocidad normal'],
      ['Viaje', 'el trayecto hasta el mirador', 'triple velocidad'],
    ],
  },
  'speed-ramp': {
    uso: 'Pasa rápido por la preparación y detente en el punto clave del salto.',
    fijate:
      'Lee la secuencia de izquierda a derecha. Empieza al doble, baja a la mitad y vuelve al ritmo normal.',
    variantes: [
      ['Cerámica', 'el proceso de moldear una taza', 'la formación del borde'],
      ['Natación', 'el inicio de la carrera', 'el salto al agua'],
    ],
  },
  freeze: {
    uso: 'Señala el instante del salto en que hay que mirar la tabla.',
    fijate: 'El movimiento se detiene y la flecha junto a «¡Aquí!» indica el detalle que debes mirar.',
    variantes: [
      ['Tutorial', 'el paso de doblar la tela', 'dos segundos', 'Dobla por aquí'],
      ['Partido', 'la llegada del balón a la red', 'un segundo', '¡Gol!'],
    ],
  },
  rewind: {
    uso: 'Vuelve atrás para que el público pueda revisar el salto.',
    fijate: 'Las líneas horizontales de una cinta antigua acompañan el movimiento de regreso.',
    variantes: [
      ['Magia', 'el truco de cartas', 'los tres segundos finales'],
      ['Pintura', 'el trazo de la firma', 'el último segundo'],
    ],
  },
  echo: {
    uso: 'Dibuja el recorrido del patinador con varias siluetas.',
    fijate: 'Las copias transparentes de la tabla y el cuerpo dejan una huella de movimiento.',
    variantes: [
      ['Danza', 'cuatro siluetas', 'la bailarina durante el giro'],
      ['Tenis', 'dos copias', 'la raqueta al sacar'],
    ],
  },
  transition: {
    uso: 'Conecta el salto con los tenis del anuncio sin un corte brusco.',
    fijate: 'Durante un instante se ven las dos imágenes juntas. El salto se desvanece y quedan los tenis.',
    variantes: [
      ['Viaje', 'el tren en marcha', 'la llegada a la estación', 'de fundido suave'],
      ['Receta', 'la masa cruda', 'el pan horneado', 'de barrido lateral'],
    ],
  },
  'whip-pan': {
    uso: 'Pasa del patinador al producto con la sensación de girar la cámara.',
    fijate: 'Una ráfaga horizontal borra los detalles del salto por un instante y deja ver los tenis.',
    variantes: [
      ['Tour de casa', 'la sala y el balcón', 'la izquierda'],
      ['Gastronomía', 'la cocina y la mesa servida', 'la derecha'],
    ],
  },
  'zoom-transition': {
    uso: 'Conecta la tabla y los tenis haciendo que la cámara parezca atravesar la imagen.',
    fijate: 'El salto se agranda justo antes del cambio. El siguiente plano se abre sobre los tenis.',
    variantes: [
      ['Cafetería', 'la taza', 'la espuma del café'],
      ['Turismo', 'mi mapa de viaje', 'la plaza del pueblo'],
    ],
  },
  flash: {
    uso: 'Presenta los tenis con un cambio de plano que parece el disparo de una cámara.',
    fijate: 'La pantalla se ilumina brevemente entre el patinador y el producto.',
    variantes: [
      ['Moda', 'dorado', 'el cambio de vestido'],
      ['Fotografía', 'blanco', 'el instante en que aparece cada retrato'],
    ],
  },
  glitch: {
    uso: 'Usa una falla de imagen intencional para anunciar el cambio de escena.',
    fijate: 'Busca las franjas de color que se desplazan un instante antes de ver los tenis.',
    variantes: [
      ['Programa en vivo', 'la aparición del nombre del canal', 'muy corta y suave'],
      ['Torneo', 'la presentación del equipo ganador', 'intensa de medio segundo'],
    ],
  },
  'before-after': {
    uso: 'Enseña cómo cambia un retrato al sustituir el fondo.',
    fijate: 'La línea divide dos versiones de la misma foto. Al desplazarse, descubre el fondo lima.',
    variantes: [
      ['Restauración', 'la silla desgastada', 'la misma silla recién pintada'],
      ['Peinado', 'el cabello antes del corte', 'el peinado terminado'],
    ],
  },
  'remove-bg': {
    uso: 'Separa a la modelo para reutilizar su silueta en otro diseño.',
    fijate: 'El fondo oscuro de la muestra permite revisar el recorte alrededor del pelo y los audífonos.',
    variantes: [
      ['Catálogo', 'el bolso rojo', 'un archivo con fondo transparente'],
      ['Presentación', 'a la persona que habla', 'un video con transparencia para poner sobre diapositivas'],
    ],
  },
  'replace-bg': {
    uso: 'Haz que un retrato combine con el color de tu marca.',
    fijate: 'El fondo se vuelve verde lima. Revisa cómo quedan los rizos y el borde de los audífonos.',
    variantes: [
      ['Perfil profesional', 'presentacion.mp4', 'gris claro'],
      ['Viajes', 'guia.mp4', 'mi foto del puerto al atardecer'],
    ],
  },
  'green-screen': {
    uso: 'Coloca a la modelo en un concierto usando otra imagen como fondo.',
    fijate: 'La simulación empieza en verde y pasa a las luces del concierto detrás de la modelo.',
    variantes: [
      ['Noticias', 'verde', 'mi mapa de la ciudad'],
      ['Cuento', 'azul', 'la ilustración del bosque que adjunté'],
    ],
  },
  'blur-bg': {
    uso: 'Disimula un fondo lleno de gente para dirigir la atención a la modelo.',
    fijate:
      'Los lentes y el cabello conservan sus bordes mientras las luces del fondo se vuelven manchas suaves.',
    variantes: [
      ['Entrevista', 'la presentadora', 'media'],
      ['Artesanía', 'la ceramista', 'baja'],
    ],
  },
  sticker: {
    uso: 'Convierte un retrato en una pegatina para decorar una historia.',
    fijate: 'El borde blanco sigue el contorno de los rizos y separa a la modelo del fondo morado.',
    variantes: [
      ['Mascota', 'mi perro', 'amarillo'],
      ['Panadería', 'el pan de chocolate', 'crema'],
    ],
  },
  'neon-outline': {
    uso: 'Destaca la silueta de la modelo con una línea luminosa.',
    fijate: 'El resplandor verde sigue la forma del cabello y los hombros.',
    variantes: [
      ['Concierto', 'azul eléctrico', 'la cantante'],
      ['Ciclismo', 'naranja', 'la bicicleta'],
    ],
  },
  'collage-halftone': {
    uso: 'Da a tu retrato el aspecto de una portada hecha con recortes de revista.',
    fijate: 'Mira los puntos impresos sobre la cara, el borde de papel blanco y el título «En foco».',
    variantes: [
      ['Portada musical', 'Sesión en vivo'],
      ['Equipo creativo', 'Conoce a la ilustradora'],
    ],
  },
  spotlight: {
    uso: 'Guía la mirada hacia la cara de la modelo como si encendieras un reflector.',
    fijate: 'Compara la luz sobre el rostro con la oscuridad que lo rodea.',
    variantes: [
      ['Presentación', 'la cifra de ventas de marzo'],
      ['Tutorial', 'el botón de encendido de la cámara'],
    ],
  },
  magnify: {
    uso: 'Muestra un detalle pequeño de la cámara sin perder de vista el conjunto.',
    fijate: 'El círculo de la lupa amplía una parte del lente y conserva la cámara alrededor.',
    variantes: [
      ['Costura', 'la unión de las mangas', 'Doble costura'],
      ['Receta', 'las burbujas de la masa', 'Ya fermentó'],
    ],
  },
  pixelate: {
    uso: 'Cubre los ojos en una toma que vas a compartir.',
    fijate:
      'Una franja borrosa cubre los ojos. Antes de publicar, revisa que cubra la zona durante toda la toma.',
    variantes: [
      ['Automóvil', 'la matrícula', 'todo el recorrido'],
      ['Demostración', 'el correo de la cuenta', 'los primeros cinco segundos'],
    ],
  },
  'track-label': {
    uso: 'Identifica el lente aunque la cámara cambie de posición en el video.',
    fijate: 'El punto y la palabra «Lente» se desplazan juntos con la cámara.',
    variantes: [
      ['Deporte', 'Capitana', 'a la jugadora con el número 7'],
      ['Tecnología', 'Puerto de carga', 'el conector del teléfono'],
    ],
  },
  'dolly-zoom': {
    uso: 'Da sensación de sorpresa en un retrato al cambiar la profundidad del fondo.',
    fijate: 'Observa cómo cambia la escala del fondo en relación con el rostro.',
    variantes: [
      ['Escena de misterio', 'la protagonista frente a la puerta', 'dos segundos'],
      ['Anuncio', 'la caja de regalo', 'un segundo y medio'],
    ],
  },
  'parallax-3d': {
    uso: 'Da profundidad a una sola foto de la modelo.',
    fijate: 'El retrato y las luces del fondo se desplazan a velocidades distintas, como dos capas de papel.',
    variantes: [
      ['Paisaje', 'el árbol más cercano', 'la izquierda'],
      ['Catálogo', 'la botella en primer plano', 'la derecha'],
    ],
  },
  'color-auto': {
    uso: 'Ilumina un retrato oscuro sin perder el color natural de la piel.',
    fijate: 'En esta muestra se aclaran la cara y los hombros. Revisa los tonos de piel al ajustar tu toma.',
    variantes: [
      ['Comida', 'plato.mp4', 'el color real de los ingredientes'],
      ['Boda', 'ceremonia.mp4', 'el detalle del vestido blanco'],
    ],
  },
  'color-match': {
    uso: 'Haz que dos tomas de una misma sesión compartan un tono cálido.',
    fijate: 'El tono más cálido del retrato ilustra el color que se quiere copiar de la referencia.',
    variantes: [
      ['Viaje', 'mi toma del puerto', 'la foto de la puesta de sol'],
      ['Tienda', 'el clip de las camisetas', 'la foto del catálogo de verano'],
    ],
  },
  look: {
    uso: 'Convierte un retrato actual en una imagen con aire de otra época.',
    fijate: 'El acabado antiguo suaviza los colores y reduce la intensidad del verde de las gafas.',
    variantes: [
      ['Invierno', 'montana.mp4', 'Glaciar al 60 % sobre el video ya corregido a Rec.709'],
      ['Documental', 'archivo.mp4', 'Plata al 100 % sobre el video ya corregido a Rec.709'],
    ],
  },
  'film-look': {
    uso: 'Usa el retrato como inicio de un avance de película.',
    fijate:
      'Las franjas negras recortan la imagen arriba y abajo. Mira el contraste entre las luces y las sombras.',
    variantes: [
      ['Cortometraje', 'calle.mp4', 'tonos fríos en las sombras'],
      ['Recuerdos', 'vacaciones.mp4', 'un tono cálido de verano'],
    ],
  },
  grain: {
    uso: 'Imita la textura de una película antigua en un retrato digital.',
    fijate: 'Busca los puntitos que cambian sobre la piel y en las zonas oscuras de la camiseta.',
    variantes: [
      ['Boda', 'muy fino', 'baile.mp4'],
      ['Diario de viaje', 'marcado', 'estacion.mp4'],
    ],
  },
  'color-pop': {
    uso: 'Separa a la modelo de su entorno dejando el color solo en ella.',
    fijate: 'Las gafas siguen verdes mientras el fondo pierde el color.',
    variantes: [
      ['Producto', 'la mochila amarilla', 'campamento.mp4'],
      ['Carrera', 'a la corredora del dorsal 12', 'meta.mp4'],
    ],
  },
  'video-edit': {
    uso: 'Prepara un resumen del concierto para compartir en redes.',
    fijate:
      'El ejemplo enseña la apertura del video. La imagen se acerca y aparece el título «Sesión nocturna».',
    variantes: [
      ['Entrevista', 'preguntas.mp4', 'YouTube Shorts'],
      ['Cocina', 'receta.mp4', 'TikTok'],
    ],
  },
  'video-assemble': {
    uso: 'Une imágenes sueltas para contar cómo fue la noche del concierto.',
    fijate: 'El montaje de muestra alterna la fiesta, una cámara y un retrato en pocos segundos.',
    variantes: [
      ['Boda', 'la llegada, los anillos y el primer baile', '30 segundos'],
      ['Restaurante', 'la cocina, el emplatado y la mesa servida', '12 segundos'],
    ],
  },
  'chapter-card': {
    uso: 'Señala dónde empieza la parte del concierto dedicada a la cabina.',
    fijate: 'La tarjeta ocupa toda la pantalla. El número 01 indica el orden y «La cabina» anticipa el tema.',
    variantes: [
      ['Curso de dibujo', '02', 'Luces y sombras'],
      ['Viaje', '03', 'Un día en el mercado'],
    ],
  },
  'lower-third': {
    uso: 'Presenta a la artista invitada mientras sigue sonando el concierto.',
    fijate: 'El nombre y el papel de DJ Sol aparecen en la parte baja para dejar visible su cara.',
    variantes: [
      ['Entrevista', 'Lina Torres', 'Arquitecta'],
      ['Taller', 'Joel Ríos', 'Profesor de cerámica'],
    ],
  },
  'b-roll': {
    uso: 'Ilustra los preparativos del evento mientras cuentas la historia.',
    fijate: 'La imagen del concierto da paso a una cámara y un retrato. Son tomas que acompañan el relato.',
    variantes: [
      ['Panadería', 'cómo crece la masa', 'mis primeros planos del pan antes y después de hornear'],
      ['Turismo', 'la llegada al pueblo', 'mis videos de la estación y la plaza'],
    ],
  },
  'clean-voice': {
    uso: 'Ayuda a entender las palabras de una entrevista grabada en un lugar ruidoso.',
    fijate:
      'Las barras ilustran el sonido y el ruido de muestra disminuye. El clip no contiene una entrevista real.',
    variantes: [
      ['Podcast', 'el zumbido del ventilador', 'episodio.mp4'],
      ['Clase', 'el ruido constante del proyector', 'leccion.mp4'],
    ],
  },
  'cut-silences': {
    uso: 'Acorta los huecos entre respuestas para dar ritmo a una entrevista.',
    fijate: 'El tramo plano entre las barras de sonido representa la pausa que se va a recortar.',
    variantes: [
      ['Tutorial', 'un segundo', 'tutorial.mp4'],
      ['Testimonio', 'dos segundos', 'testimonio.mp4'],
    ],
  },
  'audio-library': {
    uso: 'Encuentra en tus carpetas un sonido de cámara para acompañar una foto.',
    fijate:
      'La tarjeta identifica el archivo de ejemplo, shutter.wav. Comprueba el permiso de uso antes de incluirlo.',
    variantes: [
      ['Cocina', 'mi carpeta de grabaciones', 'agua hirviendo'],
      ['Viaje', 'mi biblioteca de ambientes', 'olas en la orilla'],
    ],
  },
  music: {
    uso: 'Pon una base musical a las imágenes del concierto.',
    fijate: 'Activa el sonido para escuchar la pista original. Las barras ilustran el ritmo de la música.',
    variantes: [
      ['Entrevista', 'conversacion.mp4', 'mi grabación de guitarra suave'],
      ['Deporte', 'carrera.mp4', 'la pista de percusión que adjunté'],
    ],
  },
  sfx: {
    uso: 'Haz coincidir el sonido de una cámara con la aparición de una foto.',
    fijate: 'Con el sonido activado, escucha el clic justo cuando la imagen se ilumina.',
    variantes: [
      ['Receta', 'de campanilla', 'termine el temporizador'],
      ['Mensaje', 'de notificación', 'aparezca la respuesta en el chat'],
    ],
  },
  'progress-bar': {
    uso: 'Indica cuánto falta para terminar el resumen del concierto.',
    fijate: 'La barra verde avanza por arriba y pasa por dos marcas que dividen el recorrido.',
    variantes: [
      ['Ejercicio', 'naranja', 'la parte inferior'],
      ['Clase rápida', 'azul', 'la parte superior'],
    ],
  },
  'social-banner': {
    uso: 'Enseña dónde seguir la próxima sesión de la DJ.',
    fijate: 'La etiqueta reúne el símbolo de Instagram, la cuenta y una invitación a seguirla.',
    variantes: [
      ['Cocina', '@cocinaentrespasos', 'TikTok'],
      ['Fotografía', '@retratodeldia', 'Instagram'],
    ],
  },
  'logo-sting': {
    uso: 'Firma el video con una entrada animada de tu logo.',
    fijate: 'El símbolo lima de Pixel Pop aparece solo sobre fondo oscuro para que se reconozca al instante.',
    variantes: [
      ['Cafetería', 'el logo de Café Sol', 'suave y gradual'],
      ['Equipo', 'el escudo del equipo', 'rápida con rebote'],
    ],
  },
  'end-screen': {
    uso: 'Cierra el resumen invitando a guardar la sesión para verla otra vez.',
    fijate: 'La pregunta «¿Repetimos?» ocupa el centro y debajo se lee una sola acción.',
    variantes: [
      ['Receta', '¿Te animas a cocinar?', 'Guarda la receta'],
      ['Curso', '¿Listo para practicar?', 'Descarga el ejercicio'],
    ],
  },
};
if (typeof module !== 'undefined') module.exports = casosVideo;
