import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';

const dist = fileURLToPath(new URL('../dist/pages/', import.meta.url));
const mount = new URL('https://static.invalid/pmr-concept-03/');
const files = new Set(readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name).slice(dist.length)));
const read = file => readFileSync(join(dist, file), 'utf8');
const errors = new Set();
const documents = new Map();
const titles = new Map();
const links = [];

function note(file, message) {
  errors.add(file + ' — ' + message);
}
function cssLinks(file, css) {
  for (const [, ref] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:url\(\s*|@import\s+)["']?([^"'\s)]+)/gi)) {
    if (!ref.startsWith('#')) links.push({ file, ref });
  }
}
function inspect(file) {
  const html = read(file).replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1')
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
      cssLinks(file, css);
      return '';
    });
  const title = html.split(/<\/head>/i)[0].match(/<title>([^<]*)<\/title>/i)?.[1].trim();
  if (!title) note(file, 'Нет title');
  else if (titles.has(title)) note(file, 'Одинаковый title с ' + titles.get(title));
  else titles.set(title, file);
  if ((html.match(/<h1(?:\s|>)/gi) || []).length !== 1) note(file, 'Должен быть один h1');

  // Templates output quoted attributes. Keep href distinct from data-href and similar names.
  const ids = new Set();
  for (const [, tag, attributes] of html.matchAll(/<([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    for (const [, name, , value] of attributes.matchAll(/\s([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)) {
      const ref = value.replaceAll('&amp;', '&').trim();
      switch (name.toLowerCase()) {
        case 'id':
          if (!ref || ids.has(ref)) note(file, 'Пустой или повторный id="' + ref + '"');
          ids.add(ref);
          break;
        case 'style': cssLinks(file, ref); break;
        case 'srcset':
          for (const item of ref.split(',')) links.push({ file, ref: item.trim().split(/\s+/)[0] });
          break;
        case 'src': case 'poster': case 'action': case 'href': case 'xlink:href':
          links.push({ file, ref, externalLink: tag.toLowerCase() === 'a' && name === 'href' });
          break;
        case 'for': case 'aria-labelledby': case 'aria-describedby': case 'aria-controls':
          for (const id of ref.split(/\s+/)) links.push({ file, ref: '#' + id });
          break;
      }
    }
  }
  documents.set(file, ids);
}

function check({ file, ref, externalLink }) {
  if (!ref || ref === '#') return note(file, 'Пустая ссылка "' + ref + '"');
  if (!externalLink && ref.startsWith('data:')) return;
  let url, path, id;
  try {
    url = new URL(ref, new URL(file, mount));
    path = decodeURIComponent(url.pathname);
    id = decodeURIComponent(url.hash.slice(1));
  } catch {
    return note(file, 'Некорректный адрес ' + ref);
  }
  if (url.origin !== mount.origin) {
    if (externalLink && ['https:', 'http:', 'tel:', 'mailto:'].includes(url.protocol)) return;
    return note(file, 'Внешний ресурс или неподдерживаемая схема ' + ref);
  }
  if (!path.startsWith(mount.pathname)) return note(file, 'Выход за базовый путь ' + ref);
  const target = path.slice(mount.pathname.length) || 'index.html';
  if (!files.has(target)) return note(file, 'Нет файла ' + ref);
  if (id && documents.has(target) && !documents.get(target).has(id)) {
    note(file, 'Нет якоря ' + ref);
  }
}

test('Страницы, ресурсы и внутренние ссылки в подпапке GitHub Pages', () => {
  for (const file of ['index.html', 'catalog.html', 'contacts.html', '404.html']) {
    assert.ok(files.has(file), 'Нет страницы ' + file);
  }
  for (const file of files) {
    if (file.endsWith('.html')) inspect(file);
    if (file.endsWith('.css')) cssLinks(file, read(file));
  }
  for (const link of links) check(link);
  assert.equal(errors.size, 0, [...errors].join('\n'));
  console.log('HTML-страниц — %d, ссылок и ссылочных атрибутов — %d', documents.size, links.length);
});

test('Демонстрационные страницы закрыты для индексации', () => {
  assert.match(read('robots.txt'), /User-agent:\s*\*\s+Disallow:\s*\/\s*$/i);
  if (process.env.PAGES_BASE_PATH) {
    assert.equal(process.env.PAGES_BASE_PATH + '/', mount.pathname);
    assert.ok(read('404.html').includes('<head><base href="' + mount.pathname + '">'));
  }
  const html = [...files].filter(file => file.endsWith('.html'));
  assert.ok(html.length >= 52, 'Сборка неполная');
  for (const file of html) {
    assert.match(read(file), /<meta name="robots" content="noindex,\s*nofollow">/i, file);
  }
  for(const file of files) {
    assert.match(file, /^(?:[\w-]+\.html|[\w-]+\.(?:css|js)|assets\/[\w./-]+\.(?:svg|png|webp|ttf|woff2)|assets\/fonts\/[\w.-]+-OFL\.txt|robots\.txt|brief\.txt|\.nojekyll)$/, file);
  }
});
