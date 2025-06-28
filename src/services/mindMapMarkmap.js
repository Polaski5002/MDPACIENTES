import { promises as fs } from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import puppeteer from 'puppeteer';
import { patientToMarkdown } from '../utils/patientToMarkdown.js';

const CSS = `
  body{margin:0;font-family:"Inter",Helvetica,Arial,sans-serif;font-size:14px}
  .markmap-node>circle{fill:#ff6b6b!important}          /* nodo principal */
  .markmap-link{stroke:#979797;stroke-width:2px}
  .markmap-foreign text{fill:#333}
`;


export async function buildMindMapMarkmap(p) {
  const slug = (p.email || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const day  = new Date().toISOString().split('T')[0];
  const dir  = path.join(process.cwd(), 'output');
  await fs.mkdir(dir, { recursive: true });

  const md   = path.join(dir, `paciente-${slug}-${day}.md`);
  const html = md.replace('.md', '.html');
  const pdf  = md.replace('.md', '-mindmap.pdf');

  /* 1 · Markdown */
  await fs.writeFile(md, patientToMarkdown(p));

  /* 2 · Markmap → HTML */
  await new Promise((ok, fail) => {
    const mm = spawn('npx', ['markmap', md, '-o', html]);
    mm.on('close', c => c === 0 ? ok() : fail(new Error('markmap falló')));
  });

  /* 3 · Inyectar CSS corporativo */
  let raw = await fs.readFile(html, 'utf8');
  raw = raw.replace('</head>', `<style>${CSS}</style></head>`);
  await fs.writeFile(html, raw);

  /* 4 · HTML → PDF */
  const browser = await puppeteer.launch({ headless: 'new' });
  const page    = await browser.newPage();
  await page.goto('file://' + html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: pdf, format: 'A4', printBackground: true });
  await browser.close();

  return { pdfPath: pdf };
}
