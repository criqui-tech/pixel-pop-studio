# Pixel Pop Studio

Skills para que Claude (app de escritorio y Claude Code) haga **todo el proceso de creación de contenido** para redes:
investigación, planificación, hooks, storytelling, CTAs, copy, guiones, piezas de imagen y edición profesional de video.

Es **agnóstico a la marca**: este repo trae las reglas, los flujos y los motores. El sistema de diseño y el tono y voz
los pone cada proyecto en su carpeta `.pixelpop/` (el comando `/brand` la crea por ti).

## Plugins

| Plugin | Para qué | Estado |
|---|---|---|
| `pixel-pop-studio` | Investigación, plan de contenido, hooks, storytelling, CTAs, copy, guiones, imágenes (posts, carruseles, banners, flyers, miniaturas) y revisión | Listo |
| `pixel-pop-video` | Editor de video: más de 60 efectos, línea de tiempo con varios clips, transiciones, lower thirds, banners de redes, B-roll, música y SFX de tu biblioteca, clips generados con IA | Listo (v0.2) |
| `pixel-pop-type` | Subtítulos animados y textos en pantalla con las fuentes de tu marca | En progreso |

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

**claude.ai web (solo estrategia y copy):** descarga los `.zip` de `dist/web/` (o genéralos con
`bash scripts/build-web-zips.sh`) y súbelos en Configuración → Capacidades → Skills.

## Primer uso

1. Abre la carpeta de tu proyecto y escribe **`/studio-setup`**. Claude instala lo necesario, guarda tu API key de
   APIMart (solo en tu computador) y hace una prueba.
2. Escribe **`/brand`**. Claude busca tu sistema de diseño en el proyecto (Tailwind, variables CSS, tokens, brand book)
   y te hace unas pocas preguntas sobre tu voz y tu audiencia.
3. Pide lo que necesites: **`/studio`** "un carrusel sobre los 3 errores al comprar tu primer carro", o usa cada comando.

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

## Estructura del repo

```
.claude-plugin/marketplace.json
plugins/pixel-pop-studio/   STUDIO.md · knowledge/ (reglas) · skills/ · templates/.pixelpop/ · setup.sh
plugins/pixel-pop-video/    EDITOR.md · skills/ · engine/ y library/ (copias sincronizadas) · setup.sh
engine/                     motor de video (fuente): render.mjs · assemble.mjs · audio/ · providers/
plugins/pixel-pop-type/     (tipografía, en progreso)
library/audio/{music,sfx}/  tu música y efectos libres de derechos (Git LFS)
scripts/                    validate.mjs · build-web-zips.sh
```

## Desarrollo

```
node scripts/validate.mjs          # valida manifiestos y skills
bash scripts/sync-engine.sh        # copia engine/ y library/audio a los plugins (antes de publicar)
bash scripts/build-web-zips.sh     # empaqueta skills para claude.ai web
```

Licencia Apache-2.0. Ver `NOTICE.md` para el código de terceros.
