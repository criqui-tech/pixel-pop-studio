# Referencia de comandos de Pixel Pop Studio

Todos los comandos de los tres plugins (`pixel-pop-studio`, `pixel-pop-video` y `pixel-pop-type`), uno por uno: **qué hace**,
**cuándo usarlo**, **cómo pedirlo** y **ejemplos de prompts** para copiar y adaptar.

- ¿Primera vez? Empieza por la [guía paso a paso](GUIDE.es.md).
- ¿Instalación, costos, carpetas? Están en el [README](../README.md).

## Índice

- [Cómo se usa cualquier comando](#cómo-se-usa-cualquier-comando)
- [Quiero… → usa este comando](#quiero--usa-este-comando)
- [1. `pixel-pop-studio`: estrategia, copy e imágenes](#1-pixel-pop-studio-estrategia-copy-e-imágenes) (25 comandos)
  - [1.1 Puesta en marcha](#11-puesta-en-marcha) · [1.2 Investigar y planear](#12-investigar-y-planear) ·
    [1.3 Escribir](#13-escribir) · [1.4 Piezas de imagen](#14-piezas-de-imagen) · [1.5 Anuncios y negocio](#15-anuncios-y-negocio) ·
    [1.6 Revisar](#16-revisar)
- [2. `pixel-pop-video`: editor de video](#2-pixel-pop-video-editor-de-video) (68 comandos)
  - [2.1 Flujos completos](#21-flujos-completos) · [2.2 Audio](#22-audio) · [2.3 Cámara y movimiento](#23-cámara-y-movimiento) ·
    [2.4 Velocidad y tiempo](#24-velocidad-y-tiempo) · [2.5 Color y look](#25-color-y-look) · [2.6 Transiciones](#26-transiciones) ·
    [2.7 Persona y fondo](#27-persona-y-fondo) · [2.8 Atención y seguimiento de objetos](#28-atención-y-seguimiento-de-objetos) ·
    [2.9 Gráficos de información y venta](#29-gráficos-de-información-y-venta) ·
    [2.10 Gráficos de producción](#210-gráficos-de-producción)
- [3. `pixel-pop-type`: subtítulos y textos](#3-pixel-pop-type-subtítulos-y-textos) (31 comandos)
  - [3.1 Comandos generales](#31-comandos-generales) · [3.2 Los 16 estilos de subtítulos](#32-los-16-estilos-de-subtítulos) ·
    [3.3 Textos en pantalla](#33-textos-en-pantalla) · [3.4 Herramientas](#34-herramientas)
- [4. Recetas: comandos que se combinan](#4-recetas-comandos-que-se-combinan)

---

## Cómo se usa cualquier comando

Hay tres formas de pedir lo mismo. Usa la que te salga más natural:

1. **Comando + lo que quieres:** `/carousel 5 láminas sobre errores al contratar un DJ`.
2. **Comando + archivo:** adjunta el video o nómbralo: `/video-edit el video entrevista.mp4 de la carpeta Material crudo`.
3. **Sin comando, hablando normal:** "ponle subtítulos estilo karaoke a este video". Claude reconoce qué comando toca.

Si tu app muestra el comando con el nombre del plugin delante (`/pixel-pop-video:video-edit`), es el mismo comando.

Lo que pasa siempre, con cualquier comando:

- **Tu marca primero.** Todo sale con los colores, las fuentes y la voz guardados en `.pixelpop/`. Si falta, Claude te ofrece
  `/brand` antes de seguir.
- **Nada inventado.** Precios, fechas, cifras, teléfonos, testimonios y enlaces solo salen si tú los das. Si falta un dato,
  Claude pregunta o lo deja por fuera.
- **Una sola pregunta, al principio.** Claude te pide en un solo mensaje lo que falte (tamaño, duración, objetivo). Si ya lo
  dices en el prompt, no pregunta.
- **Plan antes de producir.** En video ves una tabla con lo que pasa en cada segundo y unas fotos de control; se renderiza
  cuando dices "ok". En imágenes ves el copy antes del diseño.
- **Costo antes de gastar.** Lo que usa IA de pago (APIMart) muestra modelo, cantidad y costo estimado, y espera tu "sí".
- **Tu original no se toca.** Siempre sale un archivo nuevo en `content/pieces/<fecha-tema>/renders/`.
- **Los cambios se piden normal:** "más grande", "otro color", "quita el zoom del segundo 12", "hazme un borrador rápido".

En los videos puedes marcar el momento de dos formas: **por palabra** ("cuando digo *gratis*") o **por segundo** ("del 12 al
15"). Si no dices nada, Claude transcribe el video y propone los momentos.

---

## Quiero… → usa este comando

| Quiero… | Comando |
|---|---|
| Instalar o arreglar algo que falla | [`/studio-setup`](#studio-setup) |
| Configurar mi marca | [`/brand`](#brand) |
| Que me lleve de la idea a la pieza terminada | [`/studio`](#studio) |
| Saber qué publicar esta semana | [`/trends`](#trends) |
| Planear el mes | [`/content-plan`](#content-plan) |
| Guardar ideas sueltas | [`/ideas`](#ideas) |
| Sacarle contenido a un evento | [`/event-coverage`](#event-coverage) |
| Un post, un carrusel, una historia | [`/post`](#post) · [`/carousel`](#carousel) · [`/story-frame`](#story-frame) |
| Historias que vendan hoy | [`/stories`](#stories) |
| Un guion para grabar | [`/script`](#script) |
| Editar un reel que ya grabé | [`/video-edit`](#video-edit) |
| Un solo efecto en un video | [`/video`](#video) o el comando del efecto |
| Un video sin grabar nada | [`/video-generate`](#video-generate) |
| Unir varios clips | [`/video-assemble`](#video-assemble) |
| Subtítulos | [`/captions`](#captions) o un [estilo](#32-los-16-estilos-de-subtítulos) |
| Pasar un video horizontal a vertical | [`/reframe`](#reframe) |
| Música o efectos de sonido | [`/music`](#music) · [`/sfx`](#sfx) · [`/audio-library`](#audio-library) |
| Anuncios para Meta o TikTok | [`/ad-angles`](#ad-angles) |
| Revisar antes de publicar | [`/review`](#review) |

---

## 1. `pixel-pop-studio`: estrategia, copy e imágenes

### 1.1 Puesta en marcha

#### `/studio-setup`

- **Qué hace:** instala lo que necesitan los plugins, guarda la API key de APIMart de forma segura, corre una prueba corta y te
  da un reporte en palabras simples (Parte · Estado · Qué hacer).
- **Cuándo usarlo:** una sola vez por computador, y cada vez que algo falle ("no funciona", "el render falla").
- **Cómo pedirlo:** escríbelo solo. La primera instalación del motor de video tarda 10–40 minutos y ocupa unos 3,5 GB; pasa una
  sola vez. La key solo hace falta para imágenes y video con IA, y lo más seguro es que la escribas tú en tu terminal.
- **Ejemplos:**
  - `/studio-setup`
  - `/studio-setup el render de video falla, revisa qué está mal`
  - `/studio-setup quiero configurar la clave de APIMart`

#### `/brand`

- **Qué hace:** crea o actualiza la marca del proyecto en `.pixelpop/`: perfil (`brand.md`), tono y voz (`voice.md`), sistema
  de diseño (`design-system.md`) y configuración (`config.json`). Primero extrae lo que ya existe en tu proyecto (Tailwind,
  variables CSS, tokens, manual de marca, logos) y solo pregunta lo que falte, en máximo 3 rondas cortas.
- **Cuándo usarlo:** la primera vez en cada proyecto o marca, y cuando cambien colores, fuentes, voz, audiencia, usuarios de
  redes u ofertas. Tiene un modo para **marca personal** (cuando la marca es una persona).
- **Cómo pedirlo:** dile dónde están tus archivos de marca si los tienes; si no, responde la entrevista. Para cambiar algo,
  pide solo ese cambio: Claude toca solo eso y te muestra qué cambió.
- **Ejemplos:**
  - `/brand`
  - `/brand mi manual de marca está en la carpeta Marca/manual.pdf, sácalo de ahí`
  - `/brand cambia el color de acento a #FF5A1F y agrega el TikTok @mimarca`
  - `/brand soy wedding planner y la marca soy yo, configúrala como marca personal`

#### `/studio`

- **Qué hace:** el recorrido completo, de una idea o un objetivo a una pieza lista para publicar: investigación, plan, hooks,
  guion o copy, imagen o video y revisión, con tu aprobación entre fases.
- **Cuándo usarlo:** cuando no sabes por cuál comando empezar o el pedido cruza varias fases ("ayúdame con mis redes").
- **Cómo pedirlo:** di el objetivo (alcance, confianza o venta), la plataforma, el tipo de pieza y los datos reales que tengas
  (precios, fechas, enlaces). Si quieres que no pare entre fases, dilo.
- **Ejemplos:**
  - `/studio quiero un reel para vender fechas de bodas en enero, Instagram`
  - `/studio hazme un carrusel sobre 5 errores al cotizar un evento corporativo, de corrido sin parar entre fases`
  - `/studio ayúdame a organizar mis redes este mes`

### 1.2 Investigar y planear

#### `/research`

- **Qué hace:** investigación a fondo con cuatro agentes en paralelo (tendencias, competidores, audiencia y calendario del
  sector) enfocada en tu sector y ciudad. Guarda un informe con fuentes y ángulos de contenido en `content/research/`.
- **Cuándo usarlo:** antes de planear un mes o una campaña, o cuando quieres saber qué hace la competencia y qué pregunta tu
  audiencia.
- **Cómo pedirlo:** tema o nicho, plataformas, ciudad o mercado y periodo. Los competidores son opcionales.
- **Ejemplos:**
  - `/research bodas destino en Cartagena, Instagram y TikTok, primer trimestre`
  - `/research qué están haciendo @competidor1 y @competidor2 y qué huecos hay`
  - `/research qué preguntas tiene la gente antes de contratar un DJ para XV años`

#### `/trends`

- **Qué hace:** radar semanal: de 5 a 10 tendencias y fechas que vale la pena aprovechar ya, cada una adaptada a tu marca, con
  fuente, esfuerzo y fecha límite para publicar. Queda en `content/trends/` y las que apruebes pasan al banco de ideas.
- **Cuándo usarlo:** cada semana, o cuando preguntas "¿qué publico esta semana?".
- **Cómo pedirlo:** solo el comando; la ventana por defecto son los próximos 7–14 días. Puedes dar otra ventana o nombrar
  competidores.
- **Ejemplos:**
  - `/trends`
  - `/trends qué está de moda en TikTok para eventos corporativos esta semana`
  - `/trends próximos 30 días, incluye fechas comerciales de Colombia`

#### `/ideas`

- **Qué hace:** banco de ideas. Recibe ideas sueltas (texto, transcripción de una nota de voz, fotos o enlaces de referencia),
  desarrolla cada una en ángulos con tipo de hook, formato y objetivo, les pone puntaje y las guarda en `content/ideas.md`, la
  lista de donde se alimenta `/content-plan`. También "exprime" una idea en 5–10 piezas.
- **Cuándo usarlo:** cuando se te ocurre algo y no quieres perderlo, o cuando quieres sacar más contenido de una sola idea.
- **Cómo pedirlo:** suelta las ideas como te salgan, una o varias. Para exprimir, di cuál.
- **Ejemplos:**
  - `/ideas hacer un timelapse del montaje de la boda del sábado`
  - `/ideas anota estas tres: detrás de cámaras del catering, cuánto cuesta una tarima, errores con el sonido`
  - `/ideas exprime la idea I-012 en 8 piezas`

#### `/content-plan`

- **Qué hace:** el corazón del plugin. Arma el calendario y el plan de producción a partir de la investigación, las tendencias
  y tu banco de ideas: mezcla de objetivos (alcance, comunidad, autoridad, venta), series recurrentes, días de grabación por
  lotes, reciclaje de piezas, una sola CTA por pieza y prompts de imagen listos. Queda en `content/plans/`.
- **Cuándo usarlo:** para planear una semana, un mes o un trimestre, o cuando pides una estrategia o un calendario.
- **Cómo pedirlo:** periodo y fecha de inicio, plataformas, cuántas piezas por semana puede hacer tu equipo y el objetivo del
  periodo (crecer, generar confianza, vender, lanzar, llenar fechas).
- **Ejemplos:**
  - `/content-plan diciembre, Instagram y TikTok, 3 reels y 2 carruseles por semana, objetivo vender fechas de enero`
  - `/content-plan esta semana, solo historias y 2 reels, estoy sola en el equipo`
  - `/content-plan trimestre de lanzamiento del nuevo salón de eventos`

#### `/event-coverage`

- **Qué hace:** para un evento que vas a producir (boda, XV años, corporativo, lanzamiento, concierto, feria, grado) arma el
  **plan de captura** del día (lista de tomas para reels, historias en vivo, fotos de carrusel, testimonio, timelapse del
  montaje y quién graba qué) y el **paquete de contenido** antes / durante / después con fechas. Queda en `content/events/`.
- **Cuándo usarlo:** cuando tienes un evento cerca y quieres sacarle el máximo contenido.
- **Cómo pedirlo:** tipo de evento, fecha y horarios, ciudad y lugar, y **permisos**: si se puede mostrar al cliente, a los
  invitados, a menores o el lugar, y si hay que pedir aprobación antes de publicar.
- **Ejemplos:**
  - `/event-coverage boda el 14 de febrero en Cartagena, montaje desde las 8 a.m., podemos mostrar a los novios`
  - `/event-coverage lanzamiento corporativo el viernes, hay NDA con la marca, solo podemos mostrar el montaje`
  - `/event-coverage festival de dos días, somos 3 personas grabando`

#### `/audit`

- **Qué hace:** auditoría de una cuenta en 10 puntos (+1 / −1 cada uno) con veredicto y lista priorizada de arreglos. Sirve
  para tu cuenta, la de un competidor o la de un influencer o proveedor antes de colaborar. Queda en `content/research/`.
- **Cuándo usarlo:** "¿qué le falla a mi cuenta?", para estudiar a un competidor, o para decidir si vale la pena trabajar con
  alguien.
- **Cómo pedirlo:** di la cuenta, la plataforma y el propósito, y pasa los datos: capturas del perfil, de las últimas 9–12
  publicaciones y de las estadísticas, o una URL pública. Solo se puntúa lo que se puede ver; nunca se inventan métricas.
- **Ejemplos:**
  - `/audit mi cuenta de Instagram, te adjunto capturas del perfil y de las estadísticas del último mes`
  - `/audit el TikTok de @competidor, quiero saber qué hacen mejor que nosotros`
  - `/audit esta influencer antes de pagarle una colaboración, adjunto su media kit y capturas`

### 1.3 Escribir

#### `/hook`

- **Qué hace:** escribe 5 hooks de tipos distintos para un video, la portada de un carrusel o un post. Cada uno trae la línea
  hablada, el texto en pantalla (máximo 7 palabras, que complementa y no repite), lo que se ve en el primer cuadro y la idea
  de audio, más la zona de enganche. Todos conectados a los dolores reales de tu audiencia.
- **Cuándo usarlo:** cuando no sabes cómo empezar una pieza o quieres opciones de apertura.
- **Cómo pedirlo:** tema, formato (video, carrusel, post, miniatura) y objetivo.
- **Ejemplos:**
  - `/hook reel sobre por qué una boda se sale del presupuesto`
  - `/hook portada de carrusel: 5 cosas que nadie te dice de alquilar un salón`
  - `/hook cómo empiezo un video de testimonio de un cliente corporativo`

#### `/story`

- **Qué hace:** estructura una historia para un video, un carrusel o un caption largo con giros "pero / por lo tanto", ritmo
  variado, el final escrito primero y una sola CTA.
- **Cuándo usarlo:** cuando el contenido se siente plano o es una lista sin hilo, o pides storytelling.
- **Cómo pedirlo:** tema, formato y, si lo tienes, el hook ya aprobado. Di desde qué mirada se cuenta: experiencia propia, caso
  de un cliente o postura contraria.
- **Ejemplos:**
  - `/story la vez que se fue la luz en plena boda y cómo lo resolvimos, para un reel de 45 s`
  - `/story carrusel con el caso de la empresa que pasó de 80 a 300 asistentes`
  - `/story vuelve menos aburrido este caption: (pega el texto)`

#### `/cta`

- **Qué hace:** elige **una** llamada a la acción según el objetivo de la pieza (me gusta, comentar, palabra clave, guardar,
  compartir, invitación a seguir, clic) y te da 3 redacciones en tu voz, la versión para pantalla y dónde ponerla.
- **Cuándo usarlo:** cuando no sabes cómo cerrar un video o un post, o quieres más guardados, compartidos, comentarios o
  ventas.
- **Cómo pedirlo:** di la pieza y qué quieres lograr con ella.
- **Ejemplos:**
  - `/cta para un reel de tips de decoración, quiero que lo guarden`
  - `/cta para vender el paquete de XV años por WhatsApp`
  - `/cta qué pongo al final de un carrusel educativo para que comenten`

#### `/copy`

- **Qué hace:** escribe los textos en la voz de tu marca: titulares, texto de láminas, banners, flyers y miniaturas; y para
  video, el texto en pantalla, el caption y los hashtags.
- **Cuándo usarlo:** cuando solo necesitas el texto, o quieres mejorar el de una pieza que ya existe.
- **Cómo pedirlo:** tipo de pieza, tamaño, objetivo y, si los tienes, el hook y la CTA aprobados.
- **Ejemplos:**
  - `/copy caption y hashtags para el reel del montaje de la boda en la playa`
  - `/copy textos para un carrusel de 6 láminas sobre cómo elegir salón`
  - `/copy 3 titulares para un flyer de la feria de bodas`

#### `/script`

- **Qué hace:** guion listo para producir: triple hook, zona de enganche, cuerpo con "pero / por lo tanto" y una sola CTA, más
  la **lista de tomas** que marca cada una como grabada, generada con IA o motion graphic, con texto en pantalla, B-roll,
  transiciones, efectos de sonido y música. Decide si el video es edición de material grabado, IA o mixto. Queda en
  `content/pieces/<pieza>/script.md`.
- **Cuándo usarlo:** antes de grabar, y siempre antes de `/video-generate` o `/video-assemble`.
- **Cómo pedirlo:** plataforma y formato (vertical, horizontal, cuadrado), duración, quién sale en cámara (o nadie), si ya hay
  material grabado y si se permite generar con IA (cuesta créditos).
- **Ejemplos:**
  - `/script reel vertical de 30 s: 3 errores al contratar el sonido de una boda, salgo yo hablando`
  - `/script video de 60 s sin grabar nada, todo con IA y motion graphics, para presentar el nuevo salón`
  - `/script YouTube horizontal de 6 minutos, ya tengo grabado el recorrido del montaje`

#### `/stories`

- **Qué hace:** planea secuencias de historias de Instagram o Facebook que venden. Elige la receta según cuántas vas a subir
  (1, 2, 3, 4 o una serie de 5–10 en el día): hook, interacción (encuesta, pregunta, "responde con una palabra"), prueba y
  oferta con enlace. Entrega la tabla lámina por lámina y luego produce cada una.
- **Cuándo usarlo:** "¿qué subo hoy a historias?", para vender una oferta, conseguir mensajes, calentar un lanzamiento o
  mostrar un evento en vivo.
- **Cómo pedirlo:** objetivo, cuántas historias puedes subir hoy, la oferta y el enlace reales (o WhatsApp / DM) y si vas a
  grabar video o usar imágenes.
- **Ejemplos:**
  - `/stories 5 historias para vender fechas de enero, voy a grabarme hablando`
  - `/stories 3 historias con imágenes para llevar gente al WhatsApp`
  - `/stories serie de 8 para mostrar en vivo el montaje del sábado`

### 1.4 Piezas de imagen

Todos estos comandos funcionan igual: primero te preguntan **formato y tamaño**, después ves el copy y luego el diseño en PNG,
armado con tu sistema de diseño. La imagen de fondo puede ser una foto tuya, una generada con IA (con costo y aprobación) o un
diseño solo tipográfico. Al final te muestran lo que se gastó y te sugieren `/review`.

#### `/post`

- **Qué hace:** una imagen para el feed (Instagram, Facebook, LinkedIn, X, Pinterest) con copy de tu marca sobre una foto tuya,
  una imagen de IA o un diseño tipográfico.
- **Cuándo usarlo:** una publicación estática de una sola imagen.
- **Cómo pedirlo:** di la plataforma o el tamaño (4:5 `1080×1350` es el recomendado para Instagram), el mensaje y con qué imagen
  trabajar.
- **Ejemplos:**
  - `/post anuncio de que abrimos agenda 2027, Instagram 4:5, usa la foto salon-noche.jpg`
  - `/post frase de marca solo tipográfica para LinkedIn cuadrado`
  - `/post promoción de temporada para X, con una imagen generada con IA`

#### `/carousel`

- **Qué hace:** carrusel de varias láminas con continuidad visual: portada con hook, láminas de contenido (una idea por lámina)
  y una lámina final con una sola CTA. Para LinkedIn puede unir las láminas en un PDF.
- **Cuándo usarlo:** contenido educativo, listas, casos y tutoriales que la gente guarda.
- **Cómo pedirlo:** tema, formato y **número de láminas** (5 por defecto; Instagram hasta 10, LinkedIn hasta 20). Claude te
  muestra la estructura en una tabla antes del copy final.
- **Ejemplos:**
  - `/carousel 5 láminas sobre errores al contratar el catering`
  - `/carousel 8 láminas para LinkedIn: cómo planear un evento corporativo en 30 días, expórtalo en PDF`
  - `/carousel caso de la boda en la playa, antes y después del montaje, con mis fotos de la carpeta Boda Playa`

#### `/story-frame`

- **Qué hace:** una imagen vertical 9:16 (`1080×1920`) para historias de Instagram o Facebook, portada de Reel o TikTok, o
  portada de Shorts, con el texto dentro de las zonas seguras y una sola CTA.
- **Cuándo usarlo:** una historia suelta o la portada de un video vertical. Para una secuencia completa, usa `/stories`.
- **Cómo pedirlo:** di si es historia o portada, y el mensaje. En portadas de Reel el titular va al centro, porque el perfil la
  recorta.
- **Ejemplos:**
  - `/story-frame portada para el reel "3 errores con el sonido"`
  - `/story-frame historia anunciando la feria de bodas del 12 de marzo, con CTA "Responde FERIA"`

#### `/banner`

- **Qué hace:** portadas de perfil y banners web o de anuncios: YouTube, LinkedIn (personal y empresa), X, Facebook, hero web y
  display, respetando la zona segura de cada plataforma (por ejemplo, la foto de perfil que tapa una esquina).
- **Cuándo usarlo:** al renovar un perfil o lanzar una campaña. Puede sacar un juego completo a partir de un mismo diseño.
- **Cómo pedirlo:** di la plataforma (o varias) y la frase de marca. El usuario y la URL salen de tu configuración.
- **Ejemplos:**
  - `/banner LinkedIn personal`
  - `/banner juego completo: YouTube, LinkedIn empresa, X y Facebook con la misma línea`
  - `/banner hero para la web con la promesa de marca`

#### `/flyer`

- **Qué hace:** flyer de evento, promoción o anuncio, digital (WhatsApp, Instagram) o para imprimir (A4 o carta a 300 dpi), con
  imagen principal, titular, datos clave y una CTA.
- **Cuándo usarlo:** eventos, promociones y anuncios que se comparten o se imprimen.
- **Cómo pedirlo:** da los datos reales: qué, fecha, hora, lugar, precio u oferta, cómo inscribirse y fecha límite. Para
  imprenta, di si necesitan sangrado.
- **Ejemplos:**
  - `/flyer digital para WhatsApp: feria de bodas, 12 de marzo, 10 a.m., Hotel Caribe, entrada libre`
  - `/flyer A4 para imprimir con sangrado de 3 mm, promo de XV años hasta el 30 de abril`

#### `/thumbnail`

- **Qué hace:** miniatura de YouTube `1280×720` (o de podcast o curso): titular de 2 a 5 palabras, un sujeto claro, colores de
  marca, legible en pequeño y sin tapar la esquina de la duración.
- **Cuándo usarlo:** para cada video de YouTube. El texto complementa el título, no lo repite.
- **Cómo pedirlo:** título o tema del video y, si quieres, tu foto.
- **Ejemplos:**
  - `/thumbnail para el video "Cómo montamos una boda en 6 horas", usa mi foto yo-sorprendido.jpg`
  - `/thumbnail tutorial de iluminación para eventos, 3 opciones de texto`

#### `/generate`

- **Qué hace:** genera imágenes o clips con IA directamente (texto a imagen, imagen a imagen, texto a video, imagen a video)
  con APIMart. Siempre muestra modelo, cantidad y costo estimado y espera tu aprobación antes de gastar. También consulta
  modelos, precios, el estado de la key o una tarea pendiente.
- **Cuándo usarlo:** cuando necesitas una imagen o un clip suelto (un fondo, un B-roll) y no una pieza diseñada completa.
- **Cómo pedirlo:** di si es imagen o video, la proporción o plataforma y qué se ve. Sin terceros: nada de personajes, logos ni
  personas reales. El texto no lo dibuja la IA: se pone encima con tus fuentes.
- **Ejemplos:**
  - `/generate una imagen vertical de una mesa de boda al atardecer en la playa, luz cálida`
  - `/generate un clip de 5 s horizontal de luces de escenario encendiéndose, a partir de la foto escenario.jpg`
  - `/generate qué modelos hay y cuánto cuesta cada uno`

### 1.5 Anuncios y negocio

#### `/ad-angles`

- **Qué hace:** convierte un brief de anuncio (oferta, audiencia, presupuesto, CPA o ROAS objetivo) en creatividad para pauta:
  de 5 a 8 ángulos, hooks, guiones y una matriz de variantes para Meta y TikTok, y luego produce las variantes. **No** se
  conecta ni administra cuentas publicitarias.
- **Cuándo usarlo:** antes de lanzar o renovar anuncios, o para probar creativos.
- **Cómo pedirlo:** oferta exacta con precio y destino (landing, DM, WhatsApp), audiencia y etapa (fría, tibia, retargeting),
  plataformas, presupuesto y qué material real tienes (videos, fotos, testimonios con permiso).
- **Ejemplos:**
  - `/ad-angles paquete boda todo incluido desde $18.000.000, público frío en Bogotá, Meta, destino WhatsApp`
  - `/ad-angles retargeting en TikTok para quienes vieron el video del salón, tengo 3 testimonios grabados`

#### `/media-kit`

- **Qué hace:** media kit o tarifario para un creador, una marca personal o un negocio (productoras de eventos incluidas):
  quién eres, audiencia, estadísticas reales, colaboraciones, servicios, tarifas y derechos de uso, como copy y como páginas
  diseñadas.
- **Cuándo usarlo:** para proponerte a marcas, patrocinadores, clientes o prensa.
- **Cómo pedirlo:** di para quién es y pasa tus cifras reales (capturas sirven); se fechan y no se redondean hacia arriba.
- **Ejemplos:**
  - `/media-kit para proponerle patrocinio a marcas de bebidas, adjunto capturas de mis estadísticas`
  - `/media-kit tarifario de la productora para clientes corporativos, con portafolio por tipo de evento`

### 1.6 Revisar

#### `/review`

- **Qué hace:** revisión de calidad de una pieza (guion, copy, imagen o video ya renderizado) contra las reglas de hook,
  historia, CTA, copy, marca, plataforma y copyright. Entrega puntaje, los 3 arreglos principales ya reescritos y un veredicto:
  publicar o arreglar primero.
- **Cuándo usarlo:** antes de publicar cualquier cosa.
- **Cómo pedirlo:** solo el comando después de crear una pieza, o pasa el archivo o el texto. Puede aplicar los arreglos.
- **Ejemplos:**
  - `/review`
  - `/review el reel final de la carpeta renders, ¿se entiende el hook en 3 segundos?`
  - `/review este guion antes de grabarlo: (pega el guion)`

---

## 2. `pixel-pop-video`: editor de video

Cada efecto es un comando, y todos se pueden combinar en un mismo video. Lo que comparten:

- **Marca el momento** por palabra ("cuando digo *precio*") o por segundo ("del 4 al 6"). Si no lo dices, Claude transcribe y
  propone.
- **Un solo render.** Si pides varios efectos, van juntos en un plan. Para "edítalo completo", usa `/video-edit`.
- **Ajustes en palabras:** "más fuerte", "más suave", "más corto", "a la derecha", "en el color de mi marca".
- **Los textos en pantalla salen en español** por defecto y con los colores y fuentes de tu marca.
- **Los efectos que recortan a la persona o siguen un objeto** (fondo, sticker, lupa, etiqueta) tardan más en renderizar.

### 2.1 Flujos completos

#### `/video-edit`

- **Qué hace:** edita material grabado hasta dejar un video terminado: limpia la voz, corta silencios y agrega efectos,
  subtítulos, B-roll, gráficos, música y efectos de sonido en un solo plan. Si la pieza tiene guion (`/script`), lo sigue.
- **Cuándo usarlo:** tienes un video (o una carpeta de clips crudos) y quieres el reel, TikTok o video de YouTube listo.
- **Cómo pedirlo:** adjunta o nombra el video. Di formato (vertical, horizontal, cuadrado, 4:5), duración objetivo, si quieres
  subtítulos y en qué estilo, y si quieres música y de qué ánimo. Lo que no digas, te lo pregunta en un solo mensaje.
- **Ejemplos:**
  - `/video-edit mi-reel.mp4, vertical, máximo 45 s, subtítulos karaoke y música tranquila`
  - `/video-edit los clips de la carpeta Material crudo/boda-playa, reel de 30 s siguiendo el guion`
  - `/video-edit entrevista.mp4 para YouTube horizontal, sin música, con capítulos`

#### `/video`

- **Qué hace:** comando general del editor: aplica uno o varios efectos en un solo render (zooms, color, transiciones, tiempo,
  gráficos, sonido) con el diseño de tu marca. También te muestra la lista de efectos disponibles.
- **Cuándo usarlo:** un solo video grabado al que quieres ponerle efectos puntuales, o no sabes qué efecto pedir.
- **Cómo pedirlo:** nombra los efectos, o di "ponle efectos" y Claude propone de 3 a 6 para un video de 30 s y explica cada uno.
- **Ejemplos:**
  - `/video ponle zoom cuando digo "gratis" y el precio al final`
  - `/video agrégale efectos a promo.mp4, tú propones`
  - `/video qué efectos hay`

#### `/video-generate`

- **Qué hace:** crea un video sin grabar: clips generados con IA (texto a video o imagen a video, con APIMart) más motion
  graphics, música y efectos de sonido, siguiendo las tomas del guion.
- **Cuándo usarlo:** un anuncio animado, una pieza de motion graphics o un video cuando no hay material grabado.
- **Cómo pedirlo:** necesita un guion con lista de tomas (corre `/script` primero) y la key de APIMart (`/studio-setup`). Ves el
  costo de cada clip antes de generarlo. La IA no dibuja texto: los textos los pone el motor con tus fuentes.
- **Ejemplos:**
  - `/video-generate con el guion de la pieza "nuevo salón"`
  - `/video-generate anuncio vertical de 15 s del paquete corporativo, sin grabar nada`

#### `/video-assemble`

- **Qué hace:** une clips grabados, clips de IA, imágenes, tarjetas de color, B-roll y voz en off en una línea de tiempo con
  transiciones, gráficos, música y efectos de sonido.
- **Cuándo usarlo:** cuando el guion mezcla tomas grabadas y generadas, cuando hay que unir varios clips, o en videos largos
  por secciones.
- **Cómo pedirlo:** di qué clips van y en qué orden, o apunta al guion. Claude te muestra la tabla Segundo · Clip/Efecto ·
  Detalle y espera tu "ok".
- **Ejemplos:**
  - `/video-assemble une intro.mp4, montaje.mp4 y cierre.mp4 con transiciones suaves y música`
  - `/video-assemble arma el video del guion: mis 4 clips grabados más las 2 tomas de IA`

#### `/video-carousel`

- **Qué hace:** convierte las imágenes de un carrusel en video: pasan deslizándose como en la app, con puntos de página y un
  zoom lento. Puede ir sobre el video de una persona hablando, cuya voz sigue sonando.
- **Cuándo usarlo:** para reutilizar un carrusel dentro de un reel.
- **Cómo pedirlo:** pasa las imágenes en orden (las exportas tú; no se descargan de Instagram). Calcula de 1,5 a 3 s por imagen.
- **Ejemplos:**
  - `/video-carousel muestra las 5 láminas de la carpeta carrusel-catering del segundo 5 al 15`
  - `/video-carousel convierte este carrusel en un reel, sin el gesto del dedo`

### 2.2 Audio

#### `/clean-voice`

- **Qué hace:** limpia la voz: reduce el ruido de fondo, quita el retumbe y las eses duras y le da presencia, al volumen
  estándar de redes (−14 LUFS).
- **Cuándo usarlo:** hay ruido o grabaste sin micrófono. No hace milagros con ruido fuerte y cambiante (música, gente, viento).
- **Cómo pedirlo:** va sobre todo el video. Intensidad: suave, media (por defecto) o fuerte; la fuerte puede sonar algo metálica.
- **Ejemplos:**
  - `/clean-voice entrevista.mp4`
  - `/clean-voice hay mucho ruido de aire acondicionado, ponlo fuerte`

#### `/cut-silences`

- **Qué hace:** corta los silencios y las pausas largas de un video hablado, con un zoom alterno en cada corte para que el
  salto no se note. Te dice cuántos segundos quitó.
- **Cuándo usarlo:** videos hablados que se sienten lentos.
- **Cómo pedirlo:** va sobre todo el video. Puedes pedir un ritmo "muy ágil" (corta pausas de 0,3 s), el normal (0,45 s) o
  "más natural" (0,7 s), y cortes secos sin zoom.
- **Ejemplos:**
  - `/cut-silences mi-video.mp4`
  - `/cut-silences ritmo muy ágil y sin el zoom alterno`

#### `/music`

- **Qué hace:** pone música de fondo que baja sola cuando hablas y sube en las pausas, con entrada y salida suaves.
- **Cuándo usarlo:** cualquier video que necesite música sin tapar la voz.
- **Cómo pedirlo:** pasa tu archivo, o describe el ánimo y Claude busca en la biblioteca de audio y te propone 2 o 3 opciones,
  cada una con lo que *earshot* escuchó en ella. Sin música propia, busca en Openverse (licencias CC0 o CC-BY) y te muestra
  título, autor y licencia antes de descargar.
- **Ejemplos:**
  - `/music ponle cancion.mp3 bajita`
  - `/music algo chill tipo café, que dure todo el video`
  - `/music música enérgica para el montaje, un poco más alta que lo normal`

#### `/sfx`

- **Qué hace:** agrega efectos de sonido sincronizados (whoosh, pop, clic, impacto, notificación, caja registradora, obturador,
  teclas…) en los momentos elegidos y en los cortes, y nivela el volumen de todos.
- **Cuándo usarlo:** para darle ritmo a un video: una cifra o una venta, un mensaje, una foto, algo que aparece o que pasa.
- **Cómo pedirlo:** di los momentos o deja que Claude los proponga (menos es más: de 4 a 8 sonidos en 30 s). Nivel: sutil, medio
  o fuerte. Usa primero tu biblioteca; si no hay, el pack de interfaz CC0 y luego Openverse.
- **Ejemplos:**
  - `/sfx ponle whoosh en los cortes y una caja registradora cuando digo el precio`
  - `/sfx sonidos sutiles, tú eliges dónde`
  - `/sfx un obturador de cámara en el segundo 8`

#### `/audio-library`

- **Qué hace:** busca música y efectos de sonido libres de regalías: en el audio de tu marca, tu biblioteca personal, la del
  repo o una carpeta tuya y, si no hay nada que sirva, en el pack de interfaz CC0 de *real-sfx* y en Openverse (CC0 / CC-BY).
  Escucha cada candidato con *earshot* antes de elegir, indexa archivos nuevos y registra licencias y créditos.
- **Cuándo usarlo:** para encontrar un audio, agregar los tuyos, ver dónde busca o revisar la licencia de un archivo.
- **Cómo pedirlo:** describe el sonido con palabras ("whoosh rápido y aireado", "música animada de 120 BPM, mínimo 30 s").
- **Ejemplos:**
  - `/audio-library busca un whoosh corto y suave para una transición`
  - `/audio-library agregué música a mi carpeta, indéxala con BPM`
  - `/audio-library dónde estás buscando los audios y qué licencia tiene este archivo`

### 2.3 Cámara y movimiento

#### `/zoom-in`

- **Qué hace:** zoom marcado y suave hacia la cara en una palabra clave.
- **Cuándo usarlo:** en números, precios, "gratis", "nunca", "secreto" o el remate de una frase. De 2 a 4 por video.
- **Cómo pedirlo:** di la palabra o el segundo. Puedes pedirlo más fuerte, más rápido o que vuelva suave en vez de por corte.
- **Ejemplos:**
  - `/zoom-in cuando digo "gratis"`
  - `/zoom-in en las 3 palabras más fuertes, tú eliges`

#### `/zoom-out`

- **Qué hace:** el video empieza cerca de la cara y el plano se abre para revelar.
- **Cuándo usarlo:** al inicio del video o cuando dices "mira", "esto es", "así quedó". Dura de 1,5 a 3 s.
- **Cómo pedirlo:** di dónde empieza.
- **Ejemplos:**
  - `/zoom-out al inicio del video`
  - `/zoom-out cuando digo "así quedó el salón"`

#### `/zoom-soft`

- **Qué hace:** acercamiento lento y cinematográfico hacia la cara durante una frase.
- **Cuándo usarlo:** frases emotivas, historias y momentos de reflexión, de 2 a 6 s.
- **Cómo pedirlo:** di la frase.
- **Ejemplos:**
  - `/zoom-soft en la frase "ese día entendí por qué hago esto"`
  - `/zoom-soft del segundo 12 al 17`

#### `/beat-zoom`

- **Qué hace:** golpes de zoom sincronizados con el ritmo de la música: en cada tiempo (o cada 2 o 4) la imagen da un pequeño
  salto.
- **Cuándo usarlo:** videos con música marcada (montajes, productos, antes y después, baile, viajes). En un video hablado sin
  música no tiene sentido. Mejor por secciones (el hook, el clímax) que en todo el video.
- **Cómo pedirlo:** di el tramo y qué tan seguido.
- **Ejemplos:**
  - `/beat-zoom en los primeros 8 segundos`
  - `/beat-zoom en todo el montaje, cada 2 tiempos y más sutil`

#### `/dolly-zoom`

- **Qué hace:** efecto vértigo: la persona queda del mismo tamaño mientras el fondo se estira o se encoge.
- **Cuándo usarlo:** un momento de sorpresa o revelación ("y ahí me di cuenta…"), de 1,5 a 3 s, justo antes de un corte.
  Funciona mejor con un fondo con profundidad y la persona quieta.
- **Cómo pedirlo:** di el momento y si el fondo se aleja (por defecto) o se acerca.
- **Ejemplos:**
  - `/dolly-zoom cuando digo "y ahí me di cuenta"`
  - `/dolly-zoom en el segundo 8, con el fondo acercándose`

#### `/shake`

- **Qué hace:** sacudida de cámara en un golpe o momento fuerte.
- **Cuándo usarlo:** en la palabra más fuerte o el remate ("problema", "nunca", "boom"). Claude no lo agrega por su cuenta: solo
  si lo pides.
- **Cómo pedirlo:** di la palabra y la fuerza.
- **Ejemplos:**
  - `/shake cuando digo "boom"`
  - `/shake suave en la palabra "problema"`

#### `/reframe`

- **Qué hace:** convierte un video horizontal en vertical 9:16 siguiendo la cara automáticamente.
- **Cuándo usarlo:** grabaste horizontal y lo necesitas para Reels, TikTok o Shorts. Con varias personas sigue la cara más
  grande.
- **Cómo pedirlo:** solo el video. Puedes pedir la cara un poco a un lado o una cámara más calmada.
- **Ejemplos:**
  - `/reframe entrevista-horizontal.mp4`
  - `/reframe con el movimiento más suave`

#### `/reframe-object`

- **Qué hace:** pasa un video horizontal a vertical 9:16 siguiendo un objeto (un producto, un plato, una mascota) en vez de la
  cara.
- **Cuándo usarlo:** lo importante del video es un objeto y no una persona.
- **Cómo pedirlo:** di qué objeto seguir. Claude lo marca en un cuadro del video y el motor lo sigue solo.
- **Ejemplos:**
  - `/reframe-object sigue el pastel de bodas`
  - `/reframe-object pásalo a vertical siguiendo la consola del DJ`

#### `/stabilize`

- **Qué hace:** estabiliza un video grabado a mano: quita el temblor y deja un movimiento suave, con un zoom mínimo para que no
  se vean bordes.
- **Cuándo usarlo:** tomas con el celular en la mano. Funciona mejor con temblor que caminando rápido o con giros bruscos.
- **Cómo pedirlo:** va sobre todo el video. Fuerza: ligera, media (por defecto) o fuerte (cámara casi fija).
- **Ejemplos:**
  - `/stabilize recorrido-salon.mp4`
  - `/stabilize ligero, lo grabé caminando`

#### `/parallax-3d`

- **Qué hace:** convierte un momento del video (o una foto) en una escena 3D: separa por profundidad lo cercano del fondo y
  mueve la cámara, como una foto que cobra vida.
- **Cuándo usarlo:** un momento quieto y bonito: una toma de producto, un paisaje, la foto del local o del equipo, el final.
  De 2 a 4 s. En tomas planas (una pared, un documento) no se nota.
- **Cómo pedirlo:** di el momento o pasa una foto.
- **Ejemplos:**
  - `/parallax-3d en la toma de la mesa principal, segundo 6`
  - `/parallax-3d usa la foto equipo.jpg para el cierre`

### 2.4 Velocidad y tiempo

#### `/slow-mo`

- **Qué hace:** pone un tramo en cámara lenta, con movimiento suave y el audio estirado o en silencio.
- **Cuándo usarlo:** un gesto o una acción (mostrar un producto, una reacción), de 1 a 3 s del original. Mientras alguien habla
  se ve raro.
- **Cómo pedirlo:** di el tramo y la velocidad (0,5x por defecto). La cámara lenta suave tarda en procesarse.
- **Ejemplos:**
  - `/slow-mo cuando lanzan el ramo, sin audio`
  - `/slow-mo del 2 al 4 a 0,3x con la etiqueta "0.3x"`

#### `/speed-up`

- **Qué hace:** acelera un tramo (x2, x4…) para pasar rápido una parte larga, como un timelapse.
- **Cuándo usarlo:** procesos sin voz importante: montaje, preparación, armado.
- **Cómo pedirlo:** di el tramo y la velocidad (de x1,25 a x8). Si hay voz, pide que quede en silencio.
- **Ejemplos:**
  - `/speed-up el montaje del escenario a x4 con la etiqueta "x4"`
  - `/speed-up del 10 al 25 sin audio`

#### `/speed-ramp`

- **Qué hace:** rampa de velocidad: el video pasa suavemente de velocidad normal a cámara lenta (o rápida) y vuelve, como en los
  edits de acción y de producto.
- **Cuándo usarlo:** un movimiento llamativo: un salto, un giro, algo que cae o se sirve. De 1 a 4 s. Queda muy bien en el golpe
  de la música.
- **Cómo pedirlo:** di el momento. No se puede montar sobre otro efecto de tiempo.
- **Ejemplos:**
  - `/speed-ramp cuando sirven el champán`
  - `/speed-ramp en el giro del vestido, sin audio y con música encima`

#### `/freeze`

- **Qué hace:** congela la imagen unos segundos y agrega un texto con una flecha dibujada a mano que señala a la persona.
- **Cuándo usarlo:** para señalar algo, presentar a alguien ("Este soy yo hace 3 años", "Error #1") o hacer una pausa cómica.
- **Cómo pedirlo:** di el instante, cuánto dura (de 1,5 a 3 s) y el texto (unas 4 palabras).
- **Ejemplos:**
  - `/freeze en el segundo 5 con el texto "Llevan años así"`
  - `/freeze cuando aparece el novio: "Él no sabía nada"`

#### `/rewind`

- **Qué hace:** rebobinado: el video se devuelve rápido con look de cinta VHS y repite el tramo.
- **Cuándo usarlo:** un tramo de 1,5 a 4 s que vale la pena ver dos veces.
- **Cómo pedirlo:** di el tramo. Puedes cambiar el texto ("REBOBINANDO") o pedir que no repita.
- **Ejemplos:**
  - `/rewind el momento en que cae el confeti`
  - `/rewind del 6 al 9, más rápido`

#### `/echo`

- **Qué hace:** deja una estela de la persona o de un objeto en movimiento: copias que se desvanecen detrás.
- **Cuándo usarlo:** un movimiento rápido (un giro, un salto, un producto que pasa), de 1 a 3 s. Sin movimiento no se nota.
- **Cómo pedirlo:** di el momento; puedes pedir más copias o un brillo de color.
- **Ejemplos:**
  - `/echo en el giro de la bailarina`
  - `/echo del 3 al 5 con brillo en el color de mi marca`

### 2.5 Color y look

#### `/color-auto`

- **Qué hace:** corrige automáticamente la exposición y el balance de blancos de un video oscuro, amarillento o azulado.
- **Cuándo usarlo:** el video se ve mal de luz o de color. Si ya se ve bien, casi no cambia nada, y es a propósito.
- **Cómo pedirlo:** va sobre todo el video.
- **Ejemplos:**
  - `/color-auto salon-noche.mp4`
  - `/color-auto quítale lo amarillo`

#### `/color-match`

- **Qué hace:** copia el color y el ambiente de una imagen de referencia (una foto, un cuadro de película, un post que te gusta)
  y lo aplica a todo el video.
- **Cuándo usarlo:** quieres que el video se parezca a una referencia o a tus otras piezas.
- **Cómo pedirlo:** pasa la referencia (mejor con luz y tonos parecidos, no un logo ni un color plano). Di si quieres un toque o
  que se parezca mucho.
- **Ejemplos:**
  - `/color-match que se vea como referencia.jpg`
  - `/color-match usa los tonos de esta captura, solo un toque`

#### `/look`

- **Qué hace:** desde Pixel Pop Video 0.3.6 permite usar una LUT de cámara local y un acabado creativo en todo el clip.
  También puedes elegir cálido, frío, cine, blanco y negro, vintage o vívido en todo el video o en un tramo.
- [Compara los estilos y descarga una LUT creativa para Rec.709](https://criqui-tech.github.io/pixel-pop-studio/#color).
- **Cuándo usarlo:** para darle estilo al video, o para marcar un momento (un recuerdo en blanco y negro).
- **Cómo pedirlo:** nombra el look o descríbelo ("más cálido", "tipo película", "retro").
- **Ejemplos:**
  - `/look cine en todo el video`
  - `/look Convierte mi Sony S-Log3 en S-Gamut3.Cine a Rec.709 con mi LUT técnica. Prueba Cine al 70 % durante tres segundos.`
  - `/look Usa la LUT D-Log M a Rec.709 de mi Osmo Pocket 3. Aplica Cálido al 60 % y enséñame una muestra.`
  - `/look blanco y negro solo cuando hablo de cómo empezamos`

#### `/film-look`

- **Qué hace:** look de película completo: color de cine, halo en las luces, leve vaivén de la imagen, grano, viñeta y barras
  negras.
- **Cuándo usarlo:** cuando quieres que se vea cinematográfico o análogo, en todo el video o en una historia. Ya incluye look y
  grano: no los combines en el mismo tramo.
- **Cómo pedirlo:** si hay textos arriba o abajo, pide que vaya sin barras.
- **Ejemplos:**
  - `/film-look en todo el video de la boda`
  - `/film-look sin barras y más suave`

#### `/grain`

- **Qué hace:** agrega grano de película para dar textura análoga o de cine.
- **Cuándo usarlo:** cuando solo quieres la textura, sin cambiar el color.
- **Cómo pedirlo:** va sobre todo el video o un tramo; sutil o fuerte.
- **Ejemplos:**
  - `/grain sutil en todo el video`

#### `/color-pop`

- **Qué hace:** deja a la persona a color y pone el fondo en blanco y negro durante un tramo, sin pantalla verde.
- **Cuándo usarlo:** en una frase clave o un punto de giro, de 2 a 6 s. También sirve con un objeto (un plato, un producto).
- **Cómo pedirlo:** di el momento y, si es un objeto, cuál.
- **Ejemplos:**
  - `/color-pop cuando digo "esto lo cambia todo"`
  - `/color-pop deja a color solo el ramo, del 4 al 8`

### 2.6 Transiciones

#### `/transition`

- **Qué hace:** transiciones **entre clips**: crossfade, dissolve, fundido a negro o blanco, slide, push, wipe, círculo, zoom,
  pixelado, blur, y las más enérgicas (whip-pan, glitch, flash, zoom, light leak, film burn).
- **Cuándo usarlo:** al unir varios clips. Se elige por energía: calmado o premium (crossfade, dissolve, light leak), medio
  (slide, push, wipe) o alto (whip-pan, glitch, flash, film burn). Máximo 2 o 3 familias por video.
- **Cómo pedirlo:** di entre qué clips y qué energía quieres. Dentro de un solo clip grabado se usan `/whip-pan`, `/glitch`,
  `/flash` o `/zoom-transition`.
- **Ejemplos:**
  - `/transition entre todos los clips, algo calmado y premium`
  - `/transition push hacia la izquierda entre el clip 2 y el 3`

#### `/whip-pan`

- **Qué hace:** barrido: la imagen sale disparada hacia un lado con desenfoque de movimiento y vuelve a entrar.
- **Cuándo usarlo:** en un corte o un cambio de idea ("pero", "ahora", "lo segundo"). No más de 3 o 4 por video.
- **Cómo pedirlo:** di el momento y la dirección.
- **Ejemplos:**
  - `/whip-pan cuando paso al segundo tip`
  - `/whip-pan a la derecha en el segundo 12`

#### `/zoom-transition`

- **Qué hace:** transición de zoom: la cámara se mete en la imagen hasta el corte y sale abriendo, como atravesando la pantalla.
- **Cuándo usarlo:** en un cambio de tema o de escena.
- **Cómo pedirlo:** di el momento del cambio.
- **Ejemplos:**
  - `/zoom-transition cuando cambio del salón al jardín`

#### `/flash`

- **Qué hace:** destello blanco (o de color) en un corte o un cambio de idea.
- **Cuándo usarlo:** al empezar una frase nueva después de una pausa. No más de 3 o 4 por video.
- **Cómo pedirlo:** di el momento; puedes pedir otro color.
- **Ejemplos:**
  - `/flash en cada cambio de tip`
  - `/flash en el color de mi marca en el segundo 8`

#### `/glitch`

- **Qué hace:** falla digital en un tramo corto: los colores se separan y la imagen salta en franjas.
- **Cuándo usarlo:** en palabras como "error", "problema", "falla", "hackeo", "inteligencia artificial" o un cambio brusco. Dura
  de 0,3 a 0,8 s.
- **Cómo pedirlo:** di la palabra o el segundo.
- **Ejemplos:**
  - `/glitch cuando digo "error"`

### 2.7 Persona y fondo

Ninguno necesita pantalla verde (salvo `/green-screen`). Funcionan mejor con la persona sola, quieta y bien iluminada; lo que
tenga en las manos puede verse recortado.

#### `/remove-bg`

- **Qué hace:** quita el fondo y entrega el video con transparencia (`.mov` ProRes 4444 o `.webm`) para usar a la persona o el
  producto en cualquier editor.
- **Cuándo usarlo:** vas a montar a la persona sobre otra cosa en otro programa. El archivo sale pesado.
- **Cómo pedirlo:** el video y el tramo. Si tu editor no lee transparencia, pide fondo verde o de un color de tu marca; para web,
  pídelo en `.webm`.
- **Ejemplos:**
  - `/remove-bg presentadora.mp4`
  - `/remove-bg déjame solo el producto con fondo verde`

#### `/replace-bg`

- **Qué hace:** recorta a la persona y le pone otro fondo (una foto, un video o un color).
- **Cuándo usarlo:** el fondo original distrae o no es de marca.
- **Cómo pedirlo:** pasa el fondo o di un color; puedes pedirlo desenfocado. También recorta un objeto en vez de la persona.
- **Ejemplos:**
  - `/replace-bg pon de fondo salon-decorado.jpg`
  - `/replace-bg fondo en el color principal de mi marca, del 10 al 14`

#### `/green-screen`

- **Qué hace:** elimina una pantalla verde (o azul) y pone otro fondo: una foto, un video, un color o transparencia.
- **Cuándo usarlo:** solo si grabaste con tela o pared verde. Si no, usa `/replace-bg`.
- **Cómo pedirlo:** pasa el fondo nuevo.
- **Ejemplos:**
  - `/green-screen quita el verde y pon oficina.jpg`

#### `/blur-bg`

- **Qué hace:** desenfoca el fondo y deja a la persona nítida, como el modo retrato del celular.
- **Cuándo usarlo:** un fondo desordenado, o para dar un aspecto más profesional. En todo el video o en un tramo.
- **Cómo pedirlo:** di qué tan fuerte. También puede dejar nítido un objeto.
- **Ejemplos:**
  - `/blur-bg en todo el video`
  - `/blur-bg más fuerte y deja nítido solo el plato`

#### `/sticker`

- **Qué hace:** convierte a la persona o un objeto en sticker: borde blanco, sombra y un pequeño salto hacia adelante.
- **Cuándo usarlo:** para presentar un producto ("¡este es!") o en un momento divertido, de 1 a 3 s.
- **Cómo pedirlo:** di el momento y si es la persona o un objeto.
- **Ejemplos:**
  - `/sticker al pastel cuando lo muestro`
  - `/sticker a mí cuando digo "sorpresa"`

#### `/neon-outline`

- **Qué hace:** dibuja una línea de luz de neón alrededor de la persona o de un objeto y lo sigue cuadro a cuadro.
- **Cuándo usarlo:** en el hook o en una frase fuerte, de 1,5 a 4 s. Luce más sobre fondos oscuros o de tono medio.
- **Cómo pedirlo:** di el momento y el color (uno que contraste, o el acento de tu marca).
- **Ejemplos:**
  - `/neon-outline en los primeros 3 segundos, cian`
  - `/neon-outline alrededor de la botella, con el color de mi marca`

#### `/collage-halftone`

- **Qué hace:** convierte a la persona en un recorte de papel impreso con trama de puntos sobre papel kraft, con borde blanco,
  papeles rasgados y movimiento stop-motion.
- **Cuándo usarlo:** en un momento de impacto o en la intro (de 2 a 5 s). No para todo el video: tapa el fondo original.
- **Cómo pedirlo:** di el momento y un título de 2 a 4 palabras.
- **Ejemplos:**
  - `/collage-halftone en la intro con el título "Bodas sin estrés"`

### 2.8 Atención y seguimiento de objetos

En estos comandos dices **qué objeto** es. Claude lo marca en un cuadro del video y el motor lo sigue aunque se mueva.

#### `/spotlight`

- **Qué hace:** oscurece todo menos un objeto o una persona, como un reflector que lo sigue.
- **Cuándo usarlo:** al presentar un producto o un detalle y quieres que todos miren ahí, de 2 a 5 s.
- **Cómo pedirlo:** di qué resaltar (si no dices nada, resalta a la persona).
- **Ejemplos:**
  - `/spotlight en el centro de mesa cuando lo menciono`
  - `/spotlight en mí durante la primera frase`

#### `/magnify`

- **Qué hace:** pone una lupa que agranda un detalle (una costura, una etiqueta, un ingrediente) y lo sigue.
- **Cuándo usarlo:** cuando hablas de un detalle pequeño ("mira la costura", "fíjate en la etiqueta"), de 2 a 5 s.
- **Cómo pedirlo:** di el detalle exacto (no todo el producto) y, si quieres, un texto corto.
- **Ejemplos:**
  - `/magnify en el bordado del mantel con el texto "Hecho a mano"`
  - `/magnify en la etiqueta de la botella del 2 al 5`

#### `/pixelate`

- **Qué hace:** pixela o desenfoca algo que no debe verse (un documento, una placa, una pantalla, una cara, un logo) y lo sigue
  aunque se mueva.
- **Cuándo usarlo:** datos privados, caras de personas que no dieron permiso, marcas de terceros.
- **Cómo pedirlo:** di qué tapar. Cubre todo el tramo en que se ve, con medio segundo de margen.
- **Ejemplos:**
  - `/pixelate la placa del carro`
  - `/pixelate la cara del niño que aparece al fondo`
  - `/pixelate la pantalla del computador durante todo el video`

#### `/track-label`

- **Qué hace:** pone una etiqueta con un nombre (y un dato corto) unida a un objeto por una línea, y lo sigue cuando se mueve.
- **Cuándo usarlo:** cuando muestras o mueves un producto y lo nombras, de 2 a 5 s.
- **Cómo pedirlo:** di el objeto y el texto.
- **Ejemplos:**
  - `/track-label "Sérum vitamina C · 30 ml" siguiendo el frasco`
  - `/track-label ponle "Consola Pioneer" al equipo cuando lo muevo`

#### `/callouts`

- **Qué hace:** etiquetas con punto y línea que señalan, una por una, las partes o ingredientes de un producto o un plato.
- **Cuándo usarlo:** para mostrar componentes o detalles. Máximo 5 puntos, de 1 a 3 palabras cada uno. Puede seguir el objeto
  si se mueve.
- **Cómo pedirlo:** di las partes. Si pides que las identifique en el video, incluye solo las que se ven claras y te las muestra
  para confirmar.
- **Ejemplos:**
  - `/callouts señala granola, fresas y miel en el bowl`
  - `/callouts las partes de la mesa principal: flores, velas, vajilla, con título "Mesa imperial"`

### 2.9 Gráficos de información y venta

#### `/price-pop`

- **Qué hace:** etiqueta de precio animada con descuento: precio anterior tachado, precio nuevo que rueda y sello de porcentaje,
  sin tapar la cara.
- **Cuándo usarlo:** cuando se menciona un producto con precio. Una etiqueta por producto.
- **Cómo pedirlo:** da los precios como se escriben en tu país, o deja que Claude los tome de lo que dices en el video.
- **Ejemplos:**
  - `/price-pop Sérum vitamina C, antes $89.900, ahora $59.900, "Solo hoy"`
  - `/price-pop pon los precios que digo en el video`

#### `/product-card`

- **Qué hace:** ficha de producto o de outfit (nombre, detalles como talla, color o material, y precio) con una línea que señala
  el producto.
- **Cuándo usarlo:** cuando muestras o nombras un producto, de 3 a 5 s. Máximo 4 detalles cortos.
- **Cómo pedirlo:** da el nombre, los detalles y el precio reales.
- **Ejemplos:**
  - `/product-card Chaqueta denim, tallas S a XL, 100% algodón, $149.900`

#### `/sizes-colors`

- **Qué hace:** tarjeta animada con las tallas y los colores disponibles, marcando los agotados.
- **Cuándo usarlo:** cuando dices las tallas o los colores ("viene en S, M y L", "en negro y beige").
- **Cómo pedirlo:** da tallas, colores y agotados.
- **Ejemplos:**
  - `/sizes-colors Camiseta básica: S, M, L, XL (XL agotada), en negro, blanco y beige`

#### `/steps`

- **Qué hace:** lista numerada de pasos que aparecen y se marcan justo cuando dices cada uno.
- **Cuándo usarlo:** paso a paso, instrucciones, recetas, rutinas. Máximo 6 pasos de 4 o 5 palabras.
- **Cómo pedirlo:** solo el comando (Claude los toma del video) o dicta los pasos.
- **Ejemplos:**
  - `/steps muestra los pasos que voy diciendo`
  - `/steps título "Cómo reservar": Escríbenos, Elige tu fecha, Separa con el 30%`

#### `/compare`

- **Qué hace:** comparación a dos columnas (A vs B, ellos vs nosotros, antes vs ahora) con chulos y equis que aparecen punto por
  punto.
- **Cuándo usarlo:** cuando comparas dos opciones. Máximo 4 puntos por lado, de 2 a 4 palabras. Dura de 4 a 7 s.
- **Cómo pedirlo:** da los dos lados y cuál gana.
- **Ejemplos:**
  - `/compare Otros: sin plan B, pago total adelantado · Nosotros: plan B por lluvia, pago en 3 cuotas`

#### `/tier-list`

- **Qué hace:** tier list animada (S, A, B, C…) donde cada elemento cae en su nivel justo cuando lo nombras.
- **Cuándo usarlo:** cuando calificas herramientas, productos o ideas por niveles.
- **Cómo pedirlo:** solo el comando; Claude saca del video qué va en cada nivel y te muestra la tabla para aprobar.
- **Ejemplos:**
  - `/tier-list con lo que voy calificando en el video, título "TIER LIST · Salones"`

#### `/data-chart`

- **Qué hace:** gráfico animado con datos reales (barras, línea o dona) que crece mientras hablas de los resultados.
- **Cuándo usarlo:** resultados, crecimiento, ventas, seguidores o porcentajes. Barras para comparar, línea para evolución,
  dona para partes de un todo. Máximo 6 barras o puntos.
- **Cómo pedirlo:** da los datos y de dónde salen.
- **Ejemplos:**
  - `/data-chart barras "Eventos por año": 2023: 24, 2024: 41, 2025: 68`
  - `/data-chart dona con de dónde vienen mis clientes: Instagram 55%, referidos 30%, web 15%`

#### `/glass-widgets`

- **Qué hace:** tarjetas de vidrio esmerilado con datos (cifras, progreso, mini gráficos) flotando alrededor de la persona.
- **Cuándo usarlo:** cuando hablas de varias métricas a la vez. Hasta 4 tarjetas, de 3 a 5 s.
- **Cómo pedirlo:** da cada dato con su título.
- **Ejemplos:**
  - `/glass-widgets Ventas hoy $2,4M (+18%), Meta mensual 72%, y la curva de esta semana 3, 5, 4, 7, 6, 9`

#### `/ui-mockup`

- **Qué hace:** interfaz genérica animada: un chat con mensajes, notificaciones que caen, o un prompt de IA que se escribe solo
  y responde.
- **Cuándo usarlo:** para mostrar cómo va una conversación con un cliente, cómo "llegan los pedidos" o qué pedirle a una IA.
- **Cómo pedirlo:** di el tipo (chat, notificaciones o prompt) y los textos. Sin nombres reales de clientes ni cifras
  inventadas.
- **Ejemplos:**
  - `/ui-mockup chat: "Hola, ¿tienen fecha en marzo?" / "¡Sí! Te envío el catálogo"`
  - `/ui-mockup notificaciones de reservas entrando mientras hablo`

#### `/before-after`

- **Qué hace:** antes y después en pantalla dividida con una barra deslizante, usando dos momentos del mismo video o dos fotos
  o videos tuyos.
- **Cuándo usarlo:** para mostrar un resultado. Dura de 3 a 5 s y ocupa toda la pantalla.
- **Cómo pedirlo:** di los dos momentos o pasa los dos archivos. Puede ir dividido arriba/abajo.
- **Ejemplos:**
  - `/before-after con salon-vacio.jpg y salon-decorado.jpg`
  - `/before-after el segundo 1 contra el segundo 14 del mismo video`

#### `/location`

- **Qué hace:** muestra la ubicación de un negocio: mini mapa ilustrado con ruta y pin, nombre, dirección y horario. El mapa es
  ilustrativo, no un mapa real.
- **Cuándo usarlo:** cuando dices dónde estás o invitas a visitarte.
- **Cómo pedirlo:** da el nombre, la dirección y el horario reales.
- **Ejemplos:**
  - `/location Café La Esquina, Cra. 7 #23-45, Pereira, abierto hoy de 7 a.m. a 8 p.m.`

#### `/cta-button`

- **Qué hace:** botón de llamada a la acción que aparece, late y recibe un toque. Tres tipos: WhatsApp (con el número), enlace
  (con la URL) o teléfono.
- **Cuándo usarlo:** al final del video (los últimos 2 a 4 s) o cuando dices "escríbenos", "pide el tuyo", "llámanos".
- **Cómo pedirlo:** da el texto y el número o la URL reales; nunca se inventan.
- **Ejemplos:**
  - `/cta-button WhatsApp "Cotiza tu evento" 300 123 4567 al final`
  - `/cta-button enlace "Mira el catálogo" https://tumarca.com`

### 2.10 Gráficos de producción

#### `/lower-third`

- **Qué hace:** nombre y cargo (o un tema) que entra de lado, con los colores y las fuentes de tu marca, sin tapar la cara.
- **Cuándo usarlo:** la primera vez que aparece cada persona (de 2,5 a 4 s) o para rotular un tema. Para videos verticales
  también está `/name-tag`.
- **Cómo pedirlo:** nombre y cargo tal como se escriben. Estilos: barra, píldora o minimal.
- **Ejemplos:**
  - `/lower-third Ana Pérez, Fundadora, cuando aparece por primera vez`
  - `/lower-third estilo minimal a la derecha con el tema "Logística del evento"`

#### `/chapter-card`

- **Qué hace:** tarjeta de capítulo o sección ("01 · El problema") a pantalla completa o como banda sobre el video.
- **Cuándo usarlo:** en cada sección de un video largo (YouTube, tutoriales, webinars), de 1 a 1,5 s.
- **Cómo pedirlo:** da el número y el título de cada capítulo, o pide que salgan del guion.
- **Ejemplos:**
  - `/chapter-card "2 · La solución" como banda en el minuto 0:42`
  - `/chapter-card una tarjeta por cada sección del guion`

#### `/progress-bar`

- **Qué hace:** barra de progreso fina que se llena durante el video (o un tramo), con marcas opcionales por paso.
- **Cuándo usarlo:** tutoriales y videos largos, para que se vea cuánto falta.
- **Cómo pedirlo:** arriba o abajo, y los segundos donde empieza cada paso si quieres marcas.
- **Ejemplos:**
  - `/progress-bar arriba en todo el video`
  - `/progress-bar abajo, con marcas donde empieza cada capítulo`

#### `/social-banner`

- **Qué hace:** muestra tus usuarios de redes con una invitación a seguir sin presión (nunca "sígueme para más"), tomados de la
  configuración de tu marca.
- **Cuándo usarlo:** una vez hacia el 30–40 % de un video largo, o en la pantalla final. En videos cortos, solo si es la única
  CTA.
- **Cómo pedirlo:** di el momento; si no tienes usuarios guardados, te los pide.
- **Ejemplos:**
  - `/social-banner con mi Instagram y mi TikTok en el segundo 12`

#### `/logo-sting`

- **Qué hace:** anima la entrada del logo: a pantalla completa con fondo de color y un brillo, o pequeño en una esquina.
- **Cuándo usarlo:** al inicio (de 0 a 2 s), al final, o en una esquina en cualquier momento.
- **Cómo pedirlo:** usa el logo de `.pixelpop/assets/`. Si no hay, te lo pide o usa el nombre de la marca como texto.
- **Ejemplos:**
  - `/logo-sting al inicio a pantalla completa`
  - `/logo-sting pequeño en la esquina durante el cierre`

#### `/end-screen`

- **Qué hace:** pantalla final con la única CTA de la pieza, el logo y el usuario, en los colores de tu marca.
- **Cuándo usarlo:** para cerrar un video (de 2 a 4 s). En videos cortos que se repiten en bucle, mejor muy corta o ninguna.
- **Cómo pedirlo:** da la CTA o deja que salga de `/cta`.
- **Ejemplos:**
  - `/end-screen "Guárdalo para tu próxima cotización" con mi @`

#### `/b-roll`

- **Qué hace:** inserta B-roll sobre el video principal (solo imagen; la voz sigue sonando): de tu material, de las fotos de tu
  marca o de clips generados con IA, puestos sobre las palabras que necesitan ilustrarse.
- **Cuándo usarlo:** un video de alguien hablando que se siente estático. Cada toma dura de 1,5 a 3 s.
- **Cómo pedirlo:** di de qué carpeta sale el material. Primero usa lo tuyo; los clips de IA muestran el costo antes. Nunca
  usa material sacado de internet.
- **Ejemplos:**
  - `/b-roll usa los clips de la carpeta broll-montaje cuando hablo de la decoración`
  - `/b-roll hazlo menos estático, tú eliges los momentos`

---

## 3. `pixel-pop-type`: subtítulos y textos

Todos los textos usan las fuentes y los colores de tu marca, y se pueden combinar entre sí y con los efectos de
`pixel-pop-video` en el mismo render.

### 3.1 Comandos generales

#### `/type`

- **Qué hace:** comando general de tipografía: planea y aplica subtítulos animados más textos en pantalla (gancho, título
  detrás, cita, palabra clave, sección, cuenta regresiva, encuesta, texto animado) en un solo render.
- **Cuándo usarlo:** quieres subtítulos y textos en un video y no tienes un comando específico en mente. También muestra la
  lista de comandos del plugin.
- **Cómo pedirlo:** nombra lo que quieres, o di "ponle textos" y Claude elige el estilo por tu marca y agrega, como mucho, 2 o
  3 textos extra donde el video los pida.
- **Ejemplos:**
  - `/type subtítulos neón y un título detrás de mí al inicio`
  - `/type ponle subtítulos y textos a reel.mp4, tú eliges`

#### `/captions`

- **Qué hace:** subtítulos animados palabra por palabra en uno de los 16 estilos, elegido según tu marca y tu nicho.
- **Cuándo usarlo:** quieres subtítulos y no sabes qué estilo. Premium o calmado: `minimal` o `elegant`. Educación: `box` o
  `highlighter`. Venta o motivación: `impact` (videos cortos) o `classic`. Divertido: `pop`, `3d` o `emoji`.
- **Cómo pedirlo:** solo el video. El motor transcribe solo; Claude te pide confirmar nombres propios y marcas antes de
  renderizar.
- **Ejemplos:**
  - `/captions mi-reel.mp4`
  - `/captions solo del segundo 0 al 20, arriba para que no tape el producto`

### 3.2 Los 16 estilos de subtítulos

**Cómo se usan todos:** el comando + el video. Van sobre todo el video o sobre el tramo que digas. Lo que puedes pedir en
cualquier estilo:

- **Correcciones** de marcas y nombres: "escribe WhatsApp, no wasap".
- **Fuente** (cualquiera de `/fonts` o un archivo de tu marca), **color** de resaltado y **tamaño**.
- **Mayúsculas**, **palabras por bloque** y **posición** (debajo de la cara por defecto, centro o arriba).
- **Idioma** de la transcripción (español por defecto). Para otro idioma, usa `/translate-captions`.

Si el video tiene un título grande al inicio, los subtítulos empiezan después para no encimarse.

| Comando | Qué hace | Cuándo usarlo | Ejemplo de prompt |
|---|---|---|---|
| `/captions-classic` | Blanco con contorno negro; la palabra que se dice se enciende en tu color de resaltado | El comodín: funciona en casi todo, también en videos largos | `/captions-classic entrevista.mp4` |
| `/captions-box` | La palabra que se dice aparece dentro de una caja del color de acento | Educación y tutoriales | `/captions-box tutorial.mp4 con la caja en mi color de marca` |
| `/captions-pop` | Cada palabra entra con un saltito al decirse | Tono divertido y dinámico | `/captions-pop reel-divertido.mp4` |
| `/captions-karaoke` | Las palabras se pintan en el color de resaltado a medida que se dicen | Frases que se leen completas, ritmo medio | `/captions-karaoke mi-reel.mp4` |
| `/captions-impact` | Una o dos palabras gigantes por bloque que golpean la pantalla | Videos cortos y contundentes; en charlas largas, mejor `classic` o `minimal` | `/captions-impact hook-15s.mp4` |
| `/captions-minimal` | Finos, sin contorno, discretos; las palabras aparecen suavemente y van un poco más abajo | Marcas premium, voces calmadas, ritmo lento | `/captions-minimal testimonio-novios.mp4` |
| `/captions-typewriter` | Letra por letra con cursor, dentro de una caja oscura | Tono tech o de máquina de escribir | `/captions-typewriter tip-de-ia.mp4` |
| `/captions-neon` | Brillo de neón que parpadea al decirse la palabra | Noche, fiesta, videos oscuros; revisa el contraste en videos claros | `/captions-neon fiesta.mp4 con el brillo en rosado` |
| `/captions-highlighter` | Un trazo de marcador se desliza detrás de la palabra que se dice | Educación, tips, explicaciones | `/captions-highlighter clase.mp4` |
| `/captions-bubble` | Dentro de una burbuja de chat blanca; la palabra dicha en el color de acento | Tono cercano, de conversación | `/captions-bubble respuesta-a-clientes.mp4` |
| `/captions-behind` | Subtítulos gigantes **detrás** de la persona, que tapa parte del texto | Tramos de 3 a 15 s con frases cortas y la persona quieta; tarda más y no se combina con zooms en el mismo tramo | `/captions-behind solo en el hook, del 0 al 5` |
| `/captions-emoji` | Estilo clásico más un emoji que salta cuando se dice una palabra clave | Tono cercano; un emoji cada 2 o 3 bloques, sin inundar | `/captions-emoji con 💰 en "precio" y 🔥 en "oferta"` |
| `/captions-elegant` | Serif; la palabra que se dice pasa a cursiva dorada | Bodas, lujo, marcas sobrias con personalidad | `/captions-elegant video-boda.mp4` |
| `/captions-3d` | Letras pesadas con volumen; la palabra dicha se inclina y crece | Tono enérgico y divertido | `/captions-3d promo.mp4` |
| `/captions-retro` | Píxel de videojuego en colores que rotan (los colores son fijos del estilo) | Gaming, nostalgia; solo si tu marca admite colores juguetones | `/captions-retro gameplay.mp4` |
| `/captions-handwritten` | Manuscritos que se escriben solos, con subrayado en la palabra dicha | Tono personal, artesanal, de diario | `/captions-handwritten carta-a-clientes.mp4` |

### 3.3 Textos en pantalla

#### `/title-hook`

- **Qué hace:** título grande al inicio que aparece palabra por palabra, con una palabra clave resaltada en una caja de color,
  ubicado encima de la cara.
- **Cuándo usarlo:** en los primeros 2 a 4 s. El texto complementa el hook hablado, no lo repite. Máximo unas 8 palabras.
- **Cómo pedirlo:** da el texto (se usa tal cual) y la palabra a resaltar, o pide que lo proponga.
- **Ejemplos:**
  - `/title-hook "Tu boda no necesita 200 invitados", resalta "200"`
  - `/title-hook propón uno para este video`

#### `/title-behind`

- **Qué hace:** título gigante **detrás** de la persona, que queda delante del texto (recorte sin pantalla verde).
- **Cuándo usarlo:** el hook de apertura o una frase clave. De 1 a 3 palabras cortas, de 2 a 4 s. No lo juntes con efectos de
  cámara en el mismo tramo.
- **Cómo pedirlo:** da el texto; con `/` separas las líneas.
- **Ejemplos:**
  - `/title-behind "TRES/ERRORES" al inicio`
  - `/title-behind "Glow Skin" los primeros 2,5 segundos`

#### `/name-tag`

- **Qué hace:** tarjeta de nombre y cargo para videos verticales, con @usuario opcional.
- **Cuándo usarlo:** cuando aparece la persona o habla un entrevistado por primera vez, de 3 a 4 s. Para videos horizontales
  largos, `/lower-third` tiene más estilos.
- **Cómo pedirlo:** nombre, cargo y usuario tal como se escriben.
- **Ejemplos:**
  - `/name-tag Ana Gómez, Fundadora, @mimarca al segundo 1`

#### `/stat`

- **Qué hace:** una cifra que cuenta hacia arriba en pantalla con su etiqueta, sincronizada con el momento en que se dice.
- **Cuándo usarlo:** cuando dices un número real (nunca inventado ni redondeado hacia arriba). Dura de 2 a 3 s.
- **Cómo pedirlo:** da la cifra con su símbolo ($, %, +) y la etiqueta.
- **Ejemplos:**
  - `/stat "3.500" con la etiqueta "invitados atendidos" cuando lo digo`
  - `/stat "+120%" de crecimiento en el segundo 6`

#### `/quote`

- **Qué hace:** frase destacada con comillas grandes, entrada palabra por palabra y línea de autor.
- **Cuándo usarlo:** una frase del video que merece recordarse o un testimonio real que tú das. Nunca se inventan citas ni
  autores. De 3 a 6 s.
- **Cómo pedirlo:** da la frase, el autor (si lo hay) y 1 o 2 palabras para resaltar.
- **Ejemplos:**
  - `/quote "La calidad nunca es un accidente", Ana Gómez, resalta "calidad"`
  - `/quote la frase que digo en el segundo 12, sin autor`

#### `/keyword`

- **Qué hace:** una palabra enorme que golpea la pantalla con una sacudida, opcionalmente sobre un color a pantalla completa.
- **Cuándo usarlo:** en la palabra más importante de una frase ("GRATIS", "NUNCA", "3X"). De 1 a 1,5 s; máximo 2 o 3 por video.
- **Cómo pedirlo:** da la palabra y el momento.
- **Ejemplos:**
  - `/keyword "GRATIS" cuando lo digo`
  - `/keyword "NUNCA" a pantalla completa con el color de mi marca`

#### `/section`

- **Qué hace:** separador de sección ("Parte 2", "Paso 3") como etiqueta encima de la cara o como telón a pantalla completa.
- **Cuándo usarlo:** cuando pasas a otra parte, paso o tip. En barra, de 2 a 3 s; a pantalla completa, de 1,5 a 2 s (tapa a la
  persona). Para videos horizontales largos también está `/chapter-card`.
- **Cómo pedirlo:** da la etiqueta y el título.
- **Ejemplos:**
  - `/section "Paso 2 · Revisa el contrato" cuando empiezo el segundo paso`
  - `/section a pantalla completa entre cada tip`

#### `/countdown`

- **Qué hace:** cuenta regresiva 3-2-1 con un anillo, o un reloj de oferta (HH:MM:SS) que va bajando.
- **Cuándo usarlo:** el 3-2-1 antes de una revelación o un antes y después. El reloj, solo para un plazo real de una oferta:
  nunca se inventa urgencia.
- **Cómo pedirlo:** di el momento; para el reloj, da la hora real que queda.
- **Ejemplos:**
  - `/countdown 3-2-1 antes de mostrar el salón decorado, que termine en "¡YA!"`
  - `/countdown reloj con 02:15:00 y el texto "La promo termina en"`

#### `/poll`

- **Qué hace:** tarjeta tipo encuesta con 2 a 4 opciones que invita a comentar, con porcentajes animados y un toque en una
  opción, ambos opcionales.
- **Cuándo usarlo:** cerca del final, como CTA de comentarios (una sola CTA por pieza). La pregunta debe ser fácil de
  responder.
- **Cómo pedirlo:** da la pregunta y las opciones. Los porcentajes, solo si los das tú.
- **Ejemplos:**
  - `/poll "¿Boda de día o de noche?" con las opciones Día y Noche, al final`
  - `/poll "¿Cuál pruebas primero?": Sérum, Crema, Tónico`

#### `/animated-text`

- **Qué hace:** texto libre en pantalla con una de 9 animaciones de entrada: typewriter, slide, bounce, wave, blur, mask,
  outline, glitch o kinetic.
- **Cuándo usarlo:** una frase que no es subtítulo: un tip, una afirmación, una etiqueta. De 2 a 4 s. Calmado o premium: mask,
  blur, slide. Divertido: bounce, wave. Tech: typewriter, glitch. Enérgico: kinetic, outline.
- **Cómo pedirlo:** da el texto, la animación (o el tono) y el momento.
- **Ejemplos:**
  - `/animated-text "3 errores al cotizar tu evento" con animación mask del 5 al 8`
  - `/animated-text "Cupos limitados" arriba, algo enérgico`

### 3.4 Herramientas

#### `/fonts`

- **Qué hace:** muestra la biblioteca de 44 fuentes gratuitas (impacto, modernas, elegantes, manuscritas, divertidas, retro)
  junto a las fuentes de tu marca, y te ayuda a elegir una o a usar un archivo de fuente propio.
- **Cuándo usarlo:** quieres ver las fuentes, cambiar la tipografía de un texto o usar otra fuente.
- **Cómo pedirlo:** solo el comando; puedes pedir un texto de muestra.
- **Ejemplos:**
  - `/fonts`
  - `/fonts muéstramelas con el texto "Eventos Aurora"`
  - `/fonts quiero una manuscrita para los subtítulos`

#### `/srt`

- **Qué hace:** exporta los subtítulos de un video como archivo `.srt` (para YouTube, LinkedIn, anuncios o cualquier editor),
  transcrito en tu computador con tiempos por palabra y corrección de nombres de marca.
- **Cuándo usarlo:** necesitas el archivo de subtítulos y no subtítulos quemados en el video.
- **Cómo pedirlo:** el video y, si no es español, el idioma. Puedes pedir menos palabras por subtítulo.
- **Ejemplos:**
  - `/srt webinar.mp4`
  - `/srt entrevista.mp4 en inglés, corrige "Pixel Pop" y "Cartagena"`

#### `/translate-captions`

- **Qué hace:** traduce los subtítulos de un video a otro idioma: quemados en el video (en cualquier estilo) y como `.srt`
  traducido, con los mismos tiempos.
- **Cuándo usarlo:** quieres publicar el mismo video para otra audiencia.
- **Cómo pedirlo:** di el idioma y el estilo. Si no dices el idioma, te lo pregunta.
- **Ejemplos:**
  - `/translate-captions al inglés, estilo classic`
  - `/translate-captions al portugués, solo el .srt`

---

## 4. Recetas: comandos que se combinan

| Para… | Pide, en este orden |
|---|---|
| Arrancar un proyecto nuevo | `/studio-setup` → `/brand` → `/research` → `/content-plan` |
| Planear la semana rápido | `/trends` → `/ideas` (guarda las que te gusten) → `/content-plan esta semana` |
| Un reel hablado de principio a fin | `/hook` → `/script` → grabas → `/video-edit` → `/review` |
| Un reel con lo que ya grabaste | `/video-edit` (ya incluye voz, silencios, subtítulos, música y SFX) → `/review` |
| Un video sin grabar | `/script` → `/video-generate` → `/review` |
| Un video con clips tuyos y tomas de IA | `/script` → `/video-assemble` → `/captions` |
| Sacarle todo a un evento | `/event-coverage` antes → grabas con la lista de tomas → `/video-edit` y `/carousel` después |
| Un video horizontal para todas las redes | `/reframe` → `/captions` → `/thumbnail` (YouTube) y `/story-frame` (portada) |
| Vender un producto en video | `/video-edit` + "ponle `/price-pop`, `/product-card` y `/cta-button` de WhatsApp al final" |
| Un tutorial largo | `/chapter-card` + `/progress-bar` + `/lower-third` + `/steps` → `/srt` para YouTube |
| Una campaña de anuncios | `/ad-angles` → `/post` y `/video-edit` para las variantes → `/review` |
| Vender hoy por historias | `/stories` → `/story-frame` para cada lámina |

Los efectos de `pixel-pop-video` y los textos de `pixel-pop-type` se pueden pedir todos en un mismo mensaje y salen en un solo
render:

```text
/video-edit reel.mp4: limpia la voz, corta silencios, zoom cuando digo "gratis", subtítulos karaoke,
título detrás de mí al inicio, música chill y el botón de WhatsApp al final
```
