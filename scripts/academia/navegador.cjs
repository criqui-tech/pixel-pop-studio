const { chromium } = require(
  process.env.PLAYWRIGHT_CORE || '../../plugins/pixel-pop-studio/compose/node_modules/playwright-core',
);
const { pathToFileURL } = require('node:url');
const captures = process.env.CAPTURAS;
const assert = require('node:assert/strict');
const path = require('node:path');
const { dir, base, server } = require('./preview.cjs');
server.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.PIXELPOP_CHROME });
    const errors = [];
    const p = await browser.newPage({
      reducedMotion: 'reduce',
      permissions: ['clipboard-write', 'clipboard-read'],
    });
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await p.goto('http://127.0.0.1:' + server.address().port + base);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [768, 960],
      [320, 760],
      [375, 825],
      [680, 820],
      [681, 745],
      [840, 870],
      [1024, 850],
      [1280, 800],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(65);
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      assert.ok(
        await p.evaluate(() => {
          const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
          return rect('.demo').left > rect('.action').right && rect('h1').right <= innerWidth;
        }),
        'Cabecera de ' + width + ' px',
      );
      if (captures)
        await p.screenshot({
          path: captures + '/web' + width + '.png',
          fullPage: false,
        });
    }
    await p.click('.action');
    assert.equal(await p.locator('.step').count(), 5);
    assert.match(await p.locator('.snippet code').last().textContent(), /^\/post /);
    await p.click('[data-platform=codex]');
    const desktopLink = p.url().split('#')[0] + '#instalacion-chatgpt';
    assert.equal(p.url(), desktopLink);
    assert.doesNotMatch(await p.innerText('#steps'), /terminal|codex plugin|\/plugins/i);
    assert.deepEqual(await p.locator('.market-example dt').allTextContents(), [
      'Origen', 'Referencia de Git', 'Rutas dispersas',
    ]);
    assert.match(await p.innerText('.empty-path'), /vacío/);
    assert.deepEqual(await p.locator('.packages code').allTextContents(), [
      'pixel-pop-studio', 'pixel-pop-video', 'pixel-pop-type',
    ]);
    assert.match(await p.locator('.snippet code').nth(2).textContent(), /^\$studio-setup .*Omite APIMart/);
    assert.match(await p.locator('.snippet code').last().textContent(), /^\$post /);
    await p.getByRole('button', { name: 'Copiar origen' }).click();
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'criqui-tech/pixel-pop-studio');
    await p.getByRole('button', { name: 'Copiar referencia de Git' }).click();
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'main');
    await p.reload();
    await p.waitForSelector('.market-example');
    await p.waitForFunction(() => {
      const top = document.querySelector('.switch').getBoundingClientRect().top;
      return top >= 0 && top < 100;
    });
    assert.equal(await p.getAttribute('[data-platform=codex]', 'aria-pressed'), 'true');
    assert.ok((await p.getAttribute('.guide', 'href')).endsWith('#44-codex-openai'));
    for (const width of [1440, 841, 390, 320, 1280]) {
      await p.setViewportSize({ width, height: 950 });
      await p.evaluate(() => document.querySelector('.switch').scrollIntoView());
      await p.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      assert.ok(await p.evaluate(() =>
        Array.from(document.querySelectorAll('.switch, .step, .snippet, .market-example')).every(
          (el) => el.getBoundingClientRect().right <= innerWidth && el.scrollWidth <= el.clientWidth + 1,
        ),
      ), 'Guía de escritorio en ' + width + ' px');
      if (captures) await p.screenshot({ path: captures + '/chatgpt-' + width + '.png' });
    }
    await p.click('[data-platform=claude]');
    assert.ok(p.url().endsWith('#instalacion'));
    assert.equal(await p.locator('.market-example').count(), 0);
    assert.equal(await p.locator('.snippet code').nth(1).textContent(), '/studio-setup');
    await p.click('.arrows .next');
    await p.waitForTimeout(200);
    assert.ok(await p.locator('#gallery').evaluate((e) => e.scrollLeft > 1));
    await p.click('.arrows .prev');
    await p.click('#demo');
    await p.waitForFunction(() => document.querySelector('#film').currentTime > 0.12);
    await p.click('.chapter');
    await p.waitForTimeout(300);
    await p.selectOption('.output select', 'codex');
    assert.match(await p.innerText('#paste-help'), /ChatGPT de escritorio/);
    const download = p.waitForEvent('download');
    await p.click('a.practice');
    assert.equal((await download).suggestedFilename(), 'practica-cafe.zip');
    await p.click('.variants button:nth-child(2)');
    assert.match(await p.textContent('#instruction'), /Corte y peinado/);
    await p.fill('.form input', 'Té de mango');
    await p.click('#viewer .wide');
    assert.match(await p.evaluate(() => navigator.clipboard.readText()), /^\$price-pop .*Té de mango/);
    await p.fill('.form input', '');
    assert.equal(await p.locator('#viewer .wide').isDisabled(), true);
    await p.keyboard.press('Escape');
    await p.fill('#query', 'Subtitulos');
    console.log('Búsqueda', await p.textContent('#count'));
    await p.fill('#query', 'nnnzzxy');
    await p.click('#clear');
    for (const [key, count] of [
      ['Studio', 25],
      ['Video', 68],
      ['Type', 31],
      ['', 124],
    ]) {
      await p.click('[data-group="' + key + '"]');
      assert.equal(await p.textContent('#count'), count + ' resultados');
    }

    const displayed = await p.locator('.tool:visible').evaluateAll((els) => els.map((el) => el.dataset.id));
    assert.equal(displayed.length, 124);
    assert.equal(new Set(displayed).size, 124);
    await p.selectOption('#jump', 'cortes');
    assert.equal(await p.evaluate(() => document.activeElement.dataset.id), 'transition');
    await p.fill('#query', 'quiero quitar el fondo');
    assert.ok(await p.locator('.tool[data-id="remove-bg"]').count());
    await p.fill('#query', '');
    await p.getByRole('button', { name: 'Una portada', exact: true }).click();
    await p.click('#timeline button:nth-child(2)');
    await p.waitForFunction(() => Math.abs(document.querySelector('#example').currentTime - 5.18) < 0.15);
    await p.click('#adapt');
    assert.match(await p.textContent('#instruction'), /VOZ/);
    await p.fill('.form input', 'Luces moradas');
    assert.match(await p.textContent('#instruction'), /Luces moradas/);
    await p.keyboard.press('Escape');
    for (const width of [1440, 768, 390, 320]) {
      await p.setViewportSize({ width, height: width > 840 ? 930 : 885 });
      for (const id of ['empezar', 'herramientas', 'proyectos']) {
        await p.evaluate((id) => document.getElementById(id).scrollIntoView(), id);
        await p.waitForTimeout(180);
        if (captures) await p.screenshot({ path: captures + '/' + id + width + '.png' });
      }
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click('#toggle');
    await p.click('#links a[href="#herramientas"]');
    await p.fill('#query', 'animar un precio');
    await p.click('.tool');
    await p.waitForTimeout(500);
    if (captures) await p.screenshot({ path: captures + '/mobiletool.png' });
    await p.keyboard.press('Escape');
    await p.click('[data-try=transition]');
    await p.click('#option-next');
    assert.equal(await p.inputValue('#alternatives'), 'whip-pan');
    await p.click('#option-back');
    assert.equal(await p.inputValue('#alternatives'), 'transition');
    assert.equal(await p.locator('#alternatives option').count(), 5);
    await p.keyboard.press('Escape');
    await p.click('[data-try=captions-box]');
    assert.equal(await p.locator('#alternatives option').count(), 16);
    await p.selectOption('#alternatives', 'captions-neon');
    assert.match(await p.textContent('#instruction'), /^\$captions-neon/);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(80);
    const tested = await p.evaluate(async () => {
      const video = document.querySelector('#film'),
        problems = [];
      const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
      let total = 0;
      for (const project of document.querySelectorAll('.project')) {
        project.click();
        const length = document.querySelectorAll('.chapter').length;
        for (let i = 0; i < length; i++) {
          document.querySelectorAll('.chapter')[i].click();
          video.pause();
          for (let k = 0; k < 80 && (video.readyState < 2 || video.seeking); k++) await pause(15);
          const current = document.querySelector('.panel h2').textContent;
          const form = document.querySelector('#instruction').textContent;
          if (
            Math.abs(video.currentTime - 3 * i) > 0.15 ||
            video.readyState < 2 ||
            video.error ||
            !form.startsWith('$') ||
            form.includes('[') ||
            form.includes('undefined') ||
            !document.querySelector('.form input') ||
            document.querySelector('.panel').scrollWidth > document.querySelector('.panel').clientWidth
          )
            problems.push([current, video.currentTime, i * 3, video.readyState, form]);
          const input = document.querySelector('.form input');
          input.value = 'Ejemplo ' + total;
          input.dispatchEvent(new Event('input'));
          if (!document.querySelector('#instruction').textContent.includes(input.value))
            problems.push(current);
          const variants = document.querySelectorAll('.variants button');
          if (variants.length !== 3) problems.push([current, 'Faltan ejemplos']);
          for (const button of variants) {
            button.click();
            const values = Array.from(document.querySelectorAll('.form input')).map((el) => el.value);
            const output = document.querySelector('#instruction').textContent;
            if (
              !values.every((value) => value && output.includes(value)) ||
              output.includes('undefined') ||
              output.includes('[')
            )
              problems.push([current, output]);
          }
          total++;
          document.querySelector('.panel .back').click();
        }
        document.querySelector('.exit').click();
        await pause(60);
      }
      return { total, problems };
    });
    console.log('Tested', JSON.stringify(tested).slice(0, 1800), errors.slice(0, 5));
    const root = 'http://127.0.0.1:' + server.address().port + base;
    await p.goto(root + '#herramienta/price-pop');
    await p.reload();
    await p.waitForFunction(() => {
      const v = document.querySelector('#film');
      return v.readyState >= 2 && !v.seeking;
    });
    assert.equal(await p.textContent('.panel h2'), 'Animar un precio');
    await p.waitForTimeout(3400);
    const t = await p.evaluate(() => document.querySelector('#film').currentTime);
    console.log('Enlace directo y repetición', t);
    assert.ok(t >= 9 && t < 12);
    await p.selectOption('.output select', 'codex');
    await p.click('#link-setup');
    await p.waitForTimeout(100);
    assert.equal(p.url(), desktopLink);
    assert.equal(await p.getAttribute('[data-platform=codex]', 'aria-pressed'), 'true');
    for (const width of [1440, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 845 });
      await p.goto(root + 'sistema.html');
      await p.evaluate(() => document.fonts.ready);
      if (captures) await p.screenshot({ path: captures + '/design' + width + '.png', fullPage: true });
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    }
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.setViewportSize({ width: 1320, height: 852 });
    await p.goto(root);
    await p.click('#links a[href="#empezar"]');
    await p.waitForFunction(() => document.querySelector('#example').currentTime > 1.25);
    for (const label of ['Una invitación', 'Una portada', 'Una oferta']) {
      await p.getByRole('button', { name: label, exact: true }).click();
      await p.waitForFunction(
        () =>
          document.querySelector('#example').currentTime > 1.35 && !document.querySelector('#example').paused,
      );
      await p.click('#motion');
      await p.click('#timeline button:nth-child(3)');
      await p.waitForFunction(
        () =>
          Math.abs(document.querySelector('#example').currentTime - 8.18) < 0.1 &&
          !document.querySelector('#example').seeking,
      );
      await p.mouse.move(1, 1);
      if (captures) await p.screenshot({ path: captures + '/demo-' + label + '.png' });
    }
    await p.click('[data-try=transition]');
    await p.click('#option-next');
    await p.waitForTimeout(810);
    if (captures) await p.screenshot({ path: captures + '/comparar.png' });
    await p.keyboard.press('Escape');
    await p.click('#demo');
    await p.waitForFunction(() => document.querySelector('#film').currentTime > 0.25);
    assert.equal(await p.textContent('#now strong'), 'Animar un precio');
    await p.click('#now');
    assert.equal(await p.textContent('.panel h2'), 'Animar un precio');
    await p.keyboard.press('Escape');
    await p.goto(pathToFileURL(path.join(dir, 'index.html')).href);
    await p.click('#demo');
    await p.click('.chapter');
    await p.waitForFunction(() => document.querySelector('#film').readyState >= 2);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(80);
    assert.equal(await p.evaluate(() => location.hash), '');
    console.log('Errores', errors.slice(0, 6));
    assert.equal(tested.total, 124);
    assert.equal(tested.problems.length, 0);
    assert.equal(errors.length, 0);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
  }
});
