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

  const collections = {
    cine: { name: 'Cine', styles: ['marea', 'duna', 'titanio', 'negativo', 'cobalto', 'plata'] },
    retrato: { name: 'Retrato', styles: ['seda', 'miel', 'petalo', 'editorial', 'latte', 'marfil'] },
    viajes: { name: 'Viajes', styles: ['laguna', 'dorada', 'olivo', 'postal', 'glaciar', 'terracota'] },
    noche: { name: 'Noche', styles: ['neon', 'tungsteno', 'jade', 'medianoche', 'sodio', 'ultravioleta'] },
    clasicos: { name: 'Clásicos', styles: ['cinema', 'warm', 'cool', 'vivid', 'vintage', 'bw'] },
  };

  // Rec.709 de pantalla. Cada fila especifica la curva tonal en cinco puntos, la
  // saturación, las tintas RGB de sombras, medios y luces, y la protección de piel.
  // Las bandas de matiz contienen giro en grados, escala de croma y cambio de luz.
  const profile = (tone, saturation, low, mid, high, protect, bands = {}) =>
    ({ tone, saturation, low, mid, high, protect, bands });
  const recipes = {
    // Cine
    marea: profile([6,47,126,205,250], .96, [-15,10,15], [-6,1,3], [13,4,-14], .79,
      { red:[6,1,1], yellow:[-11,.9,0], green:[23,.72,-5], blue:[-28,.95,-4], purple:[-27,.72,-6] }),
    duna: profile([11,48,139,215,248], .8, [6,3,-5], [12,3,-13], [10,3,-22], .45,
      { red:[6,.96,0], green:[-38,.8,2], cyan:[-13,.69,0], blue:[-13,.41,4], purple:[-19,.36,4] }),
    titanio: profile([3,34,116,215,253], .38, [-7,0,6], [-8,0,7], [-5,0,2], .22,
      { red:[-3,1.42,-4], blue:[-12,1.2,-9], purple:[-20,.96,-7] }),
    negativo: profile([12,41,119,202,241], .93, [-5,11,2], [6,0,-3], [11,-4,-3], .54,
      { red:[-8,1.15,-4], yellow:[-7,.88,0], green:[14,.7,-7], blue:[-20,.83,4], purple:[-26,.67,2] }),
    cobalto: profile([6,42,114,196,248], .94, [-2,2,24], [-3,-5,10], [13,4,-9], .72,
      { red:[-2,1.09,6], yellow:[-15,.78,0], green:[29,.68,0], cyan:[28,.9,-3], blue:[5,1.08,-6], purple:[-13,1,-7] }),
    plata: profile([7,36,130,211,249], 0, [-1,0,3], [0,0,0], [3,2,-2], 0,
      { red:[0,1,17], yellow:[0,1,10], green:[0,1,-5], blue:[0,1,-23], purple:[0,1,-10] }),
    // Retrato
    seda: profile([13,60,146,216,249], .81, [3,0,3], [6,0,0], [6,1,-6], .83,
      { red:[2,1,2], yellow:[-10,.73,1], green:[-14,.72,3], blue:[-5,.78,12], purple:[-8,.78,11] }),
    miel: profile([7,40,133,214,249], .96, [9,0,-6], [11,1,-10], [10,4,-15], .64,
      { red:[7,1.01,3], yellow:[-9,1.05,0], green:[-27,.77,-4], blue:[-15,.76,-6], purple:[-19,.62,-8] }),
    petalo: profile([17,58,137,207,245], .84, [10,0,12], [10,-3,4], [9,-3,0], .65,
      { red:[-10,1.07,7], yellow:[-11,.63,0], green:[17,.52,2], blue:[17,.8,11], purple:[19,.78,13] }),
    editorial: profile([3,39,132,217,253], .8, [-7,1,5], [-2,1,2], [-4,0,3], .84,
      { red:[-5,1.37,1], yellow:[-7,.79,3], green:[1,.48,0], blue:[-13,.53,-1], purple:[-10,.51,-4] }),
    latte: profile([17,54,125,196,236], .64, [9,3,-1], [13,1,-9], [10,2,-11], .38,
      { red:[9,.95,0], yellow:[-18,.77,1], green:[-22,.3,-4], cyan:[8,.26,0], blue:[9,.18,-5], purple:[-8,.21,0] }),
    marfil: profile([4,68,157,224,252], .73, [-7,4,5], [2,4,-6], [4,1,-8], .76,
      { yellow:[-5,.75,7], green:[-17,.7,11], cyan:[-8,.85,9], blue:[-22,.75,16], purple:[-18,.68,17] }),
    // Viajes
    laguna: profile([4,44,138,212,249], 1.09, [-9,9,6], [-3,4,1], [7,3,-8], .91,
      { red:[5,1.05,3], yellow:[-6,1.06,0], green:[13,.91,3], cyan:[-5,1.02,10], blue:[-31,1,15], purple:[-31,.87,11] }),
    dorada: profile([9,46,141,213,244], .98, [11,-5,4], [14,3,-14], [15,4,-27], .59,
      { red:[4,1.11,3], yellow:[-16,1.07,2], green:[-31,.85,2], blue:[-7,.57,0], purple:[21,.6,8] }),
    olivo: profile([12,40,114,197,242], .77, [0,8,-3], [1,4,-8], [11,5,-11], .76,
      { red:[6,1.11,8], yellow:[6,.88,-1], green:[-29,1.22,-10], cyan:[-32,.87,-7], blue:[-36,.64,-6], purple:[-33,.38,-9] }),
    postal: profile([15,49,151,223,251], 1.08, [-4,3,10], [6,-3,1], [10,2,-9], .85,
      { red:[-8,1.14,5], yellow:[-4,1.03,8], green:[-16,.82,2], cyan:[1,1.1,7], blue:[-11,.98,12], purple:[5,.96,14] }),
    glaciar: profile([7,52,138,217,253], .69, [-7,5,13], [-13,3,14], [-10,1,7], .67,
      { red:[-2,.91,1], yellow:[-12,.5,2], green:[24,.59,0], cyan:[13,1.18,4], blue:[-6,1.12,7], purple:[-21,.8,7] }),
    terracota: profile([6,34,124,207,243], .91, [8,-3,1], [12,-5,-7], [13,2,-9], .73,
      { red:[3,1.28,-6], yellow:[-23,1.22,-4], green:[-49,.75,-8], cyan:[-6,.68,1], blue:[-24,.61,-13], purple:[19,.37,-9] }),
    // Noche
    neon: profile([6,43,125,206,250], 1.14, [3,0,24], [-4,-5,17], [10,-8,12], .64,
      { red:[-27,1.26,4], yellow:[-24,.86,5], green:[29,.8,0], cyan:[0,1.14,9], blue:[-15,1.07,7], purple:[27,1.08,7] }),
    tungsteno: profile([6,41,118,192,238], .91, [-12,8,14], [3,1,-9], [21,5,-26], .41,
      { red:[15,1.13,6], yellow:[-19,1.2,-1], green:[20,.68,-7], blue:[-33,.58,-10], purple:[-47,.51,-11] }),
    jade: profile([6,42,117,195,239], .82, [-10,14,6], [-15,9,-2], [-1,8,-6], .75,
      { red:[-6,1.2,3], yellow:[-15,.91,0], green:[21,1.16,-5], cyan:[-16,1.1,-3], blue:[-46,.81,-11], purple:[-53,.62,-11] }),
    medianoche: profile([5,36,101,179,239], .64, [-7,1,22], [-11,3,25], [-5,1,10], .51,
      { red:[-15,1.22,8], yellow:[-14,.89,3], green:[29,.76,-6], cyan:[25,.94,-6], blue:[6,1.22,-12], purple:[-14,1.02,-11] }),
    sodio: profile([5,35,111,198,245], .56, [14,1,-3], [25,0,-18], [15,7,-36], .14,
      { red:[12,1.58,4], yellow:[-22,1.6,5], green:[-44,.56,0], cyan:[5,.33,-5], blue:[2,.34,-12], purple:[11,.28,-9] }),
    ultravioleta: profile([10,46,120,203,246], .9, [13,-1,23], [9,-11,19], [-1,5,15], .55,
      { red:[-16,1.07,4], yellow:[-33,.48,3], green:[33,.62,2], cyan:[15,1.06,7], blue:[31,1.18,0], purple:[14,1.17,5] }),
  };

  // Interpolación cúbica monótona. Las pendientes armónicas mantienen los
  // negros y los blancos dentro de los extremos definidos para cada acabado.
  function toneCurve(points) {
    const y = points.map((v) => v / 255);
    const slope = y.slice(1).map((v, i) => v - y[i]);
    const tangent = y.map((_, i) => {
      if (i === 0 || i === 4) return slope[i ? 3 : 0];
      const a = slope[i - 1], b = slope[i];
      return (2 * a * b) / (a + b);
    });
    return (luma) => {
      const i = Math.min(3, Math.floor(4 * luma)), t = 4 * luma - i;
      return y[i] + t * t * (3 - 2 * t) * slope[i] +
        t * (1 - t) * ((1 - t) * tangent[i] - t * tangent[i + 1]);
    };
  }
  const ramp = (v) => clip(v) ** 2 * (3 - 2 * clip(v));
  const triangle = (h) => clip(Math.abs(((h + 6) % 6) - 3) - 1);
  function makeTransform(recipe) {
    const { tone, saturation, low, mid, high, protect, bands } = recipe;
    const curve = toneCurve(tone);
    const zones = ['red', 'yellow', 'green', 'cyan', 'blue', 'purple', 'red']
      .map((name) => bands[name] || [0, 1, 0]);
    return (r, g, b, out, at) => {
      const max = Math.max(r, g, b), delta = max - Math.min(r, g, b);
      const Y = .2126 * r + .7152 * g + .0722 * b;
      const h = delta === 0 ? 0 : (max === r ? (g - b) / delta + (g < b ? 6 : 0)
        : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4);
      const i = Math.min(5, Math.floor(h)), mix = ramp(h - i);
      const a = zones[i], z = zones[i + 1];
      const band = (n) => a[n] + (z[n] - a[n]) * mix;
      // Protege los tonos cálidos de piel sin convertir rojos puros en naranjas.
      const skin = protect * ramp(1 - Math.abs(h - .37) / .38) *
        ramp(delta / .1) * ramp(Y / .18) * ramp((1 - Y) / .16);
      const angle = h + band(0) * (1 - skin) / 60;
      const rr = triangle(angle), gg = triangle(angle - 2), bb = triangle(angle + 2);
      const yHue = .2126 * rr + .7152 * gg + .0722 * bb;
      const sat = saturation * band(1);
      const chroma = delta * (sat + skin * (.94 - sat));
      const light = clip(curve(Y) + band(2) * ramp(delta / .6) * (1 - skin) / 255);
      const shadows = 1 - ramp(Y * 2), highlights = ramp(Y * 2 - 1);
      const tint = (j) => (low[j] * shadows + mid[j] * (1 - shadows - highlights) + high[j] * highlights) *
        (.7 + .3 * ramp(Math.min(Y, 1 - Y) * 10)) * (1 - .77 * skin) / 255;
      const dr = (rr - yHue) * chroma + tint(0);
      const dg = (gg - yHue) * chroma + tint(1);
      const db = (bb - yHue) * chroma + tint(2);
      // Comprime el croma extremo con una transición suave para conservar el
      // matiz de los neones y recuperar detalle antes de tocar el límite RGB.
      const stretch = Math.max(Math.max(dr, dg, db) / Math.max(1 - light, 1e-6),
        -Math.min(dr, dg, db) / Math.max(light, 1e-6));
      const gain = stretch <= .84 ? 1 : (1 - .16 * Math.exp((.84 - stretch) / .16)) / stretch;
      out[at] = clip(light + gain * dr);
      out[at + 1] = clip(light + gain * dg);
      out[at + 2] = clip(light + gain * db);
    };
  }

  function blend(lut, intensity) {
    checkLut(lut);
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 1)
      throw new Error('La intensidad debe estar entre 0 y 1.');
    if (intensity === 1) return lut;
    const { size, data } = lut;
    const result = new Float32Array(data.length);
    const identityScale = (1 - intensity) / (size - 1);
    let index = 0;
    for (let z = 0; z < size; z++) {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          result[index] = x * identityScale + data[index] * intensity;
          result[index + 1] = y * identityScale + data[index + 1] * intensity;
          result[index + 2] = z * identityScale + data[index + 2] * intensity;
          index += 3;
        }
      }
    }
    return { ...lut, data: result };
  }

  function grade(style, intensity = 1, size = 33) {
    checkSize(size);
    if (!Object.hasOwn(looks, style) && !Object.hasOwn(recipes, style)) throw new Error('Elige un estilo de Pixel Pop.');
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 1)
      throw new Error('La intensidad debe estar entre 0 y 1.');
    const data = new Float32Array(3 * size ** 3);
    const filters = looks[style];
    const transform = filters ? null : makeTransform(recipes[style]);
    const last = size - 1;
    let offset = 0;
    // En el formato .cube, el rojo cambia primero y el azul al final.
    for (let z = 0; z < size; z++) {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          let r = x / last,
            g = y / last,
            b = z / last;
          if (transform) {
            transform(r, g, b, data, offset);
            offset += 3;
            continue;
          }
          for (const m of filters) {
            const red = clip(m[0] * r + m[1] * g + m[2] * b + m[3]);
            const green = clip(m[4] * r + m[5] * g + m[6] * b + m[7]);
            b = clip(m[8] * r + m[9] * g + m[10] * b + m[11]);
            r = red;
            g = green;
          }
          data[offset++] = r;
          data[offset++] = g;
          data[offset++] = b;
        }
      }
    }
    return blend({ size, data, min: [0, 0, 0], max: [1, 1, 1] }, intensity);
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

  const api = { parse, grade, serialize, apply, collections, blend };
  globalThis.PPCubes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
