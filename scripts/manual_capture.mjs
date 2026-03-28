import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

function isHttpUrl(u) {
  return typeof u === 'string' && (u.startsWith('http://') || u.startsWith('https://'));
}

function joinUrl(baseUrl, routeOrUrl) {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  const route = String(routeOrUrl || '');
  if (isHttpUrl(route)) return route;
  if (route.startsWith('/')) return `${base}${route}`;
  return `${base}/${route}`;
}

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const projectRoot = process.cwd();
  const manifestPath =
    process.argv[2] ??
    path.join(projectRoot, 'docs', 'full_manual_assets', 'manifest.json');
  const screenshotDir =
    process.argv[3] ??
    path.join(projectRoot, 'docs', 'full_manual_assets', 'screenshots');

  const manifestRaw = await fs.readFile(manifestPath, 'utf-8');
  const manifest = JSON.parse(manifestRaw);

  const baseUrl = manifest.base_url;
  if (!isHttpUrl(baseUrl)) {
    throw new Error(`manifest.base_url must be http(s) url, got: ${baseUrl}`);
  }

  await ensureDir(screenshotDir);

  const targets = [];

  // Intro overview screenshot (assume home route)
  if (manifest?.intro?.overview_screenshot) {
    targets.push({
      label: '首页概览',
      url: joinUrl(baseUrl, '/#/'),
      screenshot: manifest.intro.overview_screenshot,
    });
  }

  for (const item of manifest.items || []) {
    targets.push({
      label: `${item.category} - ${item.title}`,
      url: joinUrl(baseUrl, item.url),
      screenshot: item.screenshot,
    });
  }

  const browser = await chromium.launch({
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
  });

  const failures = [];

  try {
    for (const t of targets) {
      const outPath = path.join(screenshotDir, t.screenshot);
      const page = await context.newPage();

      try {
        await page.goto(t.url, { waitUntil: 'networkidle', timeout: 60_000 });
        await page.waitForTimeout(1200);
        await page.screenshot({ path: outPath, fullPage: false });

        const ok = await fileExists(outPath);
        if (!ok) {
          throw new Error('screenshot file not created');
        }
      } catch (e) {
        failures.push({ label: t.label, url: t.url, screenshot: t.screenshot, error: String(e) });
      } finally {
        await page.close();
      }
    }
  } finally {
    await context.close();
    await browser.close();
  }

  if (failures.length) {
    console.error('[ERROR] Some captures failed:');
    for (const f of failures) {
      console.error(`- ${f.screenshot} | ${f.label} | ${f.url}\n  ${f.error}`);
    }
    process.exit(2);
  }

  console.log(`[OK] captured screenshots: ${targets.length}`);
}

main().catch((e) => {
  console.error('[FATAL]', e);
  process.exit(1);
});

