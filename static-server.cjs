'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.env.PROJECT_DIR || __dirname, 'dist');
const port = Number(process.env.PORT || 3000);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};

const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); res.end('Bad request'); return; }
  let file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      file = path.join(root, 'index.html');
      fs.stat(file, (fallbackErr) => {
        if (fallbackErr) { res.writeHead(404); res.end('Not found'); return; }
        fs.readFile(file, (readErr, data) => {
          if (readErr) { res.writeHead(500); res.end('Server error'); return; }
          res.writeHead(200, {'Content-Type': types['.html'],'Cache-Control':'no-cache'});
          res.end(data);
        });
      });
      return;
    }
    fs.readFile(file, (readErr, data) => {
      if (readErr) { res.writeHead(500); res.end('Server error'); return; }
      res.writeHead(200, {'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream','Cache-Control':'no-cache'});
      res.end(data);
    });
  });
});

server.listen(port, '0.0.0.0', () => console.log(`Serving ${root} at http://0.0.0.0:${port}`));
