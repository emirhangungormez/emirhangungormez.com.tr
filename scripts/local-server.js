const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = path.join(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  let reqUrl = req.url.split('?')[0];

  // Yerelde de son YouTube videoları (canlıda functions/api/videos.js yapar)
  if (reqUrl === '/api/videos') {
    fetch('https://www.youtube.com/feeds/videos.xml?channel_id=UCmysXM43kCKUU0_fTw_uoUQ')
      .then((r) => r.text())
      .then((xml) => {
        const pick = (s, t) => (s.match(new RegExp('<' + t + '[^>]*>([^<]*)</' + t + '>')) || [])[1] || '';
        const dec = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
        const list = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 3)
          .map((m) => ({ id: pick(m[1], 'yt:videoId'), title: dec(pick(m[1], 'title')), date: pick(m[1], 'published').slice(0, 10) }));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(list));
      })
      .catch(() => { res.writeHead(502, { 'Content-Type': 'application/json' }); res.end('[]'); });
    return;
  }
  if (reqUrl.endsWith('/')) reqUrl += 'index.html';

  let filePath = path.join(ROOT_DIR, reqUrl);

  // Security check
  if (!filePath.startsWith(ROOT_DIR)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });

    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`🌐 Yerel Sunucu Çalışıyor: http://localhost:${PORT}`);
});
