// Finds a Chromium/Chrome binary for playwright-core (no browser is bundled).
// Order: $PIXELPOP_CHROME -> Playwright cache -> system Chrome/Chromium/Edge
//        -> `npx playwright install chromium-headless-shell` (downloads once, only if allowed).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function playwrightCacheDirs() {
  const home = os.homedir();
  const dirs = [];
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) dirs.push(process.env.PLAYWRIGHT_BROWSERS_PATH);
  if (process.platform === 'darwin') dirs.push(path.join(home, 'Library/Caches/ms-playwright'));
  else if (process.platform === 'win32') dirs.push(path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'));
  else dirs.push(path.join(home, '.cache/ms-playwright'));
  return dirs.filter((d) => d && fs.existsSync(d));
}

function fromPlaywrightCache() {
  const rel = {
    darwin: [
      ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell'],
      ['chrome-headless-shell-mac-x64', 'chrome-headless-shell'],
      ['chrome-mac-arm64', 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'],
      ['chrome-mac', 'Chromium.app/Contents/MacOS/Chromium'],
      ['chrome-mac-x64', 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'],
    ],
    linux: [['chrome-headless-shell-linux64', 'chrome-headless-shell'], ['chrome-linux', 'chrome'], ['chrome-linux64', 'chrome']],
    win32: [['chrome-headless-shell-win64', 'chrome-headless-shell.exe'], ['chrome-win', 'chrome.exe'], ['chrome-win64', 'chrome.exe']],
  }[process.platform] || [];
  for (const dir of playwrightCacheDirs()) {
    const entries = fs.readdirSync(dir)
      .filter((e) => /^chromium(_headless_shell)?-\d+$/.test(e))
      .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()) || (a.includes('headless') ? -1 : 1));
    for (const e of entries) {
      for (const [sub, bin] of rel) {
        const p = path.join(dir, e, sub, bin);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return null;
}

function fromSystem() {
  const cands = {
    darwin: [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    ],
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium'],
    win32: [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    ],
  }[process.platform] || [];
  return cands.find((p) => fs.existsSync(p)) || null;
}

export function findChrome({ allowDownload = true } = {}) {
  const env = process.env.PIXELPOP_CHROME;
  if (env && fs.existsSync(env)) return env;
  let found = fromPlaywrightCache() || fromSystem();
  if (found) return found;
  if (!allowDownload) return null;
  console.error('[compose] No Chrome/Chromium found; downloading chromium-headless-shell via Playwright (one time)…');
  execFileSync('npx', ['--yes', 'playwright@1.65.2', 'install', 'chromium-headless-shell'], { stdio: 'inherit' });
  found = fromPlaywrightCache();
  if (!found) throw new Error('Chromium download finished but binary not found. Set PIXELPOP_CHROME=/path/to/chrome.');
  return found;
}
