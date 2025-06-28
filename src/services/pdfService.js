import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';
import Handlebars from 'handlebars';

/* utilidades */
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const cache      = new Map();

const slug = t => (t || 'unknown').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-');
const findEmail = obj => {
  const k = Object.keys(obj).find(x => /mail|correo/i.test(x));
  return k ? obj[k] : null;
};

async function loadTemplate(name) {
  if (cache.has(name)) return cache.get(name);
  const tplPath = path.join(process.cwd(), 'src', 'templates', name + '.hbs');
  const src     = await readFile(tplPath, 'utf8');
  const tpl     = Handlebars.compile(src);
  cache.set(name, tpl);
  return tpl;
}

export async function generatePatientReports(data) {
  const emailSlug = slug(findEmail(data));
  const today     = new Date().toISOString().split('T')[0];
  const outDir    = path.join(process.cwd(), 'output');
  const types     = ['resumen', 'smart', 'propuesta'];
  const results   = [];

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    for (const t of types) {
      const html  = (await loadTemplate(t))(data);
      const page  = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const file  = 'paciente-' + emailSlug + '-' + today + '-' + t + '.pdf';
      const dest  = path.join(outDir, file);
      await page.pdf({ path: dest, format: 'A4', printBackground: true });
      await page.close();

      results.push({ type: t, filename: file, path: dest });
    }
    console.log('Generados ' + results.length + ' PDFs para ' + emailSlug);
    return results;
  } finally {
    await browser.close();
  }
}
