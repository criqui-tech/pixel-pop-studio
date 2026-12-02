# Pixel Pop Studio

Skills para que Claude (app de escritorio y Claude Code) haga **todo el proceso de creación de contenido** para redes:
investigación, planificación, hooks, storytelling, CTAs, copy, guiones, piezas de imagen y edición profesional de video.

Es **agnóstico a la marca**: este repo trae las reglas, los flujos y los motores. El sistema de diseño y el tono y voz
los pone cada proyecto en su carpeta `.pixelpop/` (el comando `/brand` la crea por ti).

## Plugins

| Plugin | Para qué | Estado |
|---|---|---|
| `pixel-pop-studio` | Investigación, plan de contenido, hooks, storytelling, CTAs, copy, guiones, imágenes (posts, carruseles, banners, flyers, miniaturas) y revisión | Listo |
| `pixel-pop-video` | Editor de video: más de 60 efectos, línea de tiempo con varios clips, transiciones, lower thirds, banners de redes, B-roll, música y SFX de tu biblioteca, clips generados con IA | Listo (v0.3.1) |
| `pixel-pop-type` | Subtítulos animados en 16 estilos, textos en pantalla (gancho, título detrás de la persona, cita, palabra clave, cuenta regresiva, encuesta, texto animado), .srt y subtítulos traducidos, con las fuentes de tu marca (+44 fuentes libres) | Listo (v0.3.1) |

## Instalar

**App de Claude (Mac/Windows, plan de pago):** Personalización → Plugins → Agregar → Agregar marketplace →
escribe `criqui-tech/pixel-pop-studio` → Sincronizar. Luego busca cada plugin y toca **Agregar**.

**Claude Code:**
```
/plugin marketplace add criqui-tech/pixel-pop-studio
/plugin install pixel-pop-studio@pixel-pop-studio
/plugin install pixel-pop-video@pixel-pop-studio
/plugin install pixel-pop-type@pixel-pop-studio
```

**claude.ai web (solo estrategia y copy):** genera los `.zip` con `bash scripts/build-web-zips.sh` (quedan en `dist/web/`)
y súbelos en Configuración → Capacidades → Skills.

**¿No eres técnico?** Lee la [guía paso a paso](docs/GUIDE.es.md): instalación, primer uso, recetas, música, costos de IA y
qué hacer si algo falla.

## Primer uso

1. Abre la carpeta de tu proyecto y escribe **`/studio-setup`**. Claude instala lo necesario, guarda tu API key de
   APIMart (solo en tu computador) y hace una prueba.
2. Escribe **`/brand`**. Claude busca tu sistema de diseño en el proyecto (Tailwind, variables CSS, tokens, brand book)
   y te hace unas pocas preguntas sobre tu voz y tu audiencia.
3. Pide lo que necesites: **`/studio`** "un carrusel sobre los 3 errores al comprar tu primer carro", o usa cada comando.

## Si algo falla

Escribe **`/studio-setup`**: revisa herramientas, plugins, motor de video, API key y la marca del proyecto, arregla lo que
puede y te muestra una tabla con lo que está listo. Si el computador tiene restricciones (por ejemplo, descargas bloqueadas),
usa el [mensaje de configuración de respaldo](docs/GUIDE.es.md#mensaje-de-configuración-de-respaldo) de la guía.

## Comandos (pixel-pop-studio)

| Comando | Qué hace |
|---|---|
| `/studio` | De la idea a la pieza lista, fase por fase |
| `/studio-setup` | Instalación, API key y diagnóstico |
| `/brand` | Crea o actualiza el perfil de marca, voz y sistema de diseño del proyecto |
| `/research` | Tendencias, competidores, preguntas de la audiencia y ángulos |
| `/content-plan` | Calendario con brief, hook, CTA, formato y prompts de imagen por pieza |
| `/hook` | 5 hooks (verbal, texto, visual, audio) + zona de enganche |
| `/story` | Estructura narrativa con "pero / por lo tanto" |
| `/cta` | La CTA correcta y dónde ponerla |
| `/copy` | Copies para imagen y video, caption y hashtags |
| `/script` | Guion + lista de tomas (grabado / IA / motion graphic), SFX y música |
| `/review` | Revisión de calidad con puntaje y correcciones |

## Comandos (pixel-pop-type)

| Comando | Qué hace |
|---|---|
| `/type` | Subtítulos y textos en un solo render, elegidos según tu marca |
| `/captions` y `/captions-<estilo>` | Subtítulos palabra por palabra: classic, box, pop, karaoke, impact, minimal, typewriter, neon, highlighter, bubble, behind, emoji, elegant, 3d, retro, handwritten |
| `/title-hook` · `/title-behind` | Gancho de texto al inicio, o título gigante detrás de la persona |
| `/name-tag` · `/stat` · `/quote` · `/keyword` | Nombre y cargo, cifra que cuenta, cita, palabra que golpea |
| `/section` · `/countdown` · `/poll` | Separador de partes, 3-2-1 o reloj de oferta, encuesta para comentar |
| `/animated-text` | Texto libre con 9 animaciones |
| `/fonts` · `/srt` · `/translate-captions` | Hoja de fuentes (con las de tu marca), exportar .srt, subtítulos traducidos |

## Estructura del repo

```
.claude-plugin/marketplace.json
plugins/pixel-pop-studio/   STUDIO.md · knowledge/ (reglas) · skills/ · templates/.pixelpop/ · setup.sh
plugins/pixel-pop-video/    EDITOR.md · skills/ · engine/ y library/ (copias sincronizadas) · setup.sh
engine/                     motor de video (fuente): render.mjs · assemble.mjs · srt.mjs · fonts.mjs · audio/ · providers/
plugins/pixel-pop-type/     TYPE.md · skills/ · engine/ (copia sincronizada) · setup.sh
library/audio/{music,sfx}/  tu música y efectos libres de derechos (Git LFS)
docs/GUIDE.es.md            guía para personas no técnicas
scripts/                    validate.mjs · build-web-zips.sh
```

## Desarrollo

```
node scripts/validate.mjs          # valida manifiestos y skills
node engine/smoke.mjs /tmp/smoke   # prueba rápida del motor (imágenes de control + borrador)
node plugins/pixel-pop-studio/compose/test/run.mjs   # prueba del compositor de imágenes
bash scripts/sync-engine.sh        # copia engine/ y library/audio a los plugins (antes de publicar)
bash scripts/build-web-zips.sh     # empaqueta skills para claude.ai web
```

Licencia Apache-2.0. Ver `NOTICE.md` para el código de terceros.
