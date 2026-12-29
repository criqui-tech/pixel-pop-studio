# Pixel Pop Studio

[Ver la web de Pixel Pop Studio](https://criqui-tech.github.io/pixel-pop-studio/) · [Probar los ejemplos paso a paso](https://criqui-tech.github.io/pixel-pop-studio/#empezar) · [Comparar LUTs](https://criqui-tech.github.io/pixel-pop-studio/#color) · [Explorar las 124 herramientas](https://criqui-tech.github.io/pixel-pop-studio/#herramientas)

Con Pixel Pop Studio puedes **crear contenido para redes** en [ChatGPT de escritorio con Codex](#44-codex-openai)
o en [Claude](#41-app-de-claude-mac-o-windows). Puedes investigar ideas, planear publicaciones, escribir guiones,
diseñar imágenes, editar videos y añadir subtítulos.

Cada proyecto guarda su diseño y tono de voz en la carpeta `.pixelpop/`. Para crearla, escribe `$brand` en Codex o
`/brand` en Claude. Los comandos están en inglés y el contenido sale en **español** por defecto. Puedes elegir otro
idioma para cada marca.

> **¿No eres técnico?** Lee la [guía paso a paso en español](docs/GUIDE.es.md): está escrita sin jerga, con recetas para
> cada tipo de pieza.
>
> **¿Buscas un comando?** La [referencia de comandos](docs/COMMANDS.es.md) documenta los 124, uno por uno: qué hace, cuándo
> usarlo, cómo pedirlo y ejemplos de prompts.

## Índice

1. [Qué incluye](#1-qué-incluye)
2. [Cómo funciona](#2-cómo-funciona)
3. [Requisitos](#3-requisitos)
4. [Instalación paso a paso](#4-instalación-paso-a-paso)
5. [Primer uso paso a paso](#5-primer-uso-paso-a-paso)
6. [Cómo se trabaja día a día](#6-cómo-se-trabaja-día-a-día)
7. [Todos los comandos](#7-todos-los-comandos)
8. [Tu marca: la carpeta `.pixelpop/`](#8-tu-marca-la-carpeta-pixelpop)
9. [Dónde quedan los archivos](#9-dónde-quedan-los-archivos)
10. [Música y efectos de sonido](#10-música-y-efectos-de-sonido)
11. [IA generativa, costos y seguridad de la API key](#11-ia-generativa-costos-y-seguridad-de-la-api-key)
12. [Reglas que Pixel Pop siempre respeta](#12-reglas-que-pixel-pop-siempre-respeta)
13. [Si algo falla](#13-si-algo-falla)
14. [Para desarrolladores](#14-para-desarrolladores)
15. [Licencia y créditos](#15-licencia-y-créditos)

---

## 1. Qué incluye

Un **marketplace** con tres plugins. Puedes instalar solo los que necesites.

| Plugin | Versión | Para qué | Comandos |
|---|---|---|---|
| `pixel-pop-studio` | 0.3.1 | Estrategia y producción: investigación, plan de contenido, hooks, storytelling, CTAs, copy, guiones, piezas de imagen (posts, carruseles, banners, flyers, miniaturas, historias), generación con IA y revisión de calidad | 18 |
| `pixel-pop-video` | 0.3.5 | Editor de video: más de 60 efectos, línea de tiempo con varios clips, transiciones, lower thirds, banners de redes, B-roll, música y SFX de tu biblioteca, clips generados con IA | 68 |
| `pixel-pop-type` | 0.3.4 | Subtítulos animados en 16 estilos, textos en pantalla (gancho, título detrás de la persona, cita, palabra clave, cuenta regresiva, encuesta, texto animado), `.srt` y subtítulos traducidos, con las fuentes de tu marca + 44 fuentes libres | 31 |

Dónde funciona cada parte:

| | App de Claude (pestaña Code) | Claude Code (terminal) | Codex (OpenAI) | claude.ai (navegador) |
|---|---|---|---|---|
| Estrategia, copy, guiones, prompts | ✅ | ✅ | ✅ (ver [4.4](#44-codex-openai)) | ✅ (con los `.zip`, ver [4.3](#43-claudeai-navegador-solo-estrategia-y-copy)) |
| Agentes de investigación en paralelo | ✅ | ✅ | ✅ (con `install-codex.sh`) | ❌ (en secuencia) |
| Piezas de imagen (PNG) | ✅ | ✅ | ✅ | ❌ |
| Edición de video y subtítulos | ✅ | ✅ | ✅ | ❌ |
| Generación con IA (APIMart) | ✅ | ✅ | ✅ | ❌ |

---

## 2. Cómo funciona

### 2.1 Las piezas del sistema

```mermaid
flowchart LR
  subgraph Repo["Este repo (marketplace)"]
    S["pixel-pop-studio<br/>estrategia · copy · imágenes"]
    V["pixel-pop-video<br/>editor de video"]
    T["pixel-pop-type<br/>subtítulos y textos"]
  end
  subgraph PC["Tu computador"]
    E["~/.pixelpop/engine<br/>motor compartido<br/>(Remotion + ffmpeg + modelos)"]
    K["~/.pixelpop/credentials.env<br/>API key de APIMart"]
  end
  subgraph P["Carpeta de tu proyecto"]
    B[".pixelpop/<br/>marca · voz · diseño"]
    C["content/<br/>investigación · planes · piezas"]
  end
  V -- "setup.sh instala una vez" --> E
  T -- "usa el mismo motor" --> E
  S -- "compose/ (HTML → PNG)" --> C
  S -. "generación IA" .-> K
  E -- "renders" --> C
  B -- "colores, fuentes, voz" --> S & V & T
```

- **Los plugins son instrucciones + herramientas.** Cada comando es una *skill* (`skills/<comando>/SKILL.md`) que le dice a
  Claude qué hacer, en qué orden y con qué reglas. Las reglas de oficio (hooks, storytelling, CTAs, copy, motion graphics,
  medidas por plataforma, copyright) viven en `plugins/pixel-pop-studio/knowledge/` y Claude las carga cuando las necesita.
- **Un solo motor de video compartido.** `pixel-pop-video` y `pixel-pop-type` traen una copia del motor y la instalan **una
  sola vez** en `~/.pixelpop/engine` (controlada por versión). Ahí quedan Remotion 4 + React, ffmpeg, la transcripción
  (faster-whisper, con Parakeet como respaldo), la detección de caras (MediaPipe/YuNet), el recorte de personas y objetos
  (SAM 2.1 y RVM), 44 fuentes y los emojis. Por eso un video puede llevar efectos y subtítulos **en el mismo render**.
- **El compositor de imágenes** (`plugins/pixel-pop-studio/compose/`) arma cada pieza en HTML/CSS con los colores, fuentes
  y logo de tu marca y la convierte en PNG con un navegador sin ventana. Así los textos quedan exactos (los modelos de IA
  fallan con letras y fuentes); la IA, si la usas, solo genera el fondo o la foto.
- **La marca vive en tu proyecto**, no en el repo. Todos los comandos leen `.pixelpop/` antes de producir algo.
- **La IA generativa es opcional** y pasa por un proveedor intercambiable (`engine/providers/`, hoy APIMart).

### 2.2 El flujo de una pieza

Todas las piezas siguen el mismo camino, con tu aprobación entre fases:

```mermaid
flowchart LR
  A["Ideas<br/>/ideas"] --> PL["/content-plan<br/>calendario"]
  T["/trends · /research<br/>(agentes web)"] --> PL
  PL --> H["/hook · /story<br/>/cta · /copy"]
  H --> SC["/script<br/>(videos)"]
  H --> IMG["/post · /carousel<br/>/banner …"]
  SC --> VID["/video-edit<br/>/video-generate<br/>/video-assemble"]
  IMG --> REV["/review"]
  VID --> REV
  REV --> OK["Pieza lista<br/>en renders/"]
```

La planificación es el corazón: `/research` y `/trends` lanzan **4 agentes en paralelo** que buscan en internet (tendencias,
competidores, lo que pregunta tu audiencia y fechas del calendario), `/ideas` guarda y puntúa tus ideas en un banco, y
`/content-plan` junta todo con el playbook de tu sector (producción de eventos primero) para armar el calendario.

`/studio` hace todo este recorrido por ti: te pregunta lo justo, te muestra cada fase y espera tu "sí" antes de seguir.

### 2.3 Cómo se edita un video por dentro

1. **Transcripción** palabra por palabra (con tiempos), para saber dónde cae cada efecto o texto.
2. **Plan** (`plan.json`): una lista de capas `{effect, from, to, …}` más el estilo de la marca (colores y fuentes). Para
   videos de varios clips se usa una **línea de tiempo** (`timeline.json`) con clips grabados, clips de IA, imágenes, B-roll,
   voz en off, transiciones, música y SFX.
3. **Tabla del plan**: Claude te muestra qué pasa en cada segundo y espera tu aprobación.
4. **Fotos de control**: Claude renderiza 2–3 cuadros fijos y los revisa él mismo (que no tape la cara, que se lea todo, que
   nada se salga, que respete la marca). Corrige y repite si hace falta.
5. **Borrador opcional** en 720p (rápido) y **render final**: audio normalizado a −14 LUFS, archivo nuevo (tu original nunca
   se toca).
6. **Cambios**: Claude edita el plan y vuelve a renderizar; la transcripción, las caras y los recortes quedan en caché.

---

## 3. Requisitos

Elige la aplicación que vas a usar.

- **[ChatGPT de escritorio con Codex](#44-codex-openai)** con acceso a los complementos y a la carpeta de tu proyecto.
- **[Claude de escritorio](#41-app-de-claude-mac-o-windows)** (Mac o Windows) en la pestaña **Code**, o **Claude Code**
  en la terminal (Mac, Linux o Windows con Git Bash). Para Claude necesitas un plan de pago.

En ambos casos, ten en cuenta estos requisitos.

- Unos **7 GB libres** en disco y conexión a internet la primera vez (el motor de video descarga ~3,5 GB de herramientas y
  modelos).
- Pixel Pop revisa si tienes **Node.js 18+**, **Python 3.10+** y **ffmpeg/ffprobe** durante el primer uso.
  Tu computador puede pedir permiso para instalar lo que falte.
- Solo necesitas una cuenta de **[APIMart](https://apimart.ai)** si quieres generar imágenes o clips de pago con IA.

---

## 4. Instalación paso a paso

Si usas **ChatGPT de escritorio**, ve directamente a [instalar Pixel Pop desde Complementos](#44-codex-openai).

### 4.1 App de Claude (Mac o Windows)

1. Abre la app de Claude y entra en **Personalizar → Plugins**.
2. Toca **Agregar → Agregar marketplace**.
3. Escribe `criqui-tech/pixel-pop-studio` y toca **Sincronizar**.
4. Busca **pixel-pop-studio** y toca **Agregar**.
5. Repite con **pixel-pop-video** (si vas a editar video) y **pixel-pop-type** (si quieres subtítulos y textos).
6. Abre la pestaña **Code**, elige la carpeta de tu proyecto y sigue con el [primer uso](#5-primer-uso-paso-a-paso).

### 4.2 Claude Code (terminal)

1. Abre Claude Code en la carpeta de tu proyecto:
   ```bash
   cd "ruta/a/mi-proyecto" && claude
   ```
2. Agrega el marketplace (escribe esto dentro de Claude Code):
   ```
   /plugin marketplace add criqui-tech/pixel-pop-studio
   ```
3. Instala los plugins que quieras:
   ```
   /plugin install pixel-pop-studio@pixel-pop-studio
   /plugin install pixel-pop-video@pixel-pop-studio
   /plugin install pixel-pop-type@pixel-pop-studio
   ```
4. Reinicia Claude Code si te lo pide y sigue con el [primer uso](#5-primer-uso-paso-a-paso).

**Desde una copia local del repo** (para probar cambios): `/plugin marketplace add /ruta/a/pixel-pop-studio`.

### 4.3 claude.ai (navegador): solo estrategia y copy

En el navegador no se pueden instalar herramientas, así que solo funcionan las skills de estrategia y textos (research, trends, ideas,
content-plan, stories, event-coverage, hook, story, cta, copy, script, review; los agentes corren en secuencia).

1. Genera los `.zip` en un computador con el repo:
   ```bash
   bash scripts/build-web-zips.sh
   ```
   Quedan en `dist/web/`.
2. En claude.ai: **Configuración → Capacidades → Skills → Subir skill**, un `.zip` a la vez.
3. Pega tu `brand.md` y `voice.md` en la conversación (o en un Proyecto de Claude) para que respete tu marca.

### 4.4 Codex (OpenAI)

Desde **ChatGPT de escritorio** puedes seguir estos pasos o abrir la [guía con campos para copiar](https://criqui-tech.github.io/pixel-pop-studio/#instalacion-chatgpt).

1. Abre **Codex → Complementos** en ChatGPT. En **Administra complementos, skills y MCP**, selecciona la pestaña
   **Marketplace** y pulsa **Agregar marketplace**. Se abrirá **Agregar marketplace de complementos**.
2. Completa el formulario como se muestra en esta tabla.

   | Campo | Qué poner |
   |---|---|
   | **Origen** | `criqui-tech/pixel-pop-studio` |
   | **Referencia de Git** | `main` |
   | **Rutas dispersas** | Deja el campo vacío. El texto gris `plugins/codex` es solo un ejemplo. |

3. Pulsa **Agregar marketplace**. Vuelve a **Complementos** y elige **Pixel Pop Studio**. Abre cada ficha y pulsa **+** para instalarla.
   - **pixel-pop-studio** prepara el proyecto y crea textos, planes e imágenes.
   - **pixel-pop-video** edita tus clips y añade efectos y transiciones.
   - **pixel-pop-type** coloca títulos y subtítulos animados en tus videos.
4. En Codex, abre la carpeta de tu proyecto en el computador. Inicia un chat local nuevo y envía este mensaje.

   ```text
   $studio-setup Prepara Pixel Pop y comprueba las imágenes, el video y los subtítulos.
   Omite APIMart y cualquier generación de pago.
   ```

Cuando veas el informe de la prueba, sigue con [tu marca](#5-primer-uso-paso-a-paso). Los ejemplos de Claude
que empiezan por `/` se escriben con `$` en Codex, como `$brand` o `$video-edit`. También puedes pedirlo con tus palabras.

<details>
<summary>Opcional para usuarios avanzados · Terminal y agentes de investigación</summary>

Si ya agregaste el marketplace en la app, puedes omitir el primer paso. Los agentes adicionales sirven para investigar
en paralelo y son independientes de la edición de imágenes, video y subtítulos.

1. Si usas la terminal de Codex, agrega el marketplace e instala los tres complementos desde `/plugins`.

   ```bash
   codex plugin marketplace add criqui-tech/pixel-pop-studio
   ```

2. Para instalar los agentes de investigación desde una copia local del repositorio, ejecuta el siguiente comando.

   ```bash
   bash scripts/install-codex.sh
   ```

   Los copia a `~/.codex/agents/` (`--project <carpeta>` para un solo proyecto) y te dice qué falta en `~/.codex/config.toml`.
3. Si necesitas búsqueda en vivo para consultar tendencias o acceso a la red para descargar el motor, revisa estos
   ajustes en `~/.codex/config.toml` según los permisos de tu entorno.

   ```toml
   web_search = "live"

   [sandbox_workspace_write]
   network_access = true
   ```

4. Abre una sesión nueva en la carpeta de tu proyecto. Con `/skills` puedes consultar las herramientas disponibles.

Los agentes se llaman `trend_scout`, `competitor_analyst`, `audience_listener` y `calendar_scout`, y
las preguntas con opciones llegan como texto. Esta versión se genera desde las mismas fuentes con
`node scripts/build-codex.mjs`. Todavía no se ha probado de punta a punta en Codex.

</details>

### 4.5 Actualizar

- **ChatGPT de escritorio** · En **Complementos → Marketplace**, busca **Pixel Pop Studio** y comprueba si hay actualizaciones.
- En **Claude de escritorio**, ve a **Personalizar → Plugins → Pixel Pop Studio → Sincronizar**.
- En **Claude Code**, escribe `/plugin marketplace update pixel-pop-studio`.
- Si instalaste los agentes opcionales de Codex, actualízalos con `bash scripts/install-codex.sh` desde el repositorio actualizado.

Al usar un comando después de actualizar, el `setup.sh` del plugin ve la versión nueva del motor y lo actualiza solo
(conserva modelos y caché). Tus marcas y tus contenidos no se tocan.

### 4.6 Desinstalar

- Quita los plugins desde Personalizar → Plugins (app) o con `/plugin uninstall <plugin>@pixel-pop-studio` (Claude Code).
- En ChatGPT de escritorio, quita cada complemento desde **Complementos**. Si instalaste los agentes opcionales,
  puedes quitarlos con `bash scripts/install-codex.sh --uninstall`.
- Para liberar el espacio del motor y borrar la API key, elimina la carpeta `~/.pixelpop/`.

---

## 5. Primer uso paso a paso

### Paso 1 · `/studio-setup` (una sola vez por computador)

Abre la carpeta de tu proyecto y escribe **`$studio-setup`** en ChatGPT de escritorio con Codex o
**`/studio-setup`** en Claude. Si ya hiciste la prueba de la sección 4.4, pasa al paso 2.

| Etapa | Qué hace | Cuánto tarda |
|---|---|---|
| 1. Herramientas | Revisa Node.js, Python y ffmpeg; instala lo que falte (`brew` en Mac, `winget` en Windows, `apt` en Linux) y prepara el compositor de imágenes | 1–5 min |
| 2. Video y subtítulos | Encuentra los plugins instalados y prepara el motor compartido en `~/.pixelpop/engine` | **10–40 min, ~3,5 GB, solo la primera vez** |
| 3. API key de APIMart | Te pregunta si quieres conectar la IA y guarda la clave solo en tu computador (ver [11](#11-ia-generativa-costos-y-seguridad-de-la-api-key)) | 1 min |
| 4. Prueba corta | Arma una imagen de prueba, renderiza 2 fotos de control y un borrador de video, y calcula el costo de una generación **sin generar nada** | 1–2 min |
| 5. Tu proyecto | Revisa si la carpeta ya tiene marca (`.pixelpop/`) | segundos |
| 6. Informe | Tabla **Parte · Estado · Qué hacer** y el siguiente paso | — |

Si te saltas este paso no pasa nada: cada comando prepara lo que necesita la primera vez que lo usas.

### Paso 2 · `/brand` (una vez por proyecto o marca)

Escribe **`$brand`** en Codex o **`/brand`** en Claude. El asistente completa estos pasos.

1. Busca tu sistema de diseño en la carpeta: configuración de Tailwind, variables CSS, `tokens.json`, brand book en PDF,
   exportaciones de Figma, logos y fuentes.
2. Te hace pocas preguntas: a qué te dedicas, a quién le hablas, cómo hablas (tú o usted, emojis, palabras que sí y que no),
   qué dolores tiene tu audiencia, en qué redes publicas.
3. Escribe `.pixelpop/` (ver [8](#8-tu-marca-la-carpeta-pixelpop)) y te muestra un resumen para que lo corrijas.

Si trabajas con varias marcas, usa **una carpeta por marca** y haz `/brand` en cada una.

### Paso 3 · Pide tu primera pieza

```
/studio un carrusel sobre los 3 errores al comprar tu primer carro
```

o cualquier comando suelto: `/hook`, `/post`, `/video-edit`, `/captions-pop`… Puedes escribir en lenguaje normal; Claude
elige el comando.

---

## 6. Cómo se trabaja día a día

| Quiero… | Escribe | Qué pasa |
|---|---|---|
| Planear el mes | `/content-plan` "diciembre, Instagram y TikTok" | Usa la investigación, las tendencias y tu banco de ideas; mezcla alcance/comunidad/autoridad/venta, series recurrentes, días de grabación por lotes y reciclaje → `content/plans/` |
| ¿Qué publico esta semana? | `/trends` | Tendencias aprovechables con fuentes, fecha límite y adaptación a tu marca → `content/trends/` |
| Guardar ideas sueltas | `/ideas` "hacer un timelapse del montaje de la boda del sábado" | Las desarrolla en ángulos, les da puntaje y las guarda en `content/ideas.md` |
| Cubrir un evento | `/event-coverage` "boda el 14 de febrero en Cartagena" | Plan de captura para el día + paquete de contenido antes / durante / después → `content/events/` |
| Historias del día | `/stories` "5 historias para vender fechas de enero" | Secuencia hook → interacción → prueba → oferta, lámina por lámina |
| Un post o carrusel | `/carousel` "5 láminas sobre …" | Te pregunta el tamaño, escribe el copy con tu voz, arma las láminas con tu diseño y te las muestra en PNG |
| Un banner de perfil | `/banner` "LinkedIn personal" | Usa las medidas exactas y la zona segura (la foto de perfil tapa una esquina) |
| Editar un video grabado | `/video-edit` + tu video | Limpia la voz, corta silencios, propone efectos, subtítulos, música y SFX; tabla del plan → fotos de control → render |
| Un video con IA | `/script` y luego `/video-generate` | Guion con columna grabado / IA / motion graphic; te muestra el costo de cada clip antes de generarlo |
| Mezclar clips grabados e IA | `/video-assemble` | Arma una línea de tiempo con transiciones, B-roll, voz en off, música y gráficos |
| Subtítulos | `/captions-karaoke` + tu video | Transcribe, te pide confirmar nombres propios, renderiza con tus fuentes |
| Revisar antes de publicar | `/review` | Puntaje y correcciones: hook en 3 s, una sola CTA, marca, zonas seguras, ortografía, copyright |

Consejos:

- Adjunta o nombra el archivo ("el video `entrevista.mp4` de la carpeta Material crudo").
- Para cambiar algo, dilo normal: "más grande", "otro color", "quita el zoom del segundo 12". Claude edita el plan y vuelve a
  renderizar.
- Pide "un borrador rápido" para ver el video en 720p antes del render final.

---

## 7. Todos los comandos

Esta sección es el resumen. La **[referencia completa de comandos](docs/COMMANDS.es.md)** explica cada uno con qué hace,
cuándo usarlo, cómo pedirlo y ejemplos de prompts listos para copiar.

### 7.1 `pixel-pop-studio` (estrategia, copy e imágenes)

| Comando | Qué hace |
|---|---|
| `/studio` | De la idea a la pieza lista, fase por fase, con aprobación entre fases |
| `/studio-setup` | Instalación, API key, prueba corta y diagnóstico |
| `/brand` | Crea o actualiza el perfil de marca, la voz y el sistema de diseño del proyecto |
| `/research` | Investigación con 4 agentes en paralelo: tendencias, competidores, audiencia y calendario del sector |
| `/trends` | Radar semanal: tendencias aprovechables ya, con fecha límite y adaptación a tu marca |
| `/ideas` | Banco de ideas: captura, desarrolla en ángulos, puntúa y "exprime" una idea en 5–10 piezas |
| `/content-plan` | El corazón: calendario y plan de producción con objetivos, series, días de grabación, reciclaje y prompts |
| `/event-coverage` | Plan de captura y paquete de contenido antes / durante / después de un evento |
| `/stories` | Secuencias de historias que venden, según cuántas subes |
| `/hook` | 5 hooks (verbal, texto, visual, audio) + zona de enganche, conectados a los dolores de tu audiencia |
| `/story` | Estructura narrativa con "pero / por lo tanto" |
| `/cta` | La CTA correcta según el objetivo y dónde ponerla |
| `/copy` | Copies para imagen y video, caption y hashtags |
| `/script` | Guion + lista de tomas (grabado / IA / motion graphic), SFX y música |
| `/post` | Post de feed (cuadrado, vertical 4:5, horizontal, LinkedIn, X, Pinterest) |
| `/carousel` | Carrusel de varias láminas con continuidad visual |
| `/banner` | Portadas de YouTube, LinkedIn, X, Facebook, hero web y anuncios display |
| `/flyer` | Flyer impreso (A4, carta a 300 dpi) o digital |
| `/thumbnail` | Miniatura de YouTube 1280×720 |
| `/story-frame` | Historia de Instagram/Facebook o portada de Reel 1080×1920 |
| `/generate` | Generar una imagen o un clip con IA directamente (con estimación de costo) |
| `/review` | Revisión de calidad con puntaje y correcciones |
| `/audit` | Auditoría de cuenta en 10 puntos con veredicto (tu cuenta, un competidor o un influencer antes de colaborar) |
| `/media-kit` | Media kit / tarifario con estadísticas reales, servicios, tarifas y derechos de uso |
| `/ad-angles` | Ángulos, hooks, guiones y matriz de variantes para anuncios de Meta y TikTok |

Tamaños disponibles (`node plugins/pixel-pop-studio/compose/render.mjs --presets`):

| Preset | Tamaño | Uso |
|---|---|---|
| `ig-portrait` | 1080×1350 | Feed IG/FB 4:5 (recomendado) |
| `ig-square` | 1080×1080 | Feed IG/FB/LinkedIn 1:1 |
| `ig-landscape` | 1080×566 | Feed IG 1.91:1 |
| `story` | 1080×1920 | Stories, portada de Reels, TikTok, Shorts |
| `linkedin-post` · `linkedin-portrait` | 1200×1200 · 1080×1350 | LinkedIn feed y carrusel documento |
| `x-post` | 1600×900 | X (Twitter) |
| `pinterest` | 1000×1500 | Pin 2:3 |
| `yt-thumbnail` | 1280×720 | Miniatura YouTube |
| `yt-banner` | 2560×1440 | Portada YouTube (texto dentro de 1546×423) |
| `linkedin-banner` · `linkedin-company` | 1584×396 · 1128×191 | Portada LinkedIn personal y de empresa |
| `x-header` · `fb-cover` | 1500×500 · 1640×624 | Portada X y Facebook |
| `web-hero` | 1920×1080 | Hero web o anuncio 16:9 |
| `display-leaderboard` · `display-rectangle` | 728×90 · 300×250 | Anuncios display |
| `flyer-a4` · `flyer-letter` · `flyer-digital` | 2480×3508 · 2550×3300 · 1080×1350 | Flyer impreso y digital |

### 7.2 `pixel-pop-video` (editor de video)

**Flujos completos**

| Comando | Qué hace |
|---|---|
| `/video` | Comando general: aplica uno o varios efectos en un solo render |
| `/video-edit` | Edita material grabado hasta un video terminado (voz, silencios, efectos, subtítulos, B-roll, música, SFX) |
| `/video-generate` | Crea un video con clips de IA (texto→video o imagen→video) + gráficos, música y voz |
| `/video-assemble` | Une clips grabados, clips de IA, imágenes, B-roll y voz en off en una línea de tiempo |
| `/video-carousel` | Convierte las láminas de un carrusel en video con deslizamiento y puntos de página |

**Audio**

| Comando | Qué hace |
|---|---|
| `/clean-voice` | Reduce ruido, quita retumbe y eses duras, da presencia a la voz |
| `/cut-silences` | Corta silencios y pausas largas, con zoom alterno para disimular el salto |
| `/music` | Música de fondo que baja sola cuando hablas (ducking) |
| `/sfx` | Efectos de sonido sincronizados (whoosh, pop, click, impacto, caja registradora…) |
| `/audio-library` | Busca, ordena e indexa música y SFX de tu biblioteca |

**Cámara y movimiento**

| Comando | Qué hace |
|---|---|
| `/zoom-in` · `/zoom-out` · `/zoom-soft` | Zoom marcado a la cara, apertura que revela, acercamiento lento y cinematográfico |
| `/beat-zoom` | Golpes de zoom al ritmo de la música |
| `/dolly-zoom` | Efecto vértigo: la persona igual, el fondo se estira |
| `/shake` | Sacudida de cámara en un golpe |
| `/reframe` · `/reframe-object` | Horizontal → vertical 9:16 siguiendo la cara, o un objeto |
| `/stabilize` | Estabiliza un video grabado a mano |
| `/parallax-3d` | Convierte un momento o una foto en escena 3D con profundidad |

**Velocidad y tiempo**

| Comando | Qué hace |
|---|---|
| `/slow-mo` · `/speed-up` · `/speed-ramp` | Cámara lenta, cámara rápida, rampa de velocidad |
| `/freeze` | Congela la imagen con un texto y una flecha dibujada |
| `/rewind` | Rebobinado estilo VHS que repite una parte |
| `/echo` | Estela de copias que se desvanecen detrás de la persona |

**Color y look**

| Comando | Qué hace |
|---|---|
| `/color-auto` | Corrige exposición y balance de blancos |
| `/color-match` | Copia el color de una imagen de referencia |
| `/look` | Convierte grabaciones Log con tu LUT de cámara y aplica uno de 30 acabados de color |
| `/film-look` · `/grain` | Look de película completo, o solo grano |
| `/color-pop` | Persona a color y fondo en blanco y negro |

En el [comparador de color](https://criqui-tech.github.io/pixel-pop-studio/#color) puedes probar **30 acabados**
en tres muestras o en tu propio video. Explora Cine, Retrato, Viajes, Noche y Clásicos. Elige un estilo, ajusta
su intensidad y pulsa **Fijar a la izquierda** para compararlo con otro sobre la misma toma.

La [guía de color](docs/GUIDE.es.md#corregir-el-color-de-una-grabación-log) explica cómo elegir la LUT de cámara
para Sony S-Log3 o DJI Osmo Pocket 3 D-Log M y pedir una prueba de tres segundos con Pixel Pop Video 0.3.7.

**Transiciones**

| Comando | Qué hace |
|---|---|
| `/transition` | Transiciones entre clips: crossfade, dissolve, dip, slide, push, wipe, círculo, zoom, pixelado, light leak, film burn… |
| `/whip-pan` · `/zoom-transition` | Barrido con desenfoque, o "atravesar" la imagen con zoom |
| `/flash` · `/glitch` | Destello en un corte, o falla digital |

**Persona y fondo** (sin pantalla verde)

| Comando | Qué hace |
|---|---|
| `/remove-bg` | Quita el fondo y entrega con transparencia (.mov ProRes 4444 o .webm) |
| `/replace-bg` · `/green-screen` | Cambia el fondo sin o con pantalla verde |
| `/blur-bg` | Desenfoca el fondo (modo retrato) |
| `/sticker` · `/neon-outline` · `/collage-halftone` | Persona como sticker, contorno de neón, o recorte de papel impreso |

**Atención y seguimiento de objetos**

| Comando | Qué hace |
|---|---|
| `/spotlight` | Oscurece todo menos lo importante, siguiéndolo |
| `/magnify` | Lupa que agranda un detalle y lo sigue |
| `/pixelate` | Pixela o desenfoca algo que no debe verse (placa, documento, pantalla) |
| `/track-label` | Etiqueta pegada a un objeto con una línea, que lo sigue |
| `/callouts` | Etiquetas con punto y línea que señalan partes de un producto o plato |

**Gráficos de información y venta**

| Comando | Qué hace |
|---|---|
| `/price-pop` | Etiqueta de precio con descuento animada |
| `/product-card` · `/sizes-colors` | Ficha de producto, tallas y colores (marca los agotados) |
| `/steps` · `/compare` · `/tier-list` | Pasos que se marcan al decirlos, comparación A vs B, tier list |
| `/data-chart` | Gráfico animado con datos reales (barras, línea, dona) |
| `/glass-widgets` | Tarjetas de vidrio esmerilado con datos alrededor de la persona |
| `/ui-mockup` | Interfaz genérica animada: chat, notificaciones, prompt de IA |
| `/before-after` | Antes y después con barra deslizante |
| `/location` | Mini mapa con ruta, pin, dirección y horario |
| `/cta-button` | Botón de llamado a la acción que aparece, late y se toca |

**Gráficos de producción (videos largos)**

| Comando | Qué hace |
|---|---|
| `/lower-third` | Nombre y cargo (o tema) que entra de lado |
| `/chapter-card` | Tarjeta de capítulo a pantalla completa o como banda |
| `/progress-bar` | Barra de progreso con marcas de pasos |
| `/social-banner` | Tus redes con una invitación a seguir (nunca "sígueme para más") |
| `/logo-sting` | Entrada animada del logo |
| `/end-screen` | Pantalla final con la CTA, logo y usuario |
| `/b-roll` | Inserta B-roll (tuyo o generado) sobre la voz |

### 7.3 `pixel-pop-type` (subtítulos y textos)

| Comando | Qué hace |
|---|---|
| `/type` | Subtítulos y textos en un solo render, elegidos según tu marca |
| `/captions` | Subtítulos palabra por palabra (te ayuda a elegir estilo) |
| `/captions-classic` · `-box` · `-pop` · `-karaoke` | Blanco con contorno · palabra en caja · palabras que saltan · palabras que se pintan |
| `/captions-impact` · `-minimal` · `-typewriter` · `-neon` | 1–2 palabras gigantes · fino y discreto · letra por letra · brillo neón |
| `/captions-highlighter` · `-bubble` · `-behind` · `-emoji` | Marcador · burbuja de chat · detrás de la persona · con emojis |
| `/captions-elegant` · `-3d` · `-retro` · `-handwritten` | Serif dorado · letras con volumen · pixel de videojuego · manuscrito |
| `/title-hook` · `/title-behind` | Gancho de texto al inicio, o título gigante detrás de la persona |
| `/name-tag` · `/stat` | Nombre y cargo, cifra que cuenta |
| `/quote` · `/keyword` | Cita con autor, palabra que golpea la pantalla |
| `/section` · `/countdown` · `/poll` | Separador de partes, 3-2-1 o reloj de oferta, encuesta para comentar |
| `/animated-text` | Texto libre con 9 animaciones (typewriter, slide, bounce, wave, blur, mask, outline, glitch, kinetic) |
| `/fonts` | Hoja con las 44 fuentes incluidas y las de tu marca |
| `/srt` · `/translate-captions` | Exportar `.srt` y subtítulos traducidos con los mismos tiempos |

---

## 8. Tu marca: la carpeta `.pixelpop/`

`/brand` la crea a partir de la plantilla `plugins/pixel-pop-studio/templates/.pixelpop/`.

| Archivo | Qué guarda | ¿Obligatorio? |
|---|---|---|
| `brand.md` | Negocio, oferta, audiencia y sus 10 dolores principales, pilares de contenido, redes, idioma (por defecto `es`) | Sí |
| `voice.md` | Tono, tú o usted, palabras sí y no, emojis, ejemplos | Sí, para cualquier texto |
| `design-system.md` | Colores hex, fuentes, logo, espaciados, componentes, lo que sí y no se hace | Sí, para cualquier pieza visual |
| `config.json` | Formatos por defecto, usuarios de redes (banners y cierres), carpeta de material crudo, carpeta de audio propia | Recomendado |
| `assets/` | `logos/`, `fonts/` (`.ttf`/`.otf`), `photos/` (producto), `references/` y `audio/` (tu música y jingles) | Opcional |

- Para cambiar algo: `/brand` "ahora usamos usted" o "nuevo color principal #1F3A2E".
- Sin `voice.md` y `design-system.md` Claude **no produce piezas**: te ofrece hacer `/brand` primero. Así nunca inventa tu
  estilo.

---

## 9. Dónde quedan los archivos

**En tu proyecto:**

```
Mi marca/
├── .pixelpop/                 ← tu marca
└── content/
    ├── ideas.md               ← banco de ideas
    ├── research/              ← investigaciones
    ├── trends/                ← radares de tendencias
    ├── events/                ← planes de cobertura de eventos
    ├── plans/                 ← calendarios de contenido
    └── pieces/
        └── 2026-12-04-errores-primer-carro/
            ├── brief.md       ← objetivo y ángulo
            ├── copy.md        ← textos y caption listo para pegar
            ├── script.md      ← guion (videos)
            ├── plan.json      ← plan de efectos (videos)
            ├── timeline.json  ← línea de tiempo (videos de varios clips)
            ├── prompts.json   ← lo que se pidió a la IA, modelo y costo
            ├── credits.md     ← créditos de música y sonidos
            ├── assets/        ← imágenes y clips generados o usados
            └── renders/       ← imágenes y videos finales
```

Tus videos originales **nunca se modifican**: siempre sale un archivo nuevo.

**En tu computador (`~/.pixelpop/`):**

| Ruta | Qué es |
|---|---|
| `engine/` | Motor de video compartido (Node + Python + modelos) |
| `engine/.cache/` | Caché de transcripciones, caras y recortes; se limpia sola (≤ 4 GB, 14 días) |
| `credentials.env` | API key de APIMart (permisos 600, solo tu usuario la lee) |

---

## 10. Música y efectos de sonido

El editor busca audio en este orden:

1. `.pixelpop/assets/audio/` de tu proyecto (tu música, tu jingle).
2. La carpeta que pongas en `config.json` → `audioLibraryDir`.
3. Tu biblioteca personal, `~/.pixelpop/library/audio/{music,sfx}/` (fuera del repo: aquí va el audio que puedes usar
   pero no redistribuir, como el de Pixabay).
4. La biblioteca del repo, `library/audio/{music,sfx}/` (vacía al inicio: la llenas tú; se guarda con Git LFS).
5. El pack de *real-sfx*: 936 sonidos de interfaz (clics, toggles, notificaciones, éxito, error…) en 12 estilos, con licencia
   CC0. `setup.sh` lo descarga a `~/.pixelpop/real-sfx/`.
6. **Openverse**, en línea: si nada de lo anterior coincide (o no tienes biblioteca), el editor busca en
   [Openverse](https://openverse.org) efectos de Freesound y música de Jamendo, solo con licencia CC0, dominio público o
   CC-BY. Lo que elijas se descarga a tu biblioteca personal con su licencia y crédito, y la próxima vez ya es local.

Los nombres de las carpetas sirven de etiquetas: `music/tranquila/`, `music/energica/`, `sfx/whoosh/`, `sfx/pop/`.
`/audio-library` la ordena e indexa (duración, volumen, BPM). Desde la terminal:

```bash
python3 engine/audio/library.py index --bpm
```

**Solo audio con licencia que permita usarlo:** CC0, CC-BY (Claude escribe el crédito en `credits.md`), música comprada o
grabada por ti. No sirven licencias NC (no comercial), ND o SA, ni canciones bajadas de YouTube o Spotify. Ver
[`library/audio/LICENSES.md`](library/audio/LICENSES.md). Si falta un efecto, Claude puede crearlo con *earshot*.

**Oídos (earshot).** Claude no puede oír, así que el motor instala [*earshot*](https://github.com/Leonxlnx/earshot), que
escucha cada candidato antes de elegirlo: la búsqueda devuelve la lista ordenada por cómo suena cada audio (`"heard"`:
*strong*, *plausible*, *weak* o *no match*, y a qué se parece), no por el nombre del archivo. Si nada de lo local suena
bien, busca en Openverse y también lo escucha. Corre en tu equipo, sin GPU; el audio no sale de tu máquina.

```bash
python3 engine/audio/library.py search sfx "whoosh" --hear "a fast airy whoosh"
```

```bash
python3 engine/audio/library.py ears describe mi-sonido.mp3
```
El segundo comando describe un audio cualquiera; `ears timeline video.mp4` lista cada sonido de un video ya renderizado y
si cae sobre el corte. Con `--no-listen` se salta la escucha (más rápido, elige solo por nombre).

**Sin biblioteca propia.** No hace falta tener audio para empezar. Desde la terminal:

```bash
python3 engine/audio/library.py search sfx "whoosh"
```
Sin coincidencias locales, la lista trae candidatos de Openverse (título, autor, licencia, duración y enlace para escuchar).

```bash
python3 engine/audio/library.py fetch <id> sfx --tag whoosh
```
Descarga ese candidato a `~/.pixelpop/library/audio/sfx/whoosh/` y anota su licencia. Con `--offline` (o
`PIXELPOP_OFFLINE=1`) el editor no consulta internet. El audio CC-BY pide dar crédito: Claude lo escribe en `credits.md` y
debes copiarlo en la descripción de la publicación.

[*real-sfx*](https://github.com/Clipwing/skills/tree/edbefcbc3474869e6cc1e8a7ca583b0efd0dab7e/skills/real-sfx) (Clipwing) no
viene dentro del repo: se descarga en un commit fijo. Además del pack de sonidos trae su propio flujo de diseño sonoro sobre
un video terminado, que Claude puede seguir si se lo pides.

**Pack inicial (Pixabay).** [`library/audio/catalog.json`](library/audio/catalog.json) lista 26 audios de Pixabay: 6 pistas
de café/lofi y 20 efectos (transiciones, glitches, pops, clics). La licencia de Pixabay deja usarlos en videos sin dar
crédito, pero no repartir los archivos, así que el repo trae solo la lista con el enlace de cada uno. Descárgalos de su
página (sin cambiarles el nombre) y colócalos con:

```bash
python3 engine/audio/library.py import ~/Downloads
```

El comando los ordena en tu biblioteca personal, anota la licencia y dice cuáles faltan. Sin carpeta, solo muestra lo que
falta.

Reglas de mezcla que aplica el editor: música bajo la voz (ducking), voz normalizada a −14 LUFS / −1 dBTP, SFX ~80 ms antes
del cambio de imagen, 2–5 SFX por pieza de motion.

---

## 11. IA generativa, costos y seguridad de la API key

- **Proveedor:** APIMart (`engine/providers/`). Modelos configurados en `engine/providers/registry.json`: imagen
  `gpt-image-2` y `gemini-2.5-flash-image-preview`; video `veo3.1-fast`, `veo3.1-quality` y `veo3.1-lite`. Agregar otro
  proveedor es agregar un archivo nuevo en `engine/providers/`.
- **Siempre ves el costo antes.** Claude primero hace una simulación (`--dry-run`) que muestra proveedor, modelo, cantidad y
  costo estimado, y **espera tu "sí"**. Nunca genera nada pagado como prueba. Lo que se pidió y lo que costó queda en
  `prompts.json` de la pieza.
- **La IA hace la foto, no el texto.** En imágenes, la IA genera el fondo o la foto; los textos, el logo y las fuentes se ponen
  encima con el compositor para que queden exactos.
- **Dónde va la key:** solo en `~/.pixelpop/credentials.env` (permisos 600) o en la variable de entorno `APIMART_API_KEY`.
  Nunca en el proyecto, en git, en los planes ni en los logs.

Cómo guardarla (lo más seguro es escribirla tú en tu terminal, no se muestra en pantalla):

```bash
bash plugins/pixel-pop-studio/setup.sh --set-key
```

Otras opciones del mismo script: `--key-status` (dice `KEY_OK` o `KEY_MISSING`), `--forget-key` (la borra). También puedes
pedirle a Claude "olvida mi clave de APIMart". Si el plugin está instalado desde el marketplace, `/studio-setup` te dice la
ruta exacta del script.

Sin key funciona todo lo demás: estrategia, copy, guiones, imágenes con tus propias fotos, edición de tus videos y subtítulos.

---

## 12. Reglas que Pixel Pop siempre respeta

- **Nunca inventa datos:** precios, cifras, testimonios, fechas, direcciones, teléfonos ni enlaces. Si faltan, te los pide.
- **Nunca inventa tu estilo:** colores, fuentes y voz salen de `.pixelpop/`.
- **Una sola CTA por pieza**, y urgencia o escasez solo si son reales.
- **Copyright:** sin personajes, logos ni marcas ajenas, sin "al estilo de" artistas vivos, sin parecidos a personas reales,
  fuentes y música con licencia verificable.
- **Aprobación entre fases** y antes de cualquier gasto con IA.
- **Tus originales no se tocan** y los textos nunca tapan la cara (salvo los estilos "detrás de la persona").

---

## 13. Si algo falla

1. Escribe **`/studio-setup`**: revisa herramientas, plugins, motor, API key y marca, arregla lo que puede y te muestra una
   tabla con lo que está listo.
2. Mensajes frecuentes y qué significan:

| Aviso | Qué significa | Qué hacer |
|---|---|---|
| `MISSING_NODE` / `MISSING_PYTHON` / `MISSING_FFMPEG` | Falta una herramienta | Claude la instala; si tu equipo lo bloquea, instálala tú (el aviso dice cómo) |
| `WARN_BROWSER_FALLBACK` | El render usa tu Chrome instalado | Nada, funciona igual |
| `WARN_NO_BROWSER` | No hay navegador para renderizar | Instala Google Chrome y repite el setup con `--force`, o define `PIXELPOP_BROWSER=/ruta/a/chrome` |
| `WARN_ASR_PARAKEET` | El servidor de modelos de Whisper está bloqueado | Nada: la transcripción usa Parakeet v3 (fuerza con `PIXELPOP_ASR=parakeet`) |
| `WARN_ASR_UNAVAILABLE` | No se pudo instalar la transcripción | Reintenta más tarde; los subtítulos con texto dado siguen funcionando |
| `WARN_SAM_UNAVAILABLE` | No se instaló el seguimiento de objetos fino | Se usa un método más liviano; `parallax-3d` queda desactivado |
| `WARN_IMAGES_NOT_PREPARED` | Falló la preparación del compositor de imágenes | Se reintenta solo en el primer uso |
| Algo se rompió tras actualizar | Dependencias desactualizadas | Corre el `setup.sh` del plugin de video con `--force` (conserva modelos y caché) |

3. Si el computador tiene restricciones (descargas bloqueadas, proxy de empresa), usa el
   [mensaje de configuración de respaldo](docs/GUIDE.es.md#mensaje-de-configuración-de-respaldo) de la guía.

Diagnóstico completo desde la terminal (en una copia del repo):

```bash
bash plugins/pixel-pop-studio/setup.sh --doctor "ruta/a/mi-proyecto"
```

---

## 14. Para desarrolladores

### 14.1 Estructura del repo

```
.claude-plugin/marketplace.json      marketplace con los 3 plugins (versiones)
.agents/plugins/marketplace.json     marketplace para Codex (GENERADO por build-codex.mjs)
codex/agents/*.toml                  agentes de investigación para Codex (GENERADOS desde plugins/*/agents/*.md)
engine/                              motor de video (FUENTE DE VERDAD)
  render.mjs                         render de un video con un plan de capas (+ --still, --draft)
  assemble.mjs                       línea de tiempo multi-clip → render.mjs (+ --map, --still, --draft)
  srt.mjs · fonts.mjs                exportar .srt / traducir; hoja y catálogo de fuentes
  smoke.mjs · test-effects.mjs       prueba rápida offline; pruebas de efectos
  src/                               composiciones Remotion (Edit, Catalog) y efectos (effects/, lib/)
  scripts/                           Python: transcripción, caras, recortes, beats…
  audio/library.py                   índice de la biblioteca de audio
  providers/                         IA generativa: base.py, apimart.py, cli.py, registry.json, `pixelpop`
  public/fonts · public/emoji        44 fuentes libres y emojis Twemoji
plugins/pixel-pop-studio/            STUDIO.md · knowledge/ · skills/ · compose/ · templates/.pixelpop/ · setup.sh
plugins/pixel-pop-video/             EDITOR.md · skills/ · engine/ y library/ (copias sincronizadas) · setup.sh
plugins/pixel-pop-type/              TYPE.md · skills/ · engine/ (copia sincronizada) · setup.sh
library/audio/{music,sfx}/           biblioteca de audio (Git LFS) + LICENSES.md + catalog.json (pack de Pixabay, solo enlaces)
docs/GUIDE.es.md                     guía para personas no técnicas
docs/COMMANDS.es.md                  referencia de los 124 comandos, con ejemplos de prompts
scripts/                             validate.mjs · sync-engine.sh · build-web-zips.sh · build-codex.mjs · install-codex.sh
.github/workflows/validate.yml       CI
```

### 14.2 Cómo se publica el motor

- Se edita **solo** `engine/`. `scripts/sync-engine.sh` lo copia (sin `node_modules`, `.venv`, `.cache` ni modelos) dentro
  de `pixel-pop-video` y `pixel-pop-type`, copia `library/audio` al plugin de video, copia el `setup.sh` del plugin de video al
  de tipografía y lleva `engine/providers` al plugin de studio.
- Cada plugin trae su copia porque los plugins instalados no ven el resto del repo. Al correr, su `setup.sh` instala la copia
  en `~/.pixelpop/engine` solo si `VERSION` cambió (o con `--force`), y deja `.ready` y `.warnings`.
- **Al cambiar el motor sube la versión** en `engine/VERSION` y en `plugin.json` + `marketplace.json` de video y type, y
  corre el sync.

### 14.3 Comandos de desarrollo

```bash
node scripts/validate.mjs
```
Valida manifiestos, las 124 skills y los agentes (frontmatter, `name` = carpeta, comandos únicos entre plugins, rutas reales) y
que la versión para Codex esté al día.

```bash
node scripts/build-codex.mjs
```
Regenera la versión para Codex (`.codex-plugin/plugin.json` de cada plugin, `.agents/plugins/marketplace.json` y
`codex/agents/*.toml`). Córrelo después de cambiar versiones, manifiestos o agentes; nunca edites esos archivos a mano.

```bash
bash scripts/sync-engine.sh
```
Copia `engine/` y `library/audio` a los plugins. Con `--check` solo verifica que estén sincronizados (lo usa la CI).

```bash
node engine/smoke.mjs /tmp/pixelpop-smoke
```
Prueba offline del motor: crea un clip de prueba, renderiza 2 fotos de control y un borrador → `SMOKE_OK <archivos>`.

```bash
node plugins/pixel-pop-studio/compose/test/run.mjs
```
Prueba del compositor de imágenes con una marca ficticia (gratis, sin IA).

```bash
plugins/pixel-pop-studio/engine/providers/pixelpop gen image --prompt "test" --out /tmp/t.png --dry-run
```
Simula una generación: muestra modelo y costo estimado **sin llamar a la API**.

```bash
bash scripts/build-web-zips.sh
```
Empaqueta las skills de estrategia para claude.ai en `dist/web/`.

```bash
claude plugin validate .
```
Validación oficial del marketplace con Claude Code.

### 14.4 Usar el motor directamente

```bash
cd ~/.pixelpop/engine
node render.mjs video.mp4 plan.json out.mp4 --still 1.2,3.6   # fotos de control
node render.mjs video.mp4 plan.json out.mp4 --draft           # borrador 720p
node render.mjs video.mp4 plan.json out.mp4                   # final
node assemble.mjs timeline.json out.mp4 --map                 # dónde cae cada clip
node srt.mjs video.mp4 out.srt --language es --phrases phrases.json
node fonts.mjs fuentes.png --brand ".pixelpop/assets/fonts/Marca.otf"
```

Ejemplo de `plan.json`:

```json
{
  "layers": [
    {"effect": "cut-silences", "from": 0, "to": 45},
    {"effect": "title-hook", "from": 0.1, "to": 2.6, "text": "3 errores al comprar tu primer carro"},
    {"effect": "zoom-in", "from": 5.2, "to": 6.4},
    {"effect": "captions", "from": 2.6, "to": 45, "style": "karaoke", "corrections": {"wasap": "WhatsApp"}}
  ],
  "style": {"accent": "#E4572E", "sticker": "#F7C548", "titleFont": ".pixelpop/assets/fonts/Marca-Bold.otf"},
  "format": "vertical",
  "sound": true
}
```

Formatos: `vertical` (1080×1920), `portrait` (1080×1350), `square`, `horizontal` u `original`. La referencia completa de
efectos y opciones está en [`plugins/pixel-pop-video/EDITOR.md`](plugins/pixel-pop-video/EDITOR.md) y
[`plugins/pixel-pop-type/TYPE.md`](plugins/pixel-pop-type/TYPE.md); la de imágenes en
[`plugins/pixel-pop-studio/STUDIO.md`](plugins/pixel-pop-studio/STUDIO.md).

### 14.5 Agregar un comando o un efecto

1. **Skill nueva:** crea `plugins/<plugin>/skills/<comando>/SKILL.md` con frontmatter `name` (igual a la carpeta) y
   `description` (entre comillas si contiene `: `), en inglés, con frases de activación en español.
2. **Efecto nuevo:** componente en `engine/src/effects/`, regístralo en `engine/src/Edit.tsx` y en la lista `KNOWN` de
   `engine/render.mjs`; documéntalo en EDITOR.md o TYPE.md.
3. Sube versiones, corre `sync-engine.sh`, `validate.mjs` y `smoke.mjs`.

### 14.6 CI

`.github/workflows/validate.yml` corre en cada push y PR: `validate.mjs`, `build-web-zips.sh` y `sync-engine.sh --check`.

---

## 15. Licencia y créditos

Apache-2.0. El código de terceros y sus licencias están en [`NOTICE.md`](NOTICE.md):

- Motor de efectos y tipografía derivado de **efectos-converzzo** y **tipografia-converzzo** (MIT, © Converzzo).
- Fuentes de **Google Fonts** (SIL OFL 1.1 / Apache 2.0, uso comercial permitido) y emojis **Twemoji** (CC-BY 4.0).
- **Remotion** tiene su propia licencia: es gratis para personas y empresas pequeñas; empresas más grandes necesitan una
  licencia de empresa (ver remotion.dev/license).
