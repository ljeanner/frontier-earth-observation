import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4' };

export function createNotebookServer() {
  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-cache');
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      response.end('Method not allowed');
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400);
      response.end('Invalid request path');
      return;
    }
    const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname === '/operator-explorer/' ? '/operator-explorer/index.html' : pathname}`);
    const relativePath = relative(root, file);
    const allowed = ['index.html', 'book.html', 'styles.css', 'tokens.css', 'editorial.css', 'mission-widgets.css', 'doe-chapter.css', 'doe-chapter-data.js', 'doe-chapter-runtime.js', 'supporting-research.html', 'doe-operational-latency.html', 'doe-business-impact.html', 'attica-timeline.css', 'reader.js', 'editorial-reader.js', 'editorial-content.js', 'editorial-assets.js', 'book-content.js', 'explorer-preview.js', 'manuscript-content.js', 'manuscript-data.js', 'attica-timeline.js', 'attica-timeline-data.js', 'mission-data.js', 'mission-workflow.js', 'mission-interactions.js', 'process-illustrations.js', 'agent-cost.js'].includes(relativePath) ||
      relativePath === 'data\\meridian.json' || relativePath === 'data/meridian.json' ||
      (relativePath.startsWith('art\\') || relativePath.startsWith('art/') ||
       relativePath.startsWith('operator-explorer\\') || relativePath.startsWith('operator-explorer/')) && Boolean(types[extname(file)]);
    if (relativePath.startsWith('..') || isAbsolute(relativePath) || !allowed) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }
      const data = await readFile(file);
      if (extname(file) === '.mp4') {
        response.setHeader('Accept-Ranges', 'bytes');
        if (request.headers.range) {
          const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
          const start = range?.[1] ? Number(range[1]) : range?.[2] ? Math.max(0, data.length - Number(range[2])) : NaN;
          const end = range?.[1] && range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
          if (!Number.isSafeInteger(start) || start < 0 || start > end || start >= data.length) {
            response.writeHead(416, { 'Content-Range': `bytes */${data.length}` });
            response.end();
            return;
          }
          response.writeHead(206, { 'Content-Type': 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Content-Length': end - start + 1 });
          response.end(request.method === 'HEAD' ? undefined : data.subarray(start, end + 1));
          return;
        }
      }
      response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': data.length });
      response.end(request.method === 'HEAD' ? undefined : data);
    } catch (error) {
      const status = error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500;
      if (status === 500) console.error('Notebook file error:', error);
      response.writeHead(status);
      response.end(status === 404 ? 'Not found' : 'Unable to read notebook file');
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createNotebookServer();
  const port = Number(process.env.PORT ?? 5194);
  server.on('error', error => {
    console.error('Unable to start notebook preview:', error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log(`Frontier notebook: http://127.0.0.1:${port}`));
}
