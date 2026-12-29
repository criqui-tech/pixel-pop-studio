# Sitio y tutoriales de Pixel Pop Studio

Para probar la web completa, ejecuta desde la raíz del repositorio lo siguiente.

```bash
node scripts/academia/preview.cjs
```

Visita [la vista previa](http://127.0.0.1:4173/pixel-pop-studio/) y prueba [el ejemplo del precio](http://127.0.0.1:4173/pixel-pop-studio/#herramienta/price-pop). Puedes detener el servidor con Ctrl+C. La web usa rutas relativas, plantillas de texto y reproductores que cargan los videos al usarlos. Los campos editados no se guardan en la URL y la página no envía archivos ni peticiones de generación.

Para abrirla sin servidor, ejecuta `node scripts/academia/empaquetar-web.cjs`. Descomprime
`dist/pixel-pop-studio-web.zip` y abre su `index.html`. El ZIP incrusta las tres muestras de color para que
el navegador permita leer sus píxeles al abrir la página desde el disco.

## Publicar en GitHub Pages

El [flujo de publicación](../../.github/workflows/pages.yml) se ejecuta cuando llegan cambios del sitio a `main` y también se puede iniciar desde Actions. En la configuración del repositorio, selecciona **Settings → Pages → Build and deployment → Source → GitHub Actions**. Consulta la [documentación de GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

La tarea valida el catálogo y copia a `_site` las dos páginas, los estilos, los seis archivos JavaScript y las carpetas de imágenes, tipografías y videos. La URL final aparece en el entorno `github-pages`. Los videos se producen antes del despliegue. El sitio usa archivos estáticos y no necesita secretos ni claves de API.

## Cambiar una ficha o crear un ejemplo

- [Sistema de diseño](../../docs/sistema.html) reúne el logo descargable, los personajes, texturas y las reglas de uso. La paleta y los componentes se definen en [style.css](../../docs/style.css). Anton e Inter se alojan en el sitio con su [licencia OFL](../../docs/assets/OFL.txt).
- [catalogo.js](../../docs/catalogo.js) organiza los 124 comandos por proyecto. Cada fila contiene el identificador, el título, una instrucción y, si procede, el resultado escrito. `[Producto=Café frío]` crea un campo editable. La tilde `~` separa líneas del resultado. Los 16 estilos de subtítulos comparten plantilla.
- [tareas.js](../../docs/tareas.js) agrupa las 124 herramientas en 14 tareas. El catálogo las muestra juntas. También define las tres demostraciones de inicio, cada una con una foto, tres momentos y una instrucción personalizable.
- [casos-video.js](../../docs/casos-video.js) y [casos-creativos.js](../../docs/casos-creativos.js) añaden dos casos alternativos por herramienta. Cada variante lleva una etiqueta y los valores de todos los campos en orden. Las variantes cambian la instrucción y conservan el video de referencia. Si existe una `plantilla` específica, se usa para las tres versiones.
- [detalles.js](../../docs/detalles.js) contiene las explicaciones. [app.js](../../docs/app.js) gestiona el asistente, los materiales y el reproductor. Cada capítulo dura tres segundos. Para enlazar directamente usa `#herramienta/price-pop` o `#proyecto/cafe`.
- El orden de las filas determina los tiempos. Al mover un capítulo, vuelve a exportar los videos y ajusta la selección de la demo en `mezclar.sh` y la lista `reel` de `app.js`. Para cambiar solo la redacción de una descripción o la instrucción editable basta con actualizar el JavaScript.

## Comprobaciones

```bash
node scripts/academia/validar.cjs
```

El validador comprueba el número de herramientas por plugin, los identificadores, los campos, los pedidos de aprobación, las duraciones MP4 y los recursos. Si existe `docs/COMMANDS.es.md`, compara el catálogo con el manual. También acepta la ruta de un manual como argumento. La referencia de esta edición es el catálogo de 124 comandos de [Pixel Pop Studio](https://github.com/criqui-tech/pixel-pop-studio/blob/70689dd083f93a2d872f8506fa6f0e3366107f26/docs/COMMANDS.es.md).

La prueba adicional en Chromium utiliza `playwright-core` del compositor. Si lo tienes en otra carpeta, indica su ruta absoluta en `PLAYWRIGHT_CORE`. Indica el ejecutable de Chrome o Chromium en `PIXELPOP_CHROME` si usas un navegador instalado fuera de Playwright.

```bash
node scripts/academia/navegador.cjs
```

La prueba levanta un servidor temporal bajo la ruta del repositorio. Comprueba diez anchos, los filtros, la descarga de práctica, el portapapeles, el enlace directo, las comparaciones de transiciones y subtítulos, la reproducción de los 124 capítulos, la edición de los 372 ejemplos y la apertura sin servidor. Puede recibir como argumento la carpeta preparada para publicar. Para guardar imágenes de control, define `CAPTURAS` con una carpeta existente.

## Comparador de color

Las tres bases de cinco segundos en `docs/assets/color/` se renderizan por separado con `bash scripts/academia/color.sh`
y los movimientos de cámara de Pixel Pop. Copia los tres MP4 de la carpeta de salida a `docs/assets/color/`.
El lado plano de las muestras es ilustrativo. El navegador procesa un clip local Log únicamente al cargar su LUT técnica.
Las LUTs de los fabricantes se obtienen desde los enlaces de la guía y no se distribuyen en el sitio.

El comparador tiene cinco grupos de seis estilos. **Fijar a la izquierda** mantiene el acabado y su intensidad
para compararlos con otra selección. En Pixel Pop Video 0.3.7, `apply-lut.mjs` aplica cualquiera de los 30
acabados a un clip completo. Las capas de duración limitada del motor admiten los seis Clásicos.

La página y el complemento `look` usan copias idénticas de `cubes.js`. El navegador genera una LUT 3D por
descarga con 33 puntos por eje y la intensidad incorporada. Efectos espaciales como las viñetas quedan
fuera de una tabla de color. La vista previa del navegador es
de 8 bits y puede diferir del render final de FFmpeg por el decodificador y la gestión del color.

Para validar, ejecuta `node scripts/academia/probar-cubes.cjs` y `node scripts/academia/probar-look.mjs`.
Con el navegador de pruebas disponible, ejecuta también `node scripts/academia/probar-color.cjs`.

## Volver a exportar los videos

Se usaron el compositor de Studio, el motor local de Pixel Pop Video y los efectos de Type. Para regenerar las escenas hacen falta el motor preparado con `studio-setup`, Node 22, Bash, FFmpeg con ffprobe, cwebp, zip y Chromium. La ruta predeterminada del motor es `~/.pixelpop/engine`. Para usar otra, define `PIXELPOP_ENGINE`. Si falta la dependencia de Playwright del compositor, el script la instala con npm en la carpeta temporal.

```bash
bash scripts/academia/exportar.sh prueba
bash scripts/academia/exportar.sh final
```

Cada ejecución crea una carpeta temporal distinta e imprime su ubicación. La prueba prepara los recortes y produce una imagen de control por proyecto. La exportación final produce diez videos, incluidos los tres ejemplos de inicio, los seis proyectos y la demo. Revisa los resultados en `salida` antes de copiar los MP4 a `docs/demos` y los carteles WebP, la carpeta `miniaturas` y los archivos de práctica a `docs/assets`. Para regenerar solo las miniaturas desde los videos publicados, usa `node scripts/academia/miniaturas.cjs`. Ejecuta el validador después del cambio.

[imagenes.cjs](imagenes.cjs) compone el carrusel y las piezas gráficas. [Academia.tsx](Academia.tsx) monta las escenas con el componente Edit del motor. [PrimerosPasos.tsx](PrimerosPasos.tsx) combina tres efectos en cada ejemplo de inicio. [transiciones.py](transiciones.py) usa OpenCV y NumPy del motor para incorporar las cortinillas sin alterar los tiempos de los capítulos. [mezclar.sh](mezclar.sh) añade la pista original creada con Sound, el sonido de obturador del motor y el montaje de 18 segundos. Los personajes y las fotos de ejemplo son originales generados con ImageGen. El emoji de [Twemoji](https://github.com/jdecked/twemoji) se presenta animado, © Twitter, Inc. y colaboradores, bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Consulta también los [créditos del motor](../../NOTICE.md).

Los presupuestos de generación son ilustrativos. Las dos instrucciones piden aprobación antes del gasto. Las simulaciones de movimiento, corrección de color, pantalla verde y tratamiento de voz están identificadas en sus fichas. Para subtítulos se emplea una frase con tiempos de muestra. Los resultados de escritura y estrategia ilustran una campaña ficticia.
