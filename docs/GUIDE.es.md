# Guía de Pixel Pop Studio

Esta guía te ayuda a crear contenido para redes con **ChatGPT de escritorio con Codex** o **Claude**.
Puedes pedir lo que quieres con tus propias palabras, aunque nunca hayas diseñado una imagen ni editado un video.

---

## 1. ¿Qué es?

Pixel Pop Studio reúne herramientas para crear contenido de principio a fin.

**idea → investigación → plan → gancho → guion o textos → imagen o video → revisión → listo para publicar**

Viene en tres partes (plugins). Instala las que necesites:

| Plugin | Para qué sirve |
|---|---|
| **pixel-pop-studio** | Estrategia y textos: investigación, calendario de contenido, ganchos, historias, llamados a la acción, copies, guiones. Y piezas de imagen: posts, carruseles, banners, flyers, miniaturas e historias. |
| **pixel-pop-video** | Editor de video: corta silencios, limpia la voz, zooms, transiciones, gráficos (precios, pasos, comparativos, nombres), música y efectos de sonido, y clips generados con IA. |
| **pixel-pop-type** | Subtítulos animados (16 estilos) y textos en pantalla: gancho, título detrás de la persona, cita, palabra clave, cuenta regresiva, encuesta y texto animado. |

**Tu marca es tuya.** Pixel Pop no trae colores, fuentes ni forma de hablar de nadie. Cada proyecto guarda los suyos en una
carpeta llamada `.pixelpop/` y todo lo que se crea respeta esa marca.

---

## 2. Qué necesitas

Elige una de estas opciones.

- **[ChatGPT de escritorio con Codex](#codex-openai)** con acceso a los complementos y a la carpeta de tu proyecto.
- **Claude** con un plan de pago. Usa la pestaña **Code** de la app de escritorio o Claude Code en la terminal.
  En claude.ai (navegador) solo funciona la parte de estrategia y textos (ver sección 10).

Reserva unos **7 GB libres** y una conexión a internet para la primera instalación. El asistente revisará qué herramientas
faltan y puede pedirte permiso para instalarlas. **APIMart** solo es necesario si quieres generar imágenes o clips de pago
con IA. Puedes editar tus fotos y videos, poner subtítulos y preparar contenido sin conectar APIMart.

---

## 3. Instalar

### Codex (OpenAI)

Abre **ChatGPT de escritorio** y entra en **Codex**. La [guía visual](https://criqui-tech.github.io/pixel-pop-studio/#instalacion-chatgpt) te permite copiar los valores de cada campo.

1. Abre **Complementos**. En **Administra complementos, skills y MCP**, entra en **Marketplace** y pulsa
   **Agregar marketplace**. Se abrirá la ventana **Agregar marketplace de complementos**.
2. En **Origen**, pega `criqui-tech/pixel-pop-studio`.
3. En **Referencia de Git**, escribe `main`.
4. Deja **Rutas dispersas** vacío. Si ves `plugins/codex` en gris, es solo un ejemplo.
5. Pulsa **Agregar marketplace**. Vuelve a **Complementos** y selecciona el catálogo **Pixel Pop Studio**.
6. Abre cada ficha y pulsa **+** para instalar el complemento.
   - **pixel-pop-studio** te ayuda a crear textos e imágenes.
   - **pixel-pop-video** te permite editar tus videos.
   - **pixel-pop-type** añade títulos y subtítulos.
7. En Codex, abre la carpeta donde tienes tus fotos o videos. Inicia un chat local nuevo y envía este mensaje.

   ```text
   $studio-setup Prepara Pixel Pop y comprueba las imágenes, el video y los subtítulos.
   Omite APIMart y cualquier generación de pago.
   ```

Espera el informe de la prueba y sigue con el paso 3 de [Primer uso](#4-primer-uso-una-sola-vez).
Si quieres investigar con varios agentes a la vez, consulta las [opciones avanzadas de Codex](../README.md#44-codex-openai).

### App de Claude (Mac o Windows)
1. Abre la app y ve a **Personalizar → Plugins**.
2. Toca **Agregar → Agregar marketplace** y escribe: `criqui-tech/pixel-pop-studio`. Toca **Sincronizar**.
3. Busca cada plugin (**pixel-pop-studio**, **pixel-pop-video**, **pixel-pop-type**) y toca **Agregar**.

### Claude Code (terminal)
Escribe estos mensajes en Claude Code, uno por uno:
```
/plugin marketplace add criqui-tech/pixel-pop-studio
/plugin install pixel-pop-studio@pixel-pop-studio
/plugin install pixel-pop-video@pixel-pop-studio
/plugin install pixel-pop-type@pixel-pop-studio
```

### Actualizar

- En ChatGPT de escritorio, busca **Pixel Pop Studio** en **Complementos → Marketplace** y revisa si hay actualizaciones.
- En Claude de escritorio, ve a **Personalizar → Plugins → Pixel Pop Studio → Sincronizar**.
- En Claude Code, escribe `/plugin marketplace update pixel-pop-studio`.

---

## 4. Primer uso (una sola vez)

1. **Abre la carpeta de tu proyecto** en Codex o Claude. Si todavía no tienes una, crea una carpeta llamada `Mi marca`.
2. Si todavía no hiciste la prueba, envía **`$studio-setup`** en Codex o **`/studio-setup`** en Claude.
   El asistente instala lo que falta y te muestra una tabla con lo que quedó listo. Puedes omitir APIMart.
   Preparar el editor de video tarda de 10 a 40 minutos y descarga unos 3,5 GB la primera vez.
3. Escribe **`$brand`** en Codex o **`/brand`** en Claude. El asistente busca tus colores, fuentes, logo y textos en la
   carpeta. Te pregunta a qué te dedicas, a quién le hablas y qué tono usas. Al final puedes corregir el resumen.

Si trabajas para varias marcas, usa **una carpeta por marca** y repite el paso 3 en cada una.

**Para usar los ejemplos de esta guía en Codex**, cambia la barra `/` por el signo `$`. Por ejemplo, `/video-edit`
se escribe `$video-edit`. También puedes decir «Recorta los silencios de mi video y añade subtítulos grandes».

---

## 5. Cómo pedir las cosas

Puedes hablar normal ("hazme un carrusel sobre…") o usar un comando. Si no sabes por dónde empezar, escribe **`/studio`** y lo
que quieres lograr. Claude avanza por fases y **te pide tu visto bueno entre una y otra**.

### Recetas

**Planear el contenido (lo más importante)**
> `/studio` planea mi mes de enero para Instagram y TikTok, 3 reels y 2 carruseles por semana

1. **Investigar.** `/research` lanza 4 agentes que buscan en internet al mismo tiempo: tendencias de tu sector, lo que hacen
   tus competidores, lo que pregunta tu audiencia y las fechas importantes del período. Todo con fuentes.
2. **Tus ideas.** Lo que se te ocurra, díselo a `/ideas` cuando quieras ("grabar al equipo montando a las 4 a.m."). Las
   convierte en ángulos con puntaje y las guarda en `content/ideas.md`.
3. **El plan.** `/content-plan` junta la investigación, tus ideas y el playbook de tu sector. Te entrega el calendario con
   el objetivo de cada pieza (alcance, comunidad, autoridad o venta), 2–3 series fijas, los días de grabación agrupados
   y qué piezas salen de cada video grande. Espera tu aprobación antes de crear las piezas.
4. **Cada semana.** `/trends` te dice qué tendencias aprovechar ya y hasta cuándo.

**Ejemplo de punta a punta: una productora de eventos**
> `/brand` → sector "producción de eventos", subsector bodas y corporativos, Medellín.
> `/trends` → "lo que está pegando esta semana en decoración y bodas", con fecha límite.
> `/event-coverage` boda del 14 de febrero → lista de tomas para el día (timelapse del montaje, momentos clave, testimonio,
> historias en vivo con permiso) y el paquete de piezas antes, durante y después (recap a las 24–72 h, aftermovie,
> carrusel de detalles, colaboración con proveedores).
> `/content-plan` febrero → el calendario incluye la boda, las series "Detrás del montaje" y "Pregúntale al productor",
> contenido para la temporada de eventos corporativos y una venta suave ("agenda tu fecha").
> `/stories` → la secuencia de historias del día del evento.

**Un carrusel**
> `/carousel` los 3 errores al comprar tu primer carro

Siempre te pregunta primero **el formato y el tamaño** (por ejemplo 1080×1350 para el feed de Instagram) y cuántas láminas.
Escribe los textos con tu voz, arma las láminas con tus fuentes y tu logo, y te muestra el resultado.

**Un post, flyer, banner o miniatura**
> `/post` lanzamiento del nuevo sérum · `/flyer` taller del 14 de diciembre · `/thumbnail` para mi video de YouTube

**Un guion para video**
> `/script` reel de 30 segundos sobre cómo elegir talla

El guion dice, toma por toma, qué se graba, qué se genera con IA y qué gráficos van, con efectos de sonido y música.

**Editar un video que grabaste**
> `/video-edit` (adjunta o nombra el video) "edítalo para reel"

Claude corta los silencios, limpia la voz, propone de 3 a 6 efectos en los momentos clave, música de tu biblioteca y efectos
de sonido. Te muestra el plan en una tabla, después **fotos de control**, y al final el video.

**Subtítulos**
> `/captions` o un estilo concreto: `/captions-karaoke`, `/captions-elegant`, `/captions-neon`…

Si no eliges estilo, Claude escoge uno que vaya con tu marca. Revisa los nombres y marcas que el transcriptor escribe mal antes
de entregar. Para subtítulos y textos juntos: **`/type`**.

**Subtítulos en otro idioma o archivo .srt**
> `/translate-captions` al inglés · `/srt` para subir a YouTube

**Video con IA o mixto**
> `/video-generate` un clip de 5 segundos de una taza de café humeante · `/video-assemble` con el guion de la pieza

Antes de generar, Claude te muestra **qué va a crear y cuánto cuesta**. Nada se genera sin tu "sí".

**Revisar antes de publicar**
> `/review`

Puntaje y correcciones: gancho en los primeros 3 segundos, una sola llamada a la acción, ortografía, zonas seguras de cada red,
derechos de autor y fidelidad a tu marca.

### Corregir el color de una grabación Log

Abre el [comparador de Pixel Pop](https://criqui-tech.github.io/pixel-pop-studio/#color). Elige retrato, exterior
o noche y arrastra la línea. En las muestras, la parte plana es una simulación. Para ver tu grabación, pulsa
**Mi video**. El navegador procesa el archivo en tu dispositivo.

1. **Elige el perfil con el que grabaste.** Una LUT técnica transforma los colores de tu cámara a Rec.709,
   el punto de partida para aplicar el estilo. Guarda el archivo `.cube` junto al video y ábrelo en el comparador.
   - **Sony S-Log3**. Revisa si el ajuste de color era **S-Gamut3.Cine** o **S-Gamut3**. Si tienes dudas,
     [comprueba el espacio de color con Sony](https://helpguide.sony.net/di-app/cb/v1/en/Content/Color_correction_Rec709.htm).
     Usa una LUT para esa combinación exacta. El [paquete de Sony](https://www.sony.com/electronics/support/software/00263050)
     incluye la opción S-Gamut3.Cine con S-Log3. Si viene en ZIP, extrae el archivo antes de abrirlo.
   - **Osmo Pocket 3**. En [Descargas de DJI](https://www.dji.com/osmo-pocket-3/downloads), busca
     **DJI OSMO Pocket 3 D-Log M to Rec.709**. Los archivos «Rec.709 to Color Grading» son acabados creativos.
   - Si ya convertiste el material a **Rec.709**, elige **Ya corregido** para evitar una segunda conversión.
2. **Elige un acabado.** Pulsa **Solo corrección** para revisar el color de base. Después explora los 30 estilos
   de Pixel Pop en cinco grupos.

   | Grupo | Acabados |
   |---|---|
   | Cine | Marea, Duna, Titanio, Negativo 35, Cobalto, Plata |
   | Retrato | Seda, Miel, Pétalo, Editorial, Latte, Marfil |
   | Viajes | Laguna, Hora dorada, Olivo, Postal, Glaciar, Terracota |
   | Noche | Neón, Tungsteno, Jade, Medianoche, Sodio, Ultravioleta |
   | Clásicos | Cine, Cálido, Frío, Vívido, Vintage, Blanco y negro |

3. **Compara dos opciones.** En un retrato, prueba **Seda** al 65 % y pulsa **Fijar a la izquierda**. Elige
   **Miel** al 50 % y arrastra la línea sobre el rostro. Fíjate en la piel y las sombras. La izquierda mantiene
   el primer estilo y su intensidad. La instrucción y la descarga usan el lado derecho. Si te gusta más la
   opción de la izquierda, pulsa **Intercambiar lados**.
4. **Selecciona el acabado que prefieras** y copia la instrucción en Claude o en un chat local de Codex en
   ChatGPT de escritorio. Abre la carpeta donde guardaste el video y la LUT de cámara. Con Pixel Pop Video
   **0.3.7** o posterior, el asistente puede preparar una muestra de tres segundos antes de exportar una copia completa.

Prueba las comparaciones de [retrato](https://criqui-tech.github.io/pixel-pop-studio/?prueba=retrato#color),
[exterior](https://criqui-tech.github.io/pixel-pop-studio/?prueba=exterior#color) y
[noche](https://criqui-tech.github.io/pixel-pop-studio/?prueba=noche#color).

También puedes descargar la LUT creativa del estilo seleccionado. Aplícala una sola vez al 100 % sobre el video
en Rec.709. La descarga ya incluye la intensidad elegida.

Si tu navegador no reproduce el original, prueba una copia en MP4 con H.264 o pide la muestra al asistente.
Para comparar dos cámaras, corrige cada grabación por separado y usa el mismo acabado en las dos.

### Consejos
- **Da los datos reales**: precios, fechas, direcciones, teléfonos, resultados. Claude **nunca los inventa**; si faltan, te
  los pregunta.
- Para cambios, dilo con tus palabras: "más grande", "otro color", "quita la música", "el gancho más corto". Claude ajusta el
  plan y vuelve a generar.
- Pide "muéstrame opciones" cuando no estés seguro: ganchos, estilos de subtítulos y textos vienen en varias variantes.

---

## 6. Dónde quedan tus archivos

Todo queda en la carpeta de tu proyecto:

```
Mi marca/
├── .pixelpop/            ← tu marca (ver sección 7)
└── content/
    ├── ideas.md          ← banco de ideas
    ├── research/         ← investigaciones
    ├── trends/           ← tendencias de la semana
    ├── events/           ← coberturas de eventos
    ├── plans/            ← calendarios de contenido
    └── pieces/
        └── 2026-12-04-errores-primer-carro/
            ├── brief.md      ← objetivo y ángulo de la pieza
            ├── copy.md       ← textos y caption listo para pegar
            ├── script.md     ← guion (videos)
            ├── prompts.json  ← lo que se pidió a la IA y lo que costó
            ├── credits.md    ← créditos de música y sonidos
            └── renders/      ← imágenes y videos finales
```

Tus videos originales **nunca se modifican**: siempre sale un archivo nuevo.

---

## 7. Tu marca (`.pixelpop/`)

| Archivo | Qué guarda |
|---|---|
| `brand.md` | A qué te dedicas, tu oferta, tu audiencia y sus 10 dolores principales, tus temas, redes e idioma. |
| `voice.md` | Cómo hablas: tono, palabras que sí y que no, tú o usted, emojis, ejemplos. |
| `design-system.md` | Colores (en código hex), fuentes, logo, reglas de lo que sí y no se hace. |
| `config.json` | Formatos por defecto, tus usuarios en redes (para banners y cierres), carpeta de material crudo. |
| `assets/` | Logos, fuentes (`assets/fonts`), fotos de producto, tu propia música (`assets/audio`). |

- Para cambiar algo, escribe `/brand` y di qué cambia ("ahora usamos usted", "nuevo color principal #1F3A2E").
- Si tu marca usa fuentes propias, copia los archivos `.ttf` u `.otf` en `.pixelpop/assets/fonts/`. Escribe `/fonts` para
  verlas junto a las 44 fuentes gratuitas incluidas.
- Sin `voice.md` y `design-system.md` Claude no produce piezas: te ofrece hacer `/brand` primero. Así nunca inventa tu estilo.

---

## 8. Música y efectos de sonido

El editor busca música y efectos en este orden:
1. `.pixelpop/assets/audio/` de tu proyecto (tu música, tu jingle),
2. la carpeta que pongas en `config.json` → `audioLibraryDir`,
3. tu biblioteca personal, `~/.pixelpop/library/audio/`,
4. la biblioteca que viene con el plugin,
5. un pack de 936 sonidos de interfaz libres (clics, notificaciones, éxito, error…) que se instala solo,
6. internet: si no tienes nada que sirva, Claude busca en Openverse música y efectos con licencia libre (CC0 o CC-BY), te
   muestra 2 o 3 opciones con su enlace para escucharlas y descarga la que elijas a tu biblioteca personal.

O sea: **no necesitas tener audio propio para empezar.** Si una pista pide crédito (CC-BY), Claude lo anota en `credits.md`
y te recuerda copiarlo en la descripción de tu publicación.

El plugin trae una lista de 26 audios gratuitos de Pixabay (música de café y efectos como transiciones, pops y clics). Por
su licencia no vienen incluidos: pídele a Claude "muéstrame los audios del pack que me faltan", descárgalos de los enlaces
que te da y dile en qué carpeta quedaron; Claude los ordena en tu biblioteca personal.

Organiza por carpetas, porque los nombres de las carpetas sirven de etiquetas: `music/tranquila/`, `music/energica/`,
`sfx/whoosh/`, `sfx/pop/`. Pide `/audio-library` para que Claude la ordene y la revise.

**Solo música con licencia que permita usarla:** CC0, CC-BY (Claude escribe el crédito en `credits.md`), música comprada o
grabada por ti. **No** sirve música con licencias "NC" (no comercial), "ND" o "SA", ni canciones bajadas de YouTube o Spotify.
Si falta un efecto de sonido, Claude puede crearlo con *earshot*, que además le sirve de **oídos**: Claude no puede oír, así
que earshot escucha cada música o efecto antes de proponértelo y te dice qué tan bien encaja ("coincidencia fuerte",
"plausible", "débil"). Lo que suene bien te lo muestra con su enlace para que tú decidas el gusto.

---

## 9. IA y costos (APIMart)

- APIMart cobra por cada imagen o clip generado. **Claude siempre te muestra antes** el modelo, cuántas piezas y el costo
  estimado, y **espera tu "sí"**. Las pruebas y los cambios de textos o diseño sobre una imagen ya generada no cuestan nada.
- Para conectarla: `/studio-setup`. Crea tu clave en apimart.ai (cuenta → API keys). Lo más seguro es escribirla tú mismo en
  la terminal cuando Claude te lo indique (no se muestra en pantalla).
- La clave se guarda **solo en tu computador** (`~/.pixelpop/credentials.env`). Nunca va al proyecto, a git ni a ningún otro
  archivo. Para borrarla, pídele a Claude "olvida mi clave de APIMart".
- Las imágenes de IA se usan como **fondo o foto**: los textos, tu logo y tus fuentes se ponen encima con diseño, para que
  queden exactos y sin errores de ortografía.

---

## 10. En claude.ai (navegador)

En el navegador no se pueden instalar herramientas ni editar video, pero sí usar la estrategia y los textos: investigación,
calendario, ganchos, historias, llamados a la acción, copies, guiones y prompts de imagen.
1. Consigue los `.zip`: en la app de escritorio pídele a Claude *"descarga el repositorio criqui-tech/pixel-pop-studio y
   genera los zips para claude.ai"* (usa `bash scripts/build-web-zips.sh`; quedan en `dist/web/`).
2. En claude.ai: **Configuración → Capacidades → Skills → Subir skill**, uno por uno.
3. Pega tu `brand.md` y `voice.md` en la conversación (o en un Proyecto de Claude) para que respete tu marca.

---

## 11. Lo que Pixel Pop siempre respeta

- **No inventa datos**: precios, cifras, fechas, direcciones, teléfonos, testimonios ni resultados.
- **Derechos de autor**: nada de personajes, logos o marcas ajenas, ni "al estilo de" un artista vivo, ni parecidos con
  personas reales. Música y fuentes solo con licencia válida.
- **Una sola llamada a la acción por pieza**, y urgencia solo si es real.
- **Tu marca manda**: colores, fuentes y tono salen de `.pixelpop/`.
- **Nada se publica solo**: Claude te entrega los archivos; tú decides cuándo y dónde publicar.

---

## 12. Si algo falla

Primero escribe **`/studio-setup`**: revisa todo, arregla lo que puede y te dice qué pasa en una tabla.

| Lo que ves | Qué hacer |
|---|---|
| "Falta Node / Python / ffmpeg" | Claude lo instala. Si tu computador pide contraseña, escríbela. En Windows puede pedir abrir una terminal nueva. |
| La primera edición tarda mucho | Es normal la primera vez: instala herramientas y modelos (unos 3,5 GB, de 10 a 40 minutos). Después es mucho más rápido. |
| El render falla por el navegador | Instala Google Chrome y vuelve a escribir `/studio-setup`. |
| Los subtítulos escriben mal un nombre | Dile a Claude cómo se escribe: lo corrige en todo el video. |
| "No encuentro tu marca" | Estás en otra carpeta. Abre la carpeta del proyecto o escribe `/brand`. |
| La IA no genera | Revisa tu saldo en apimart.ai o vuelve a guardar la clave con `/studio-setup`. |
| Se ve raro después de actualizar | Escribe "reinstala el motor de video" (Claude corre la instalación de nuevo sin borrar nada tuyo). |

### Mensaje de configuración de respaldo
Si nada de lo anterior funciona (por ejemplo, en un computador con restricciones de la empresa), copia y pega este mensaje
en Claude:

> Configura Pixel Pop Studio en este computador. Corre `/studio-setup` y sigue todos sus pasos sin pedirme comandos. Si la
> descarga del navegador de Remotion falla, usa el Chrome o Chromium instalado (variable `PIXELPOP_BROWSER`). Si no se puede
> descargar el modelo de Whisper, usa Parakeet (`PIXELPOP_ASR=parakeet`). Si SAM 2.1 no se instala, sigue sin él y avísame qué
> efectos quedan limitados. Si algo ya estaba instalado pero falla, corre el `setup.sh` del plugin de video con `--force`.
> Al final muéstrame una tabla con lo que quedó listo y lo que no, y una prueba de imagen y de video.

---

## 13. Palabras que vas a escuchar

| Palabra | Qué significa |
|---|---|
| **Gancho (hook)** | Lo primero que se ve o se escucha; decide si la gente se queda. Puede ser verbal, visual, de texto o de sonido. |
| **CTA** | Llamado a la acción: guardar, comentar, compartir, seguir, escribir por WhatsApp… Uno por pieza. |
| **Zona de enganche** | Los segundos después del gancho que confirman que vale la pena quedarse. |
| **Copy** | Los textos: los de la imagen o el video y el caption de la publicación. |
| **B-roll** | Tomas de apoyo que se ven mientras sigue la voz. |
| **Lower third** | El cartel con nombre y cargo en la parte baja de la pantalla. |
| **Render** | Cuando el computador "fabrica" el video o la imagen final. |
| **Fotos de control** | Capturas rápidas del video antes del render final, para revisar que todo se vea bien. |
| **Zona segura** | La parte de la pantalla que no tapan los botones de Instagram o TikTok. |
| **Marketplace / plugin** | La tienda de donde instalas Pixel Pop / cada una de sus partes. |

---

## 14. Todos los comandos

La [referencia de comandos](COMMANDS.es.md) explica los 124, uno por uno: qué hace, cuándo usarlo, cómo pedirlo y ejemplos
de prompts para copiar. Los más usados:

- **Planificación:** `/research`, `/trends`, `/ideas`, `/content-plan`, `/event-coverage`, `/stories`
- **Diagnóstico y ventas:** `/audit`, `/media-kit`, `/ad-angles`
- **Estrategia y textos:** `/studio`, `/brand`, `/hook`, `/story`, `/cta`, `/copy`, `/script`, `/review`
- **Imágenes:** `/post`, `/carousel`, `/banner`, `/flyer`, `/thumbnail`, `/story-frame`, `/generate`
- **Video:** `/video`, `/video-edit`, `/video-generate`, `/video-assemble`, `/cut-silences`, `/zoom-in`, `/transition`, `/music`,
  `/sfx`, `/lower-third`, `/end-screen` y más de 50 efectos (pídele a Claude "muéstrame los efectos")
- **Subtítulos y textos:** `/type`, `/captions`, `/captions-<estilo>`, `/title-hook`, `/title-behind`, `/keyword`, `/poll`,
  `/animated-text`, `/fonts`, `/srt`, `/translate-captions`

¿Dudas? Pregúntale a Claude: "¿cómo hago…?". Conoce todos los comandos y te guía paso a paso.
