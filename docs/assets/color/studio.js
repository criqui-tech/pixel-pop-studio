// La muestra compara una simulación plana con la base de Pixel Pop.
// Un archivo local solo se normaliza con la LUT que el usuario elige.
(() => {
  'use strict';
  const lab = $('#color'), stage = $('#color-stage'), video = $('#color-clip');
  const canvas = $('#graded'), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const reference = $('#grade-a'), leftCtx = reference.getContext('2d', { willReadFrequently: true });
  const pin = $('#pin-grade'), groups = $('#color-collections');
  const swap = $('#swap-grades'), suggest = $('#suggest-grades');
  const wipe = $('#color-wipe'), strength = $('#strength'), play = $('#color-play');
  const timeline = $('#color-time'), assistant = $('#color-assistant'), gamut = $('#gamut');
  const prompt = $('#color-prompt'), download = $('#download-grade');
  const styles = {
    marea: ['Marea', 'Sombras azul petróleo y luz cálida en la piel. Prueba un retrato junto al mar.'],
    duna: ['Duna', 'Tonos de arena y cielos suaves para paisajes secos o fachadas al sol.'],
    titanio: ['Titanio', 'Sombras marcadas y poco color para destacar acero, asfalto y movimiento.'],
    negativo: ['Negativo 35', 'Sombras verdes y reflejos rosados para un paseo con aire de película analógica.'],
    cobalto: ['Cobalto', 'Azules profundos y destellos cálidos para la ciudad al anochecer.'],
    plata: ['Plata', 'Monocromo de sombras frías. Destaca los rostros en una escena a contraluz.'],
    seda: ['Seda', 'Suaviza el contraste del rostro. Pruébalo al 65 % en una entrevista junto a una ventana.'],
    miel: ['Miel', 'Da un toque bronce a la piel y a la madera en retratos con luz de tarde.'],
    petalo: ['Pétalo', 'Rosas pastel y sombras suaves para maquillaje, flores y sesiones de moda.'],
    editorial: ['Editorial', 'Rojos definidos sobre fondos discretos para resaltar labios o prendas de vestir.'],
    latte: ['Latte', 'Marrones mate y azules discretos para retratos en interiores o cafeterías.'],
    marfil: ['Marfil', 'Blancos crema y sombras frescas para bodas y retratos con mucha luz.'],
    laguna: ['Laguna', 'Convierte los azules en turquesa. Prueba con agua y cielo en un día de playa.'],
    dorada: ['Hora dorada', 'Luces ámbar y sombras ciruela para un atardecer en la carretera.'],
    olivo: ['Olivo', 'Verdes de bosque y tonos tierra para caminatas, jardines y montañas.'],
    postal: ['Postal', 'Ilumina el cielo y realza los rojos en mercados y calles llenas de color.'],
    glaciar: ['Glaciar', 'Blancos fríos y azules claros para nieve, niebla y días nublados.'],
    terracota: ['Terracota', 'Resalta ladrillos y tejados con tonos arcilla sobre un cielo más oscuro.'],
    neon: ['Neón', 'Luces fucsias y azules eléctricos para conciertos. Empieza al 45 % si hay rostros.'],
    tungsteno: ['Tungsteno', 'Separa la luz cálida de un escaparate de las sombras turquesa de la calle.'],
    jade: ['Jade', 'Sombras esmeralda y rojos definidos para estaciones, túneles y calles mojadas.'],
    medianoche: ['Medianoche', 'Azules oscuros y luz tenue para una escena de suspenso. Prueba al 50 %.'],
    sodio: ['Sodio', 'Farolas de cobre y colores apagados para un recorrido nocturno en auto.'],
    ultravioleta: ['Ultravioleta', 'Violetas intensos y reflejos fríos para luces de escenario y pistas de baile.'],
    cinema: ['Cine', 'Sombras más profundas y color contenido. Pruébalo en un videoclip.'],
    warm: ['Cálido', 'Reflejos dorados para pieles, comida y escenas de tarde.'],
    cool: ['Frío', 'Color más fresco para la ciudad, la arquitectura y las luces de noche.'],
    vivid: ['Vívido', 'Más intensidad en cielos y ropa. Úsalo en viajes y deportes.'],
    vintage: ['Vintage', 'Negros suaves y tonos de foto antigua para recuerdos de viaje.'],
    bw: ['Blanco y negro', 'Separa luces y sombras para resaltar la expresión en una entrevista.'],
    natural: ['Natural', 'Sin acabado creativo. Compara la toma con la corrección de cámara a Rec.709.'],
  };
  const cameras = {
    sony: {
      name: 'Sony S-Log3', tag: 'S-Log3',
      help: 'Usa una LUT de S-Log3 a Rec.709 que coincida con el color de tu grabación. Comprueba el ajuste en la cámara.',
      link: 'https://www.sony.com/electronics/support/software/00263050',
      guide: 'https://helpguide.sony.net/di-app/cb/v1/en/Content/Color_correction_Rec709.htm',
    },
    dji: {
      name: 'DJI Osmo Pocket 3 D-Log M', tag: 'D-Log M',
      help: 'Busca «DJI OSMO Pocket 3 D-Log M to Rec.709». Si grabaste en modo Normal, elige «Ya corregido».',
      link: 'https://www.dji.com/osmo-pocket-3/downloads',
    },
    '709': {
      name: 'Rec.709', tag: 'Rec.709',
      help: 'Si tu video ya tiene color normal en Rec.709, pasa directo al estilo. Otra conversión alteraría el contraste.',
    },
  };
  const cubes = PPCubes;
  const pairs = {
    voz: [['seda', 65], ['miel', 50]],
    skate: [['marea', 75], ['dorada', 65]],
    noche: [['tungsteno', 70], ['neon', 50]],
  };
  const demo = new URLSearchParams(location.search).get('prueba');
  const initialScene = new Map([['retrato', 'voz'], ['exterior', 'skate'], ['noche', 'noche']]).get(demo);
  const looks = {};
  const fullLook = (key) => looks[key] ??= cubes.grade(key);
  const withStrength = (key, amount) => key === 'natural' || !amount ? null :
    cubes.blend(fullLook(key), amount / 100);
  const swatches = $('#color-swatches');
  let collection = 'cine', style = cubes.collections[collection].styles[0];
  let cam = 'sony', scene = initialScene || 'voz', creative = fullLook(style), pinned = null;
  for (const [key, group] of Object.entries(cubes.collections)) {
    groups.insertAdjacentHTML('beforeend', '<button data-collection="' + key + '">' + group.name + '</button>');
  }
  function showCollection() {
    const group = cubes.collections[collection];
    swatches.setAttribute('aria-label', 'Acabados de ' + group.name);
    swatches.innerHTML = group.styles.map((key) =>
      '<button data-grade="' + key + '"><canvas aria-hidden="true" width="196" height="96"></canvas>' +
      '<span>' + styles[key][0] + '</span></button>').join('');
  }
  showCollection();
  let local = null, technical = null, cubeName = '', revision = 0;
  let inView = false, wantsPlay = !reduce.matches, raf = 0, lastTime = -1;
  // En el ZIP los MP4 están incrustados para que el navegador permita leer sus píxeles.
  const filePreviewBlocked = () => !local && location.protocol === 'file:' && !globalThis.PPClips;
  const needsCube = () => local && cam !== '709' && !technical;
  const hasStyle = () => style !== 'natural' && +strength.value > 0;
  const state = (attr, value) => {
    $$('[data-' + attr + ']', lab).forEach((btn) =>
      btn.setAttribute('aria-pressed', String(btn.dataset[attr] === value)));
  };

  function instructions() {
    const prefix = assistant.value === 'codex' ? '$look' : '/look';
    const text = [prefix, 'Prepara una prueba de 3 segundos con mi video.'];
    if (cam === '709') {
      text.push('Ya está en Rec.709. Omite la conversión de cámara.');
    } else {
      text.push('Grabé con ' + cameras[cam].name + (cam === 'sony' && gamut.value ? ' en ' + gamut.value : '') + '.');
      if (cam === 'sony' && !gamut.value)
        text.push('Antes de corregir, ayúdame a confirmar si usé S-Gamut3.Cine o S-Gamut3.');
      text.push('Verifica que siga en Log. Usa una sola vez la LUT técnica de este perfil a Rec.709 de mi carpeta. Si falta o no coincide, pregúntame antes de continuar.');
    }
    if (hasStyle()) {
      text.push('Sobre Rec.709, aplica el estilo de Pixel Pop «' + styles[style][0] + '» (' + style +
        ') al ' + strength.value + ' % con apply-lut.mjs. Si te doy la LUT creativa descargada, úsala en su lugar al 100 %, ya incluye la intensidad.');
    } else {
      text.push('Conserva el color natural, sin LUT creativa.');
    }
    text.push('Mantén el sonido y el encuadre. Muéstrame el antes y el después y espera mi aprobación antes de exportar una copia completa.');
    prompt.textContent = text.join(' ');
    $('#color-help').textContent = (assistant.value === 'codex' ? 'Pega el texto en Codex desde ChatGPT de escritorio.' : 'Pega el texto en Claude Code.') +
      (cam === '709' ? '' : ' Guarda la LUT de cámara junto al video.') +
      (hasStyle() ? ' La descarga opcional incluye solo el estilo sobre Rec.709.' : '') +
      ' Usa Pixel Pop Video 0.3.7 o posterior.';
    download.hidden = !hasStyle();
    download.textContent = 'Descargar LUT · ' + styles[style][0] + ' ' + strength.value + ' % ↓';
  }
  assistant.value = platform;
  assistant.onchange = () => install(assistant.value);
  document.addEventListener('pixelpop:assistant', () => {
    assistant.value = platform;
    instructions();
  });
  $('#copy-grade').onclick = (e) => copyText(prompt, e.currentTarget);
  download.onclick = () => {
    if (!hasStyle()) return;
    const name = 'PixelPop-Rec709-' + style + '-' + strength.value;
    const file = new Blob([cubes.serialize(creative, name)], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name + '.cube';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };

  function separator() {
    const position = +wipe.value;
    stage.style.setProperty('--divider', position + '%');
    $('#before-name').hidden = position < 18 && !needsCube();
    $('#after-name').hidden = !!needsCube() || filePreviewBlocked() || position > 79;
    wipe.setAttribute('aria-valuetext', position + ' % ' + $('#before-name').textContent +
      ' y ' + (100 - position) + ' % ' + $('#after-name').textContent);
  }
  wipe.oninput = separator;

  // Normaliza una sola vez el mismo fotograma para ambos lados del comparador.
  function frameAt(target, anchor) {
    const { width: w, height: h } = target.canvas;
    const vw = video.videoWidth, vh = video.videoHeight;
    const scale = Math.max(w / vw, h / vh);
    target.drawImage(video, (w - vw * scale) / 2, (h - vh * scale) * anchor, vw * scale, vh * scale);
    const frame = target.getImageData(0, 0, w, h);
    if (technical) cubes.apply(technical, frame.data);
    return frame;
  }
  function render(target, frame, lut, copy) {
    const image = copy && lut ? new ImageData(frame.data.slice(), frame.width, frame.height) : frame;
    if (lut) cubes.apply(lut, image.data);
    target.putImageData(image, 0, 0);
  }
  function paint(thumbs = false) {
    if (video.readyState < 2 || !video.videoWidth) return;
    if (!needsCube() && !filePreviewBlocked()) {
      const frame = frameAt(ctx, .5);
      if (pinned) render(leftCtx, frame, pinned.cube, true);
      render(ctx, frame, creative, false);
      if (thumbs) {
        const small = frameAt($('canvas', swatches).getContext('2d', { willReadFrequently: true }), .33);
        for (const btn of $$('button', swatches)) {
          render($('canvas', btn).getContext('2d'), small, fullLook(btn.dataset.grade), true);
        }
      }
      canvas.hidden = false;
    }
    timeline.value = video.currentTime;
    $('#color-position').textContent = time(Math.floor(video.currentTime));
  }
  function tick() {
    if (!video.paused && inView && !document.hidden) {
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        paint();
      }
      raf = requestAnimationFrame(tick);
    }
  }
  function playback() {
    if (inView && !document.hidden && wantsPlay && !dialog.open) {
      video.play().catch(() => {});
    } else video.pause();
  }
  function playState() {
    const paused = video.paused;
    play.innerHTML = icon(paused ? 'play' : 'pause');
    play.setAttribute('aria-label', paused ? 'Reproducir la muestra de color' : 'Pausar la muestra de color');
    cancelAnimationFrame(raf);
    if (!paused) tick();
  }
  video.onplay = video.onpause = playState;
  play.onclick = () => {
    wantsPlay = video.paused;
    playback();
  };
  video.onloadedmetadata = () => {
    const scale = Math.min(1, 810 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = reference.width = Math.round(video.videoWidth * scale);
    canvas.height = reference.height = Math.round(video.videoHeight * scale);
    timeline.max = Number.isFinite(video.duration) ? video.duration : 0;
  };
  video.onloadeddata = () => { paint(true); playback(); };
  video.onseeked = () => paint(true);
  timeline.oninput = () => { video.currentTime = +timeline.value; };
  video.onerror = () => {
    $('#color-error').textContent = local
      ? 'Tu navegador no puede leer este video. Prueba con una copia MP4 en H.264 o elige una muestra.'
      : 'No se pudo abrir esta muestra. Prueba con otra escena.';
    video.pause();
  };
  document.addEventListener('visibilitychange', playback);
  new MutationObserver(playback).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && !video.getAttribute('src')) {
      loadClip();
      if (initialScene && !filePreviewBlocked()) suggestPair();
    } else playback();
  }).observe(stage);

  function display() {
    const pending = !!needsCube() || filePreviewBlocked();
    const camera = cameras[cam];
    state('cam', cam);
    state('collection', collection);
    state('grade', style);
    state('scene', local ? '' : scene);
    $('#open-clip').setAttribute('aria-pressed', String(!!local));
    stage.className = local ? 'local' : cam;
    const result = hasStyle() ? styles[style][0] : 'Rec.709';
    const original = local ? 'Original' : camera.tag + (cam === '709' ? '' : ' · Demo');
    $('#before-name').textContent = pinned ? 'A · ' + pinned.name : original;
    $('#after-name').textContent = pinned ? 'B · ' + result : result;
    reference.hidden = !pinned || pending;
    pin.disabled = pending;
    swap.hidden = !pinned;
    suggest.hidden = !!local || !!pinned || pending;
    const [[a], [b]] = pairs[scene];
    suggest.textContent = 'Comparar ' + styles[a][0] + ' y ' + styles[b][0] + ' ⇄';
    pin.setAttribute('aria-pressed', String(!!pinned));
    $('span', pin).textContent = pinned ? 'Quitar referencia' : 'Fijar a la izquierda';
    $('#pin-note').textContent = pinned
      ? 'Izquierda fija · ' + pinned.name + (pinned.cube ? ' al ' + pinned.amount + ' %' : '') + '. Elige otro acabado para la derecha.'
      : pending ? 'La comparación estará disponible cuando se vea la corrección.'
        : 'Fija el acabado actual y prueba otro a la derecha.';
    wipe.setAttribute('aria-label', pinned ? 'Comparar los acabados A y B' : 'Comparar el original y el resultado');
    $('#camera-note').textContent = camera.help;
    $('#technical').hidden = cam === '709';
    $('#sony-gamut').hidden = cam !== 'sony';
    const sonyWide = cam === 'sony' && gamut.value === 'S-Gamut3';
    $('#lut-source').href = (sonyWide ? camera.guide : camera.link) || '#color';
    $('#lut-source').textContent = sonyWide ? 'Guía de Sony para S-Gamut3 ↗' :
      cam === 'sony' ? 'LUTs de Sony ↗' : 'LUT de DJI ↗';
    $('#technical-load').hidden = !local;
    $('#forget-cube').hidden = !technical;
    $('#lut-state').textContent = technical
      ? 'LUT activa · ' + cubeName
      : 'Elige el archivo .cube 3D que convierte tu perfil a Rec.709. Si viene en un ZIP, descomprímelo antes.';
    $('#lut-state').classList.remove('error');
    const hint = pinned ? 'A · ' + pinned.name + (pinned.cube ? ' al ' + pinned.amount + ' %' : '') +
      ' frente a B · ' + result + (hasStyle() ? ' al ' + strength.value + ' %' : '') +
      '. La descarga y la instrucción usan el lado derecho (B).'
      : pending ? 'Solo se ve el original. Abre la LUT de tu cámara para comparar.'
      : local || cam === '709' ? 'Arrastra la línea para comparar el original con el resultado.'
      : 'Arrastra la línea. A la izquierda se simula una toma plana. A la derecha ves el color con el acabado elegido.';
    $('#scene-note').textContent = hint + (local ? ' Tu video y tu LUT se quedan en este dispositivo.' : '');
    if (filePreviewBlocked()) $('#scene-note').innerHTML =
      'Para comparar, abre un archivo con «Mi video» o usa las <a class="color-shortcut" href="https://criqui-tech.github.io/pixel-pop-studio/#color">muestras en línea ↗</a>.';
    canvas.hidden = pending;
    wipe.hidden = pending;
    $('.color-split', lab).hidden = pending;
    swatches.classList.toggle('waiting', pending);
    $('#style-note').textContent = style === 'natural' && cam === '709'
      ? 'El video conserva sus colores originales. Elige una plantilla para añadir un estilo.'
      : styles[style][1];
    strength.disabled = style === 'natural';
    $('.color-power output', lab).textContent = strength.disabled ? '0 %' : strength.value + ' %';
    separator();
    instructions();
  }
  function clearTechnical() {
    revision++;
    pinned = null;
    technical = null;
    cubeName = '';
    $('#own-cube').value = '';
  }
  function loadClip(file) {
    if (local) URL.revokeObjectURL(local);
    clearTechnical();
    local = file ? URL.createObjectURL(file) : null;
    wantsPlay = !local && !reduce.matches;
    video.pause();
    video.poster = local ? '' : 'assets/' + scene + '.webp';
    video.src = local || globalThis.PPClips?.[scene] || 'assets/color/' + scene + '.mp4';
    video.preload = 'auto';
    video.load();
    $('#color-error').textContent = '';
    display();
    canvas.hidden = true;
    for (const c of $$('canvas', swatches)) c.width = c.width;
  }
  $$('[data-scene]', lab).forEach((btn) => btn.onclick = () => {
    scene = btn.dataset.scene;
    loadClip();
  });
  $('#open-clip').onclick = () => $('#own-clip').click();
  $('#own-clip').onchange = (event) => {
    const file = event.target.files[0];
    if (file) loadClip(file);
    event.target.value = '';
  };
  function chooseCamera(next) {
    cam = next;
    clearTechnical();
    display();
    paint(true);
  }
  $$('[data-cam]', lab).forEach((btn) => btn.onclick = () => {
    if (cam !== btn.dataset.cam) chooseCamera(btn.dataset.cam);
  });
  gamut.onchange = () => chooseCamera(cam);
  $('#forget-cube').onclick = () => chooseCamera(cam);
  $('#choose-cube').onclick = () => $('#own-cube').click();
  $('#own-cube').onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    clearTechnical();
    const ticket = revision;
    display();
    try {
      if (!/\.cube$/i.test(file.name) || file.size > 16 * 1024 ** 2)
        throw new Error('Elige un archivo .cube 3D de hasta 16 MB.');
      const name = normalize(file.name).replaceAll(' ', '');
      if (/pixelpoprec709|slog2/.test(name) || (cam === 'sony' ? /pocket|dlog|dji/ : /sony|slog|sgamut/).test(name))
        throw new Error('Este nombre indica otro perfil. Elige la LUT técnica de ' + cameras[cam].name + '.');
      if (cam === 'sony' && gamut.value && name.includes('sgamut3') &&
          name.includes('sgamut3cine') !== (gamut.value === 'S-Gamut3.Cine'))
        throw new Error('El archivo parece usar otro espacio de color. Verifica el ajuste de la Sony.');
      const text = await file.text();
      if (ticket !== revision) return;
      technical = cubes.parse(text);
      cubeName = file.name;
      display();
      paint(true);
    } catch (err) {
      if (ticket !== revision) return;
      $('#lut-state').classList.add('error');
      $('#lut-state').textContent = err.message;
    }
  };
  function snapshot(key, amount) {
    const cube = withStrength(key, amount);
    return { key, amount, cube, name: cube ? styles[key][0] : 'Rec.709' };
  }
  function selectRight(key, amount) {
    style = key;
    strength.value = String(amount);
    const next = Object.keys(cubes.collections).find((id) => cubes.collections[id].styles.includes(key));
    if (next && next !== collection) {
      collection = next;
      showCollection();
    }
    setGrade(true);
  }
  function suggestPair() {
    const [left, right] = pairs[scene];
    pinned = snapshot(...left);
    wipe.value = '50';
    selectRight(...right);
  }
  suggest.onclick = suggestPair;
  swap.onclick = () => {
    const previous = pinned;
    pinned = snapshot(style, +strength.value);
    selectRight(previous.key, previous.amount);
  };
  pin.onclick = () => {
    pinned = pinned ? null : snapshot(style, +strength.value);
    wipe.value = '50';
    display();
    paint();
  };
  lab.addEventListener('click', (event) => {
    const button = event.target.closest('[data-grade], [data-collection]');
    if (!button) return;
    const next = button.dataset.collection;
    if (next) {
      collection = next;
      showCollection();
      style = cubes.collections[collection].styles[0];
    } else style = button.dataset.grade;
    if (+strength.value === 0) strength.value = '100';
    setGrade(!!next);
  });
  function setGrade(thumbs = false) {
    creative = withStrength(style, +strength.value);
    display();
    paint(thumbs);
  }
  strength.oninput = () => setGrade();
  display();
})();
