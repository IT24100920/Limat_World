// Check local page links and asset paths without installing dependencies.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../limat-site');
const referenced = new Set();
const errors = [];
let count = 0;
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') return [];
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
function check(value, file) {
  value = value.trim().replaceAll('&amp;', '&');
  if (!value || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(value)) return;
  const relative = decodeURIComponent(value.split(/[?#]/)[0]);
  // The serverless endpoint is a route, not a static asset.
  if (relative === '/api/send-form') {
    if (!fs.existsSync(path.join(root, 'api/send-form.js'))) errors.push('Missing form API');
    return;
  }
  const target = relative.startsWith('/')
    ? path.resolve(root, '.' + relative)
    : path.resolve(path.dirname(file), relative);
  count++;
  if (!target.startsWith(root + path.sep) || !fs.existsSync(target)) {
    errors.push(`${path.relative(root, file)}: missing ${value}`);
  } else {
    // Check the exact path spelling for case-sensitive deployment hosts.
    let dir = root;
    for (const part of path.relative(root, target).split(path.sep)) {
      if (!fs.readdirSync(dir).includes(part)) errors.push(`${path.relative(root, file)}: incorrect path case: ${value}`);
      dir = path.join(dir, part);
    }
    referenced.add(target);
  }
}
const files = walk(root);
for (const file of files) {
  if (!/\.(html|css|webmanifest)$/.test(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.html')) {
    for (const match of text.matchAll(/\b(?:href|src|action|poster)\s*=\s*["']([^"']+)["']/g)) check(match[1], file);
    for (const match of text.matchAll(/\bsrcset\s*=\s*"([^"]+)"/g)) {
      for (const source of match[1].split(',')) check(source.trim().replace(/\s+\d+(?:\.\d+)?[wx]$/, ''), file);
    }
    for (const tag of text.matchAll(/<meta\b[^>]+>/g)) {
      if (/(?:og:image|twitter:image)/.test(tag[0])) {
        const value = tag[0].match(/content=["']([^"']+)["']/)?.[1];
        if (value) check(value, file);
      }
    }
  }
  if (/\.(html|css)$/.test(file)) {
    for (const match of text.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/g)) check(match[2], file);
  }
  if (file.endsWith('.webmanifest')) {
    for (const icon of JSON.parse(text).icons || []) check(icon.src, file);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Passed: ${files.filter(f => f.endsWith('.html')).length} pages, ${count} local references (including responsive images, CSS and manifests).`);
}
if (process.argv.includes('--unused')) {
  const assets = path.join(root, 'assets') + path.sep;
  console.log('Assets without static references (review before removing):');
  for (const file of files.filter(f => f.startsWith(assets) && !referenced.has(f))) console.log(path.relative(root, file));
}
