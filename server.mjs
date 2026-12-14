import { createServer as httpServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const root = fileURLToPath(new URL('./dist/pages/', import.meta.url));
const marker = 'pmr-marine-heritage-03';
const mime = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.pdf': 'application/pdf', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf'
};

// An optional mount path lets the browser tests exercise a GitHub Pages project URL.
export function createServer(prefix = '/') {
  if (!/^\/(?:[\w.-]+\/)*[\w.-]*$/.test(prefix) || prefix.split('/').some(s => s === '..' || s === '.')) {
    throw new TypeError('Укажите путь вида /pmr-concept-03/');
  }
  if (!prefix.endsWith('/')) prefix += '/';

  return httpServer(async (req, res) => {
    res.setHeader('X-PMR-Concept', marker);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    function send(code, body, type = 'text/plain; charset=utf-8') {
      res.writeHead(code, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
      res.end(req.method === 'HEAD' ? undefined : body);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return send(405, 'Метод не поддерживается');
    }
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    } catch {
      return send(400, 'Некорректный адрес');
    }
    if (path === prefix.slice(0, -1)) {
      res.writeHead(308, { Location: prefix }).end();
      return;
    }
    const file = path.startsWith(prefix) ? path.slice(prefix.length) || 'index.html' : '';
    const type = mime[extname(file).toLowerCase()];
    if (type && !file.split('/').some(segment => segment.startsWith('.'))) {
      try {
        const target = await realpath(resolve(root, file));
        if (target.startsWith(root) && target.slice(root.length).split(sep).every(part => !part.startsWith('.'))) {
          return send(200, await readFile(target), type);
        }
      } catch (error) {
        if (!['ENOENT', 'EISDIR', 'ENOTDIR', 'ENAMETOOLONG', 'ERR_INVALID_ARG_VALUE'].includes(error.code)) {
          return send(500, 'Ошибка чтения файла');
        }
      }
    }
    try {
      const html = await readFile(resolve(root, '404.html'), 'utf8');
      return send(404, html.replace('<head>', '<head><base href="' + prefix + '">'), mime['.html']);
    } catch {
      return send(404, 'Страница не найдена. Проверьте сборку dist/pages.');
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4175);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new RangeError('PORT должен быть от 1 до 65535');
  const home = 'http://127.0.0.1:' + port + '/';
  const show = () => {
    console.log('ПМР · Marine Heritage\n' + home + '\nДля остановки нажмите Ctrl+C.');
    if (process.argv.includes('--open')) {
      spawn('/usr/bin/open', [home], { stdio: 'ignore' }).on('error', () => console.log(home));
    }
  };
  const server = createServer();
  server.once('error', async error => {
    if (error.code === 'EADDRINUSE') {
      try {
        const result = await fetch(home, { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(1500) });
        if (result.headers.get('x-pmr-concept') === marker) return show();
      } catch {}
    }
    console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', show);
}
