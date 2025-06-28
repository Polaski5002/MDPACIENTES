// src/services/pdfService.js
import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';
import Handlebars from 'handlebars';

/* ▸ utilidades internas --------------------------------------------------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const templateCache = new Map();

function campoEmail(record = {}) {
  const k = Object.keys(record).find(x => /mail|correo/i.test(x));
  return k ? record[k] : null;
}
const slug = t => (t || 'unknown').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-');

async function loadTemplate(name) {
  if (templateCache.has(name)) return templateCache.get(name);
  const src  = await readFile(path.join(process.cwd(), 'src', 'templates', \`\${name}.hbs\`), 'utf8');
  const tpl  = Handlebars.compile(src);
  templateCache.set(name, tpl);
  return tpl;
}

/* ▸ función principal ------------------------------------------------------ */
export async function generatePatientReports(data) {
  const emailSlug = slug(campoEmail(data));
  const hoy       = new Date().toISOString().split('T')[0];
  const outDir    = path.join(process.cwd(), 'output');
  const tipos     = ['resumen', 'smart', 'propuesta'];
  const hechos    = [];

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    for (const t of tipos) {
      const html = (await loadTemplate(t))(data);
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const nombre = \`paciente-\${emailSlug}-\${hoy}-\${t}.pdf\`;
      const ruta   = path.join(outDir, nombre);
      await page.pdf({ path: ruta, format: 'A4', printBackground: true });
      await page.close();

      hechos.push({ type: t, filename: nombre, path: ruta });
    }
    console.log(\`Generados \${hechos.length} PDFs para \${emailSlug}\`);
    return hechos;
  } finally {
    await browser.close();
  }
}
