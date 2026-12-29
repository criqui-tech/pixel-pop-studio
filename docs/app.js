'use strict';
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const pad = (n) => String(n).padStart(2, '0');
const time = (n) => pad(Math.floor(n / 60)) + ':' + pad(n % 60);
const esc = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const tools = courses.flatMap((c) => c.items);
const courseOf = (key) => courses.find((p) => p.key === key);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = $('#viewer'),
  player = $('#film'),
  panel = $('.panel');
const gallery = $('#gallery'),
  query = $('#query');
const chatgptGuide = '#instalacion-chatgpt';
const setupLinks = $$('a[href="#instalacion"]');
const installLink = () => (platform === 'codex' ? chatgptGuide : '#instalacion');
let platform = location.hash === chatgptGuide ? 'codex' : 'claude',
  group = '',
  toastTimer;

function menu(open) {
  $('#toggle').setAttribute('aria-expanded', String(open));
  $('#links').classList.toggle('open', open);
}
$('#toggle').onclick = () => menu(!$('#links').classList.contains('open'));
$('header').addEventListener('click', (ev) => {
  if (ev.target.closest('a')) menu(false);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') menu(false);
});
document.addEventListener('click', (ev) => {
  if (!ev.target.closest('header')) menu(false);
});

function tell(text) {
  const el = $('.toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}
async function copyText(node, trigger) {
  const text = node.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const details = node.closest('details');
    if (details) details.open = true;
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(node);
    sel.removeAllRanges();
    sel.addRange(range);
    if (!document.execCommand('copy')) {
      trigger.textContent = 'Texto seleccionado · usa Copiar';
      return;
    }
    sel.removeAllRanges();
  }
  if (!trigger.dataset.normal) trigger.dataset.normal = trigger.innerHTML;
  trigger.innerHTML = icon('check') + (trigger.classList.contains('wide') ? ' Instrucción copiada' : '');
  if (!dialog.open) tell('Copiado al portapapeles');
  clearTimeout(trigger.timer);
  trigger.timer = setTimeout(() => (trigger.innerHTML = trigger.dataset.normal), 2000);
}

const snippet = (text, label = 'instrucción') =>
  '<div class="snippet"><code>' +
  esc(text) +
  '</code><button aria-label="Copiar ' + label + '" title="Copiar ' + label + '">' +
  icon('copy') +
  '</button></div>';
const originRepo = 'criqui-tech/pixel-pop-studio';
const marketplace = `
  <div class="market-example">
    <h4>Agregar marketplace de complementos</h4>
    <dl>
      <dt>Origen</dt>
      <dd>${snippet(originRepo, 'origen')}</dd>
      <dt>Referencia de Git</dt>
      <dd>${snippet('main', 'referencia de Git')}</dd>
      <dt>Rutas dispersas</dt>
      <dd class="empty-path">Deja este campo vacío</dd>
    </dl>
  </div>
  <p>En la app, pulsa <strong>Agregar marketplace</strong>. Solo tienes que hacerlo una vez para los tres complementos.</p>`;
function install(chosen) {
  platform = chosen;
  const codex = platform === 'codex';
  $$('[data-platform]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.platform === chosen)));
  $('.setup .guide').href =
    'https://github.com/' + originRepo + '/blob/main/README.md#' +
    (codex ? '44-codex-openai' : '41-app-de-claude-mac-o-windows');
  setupLinks.forEach((a) => a.setAttribute('href', installLink()));
  const steps = codex
    ? [
        [
          'Abre ChatGPT en tu computador',
          'Entra en <strong>Codex</strong> desde la app de escritorio. Abre <strong>Complementos</strong> y busca la pantalla «Administra complementos, skills y MCP». En la pestaña <strong>Marketplace</strong>, elige <strong>Agregar marketplace</strong>.',
        ],
        [
          'Agrega el catálogo de Pixel Pop',
          'Copia los dos primeros valores y pégalos en los campos del mismo nombre en ChatGPT.',
          marketplace,
        ],
        [
          'Instala los tres complementos',
          'Vuelve a <strong>Complementos</strong> y elige el catálogo <strong>Pixel Pop Studio</strong>. Abre cada ficha y pulsa <strong>+</strong> para instalarla.',
          `<ul class="packages">
            <li><code>pixel-pop-studio</code>Diseños, ideas y guiones</li>
            <li><code>pixel-pop-video</code>Edición de video y audio</li>
            <li><code>pixel-pop-type</code>Textos animados y subtítulos</li>
          </ul>
          <details class="browser-note">
            <summary>¿No aparece Pixel Pop Studio?</summary>
            <p>Revisa el origen y comprueba que «Rutas dispersas» esté vacío. Cierra y vuelve a abrir la app. Si usas una cuenta de trabajo, consulta con tu equipo si puedes agregar complementos. <a href="https://learn.chatgpt.com/docs/plugins" target="_blank" rel="noopener">Ayuda de OpenAI</a></p>
          </details>`,
        ],
      ]
    : [
        [
          'Abre Claude de escritorio',
          'En Mac o Windows, inicia sesión con un plan que incluya Claude Code. Entra en Personalizar → Plugins. Elige Agregar → Agregar marketplace.',
        ],
        [
          'Agrega el catálogo',
          'Copia este nombre, pégalo en el campo de origen y pulsa Sincronizar.',
          snippet(originRepo, 'origen'),
        ],
        [
          'Elige los plugins',
          'Agrega pixel-pop-studio para diseño y contenido, pixel-pop-video para edición y pixel-pop-type para textos y subtítulos. En la pestaña Code, abre la carpeta donde están tus archivos.',
        ],
      ];
  const prefix = codex ? '$' : '/';
  steps.push([
    codex ? 'Abre tu carpeta y prueba Pixel Pop' : 'Comprueba la instalación',
    codex
      ? 'En Codex, abre la carpeta de tu proyecto en este computador. Inicia un chat local y envía esta instrucción. Cuando recibas el informe, puedes usar <code>$brand</code> para definir tu estilo.'
      : 'Pega esta instrucción en una sesión nueva y sigue el diagnóstico. Cuando veas que el motor está listo, prueba /brand para definir tu estilo. Puedes omitir APIMart para trabajar con tus archivos.',
    snippet(codex
      ? '$studio-setup Prepara Pixel Pop y comprueba las imágenes, el video y los subtítulos. Omite APIMart y cualquier generación de pago.'
      : '/studio-setup'),
  ]);
  steps.push([
    'Haz tu primera edición',
    '<a href="assets/cafe.webp" download>Descarga la foto del café</a>, guárdala en la carpeta abierta y pega la instrucción. Cuando el asistente entregue el PNG, <a href="assets/post-cafe.png" target="_blank" rel="noopener">compáralo con el ejemplo</a>. Los colores pueden variar con tu marca.',
    snippet(
      prefix +
        'post Crea un post de 1080 × 1350 con cafe.webp. Usa el título «Café frío» y el texto «Tres ingredientes y mucho hielo». Exporta en PNG sin generar imágenes nuevas.',
    ),
  ]);
  $('#steps').innerHTML = steps
    .map(
      ([name, how, extra = ''], i) =>
        '<div class="step"><span class="step-number">' +
        pad(i + 1) +
        '</span><div><h3>' +
        name +
        '</h3><p>' +
        how +
        '</p>' +
        extra +
        '</div></div>',
    )
    .join('');
  if (!reduce.matches)
    $('#steps').animate(
      [
        { opacity: 0.3, transform: 'translateY(13px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 290 },
    );
  $$('.snippet').forEach(
    (row) => ($('button', row).onclick = () => copyText($('code', row), $('button', row))),
  );
  $$('.tool').forEach((tool) => ($('small', tool).textContent = prefix + tool.dataset.id));
  document.dispatchEvent(new Event('pixelpop:assistant'));
}
$$('[data-platform]').forEach((b) => {
  b.onclick = () => {
    install(b.dataset.platform);
    history.replaceState(null, '', installLink());
  };
});
install(platform);

gallery.innerHTML = courses
  .map(
    (c, i) => `
<button class="project" data-key="${c.key}">
 <span class="frame">
  <span class="framebar">PP — 0${i + 1}<span class="bars"></span>✦</span>
  <img width="414" src="assets/${c.key}.webp" alt="" loading="lazy">
  <span class="play">${icon('play')}</span>
  <span class="stamp">${time(c.items.length * seconds)}</span>
 </span><span class="card-title">${c.title}</span><span class="subtitle">${c.description}</span>
</button>`,
  )
  .join('');
$$('.project').forEach((btn) => (btn.onclick = () => openCourse(courseOf(btn.dataset.key))));
function browse(dir) {
  const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
  const max = gallery.scrollWidth - gallery.clientWidth;
  let left = gallery.scrollLeft + dir * step;
  if (dir > 0 && gallery.scrollLeft >= max - 3) left = 0;
  if (dir < 0 && gallery.scrollLeft <= 3) left = max;
  gallery.scrollTo({ left, behavior: reduce.matches ? 'instant' : 'smooth' });
}
$('.arrows .prev').onclick = () => browse(-1);
$('.arrows .next').onclick = () => browse(1);

const cases = { ...casosVideo, ...casosCreativos };
const byId = new Map(tools.map((t) => [t.id, t]));
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const description = (item) => details[item.id] || item.sample;
const index = new Map(
  tools.map((t) => {
    const info = cases[t.id];
    const colorKeywords = t.id === 'look'
      ? ' LUT LUTs corrección de color Sony SLog3 S-Log3 S-Gamut3 Cine Osmo Pocket 3 DJI D-Log M DLogM Rec.709 plantillas templates' +
        ' Marea Duna Titanio Negativo 35 Cobalto Plata Seda Miel Pétalo Editorial Latte Marfil Laguna Hora dorada Olivo Postal' +
        ' Glaciar Terracota Neón Tungsteno Jade Medianoche Sodio Ultravioleta Cálido Frío Vívido Vintage Blanco y negro'
      : '';
    const name = normalize(t.name + ' ' + t.id + colorKeywords);
    const context = normalize(
      [info.uso, info.fijate, description(t), t.prompt, ...info.variantes.flat()].join(' '),
    );
    return [t.id, { name, context }];
  }),
);

const ignore = new Set(
  'la el los las al le a en de del mi para con por un una unos unas mis su quiero necesito como puedo hacer que me crear'.split(
    ' ',
  ),
);
const aliases = {
  quitar: ['eliminar', 'borrar', 'recortar'],
  borrar: ['quitar', 'eliminar', 'ocultar'],
  eliminar: ['quitar', 'recortar'],
  poner: ['anadir', 'mostrar', 'colocar', 'agregar'],
  agregar: ['poner', 'anadir', 'colocar'],
  ruido: ['limpiar la voz'],
  silenciar: ['sonido'],
  foto: ['imagen', 'retrato'],
  fotos: ['imagenes', 'retrato'],
  texto: ['titulo', 'frase', 'letras'],
  precios: ['precio', 'oferta'],
  subtitulos: ['subtitular'],
  transiciones: ['transicion'],
  publicacion: ['post'],
  oferta: ['precio', 'descuento'],
  negocio: ['marca', 'tienda'],
  diseno: ['disenar', 'imagen'],
};
function findWords(q) {
  const list = q.split(' ').filter((w) => !ignore.has(w));
  return (list.length ? list : q.split(' ')).map((w) => [w, ...(aliases[w] || [])]);
}
function results() {
  const q = normalize(query.value);
  const words = findWords(q);
  let total = 0;
  const sections = [];
  const score = (t) => {
    if (!q) return 0;
    const { name } = index.get(t.id);
    if (q === normalize(t.id) || q === normalize(t.name)) return 4;
    if (name.includes(q)) return 3;
    if (words.every((set) => set.some((w) => name.includes(w)))) return 2;
    return 0;
  };
  const jump = $('#jump');
  jump.innerHTML = '<option value="">Ir a una tarea</option>';
  const categories = grupos
    .map((category) => ({
      ...category,
      priority: q
        ? Math.max(
            normalize(category.titulo).includes(q) ? 3 : 0,
            ...category.ids.map((id) => score(byId.get(id))),
          )
        : 0,
    }))
    .sort((a, b) => b.priority - a.priority);
  for (const category of categories) {
    const categoryMatches = normalize(category.titulo).includes(q);
    const items = category.ids
      .map((id) => byId.get(id))
      .filter((t) => {
        if (group && group !== t.family) return false;
        const { name, context } = index.get(t.id);
        return (
          categoryMatches || words.every((set) => set.some((w) => name.includes(w) || context.includes(w)))
        );
      });
    if (!items.length) continue;
    if (q) items.sort((a, b) => score(b) - score(a));
    total += items.length;
    jump.add(new Option(category.titulo + ' (' + items.length + ')', category.id));
    sections.push(`<section class="topic" id="tema-${category.id}">
      <h3>${category.titulo} <span>${pad(items.length)}</span></h3>
      <div class="tool-list">${items
        .map(
          (item) => `
      <button class="tool" data-id="${item.id}">
       <span class="thumbnail"><img width="75" height="90" src="assets/miniaturas/${item.id}.webp" alt="" loading="lazy">${icon('play')}</span>
       <span class="tool-label"><strong>${item.name}</strong><small>${platform === 'codex' ? '$' : '/'}${item.id}</small></span>${icon('diagonal')}
      </button>`,
        )
        .join('')}</div>
    </section>`);
  }
  jump.disabled = sections.length === 0;
  $('#count').textContent = total + (total === 1 ? ' resultado' : ' resultados');
  $('#results').innerHTML =
    sections.join('') ||
    '<p class="empty">No encontramos esa tarea. <button id="clear">Ver todas las herramientas</button></p>';
  if (!reduce.matches)
    $('#results').animate(
      [
        { opacity: 0.5, transform: 'translateY(9px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240 },
    );
}
function filter(nextGroup) {
  group = nextGroup;
  $$('[data-group]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
  results();
}
$('#results').onclick = (ev) => {
  const button = ev.target.closest('[data-id]');
  if (button) openTool(byId.get(button.dataset.id));
  if (ev.target.id === 'clear') {
    query.value = '';
    filter('');
    query.focus();
  }
};
$('#jump').onchange = (ev) => {
  const section = $('#tema-' + ev.target.value);
  if (!section) return;
  section.scrollIntoView({ block: 'start' });
  $('.tool', section).focus({ preventScroll: true });
  ev.target.value = '';
};
query.oninput = () => {
  const deep = $('.filters').getBoundingClientRect().top < 0;
  filter(group);
  if (deep) window.scrollTo({ top: $('#herramientas').offsetTop, behavior: 'instant' });
};
$$('[data-group]').forEach(
  (b) =>
    (b.onclick = () => {
      if (!b.dataset.group) query.value = '';
      filter(b.dataset.group);
    }),
);
filter('');

// Tres historias para practicar. El video se carga al llegar a la sección.
const preview = $('#example');
let lesson,
  inView = false,
  manualPause = reduce.matches,
  currentBeat = -1,
  animationId;
function progress() {
  const pos = preview.currentTime;
  const beat = Math.min(2, Math.floor(pos / 3));
  if (beat !== currentBeat) {
    $$('#timeline button').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === beat));
      button.classList.toggle('done', i < beat);
    });
    currentBeat = beat;
  }
  $('#timeline').style.setProperty('--beat', Math.min(1, (pos - beat * 3) / 3));
  if (!preview.paused) animationId = requestAnimationFrame(progress);
}
function updatePlay() {
  const play = inView && !manualPause && !dialog.open && !document.hidden;
  if (play) {
    if (!preview.getAttribute('src')) preview.src = 'demos/' + lesson.id + '.mp4';
    preview.play().catch(() => {});
  } else preview.pause();
}
function motionState() {
  const isPlaying = !preview.paused;
  $('#motion').innerHTML = icon(isPlaying ? 'pause' : 'play');
  $('#motion').setAttribute('aria-label', isPlaying ? 'Pausar ejemplo' : 'Reproducir ejemplo');
  cancelAnimationFrame(animationId);
  progress();
}
preview.onplay = preview.onpause = motionState;
preview.onended = () => {
  manualPause = true;
  motionState();
};
preview.onseeked = motionState;
$('#motion').onclick = () => {
  manualPause = !preview.paused;
  if (preview.ended) preview.currentTime = 0;
  updatePlay();
};
function pickLesson(n) {
  lesson = primeras[n];
  currentBeat = -1;
  $$('.goal-options button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === n)));
  $('#source').src = 'assets/' + lesson.foto + '.webp';
  $('#source').alt = lesson.original;
  $('#get-original').href = $('#source').getAttribute('src');
  $('#goal-title').textContent = lesson.titulo;
  $('#supplies').textContent = 'Necesitas ' + lesson.prepara[0].toLowerCase() + lesson.prepara.slice(1);
  $('#timeline').innerHTML = lesson.pasos
    .map(
      ([title, detail], i) =>
        `<button><span class="step-id">${pad(i + 1)}</span><span><strong>${title}</strong><span>${detail}</span></span><i></i></button>`,
    )
    .join('');
  $$('#timeline button').forEach(
    (button, i) =>
      (button.onclick = () => {
        if (!preview.getAttribute('src')) preview.src = 'demos/' + lesson.id + '.mp4';
        manualPause = true;
        preview.pause();
        preview.currentTime = i * 3 + 2.18;
      }),
  );
  preview.pause();
  preview.poster = 'assets/' + lesson.id + '.webp';
  preview.setAttribute('aria-label', lesson.titulo + ' con Pixel Pop');
  if (preview.getAttribute('src')) preview.src = 'demos/' + lesson.id + '.mp4';
  manualPause = reduce.matches;
  motionState();
  if (!reduce.matches && inView) {
    $('.comparison').animate(
      [
        { opacity: 0.1, transform: 'translateX(5%) rotate(2deg)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 430, easing: 'cubic-bezier(.22,1,.36,1)' },
    );
    $('.lesson-copy').animate(
      [
        { opacity: 0.3, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 360 },
    );
  }
  updatePlay();
}
$('.goal-options').innerHTML = primeras.map((e) => `<button>${e.nombre}</button>`).join('');
$$('.goal-options button').forEach((button, i) => (button.onclick = () => pickLesson(i)));
pickLesson(0);
new IntersectionObserver(
  ([entry]) => {
    inView = entry.intersectionRatio >= 0.25;
    updatePlay();
  },
  { threshold: 0.25 },
).observe($('.comparison'));
document.addEventListener('visibilitychange', updatePlay);
reduce.addEventListener('change', () => {
  manualPause = reduce.matches;
  updatePlay();
});
$('#adapt').onclick = () => openLesson(lesson);

// The videos are static. A chapter repeats independently without a second download.
let chapterButtons = [],
  clip = null,
  frameRequest,
  loaded = '',
  activeIndex = -1,
  previousHash = '';
function sync() {
  const t = player.currentTime;
  if (clip) {
    if (!player.seeking && (t >= clip.start + seconds - 0.016 || t < clip.start - 0.08)) {
      player.currentTime = clip.start;
    }
  } else {
    const buttons = chapterButtons;
    const index = Math.min(buttons.length - 1, Math.floor(t / seconds));
    if (activeIndex !== index) {
      buttons.forEach((b, i) => b.classList.toggle('active', i === index));
      if (buttons[index]) $('#now strong').textContent = $('span', buttons[index]).textContent;
      activeIndex = index;
    }
  }
}
function watch() {
  if (player.paused || !dialog.open) return;
  sync();
  frameRequest = requestAnimationFrame(watch);
}
player.onplay = () => {
  cancelAnimationFrame(frameRequest);
  watch();
};
player.onpause = () => cancelAnimationFrame(frameRequest);
player.onseeked = sync;
player.onended = () => {
  if (clip) {
    player.currentTime = clip.start;
    player.play().catch(() => {});
  }
};
function show(key, item = null, isLesson = false) {
  stopHover();
  preview.pause();
  if (!reduce.matches) {
    panel.animate(
      [
        { opacity: 0.2, transform: 'translateX(15px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 310, easing: 'ease-out' },
    );
    $('.player').animate([{ opacity: 0.44 }, { opacity: 1 }], { duration: 320 });
  }
  player.loop = isLesson;
  chapterButtons = $$('.chapter', panel);
  $('#now').hidden = Boolean(item || isLesson);
  if (!$('#now').hidden) {
    $('#now strong').textContent = $('.chapter span', panel).textContent;
    $('#now').onclick = () => (chapterButtons[activeIndex] || chapterButtons[0])?.click();
  }
  player.muted = Boolean(
    item && !['sfx', 'music', 'clean-voice', 'cut-silences', 'audio-library', 'beat-zoom'].includes(item.id),
  );
  clip = item;
  activeIndex = -1;
  const title = $('h2', panel).textContent;
  dialog.setAttribute('aria-label', title);
  player.setAttribute('aria-label', 'Demostración de ' + title);
  const hash = isLesson
    ? '#ejemplo/' + key
    : item
      ? '#herramienta/' + item.id
      : key === 'demo'
        ? '#demo'
        : '#proyecto/' + key;
  if (!dialog.open) {
    previousHash =
      location.hash === hash
        ? isLesson
          ? '#empezar'
          : item
            ? '#herramientas'
            : '#proyectos'
        : location.hash;
    dialog.showModal();
  }
  if (location.hash !== hash) history.replaceState(null, '', hash);
  panel.scrollTop = dialog.scrollTop = 0;
  if (loaded !== key) {
    player.src = 'demos/' + key + '.mp4';
    player.poster = 'assets/' + (key === 'demo' ? 'cafe' : key) + '.webp';
    loaded = key;
  }
  player.currentTime = item?.start || 0;
  player.play().catch((error) => {
    if (error.name === 'NotAllowedError' && dialog.open) {
      player.muted = true;
      player.play().catch(() => {});
    }
  });
  $('.exit').focus({ preventScroll: true });
}
dialog.onclose = () => {
  if (dialog.open) return;
  player.pause();
  cancelAnimationFrame(frameRequest);
  clip = null;
  updatePlay();
  if (/^#(ejemplo\/|herramienta\/|proyecto\/|demo$)/.test(location.hash)) {
    history.replaceState(null, '', previousHash || location.pathname + location.search);
  }
};
$('.exit').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
};
function chapters(list, fn) {
  panel.insertAdjacentHTML(
    'beforeend',
    '<div class="chapter-list">' +
      list
        .map(
          (label, i) =>
            '<button class="chapter"><small>' +
            time(i * seconds) +
            '</small><span>' +
            label +
            '</span>' +
            icon('diagonal') +
            '</button>',
        )
        .join('') +
      '</div>',
  );
  $$('.chapter', panel).forEach((b, i) => (b.onclick = () => fn(i)));
}
const practice =
  '<a class="practice" href="assets/practica-cafe.zip" download>Descargar material del café ↓ <small>ZIP · 4 MB</small></a>';
function openCourse(c) {
  const idea = {
    cafe: 'Diseña una publicación, conviértela en un reel y añade el precio de oferta.',
    voz: 'Compara 16 estilos con la misma frase. Elige uno para tu entrevista y exporta los subtítulos.',
    pasos:
      'Usa el calendario para planear el lanzamiento, el guion para grabar y las tarjetas para enseñar tallas y ventas.',
    skate:
      'Prueba distintos encuadres, cambios de velocidad y cortes sobre una foto de práctica. El movimiento del salto es ilustrativo.',
    camara:
      'Recorta un retrato, cambia el fondo y prueba varios acabados. La cámara sirve para practicar el seguimiento de detalles.',
    noche:
      'Combina el cartel, los planos y el cierre de un concierto. Los cambios de voz y silencios se ilustran con sonidos de muestra.',
  };
  panel.innerHTML = `<p class="eyebrow">Proyecto · ${time(c.items.length * seconds)}</p>
    <h2>${c.title}</h2><p>${idea[c.key]} Elige un paso para repetirlo y personalizar la instrucción.</p>`;
  if (c.key === 'cafe') panel.insertAdjacentHTML('beforeend', practice);
  chapters(
    c.items.map((t) => t.name),
    (i) => openTool(c.items[i]),
  );
  panel.insertAdjacentHTML(
    'beforeend',
    '<p class="aside">Ejercicio con material de muestra y datos ficticios. Montaje y gráficos creados con Pixel Pop.</p>',
  );
  show(c.key);
}
const reel = ['price-pop', 'captions-box', 'whip-pan', 'glass-widgets', 'collage-halftone', 'animated-text'];
$('#demo').onclick = () => {
  panel.innerHTML =
    '<p class="eyebrow">Demo · 00:18</p><h2>Pixel Pop en acción</h2><p>Seis ejemplos creados con Pixel Pop. Elige uno para ver cómo pedirlo en tu asistente.</p>';
  const items = reel.map((id) => tools.find((t) => t.id === id));
  chapters(
    items.map((t) => t.name),
    (i) => openTool(items[i]),
  );
  show('demo');
};
function material(t) {
  const needed = {
    'before-after': 'Dos versiones de la misma foto o dos momentos de un clip.',
    'logo-sting': 'Tu logo en SVG o PNG transparente y el video donde aparecerá.',
    reframe: 'Un video horizontal con una persona visible.',
    'reframe-object': 'Una toma horizontal y el objeto que quieres mantener en el centro.',
    'green-screen': 'Una toma con pantalla de color uniforme y la imagen del nuevo fondo.',
    'color-match': 'El video y una imagen que tenga el color que quieres conseguir.',
    sfx: 'El video y el momento en que debe sonar el efecto.',
    music: 'El video y una pista tuya o con permiso de uso.',
    'b-roll': 'Tu video principal y varias tomas de apoyo.',
    'video-edit': 'Una grabación con voz y el nombre de la red donde la publicarás.',
    transition: 'Dos clips ordenados y el momento en que quieres unirlos.',
    'whip-pan': 'Dos clips consecutivos y la dirección del barrido.',
    'zoom-transition': 'Dos clips consecutivos y el punto de atención del primero.',
    callouts: 'Una foto o un clip del producto y los detalles que vas a señalar.',
    'data-chart': 'Una serie de cifras con sus fechas o categorías y el video de fondo.',
    'price-pop': 'Un clip del producto, el precio anterior y la oferta.',
    'event-coverage': 'La agenda del evento y los momentos que quieres cubrir.',
    'media-kit': 'Datos verificables de tu audiencia y los servicios que ofreces.',
    research: 'El sector, la región y una pregunta sobre tu público.',
    trends: 'El sector, la red social y acceso a búsqueda web en tu asistente.',
  };
  if (needed[t.id]) return needed[t.id];
  if (['studio-setup', 'fonts'].includes(t.id)) return 'Una descripción de lo que necesitas.';
  if (t.id === 'video-carousel') return 'Una carpeta con las imágenes en orden.';
  if (['post', 'thumbnail', 'banner', 'flyer', 'carousel', 'story-frame'].includes(t.id))
    return 'Una foto o una idea, las medidas y el texto de la pieza.';
  if (t.id === 'review' || t.id === 'audit')
    return 'La pieza o las capturas del perfil que quieras analizar.';
  if (t.id === 'audio-library') return 'La carpeta de tu biblioteca de música y efectos.';
  if (t.id === 'video-generate' || t.id === 'generate') return 'Una descripción del resultado y el formato.';
  if (t.family === 'Studio') return 'El objetivo, el público y los datos de tu marca.';
  if (t.id === 'video-assemble') return 'Los clips, fotos y audios en la carpeta del proyecto.';
  if (t.id === 'parallax-3d') return 'Una foto con un sujeto separado del fondo.';
  if (t.id.includes('captions') || ['srt', 'clean-voice', 'cut-silences'].includes(t.id))
    return 'Un video con voz y los nombres que deban escribirse con precisión.';
  return 'El video que quieres editar en la carpeta de tu proyecto.';
}
const field = /\[([^=\]]+)=([^\]]+)\]/g;
function generator({ prompt, prefix = '', variantes = [], videoLabel = 'Ejemplo del video' }) {
  const fields = Array.from(prompt.matchAll(field));
  const examples = [[videoLabel, ...fields.map(([, label, val]) => val)], ...variantes];
  const buttons = variantes.length
    ? `<div class="variants" role="group" aria-label="Casos de uso">${examples.map(([name], i) => `<button aria-pressed="${!i}">${esc(name)}</button>`).join('')}</div>`
    : '';
  panel.insertAdjacentHTML(
    'beforeend',
    `
    <h3 class="section-label"><span>02</span> Personaliza tu ejemplo</h3>
    ${buttons}
    <div class="form">${fields.map(([, label, val]) => '<label>' + esc(label) + '<input type="text" value="' + esc(val) + '" maxlength="160"></label>').join('')}</div>
    <h3 class="section-label"><span>03</span> Copia y pega en tu asistente</h3>
    <div class="output"><label>Instrucción para <select aria-label="Asistente"><option value="claude">Claude</option><option value="codex">ChatGPT de escritorio</option></select></label>
    <p id="instruction" aria-live="polite"></p></div>
    <button class="wide">${icon('copy')} Copiar instrucción</button>
    <p class="aside"><span id="paste-help"></span> Si aún no tienes Pixel Pop, <button id="link-setup">consulta la guía de instalación</button>.</p>
    <div class="tour"></div>`,
  );
  const fieldsUI = $$('.form input', panel),
    target = $('#instruction'),
    choose = $('.output select', panel),
    copy = $('.wide', panel);
  choose.value = platform;
  function pasteHelp() {
    $('#paste-help').textContent = platform === 'codex'
      ? 'En ChatGPT de escritorio, abre tu carpeta en Codex y pega el texto en un chat local.'
      : 'Abre la carpeta de tu proyecto en Claude Code y pega el texto.';
  }
  pasteHelp();
  function update() {
    let n = 0;
    const text = prompt.replace(field, () => fieldsUI[n++].value.trim());
    const complete = fieldsUI.every((el) => el.value.trim());
    copy.disabled = !complete;
    const command = prefix ? (platform === 'codex' ? '$' : '/') + prefix + ' ' : '';
    target.textContent = complete ? command + text : 'Completa los campos para copiar la instrucción.';
    copy.innerHTML = icon('copy') + ' Copiar instrucción';
  }
  fieldsUI.forEach((el) => (el.oninput = update));
  const variantButtons = $$('.variants button', panel);
  variantButtons.forEach(
    (button, i) =>
      (button.onclick = () => {
        variantButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        fieldsUI.forEach((input, j) => (input.value = examples[i][j + 1]));
        update();
        if (!reduce.matches) {
          $('.form', panel).animate(
            [
              { opacity: 0.15, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 230 },
          );
          target.animate([{ color: '#cefa09' }, { color: '#f9f8f3' }], { duration: 550 });
        }
      }),
  );
  choose.onchange = () => {
    install(choose.value);
    pasteHelp();
    update();
  };
  update();
  copy.onclick = (ev) => copyText(target, ev.currentTarget);
  $('#link-setup').onclick = () => {
    dialog.close();
    location.hash = installLink();
    $(installLink()).scrollIntoView();
  };
}
function openLesson(item) {
  panel.innerHTML = `<p class="eyebrow">Tu primer diseño · 9 segundos</p>
  <h2>${item.titulo}</h2>
  <p>El video es una muestra. Cambia los datos y tu asistente creará la versión que le pidas.</p>
  <h3 class="section-label"><span>01</span> Prepara tu foto</h3>
  <p>${item.prepara}</p>
  <a class="practice" href="assets/${item.foto}.webp" download>Usar la foto del ejemplo ↓</a>`;
  generator({ prompt: item.prompt });
  $('.tour', panel).innerHTML =
    `<a href="demos/${item.id}.mp4" class="practice" download>Descargar video de muestra ↓</a>`;
  show(item.id, null, true);
}

const transitions = grupos.find((g) => g.id === 'cortes').ids;
const captionStyles = grupos.find((g) => g.id === 'voz').ids.filter((id) => id.startsWith('captions-'));
const cuts = ['Fundido', 'Barrido', 'Zoom', 'Destello', 'Falla digital'];
$$('[data-try]').forEach((b) => (b.onclick = () => openTool(byId.get(b.dataset.try))));
function compareEffects(id) {
  const cut = transitions.includes(id);
  if (!cut && !captionStyles.includes(id)) return '';
  const options = cut ? transitions : captionStyles;
  const label = cut ? 'Cambia la transición' : 'Cambia el estilo de subtítulos';
  const list = options
    .map(
      (key, i) =>
        '<option ' +
        (key === id ? 'selected' : '') +
        ' value="' +
        key +
        '">' +
        (cut ? cuts[i] : byId.get(key).name.split(' · ').pop()) +
        '</option>',
    )
    .join('');
  return `<div class="try-style">
    <span>${label}</span>
    <div><button class="round" id="option-back" aria-label="Estilo anterior">${icon('arr')}</button>
    <select id="alternatives" aria-label="${label}">${list}</select>
    <button class="round" id="option-next" aria-label="Estilo siguiente">${icon('arr')}</button></div>
  </div>`;
}
function openTool(t) {
  const c = courseOf(t.key),
    info = cases[t.id];
  const demoOnly = [
    'clean-voice',
    'cut-silences',
    'stabilize',
    'reframe',
    'reframe-object',
    'slow-mo',
    'speed-up',
    'speed-ramp',
    'rewind',
    'echo',
    'color-match',
    'color-auto',
    'green-screen',
  ];
  const estimate = t.id === 'generate' || t.id === 'video-generate';
  const note = estimate
    ? 'Ejemplo con foto local y datos de muestra. No se envió ninguna solicitud a APIMart.'
    : demoOnly.includes(t.id)
      ? 'Simulación didáctica. Tu resultado dependerá de la grabación.'
      : t.id.includes('captions') || t.id === 'srt'
        ? 'La frase usa tiempos de muestra. Pixel Pop usará la voz de tu video.'
        : 'El video muestra el primer ejemplo. Al elegir otro caso cambia el texto que vas a copiar.';
  const showSample = t.sample && !estimate && !t.id.startsWith('captions-');
  panel.innerHTML = `
    <button class="back">← ${c.title}</button>
    <h2>${t.name}</h2>
    ${compareEffects(t.id)}
    ${['look', 'color-auto', 'color-match', 'film-look'].includes(t.id)
      ? '<a class="color-shortcut" href="#color">Probar 30 acabados para Sony y Osmo Pocket 3 ↗</a>' : ''}
    <p class="why">${esc(info.uso)}</p>
    <div class="observe"><b>Fíjate en el video</b><p>${esc(info.fijate)}</p></div>
    ${estimate ? '<p class="budget"><b>Solo presupuesto · espera tu aprobación</b><br>' + esc(t.sample.replaceAll('~', ' · ')) + '</p>' : ''}
    <p class="aside">${note}</p>
    ${showSample ? '<div class="sample"><b>Resultado del ejemplo</b><br>' + esc(t.sample).replaceAll('~', '<br>') + '</div>' : ''}
    <h3 class="section-label"><span>01</span> Qué necesitas</h3>
    <p>${material(t)}</p>
    ${c.key === 'cafe' && t.start < 12 ? practice : ''}`;
  generator({
    prompt: info.plantilla || t.prompt,
    prefix: t.id,
    variantes: info.variantes,
    videoLabel: 'Del video',
  });
  $('.back', panel).onclick = () => openCourse(c);
  const shortcut = $('.color-shortcut', panel);
  if (shortcut) shortcut.onclick = () => dialog.close();
  const i = c.items.indexOf(t),
    next = c.items[i + 1],
    prev = c.items[i - 1];
  $('.tour', panel).innerHTML = `
    <button class="back" id="previous">${prev ? '← Anterior' : '← Ver proyecto'}</button>
    <span>${pad(i + 1)} / ${c.items.length}</span>
    <button class="back" id="forward">${next ? 'Siguiente →' : 'Ver proyecto ↗'}</button>`;
  $('#previous').onclick = () => (prev ? openTool(prev) : openCourse(c));
  $('#forward').onclick = () => (next ? openTool(next) : openCourse(c));
  show(c.key, t);
  const options = $('#alternatives');
  if (options) {
    function cycle(dir, focus) {
      const i = (options.selectedIndex + dir + options.length) % options.length;
      openTool(byId.get(options.options[i].value));
      $(focus).focus({ preventScroll: true });
    }
    options.onchange = () => cycle(0, '#alternatives');
    $('#option-back').onclick = () => cycle(-1, '#option-back');
    $('#option-next').onclick = () => cycle(1, '#option-next');
  }
}

function openFromLink() {
  const [type, id] = location.hash.slice(1).split('/');
  if (location.hash === chatgptGuide && platform !== 'codex') install('codex');
  if (location.hash === '#instalacion' && platform !== 'claude') install('claude');
  const item = tools.find((t) => t.id === id);
  const course = courseOf(id);
  if (type === 'herramienta' && item) openTool(item);
  else if (type === 'proyecto' && course) openCourse(course);
  else if (type === 'ejemplo' && primeras.some((e) => e.id === id))
    openLesson(primeras.find((e) => e.id === id));
  else if (type === 'demo') $('#demo').click();
  else if (dialog.open) dialog.close();
}
window.addEventListener('hashchange', openFromLink);
// En la portada, la textura se mueve menos que el título y las mascotas.
const stage = $('.stage');
stage.onpointermove = (ev) => {
  if (reduce.matches || ev.pointerType !== 'mouse') return;
  const rect = stage.getBoundingClientRect();
  stage.style.setProperty('--dx', ((ev.clientX - rect.left) / rect.width - 0.5) * 15 + 'px');
  stage.style.setProperty('--dy', ((ev.clientY - rect.top) / rect.height - 0.5) * 9 + 'px');
};
stage.onpointerleave = () => {
  stage.style.removeProperty('--dx');
  stage.style.removeProperty('--dy');
};

const entering = new IntersectionObserver(
  (entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      if (!reduce.matches)
        el.animate(
          [
            { opacity: 0.12, transform: 'translateY(28px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 580,
            easing: 'cubic-bezier(.2,.75,.14,1)',
            delay: Number(el.dataset.stagger || 0),
            fill: 'backwards',
          },
        );
      observer.unobserve(el);
    }
  },
  { threshold: 0.06 },
);
$$('.project').forEach((el, i) => (el.dataset.stagger = (i % 4) * 70));
$$('.learn-intro,.lesson-copy,.comparison,.heading,.project,.setup-grid>div').forEach((el) =>
  entering.observe(el),
);

// Una única vista previa silenciosa para todas las portadas.
const hoverPlayer = document.createElement('video');
hoverPlayer.muted = true;
hoverPlayer.playsInline = true;
hoverPlayer.setAttribute('aria-hidden', 'true');
let hoverTimer, hoverOwner;
function stopHover() {
  clearTimeout(hoverTimer);
  hoverPlayer.pause();
  hoverPlayer.remove();
  hoverOwner = null;
}
function startHover(button) {
  if (reduce.matches || dialog.open || !matchMedia('(hover:hover)').matches || navigator.connection?.saveData)
    return;
  stopHover();
  hoverTimer = setTimeout(() => {
    const c = courseOf(button.dataset.key);
    hoverOwner = button;
    hoverPlayer.className = 'hover-video';
    hoverPlayer.src = 'demos/' + c.key + '.mp4';
    const pick = {
      cafe: 'price-pop',
      voz: 'captions-box',
      pasos: 'glass-widgets',
      camara: 'collage-halftone',
      skate: 'whip-pan',
      noche: 'animated-text',
    };
    const first = byId.get(pick[c.key]).start + 0.32;
    hoverPlayer.currentTime = first;
    hoverPlayer.onplaying = () => hoverPlayer.classList.add('ready');
    const stopAt = first + 2.51;
    hoverPlayer.ontimeupdate = () => {
      if (hoverPlayer.currentTime >= stopAt) stopHover();
    };
    $('.frame', button).append(hoverPlayer);
    hoverPlayer.play().catch(() => {
      if (hoverOwner === button) stopHover();
    });
  }, 220);
}
$$('.project').forEach((button) => {
  button.onpointerenter = (ev) => {
    if (ev.pointerType === 'mouse') startHover(button);
  };
  button.onpointerleave = stopHover;
});

openFromLink();
