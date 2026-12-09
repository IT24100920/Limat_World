// Serve only the publish folder. Run: node tools/preview.cjs [port]
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../limat-site');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const port = Number(process.argv[2] || 4173);
http.createServer((req,res)=>{
  let file;
  try {
    file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (file === root) file = path.join(root,'index.html');
    if (!file.startsWith(root + path.sep)) throw new Error('Outside publish folder');
  } catch {
    res.writeHead(400).end('Bad request'); return;
  }
  fs.readFile(file,(error,data)=>{
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-cache'});
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(port,'127.0.0.1',()=>console.log(`LimaT World: http://127.0.0.1:${port}/ (limat-site/)`));
