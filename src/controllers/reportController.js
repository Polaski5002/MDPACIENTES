import { getRowData }           from '../services/googleSheetsService.js';
import { generateMarkdownFiles } from '../services/markdownService.js';

export const reportController = {
  async generate(req, res) {
    try {
      const { rowNumber, sheetName = 'Básico' } = req.body;
      if (!rowNumber) {
        return res.status(400).json({ success:false, error:'rowNumber es requerido' });
      }

      /* 1. Datos del paciente desde Google Sheets */
      const patient = await getRowData(rowNumber, sheetName);

      /* 2. Carpeta y tres archivos .md */
      const folder  = await generateMarkdownFiles(patient);
      console.log('✓ Markdown generado en', folder);

      /* 3. Respuesta mínima */
      res.json({ success:true, data:{ folder, rowNumber, sheetName } });

    } catch (e) {
      console.error('Error en reportController:', e);
      res.status(500).json({ success:false, error:e.message || 'Error interno' });
    }
  }
};
