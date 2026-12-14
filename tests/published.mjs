// Проверка уже развёрнутого сайта. Запуск вручную: node tests/published.mjs
// createRequire учитывает NODE_PATH, Playwright читает PLAYWRIGHT_BROWSERS_PATH.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = 'https://alegeras.github.io/pmr-concept-03/';
const missing = base + 'missing/nested/page.html';
const errors = [];

async function openPage(browser, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile, hasTouch: mobile, locale: 'ru-RU',
    reducedMotion: mobile ? 'reduce' : 'no-preference', serviceWorkers: 'block'
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    const expected404 = response.url() === missing && response.status() === 404;
    if (response.status() >= 400 && !expected404) errors.push(response.status() + ' ' + response.url());
  });
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'GET' && request.url().startsWith(base)) return route.continue();
    errors.push('Неожиданный запрос ' + request.method() + ' ' + request.url());
    return route.abort();
  });
  return page;
}

async function assets(page) {
  assert.match(await page.getAttribute('meta[name=robots]', 'content'), /\bnoindex\b/i);
  assert.equal(await page.locator('h1').count(), 1);
  const issues = await page.evaluate(async () => {
    const issues = [];
    const images = [...document.images].filter(el => el.offsetWidth);
    if (!images.length) issues.push('Нет изображений');
    await Promise.all(images.map(async image => {
      image.loading = 'eager';
      try { await image.decode(); } catch { issues.push(image.src); }
      if (!image.naturalWidth) issues.push(image.src);
    }));
    for (const family of ['Golos', 'SourceSerif']) {
      const faces = await document.fonts.load('400 24px ' + family, 'Морское оборудование');
      if (!faces.length || faces.some(face => face.status !== 'loaded')) issues.push(family);
    }
    await document.fonts.ready;
    if (document.body.scrollWidth > document.documentElement.clientWidth + 1) issues.push('Горизонтальная прокрутка');
    return issues;
  });
  assert.deepEqual(issues, [], page.url() + ' — ' + issues.join(', '));
}

async function homeLinks(page) {
  // Проверяем только локальные страницы. Контактные ссылки не активируем.
  const targets = new Map();
  for (const href of await page.locator('a[href]').evaluateAll(links => links.map(a => a.href))) {
    if (/^(tel|mailto):/.test(href)) continue;
    assert.ok(href.startsWith(base), 'Ссылка вне проекта ' + href);
    const url = new URL(href);
    assert.ok(url.pathname === new URL(base).pathname || url.pathname.endsWith('.html'), href);
    const target = url.origin + url.pathname;
    if (!targets.has(target)) targets.set(target, new Set());
    if (url.hash) targets.get(target).add(decodeURIComponent(url.hash.slice(1)));
  }
  for (const name of ['catalog', 'industries', 'manufacturing', 'service', 'spare-parts',
                      'projects', 'about', 'news', 'contacts', 'privacy']) {
    assert.ok(targets.has(base + name + '.html'), 'Нет ссылки на ' + name);
  }
  const queue = [...targets];
  async function check() {
    while (queue.length) {
      const [url, ids] = queue.shift();
      const response = await page.request.get(url, { maxRedirects: 0 });
      assert.equal(response.status(), 200, url);
      const html = await response.text();
      assert.match(html, /<meta name="robots" content="noindex\b/i, url);
      for (const id of ids) assert.ok(html.includes('id="' + id + '"'), url + '#' + id);
      await response.dispose();
    }
  }
  await Promise.all([check(), check(), check()]);
  console.log('Внутренние ссылки с главной и noindex —', targets.size, 'адресов');
}

async function desktop(browser) {
  const page = await openPage(browser);
  assert.equal((await page.goto(base)).status(), 200);
  await assets(page);
  assert.match(await page.innerText('h1'), /для флота и портов/);
  await homeLinks(page);
  const before = await page.locator('.cover .waterlines').evaluate(el => el.style.transform);
  await page.evaluate(() => scrollTo({ top: 350, behavior: 'instant' }));
  await page.waitForFunction(value => {
    const transform = document.querySelector('.cover .waterlines').style.transform;
    return transform && transform !== value;
  }, before);
  await page.click('[data-group="cover"] [data-move="1"]');
  assert.match(await page.innerText('h1'), /до испытаний/);
  await page.click('.cover a[href="manufacturing.html"]');
  await page.waitForURL(base + 'manufacturing.html');
  await assets(page);
  console.log('Главная, изображения, шрифты, анимация и переход из слайдера — пройдены');

  assert.equal((await page.goto(missing)).status(), 404);
  await assets(page);
  assert.equal(await page.innerText('.not-found h1'), 'Страница не найдена');
  assert.equal(await page.evaluate(() => document.baseURI), base);
  await page.click('.not-found a[href="index.html"]');
  await page.waitForURL(base + 'index.html');
  await page.locator('.cover').waitFor();
  await page.close();
  console.log('Вложенная страница 404 и возврат на главную — пройдены');
}

async function mobile(browser) {
  const page = await openPage(browser, true);
  await page.goto(base);
  await assets(page);
  assert.equal(await page.locator('.cover .waterlines').evaluate(el => el.style.transform), '');
  await page.tap('.burger');
  await page.locator('#mobile details summary').first().tap();
  await page.tap('#mobile a[href="catalog.html"]');
  await page.waitForURL(base + 'catalog.html');
  await assets(page);
  await page.selectOption('[name=category]', 'deck-cranes');
  assert.equal(await page.locator('.cat-card:visible').count(), 2);
  await page.fill('.cat-filters input', 'ptm600');
  const result = page.locator('.cat-card:visible');
  assert.equal(await result.count(), 1);
  assert.equal(await result.getAttribute('href'), 'equipment-ptm-600.html');
  await result.tap();
  await page.waitForURL(base + 'equipment-ptm-600.html');
  await assets(page);
  await page.tap('.cat-summary .btn');
  await page.waitForURL(url => url.origin + url.pathname === base + 'contacts.html' && url.searchParams.has('topic'));
  await assets(page);
  assert.match(await page.inputValue('#rq-topic'), /PTM 600/);
  await page.close();
  console.log('Мобильная навигация, фильтр, карточка и тема заявки без отправки — пройдены');
}

const browser = await chromium.launch();
try {
  await desktop(browser);
  await mobile(browser);
  assert.deepEqual(errors, []);
  console.log('Проверка GitHub Pages пройдена', base);
} finally {
  await browser.close();
}
