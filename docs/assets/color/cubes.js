// Funciona sin red y sin dependencias, incluso al abrir index.html como archivo.
(() => {
  'use strict';
  const clip = (n) => Math.max(0, Math.min(1, n));
  const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  function checkSize(n) {
    if (!Number.isInteger(n) || n < 2 || n > 65)
      throw new Error('Usa una LUT 3D de entre 2 y 65 puntos por eje.');
  }
  function checkDomain(min, max) {
    for (let c = 0; c < 3; c++) {
      if (!Number.isFinite(min[c]) || !Number.isFinite(max[c]) || !(min[c] < max[c]))
        throw new Error('El máximo de cada canal debe superar al mínimo.');
    }
  }
  function checkLut({ size, data, min, max }) {
    checkSize(size);
    checkDomain(min, max);
    if (!(data instanceof Float32Array) || data.length !== 3 * size ** 3)
      throw new Error('Faltan datos de color en la LUT.');
  }

  function parse(text) {
    if (typeof text !== 'string' || text.length > 16 * 1024 ** 2)
      throw new Error('Elige un archivo .cube de hasta 16 MB.');
    let size, data, min, max;
    let offset = 0;
    // Recorre un registro a la vez para no crear un array de miles de filas.
    const lines = /[^\r\n]+/g;
    let match;
    while ((match = lines.exec(text))) {
      const line = match[0].split('#', 1)[0].trim();
      if (!line) continue;
      if (line.length > 1024) throw new Error('Se encontró una fila demasiado larga en la LUT.');
      const fields = line.split(/\s+/);
      const key = fields[0].toUpperCase();
      if (/^LUT_1D|^SHAPER/.test(key)) throw new Error('Elige una LUT 3D sin curvas 1D ni shaper.');
      if (offset === 0 && key === 'TITLE') continue;
      if (offset === 0 && key === 'LUT_3D_SIZE') {
        if (data || fields.length !== 2 || !/^\d+$/.test(fields[1]))
          throw new Error('La LUT debe tener un solo tamaño 3D válido.');
        size = Number(fields[1]);
        checkSize(size);
        data = new Float32Array(3 * size ** 3);
        continue;
      }
      const header = ['DOMAIN_MIN', 'DOMAIN_MAX', 'LUT_3D_INPUT_RANGE'].includes(key);
      if (header) fields.shift();
      if (
        fields.length !== (key === 'LUT_3D_INPUT_RANGE' ? 2 : 3) ||
        !fields.every((v) => number.test(v) && Number.isFinite(Math.fround(Number(v))))
      )
        throw new Error('Formato de LUT desconocido. Elige un archivo .cube 3D con filas RGB.');
      if (header) {
        if (offset || (min && key !== 'DOMAIN_MAX') || (max && key !== 'DOMAIN_MIN'))
          throw new Error('La LUT repite los límites de entrada o los coloca después de los colores.');
        if (key === 'DOMAIN_MIN') min = fields.map(Number);
        if (key === 'DOMAIN_MAX') max = fields.map(Number);
        if (key === 'LUT_3D_INPUT_RANGE') {
          min = Array(3).fill(Number(fields[0]));
          max = Array(3).fill(Number(fields[1]));
        }
      } else {
        if (!data) throw new Error('Falta LUT_3D_SIZE antes de los colores.');
        if (offset === data.length) throw new Error('Hay más colores de los indicados en la LUT.');
        for (let c = 0; c < 3; c++) data[offset++] = Number(fields[c]);
      }
    }
    if (!data || offset !== data.length)
      throw new Error('La LUT está incompleta. Vuelve a descargar el archivo .cube 3D.');
    min ??= [0, 0, 0];
    max ??= [1, 1, 1];
    checkDomain(min, max);
    return { size, data, min, max };
  }

  // Matrices de Filter Effects Level 1. Se recorta el resultado después de cada
  // filtro, antes de mezclar con la imagen original como en el efecto look.
  // https://www.w3.org/TR/filter-effects-1/#FilterPrimitiveRepresentation
  const sepia = (k) => [
    1 - 0.607 * k,
    0.769 * k,
    0.189 * k,
    0,
    0.349 * k,
    1 - 0.314 * k,
    0.168 * k,
    0,
    0.272 * k,
    0.534 * k,
    1 - 0.869 * k,
    0,
  ];
  const saturate = (k) => {
    const r = 0.213 * (1 - k),
      g = 0.715 * (1 - k),
      b = 0.072 * (1 - k);
    return [r + k, g, b, 0, r, g + k, b, 0, r, g, b + k, 0];
  };
  const rotate = (deg) => {
    const angle = (deg * Math.PI) / 180,
      si = Math.sin(angle);
    const shift = [-0.213, -0.715, 0.928, 0, 0.143, 0.14, -0.283, 0, -0.787, 0.715, 0.072, 0];
    return saturate(Math.cos(angle)).map((v, i) => v + shift[i] * si);
  };
  const grayscale = [0.2126, 0.7152, 0.0722, 0, 0.2126, 0.7152, 0.0722, 0, 0.2126, 0.7152, 0.0722, 0];
  const brightness = (k, shift = 0) => [k, 0, 0, shift, 0, k, 0, shift, 0, 0, k, shift];
  const contrast = (k) => brightness(k, (1 - k) / 2);
  // engine/src/effects/camera.tsx · LOOKS. La viñeta espacial no cabe en una LUT.
  const looks = {
    natural: [],
    warm: [sepia(0.18), saturate(1.18), rotate(-6), contrast(1.05), brightness(1.02)],
    cool: [saturate(0.92), rotate(8), contrast(1.06), brightness(1.02)],
    cinema: [contrast(1.14), saturate(0.82), brightness(0.97)],
    bw: [grayscale, contrast(1.18), brightness(1.03)],
    vintage: [sepia(0.38), contrast(0.9), saturate(0.85), brightness(1.06)],
    vivid: [saturate(1.35), contrast(1.08)],
  };

  function grade(style, intensity = 1, size = 33) {
    checkSize(size);
    if (!Object.hasOwn(looks, style)) throw new Error('Elige un estilo de Pixel Pop.');
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 1)
      throw new Error('La intensidad debe estar entre 0 y 1.');
    const data = new Float32Array(3 * size ** 3);
    const filters = looks[style];
    const last = size - 1;
    let offset = 0;
    // En el formato .cube, el rojo cambia primero y el azul al final.
    for (let z = 0; z < size; z++) {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          let r = x / last,
            g = y / last,
            b = z / last;
          for (const m of filters) {
            const red = clip(m[0] * r + m[1] * g + m[2] * b + m[3]);
            const green = clip(m[4] * r + m[5] * g + m[6] * b + m[7]);
            b = clip(m[8] * r + m[9] * g + m[10] * b + m[11]);
            r = red;
            g = green;
          }
          data[offset++] = (x / last) * (1 - intensity) + r * intensity;
          data[offset++] = (y / last) * (1 - intensity) + g * intensity;
          data[offset++] = (z / last) * (1 - intensity) + b * intensity;
        }
      }
    }
    return { size, data, min: [0, 0, 0], max: [1, 1, 1] };
  }

  function serialize(lut, title = 'Pixel Pop') {
    checkLut(lut);
    const { size, data, min, max } = lut;
    if (!data.every(Number.isFinite)) throw new Error('Hay valores de color no válidos en la LUT.');
    const name = String(title)
      .replace(/["#\x00-\x1f]/g, ' ')
      .slice(0, 200);
    const rows = [
      'TITLE "' + name + '"',
      'LUT_3D_SIZE ' + size,
      'DOMAIN_MIN ' + min.join(' '),
      'DOMAIN_MAX ' + max.join(' '),
    ];
    for (let i = 0; i < data.length; i += 3) {
      rows.push(data[i].toFixed(8) + ' ' + data[i + 1].toFixed(8) + ' ' + data[i + 2].toFixed(8));
    }
    return rows.join('\n') + '\n';
  }

  function apply(lut, pixels) {
    checkLut(lut);
    if (!(pixels instanceof Uint8ClampedArray) || pixels.length % 4)
      throw new Error('Se necesita una imagen RGBA de 8 bits.');
    const { size, data, min, max } = lut;
    // Las coordenadas y pesos se calculan solo para los 256 valores por canal.
    const offset = new Uint32Array(768),
      weight = new Float32Array(768);
    const dy = 3 * size,
      dz = dy * size;
    for (let c = 0; c < 3; c++) {
      const stride = 3 * size ** c;
      for (let v = 0; v < 256; v++) {
        const t = clip((v / 255 - min[c]) / (max[c] - min[c])) * (size - 1);
        const base = Math.min(size - 2, Math.floor(t));
        offset[c * 256 + v] = base * stride;
        weight[c * 256 + v] = t - base;
      }
    }
    const mix = (a, b, k) => a + (b - a) * k;
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i],
        g = 256 + pixels[i + 1],
        b = 512 + pixels[i + 2];
      const x = weight[r],
        y = weight[g],
        z = weight[b];
      const base = offset[r] + offset[g] + offset[b];
      for (let c = 0; c < 3; c++) {
        const a = base + c,
          d = a + dy,
          e = a + dz,
          f = e + dy;
        const front = mix(mix(data[a], data[a + 3], x), mix(data[d], data[d + 3], x), y);
        const back = mix(mix(data[e], data[e + 3], x), mix(data[f], data[f + 3], x), y);
        pixels[i + c] = mix(front, back, z) * 255;
      }
    }
    return pixels;
  }

  const api = { parse, grade, serialize, apply };
  globalThis.PPCubes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
