// La muestra compara una simulación plana con la base de Pixel Pop.
// Un archivo local solo se normaliza con la LUT que el usuario elige.
(() => {
  'use strict';
  const lab = $('#color'), stage = $('#color-stage'), video = $('#color-clip');
  const canvas = $('#graded'), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const wipe = $('#color-wipe'), strength = $('#strength'), play = $('#color-play');
  const timeline = $('#color-time'), assistant = $('#color-assistant'), gamut = $('#gamut');
  const prompt = $('#color-prompt'), download = $('#download-grade');
  const styles = {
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
  const looks = {};
  const swatches = $('#color-swatches');
  for (const key of Object.keys(styles)) {
    if (key === 'natural') continue;
    looks[key] = cubes.grade(key);
    swatches.insertAdjacentHTML('beforeend', '<button data-grade="' + key +
      '"><canvas aria-hidden="true" width="196" height="96"></canvas><span>' + styles[key][0] + '</span></button>');
  }

  let cam = 'sony', scene = 'voz', style = 'cinema', creative = looks.cinema;
  let local = null, technical = null, cubeName = '', revision = 0;
  let inView = false, wantsPlay = !reduce.matches, raf = 0, lastTime = -1;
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
      ' Usa Pixel Pop Video 0.3.6 o posterior.';
    download.hidden = !hasStyle();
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
    $('#after-name').hidden = !!needsCube() || position > 79;
    wipe.setAttribute('aria-valuetext', position + ' % original y ' + (100 - position) + ' % resultado');
  }
  wipe.oninput = separator;

  // Las miniaturas muestran los seis acabados al 100 % en el mismo fotograma.
  // En file:// el navegador puede bloquear la lectura de píxeles entre archivos.
  const cssFallback = {
    cinema: 'contrast(1.14) saturate(.82) brightness(.97)',
    warm: 'sepia(.18) saturate(1.18) hue-rotate(-6deg) contrast(1.05) brightness(1.02)',
    cool: 'saturate(.92) hue-rotate(8deg) contrast(1.06) brightness(1.02)',
    vivid: 'saturate(1.35) contrast(1.08)', vintage: 'sepia(.38) contrast(.9) saturate(.85) brightness(1.06)',
    bw: 'grayscale(1) contrast(1.18) brightness(1.03)', natural: 'none',
  };
  function draw(target, look, cube, thumb) {
    const {width: w, height: h} = target.canvas;
    const vw = video.videoWidth, vh = video.videoHeight;
    const scale = Math.max(w / vw, h / vh);
    const rect = [(w - vw * scale) / 2, (h - vh * scale) * (thumb ? .33 : .5), vw * scale, vh * scale];
    target.drawImage(video, ...rect);
    if (!local && location.protocol === 'file:') {
      target.save();
      target.filter = cssFallback[look];
      target.globalAlpha = thumb ? 1 : +strength.value / 100;
      target.drawImage(video, ...rect);
      target.restore();
    } else if (technical || cube) {
      const frame = target.getImageData(0, 0, w, h);
      if (technical) cubes.apply(technical, frame.data);
      if (cube) cubes.apply(cube, frame.data);
      target.putImageData(frame, 0, 0);
    }
  }
  function paint(thumbs = false) {
    if (video.readyState < 2 || !video.videoWidth) return;
    if (!needsCube()) {
      draw(ctx, style, creative, false);
      if (thumbs) for (const btn of $$('button', swatches)) {
        const key = btn.dataset.grade;
        draw($('canvas', btn).getContext('2d', { willReadFrequently: true }), key, looks[key], true);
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
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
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
    if (inView && !video.getAttribute('src')) loadClip();
    else playback();
  }).observe(stage);

  function display() {
    const pending = !!needsCube();
    const camera = cameras[cam];
    state('cam', cam);
    state('grade', style);
    state('scene', local ? '' : scene);
    $('#open-clip').setAttribute('aria-pressed', String(!!local));
    stage.className = local ? 'local' : cam;
    $('#before-name').textContent = local ? 'Original' : camera.tag + (cam === '709' ? '' : ' · Demo');
    $('#after-name').textContent = hasStyle() ? styles[style][0] : 'Rec.709';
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
    $('#scene-note').textContent = local
      ? (pending ? 'Solo se ve el original. Abre la LUT de tu cámara para comparar.' : 'Arrastra la línea para comparar.') +
        ' Tu video y tu LUT se quedan en este dispositivo.'
      : cam === '709' ? 'Arrastra la línea para ver el efecto del estilo sobre el video en color.'
        : 'Arrastra la línea. El lado izquierdo simula una toma plana. A la derecha ves la base en color con el estilo elegido.';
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
    video.src = local || 'assets/color/' + scene + '.mp4';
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
  $$('[data-grade]', lab).forEach((b) => b.onclick = () => {
    style = b.dataset.grade;
    if (+strength.value === 0) strength.value = '100';
    setGrade();
  });
  function setGrade() {
    creative = !hasStyle() ? null : +strength.value === 100 ? looks[style] : cubes.grade(style, strength.value / 100);
    display();
    paint();
  }
  strength.oninput = setGrade;
  display();
})();
