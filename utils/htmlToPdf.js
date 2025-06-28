import puppeteer from 'puppeteer';

export async function htmlToPdf(html, pdfPath) {
  const browser = await puppeteer.launch({ headless:'new' });
  const page    = await browser.newPage();
  await page.setContent(html, { waitUntil:'networkidle0' });
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    margin: { top:'30mm', bottom:'30mm', left:'20mm', right:'20mm' }
  });
  await browser.close();
  console.log(`✅ PDF generado: ${pdfPath}`);
}
