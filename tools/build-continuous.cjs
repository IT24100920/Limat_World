// Generate the public Home page from its canonical source without touching other pages.
const fs = require('node:fs');
const path = require('node:path');
const siteRoot = path.resolve(__dirname, '../limat-site');
const homePath = path.join(__dirname, 'sources/home.html');
const outputPath = path.join(siteRoot, 'index.html');
const output = fs.readFileSync(homePath, 'utf8');
const header = output.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0];
const toggleCount = (output.match(/class="theme-toggle"/g) || []).length;

if (!header || toggleCount !== 1 || !header.includes('class="theme-toggle"')) {
  throw new Error('Home source must contain exactly one theme toggle inside the navigation header.');
}

if (!output.includes('<main id="main">')) {
  throw new Error('Home source is missing the main content landmark.');
}

fs.writeFileSync(outputPath, output);
console.log('Generated limat-site/index.html from tools/sources/home.html; no other pages were modified.');
