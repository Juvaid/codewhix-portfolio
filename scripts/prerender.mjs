import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const templatePath = path.join(distDir, 'index.html');
const html = fs.readFileSync(templatePath, 'utf-8');

const { render } = await import(path.join(ssrDir, 'entry-server.js'));
const appHtml = render();

const renderedHtml = html.replace(
  '<div id="root"></div>',
  `<div id="root">${appHtml}</div>`,
);

fs.writeFileSync(templatePath, renderedHtml, 'utf-8');
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log('Pre-rendered dist/index.html via SSR.');
