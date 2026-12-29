// Desde la raíz del repositorio, node scripts/academia/probar-color.cjs [carpeta del sitio]
const { chromium } = require(
  process.env.PLAYWRIGHT_CORE || '../../plugins/pixel-pop-studio/compose/node_modules/playwright-core',
);
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { dir, base, server } = require('./preview.cjs');
const cubes = require('../../docs/assets/color/cubes.js');
const identity = cubes.serialize(cubes.grade('natural', 1, 2));
const styles = ['warm', 'cool', 'cinema', 'vivid', 'vintage', 'bw'];

async function test(browser, root, width, height) {
  const errors = [];
  const mobile = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
    serviceWorkers: 'block',
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status());
  });
  // Ni los nombres ni el contenido de los archivos deben salir del navegador.
  await page.route('**/*', (route) => {
    const request = route.request();
    const url = request.url();
    if (
      (url.startsWith(root) || url.startsWith('blob:' + new URL(root).origin + '/')) &&
      ['GET', 'HEAD'].includes(request.method()) &&
      !/[?]|mi-toma-privada|mi-lut-privada/.test(url)
    )
      return route.continue();
    errors.push(request.method() + ' ' + url);
    return route.abort();
  });
  const click = (selector) => page.locator(selector).click();
  const cam = (name) => click('[data-cam="' + name + '"]');
  const style = (name) => click('[data-grade="' + name + '"]');
  const prompt = () => page.textContent('#color-prompt');
  const scene = async (name) => {
    await click('[data-scene="' + name + '"]');
    await page.waitForFunction((id) => {
      const v = document.querySelector('#color-clip');
      return (
        v.currentSrc.endsWith('/' + id + '.mp4') &&
        v.readyState >= 2 &&
        !document.querySelector('#graded').hidden
      );
    }, name);
    assert.equal(await page.getAttribute('[data-scene][aria-pressed="true"]', 'data-scene'), name);
    assert.equal(await page.innerText('#color-error'), '');
  };
  const upload = async (button, name, buffer) => {
    const chooser = page.waitForEvent('filechooser');
    await click(button);
    await (
      await chooser
    ).setFiles({ name, buffer, mimeType: name.endsWith('.mp4') ? 'video/mp4' : 'text/plain' });
  };
  const sample = () =>
    page.locator('#graded').evaluate((canvas) => {
      const target = document.createElement('canvas');
      target.width = target.height = 8;
      const ctx = target.getContext('2d');
      ctx.drawImage(canvas, 0, 0, 8, 8);
      return Array.from(ctx.getImageData(0, 0, 8, 8).data);
    });
  const checkLayout = async () => {
    const overflow = await page.locator('#color').evaluate((el) =>
      [
        el,
        ...el.querySelectorAll('button, select, .color-options, .color-grid, .color-actions, .color-choices'),
      ]
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return (
            box.width &&
            (box.left < -1 || box.right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 1)
          );
        })
        .map((e) => e.id || e.className || e.innerText),
    );
    assert.deepEqual(overflow, [], 'Desbordamiento en ' + width + ' px: ' + overflow);
  };
  await page.goto(root + '#color');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelector('#color-clip').readyState >= 2);
  assert.equal(await page.getAttribute('#links a[href="#color"]', 'href'), '#color');
  await checkLayout();
  await scene('voz');
  const frames = new Set();
  for (const key of ['voz', 'skate', 'noche']) {
    if (key !== 'voz') await scene(key);
    frames.add((await sample()).join(','));
    const thumbnails = await page
      .locator('#color-swatches canvas')
      .evaluateAll((all) => new Set(all.map((c) => c.toDataURL())).size);
    assert.equal(thumbnails, styles.length, 'Seis miniaturas distintas por escena');
  }
  assert.equal(frames.size, 3, 'Tres muestras distintas');
  await click('#color-play');
  await page.waitForFunction(() => document.querySelector('#color-clip').currentTime > 0.15);
  await click('#color-play');
  await page.waitForFunction(() => document.querySelector('#color-clip').paused);
  await page.locator('#color-time').press('Home');
  await page.waitForFunction(() => {
    const v = document.querySelector('#color-clip');
    return v.currentTime < 0.05 && !v.seeking;
  });
  for (const [key, value] of [
    ['Home', '0%'],
    ['End', '100%'],
  ]) {
    await page.locator('#color-wipe').press(key);
    assert.equal(
      await page.locator('#color-stage').evaluate((el) => el.style.getPropertyValue('--divider')),
      value,
    );
    assert.equal(await page.isHidden('#after-name'), value === '100%');
    assert.equal(await page.isHidden('#before-name'), value === '0%');
  }
  await click('#color-wipe');
  assert.ok(Math.abs(Number(await page.inputValue('#color-wipe')) - 50) < 4);
  const colors = new Set();
  for (const name of styles) {
    await style(name);
    assert.equal(await page.getAttribute('[data-grade][aria-pressed="true"]', 'data-grade'), name);
    assert.ok((await prompt()).includes('(' + name + ')'));
    colors.add((await sample()).join(','));
  }
  assert.equal(colors.size, styles.length, 'Seis acabados en el mismo fotograma');
  await style('warm');
  await page.locator('#strength').press('Home');
  assert.equal(await page.isVisible('#download-grade'), false);
  const original = await sample();
  await style('natural');
  assert.equal(await page.isDisabled('#strength'), true);
  assert.deepEqual(await sample(), original);
  await style('warm');
  await page.locator('#strength').press('End');
  const full = await sample();
  await page.locator('#strength').press('ArrowLeft');
  const fraction = Number(await page.inputValue('#strength')) / 100;
  assert.equal(fraction, 0.95);
  assert.notDeepEqual(await sample(), full);
  assert.match(await prompt(), /95 %/);
  const download = page.waitForEvent('download');
  await click('#download-grade');
  const result = await download;
  assert.match(result.suggestedFilename(), /Rec709-warm-95\.cube$/);
  const parsed = cubes.parse(readFileSync(await result.path(), 'utf8'));
  const lut = cubes.grade('warm', fraction);
  assert.equal(parsed.size, lut.size);
  assert.ok(parsed.data.every((v, i) => Math.abs(lut.data[i] - v) < 1e-6));

  await cam('sony');
  assert.match(await prompt(), /^\/look .*S-Log3.*confirmar/);
  assert.match(await page.getAttribute('#lut-source', 'href'), /sony\./);
  await page.selectOption('#gamut', 'S-Gamut3.Cine');
  assert.match(await prompt(), /S-Log3 en S-Gamut3\.Cine/);
  await page.selectOption('#gamut', 'S-Gamut3');
  assert.doesNotMatch(await prompt(), /S-Gamut3\.Cine/);
  await cam('dji');
  assert.equal(await page.isVisible('#sony-gamut'), false);
  assert.match(await page.getAttribute('#lut-source', 'href'), /dji\.com\/osmo-pocket-3/);
  assert.match(await prompt(), /Osmo Pocket 3 D-Log M/);
  assert.doesNotMatch(await prompt(), /S-Log|Sony/);
  await cam('709');
  assert.equal(await page.isVisible('#technical'), false);
  assert.match(await prompt(), /Omite la conversión/);
  await cam('dji');
  await click('.color-actions summary');
  await checkLayout();
  for (const [name, start] of [
    ['codex', '$look'],
    ['claude', '/look'],
  ]) {
    await page.selectOption('#color-assistant', name);
    assert.ok((await prompt()).startsWith(start));
    assert.equal(await page.getAttribute('[data-platform="' + name + '"]', 'aria-pressed'), 'true');
    await click('#copy-grade');
    await page.waitForFunction(
      (text) => navigator.clipboard.readText().then((value) => value === text),
      await prompt(),
    );
  }
  await click('[data-platform="codex"]');
  assert.equal(await page.inputValue('#color-assistant'), 'codex');
  await upload('#open-clip', 'mi-toma-privada.mp4', readFileSync(path.join(dir, 'assets/color/voz.mp4')));
  await page.waitForFunction(() => {
    const v = document.querySelector('#color-clip');
    return v.currentSrc.startsWith('blob:') && v.readyState >= 2;
  });
  assert.equal(await page.isVisible('#graded'), false);
  assert.equal(await page.isVisible('#color-wipe'), false);
  assert.match(await page.innerText('#scene-note'), /original/i);
  assert.equal(await page.locator('#color-clip').evaluate((v) => getComputedStyle(v).filter), 'none');
  await checkLayout();
  await style('natural');
  const loadLut = () => upload('#choose-cube', 'mi-lut-privada.cube', Buffer.from(identity));
  await loadLut();
  await page.waitForSelector('#forget-cube');
  assert.equal(await page.isVisible('#color-wipe'), true);
  assert.match(await page.innerText('#lut-state'), /mi-lut-privada/);
  const identityResult = await sample();
  await style('bw');
  assert.notDeepEqual(await sample(), identityResult);
  await style('natural');
  await click('#forget-cube');
  assert.equal(await page.isVisible('#graded'), false);
  assert.equal(await page.locator('#color-swatches canvas:visible').count(), 0);
  // Un color constante separa la conversión técnica de la aplicación del estilo.
  const flat = Buffer.from('LUT_3D_SIZE 2\n' + '0.2 0.6 1\n'.repeat(8));
  await upload('#choose-cube', 'mi-lut-privada-constante.cube', flat);
  await page.waitForSelector('#forget-cube');
  const solid = new Uint8ClampedArray(Array(64).fill([51, 153, 255, 255]).flat());
  assert.deepEqual(await sample(), [...solid]);
  await style('bw');
  cubes.apply(cubes.grade('bw', fraction), solid);
  assert.deepEqual(await sample(), [...solid], 'Se aplica primero la LUT técnica y luego la creativa');
  await style('natural');
  await upload('#choose-cube', result.suggestedFilename(), readFileSync(await result.path()));
  await page.waitForSelector('#lut-state.error');
  assert.equal(
    await page.isVisible('#graded'),
    false,
    'La descarga creativa no puede sustituir la LUT de cámara',
  );
  await loadLut();
  await page.waitForSelector('#forget-cube');
  await cam('sony');
  assert.equal(await page.isVisible('#graded'), false, 'Cambiar de perfil debe descartar la LUT');
  await upload('#choose-cube', 'invalida.cube', Buffer.from('LUT_3D_SIZE 2\n1 0 0'));
  await page.waitForSelector('#lut-state.error');
  assert.match(await page.innerText('#lut-state'), /incompleta/i);
  await upload('#choose-cube', 'DJI-dlogm.cube', Buffer.from(identity));
  await page.waitForSelector('#lut-state.error');
  assert.match(await page.innerText('#lut-state'), /otro perfil/);
  assert.equal(await page.isVisible('#graded'), false);
  await cam('709');
  assert.deepEqual(await sample(), identityResult, 'En Rec.709, la LUT identidad preserva el original');
  await cam('sony');
  await loadLut();
  await page.waitForSelector('#forget-cube');
  await page.selectOption('#gamut', 'S-Gamut3.Cine');
  assert.equal(await page.isVisible('#graded'), false);
  await scene('noche');
  assert.equal(await page.isVisible('#choose-cube'), false);
  assert.equal(await page.getAttribute('#open-clip', 'aria-pressed'), 'false');
  assert.doesNotMatch(await prompt(), /mi-toma-privada|mi-lut-privada/);
  for (const search of ['LUT Sony', 'Osmo Pocket 3', 'D-Log M', 'S-Log3']) {
    await page.fill('#query', search);
    await page.locator('.tool[data-id="look"]').waitFor();
  }
  await click('.tool[data-id="look"]');
  await click('.color-shortcut');
  await page.waitForSelector('#viewer', { state: 'hidden' });
  assert.equal(page.url(), root + '#color');
  assert.deepEqual(errors, []);
  console.log(
    width,
    'px · 3 escenas, 6 estilos, perfiles, intensidad, descarga, asistentes, LUT local y privacidad correctos.',
  );
  await page.close();
}

server.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.PIXELPOP_CHROME });
    const root = 'http://127.0.0.1:' + server.address().port + base;
    for (const [w, h] of [
      [1440, 940],
      [390, 844],
      [320, 740],
    ])
      await test(browser, root, w, h);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
  }
});
