// src/services/googleSheetsService.js
import { google } from 'googleapis';

let sheets = null;

// Inicializar cliente de Google Sheets
async function initializeSheets() {
  if (sheets) return sheets;

  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const authClient = await auth.getClient();
    sheets = google.sheets({ version: 'v4', auth: authClient });
    
    return sheets;
  } catch (error) {
    console.error('Error al inicializar Google Sheets:', error);
    throw new Error('No se pudo conectar con Google Sheets');
  }
}

// Validar autenticación
export async function validateGoogleAuth() {
  try {
    const sheetsClient = await initializeSheets();
    
    // Intentar leer metadata de la hoja
    const response = await sheetsClient.spreadsheets.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
    });
    
    console.log(`Conectado a hoja: ${response.data.properties.title}`);
    return true;
  } catch (error) {
    console.error('Error de autenticación:', error);
    throw error;
  }
}

// Obtener datos de una fila específica
export async function getRowData(rowNumber, sheetName = 'Básico') {
  try {
    const sheetsClient = await initializeSheets();
    
    // Validar parámetros
    if (!rowNumber || rowNumber < 2) {
      throw new Error('Número de fila inválido');
    }
    
    const validSheets = ['Básico', 'Intermedio', 'Avanzado'];
    if (!validSheets.includes(sheetName)) {
      throw new Error(`Hoja inválida. Use: ${validSheets.join(', ')}`);
    }

    // Construir rango
    const headerRange = `${sheetName}!A1:AZ1`;
    const dataRange = `${sheetName}!A${rowNumber}:AZ${rowNumber}`;

    console.log(`Leyendo headers de: ${headerRange}`);
    console.log(`Leyendo datos de: ${dataRange}`);

    // Obtener headers y datos
    const [headersResponse, dataResponse] = await Promise.all([
      sheetsClient.spreadsheets.values.get({
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: headerRange,
      }),
      sheetsClient.spreadsheets.values.get({
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: dataRange,
      })
    ]);

    const headers = headersResponse.data.values?.[0] || [];
    const rowData = dataResponse.data.values?.[0] || [];

    // Crear objeto con los datos
    const fullData = {};
    headers.forEach((header, index) => {
      if (header && header.trim()) {
        const cleanHeader = header.trim();
        fullData[cleanHeader] = rowData[index] || '';
      }
    });

    // Agregar metadata
    fullData._metadata = {
      sheetName,
      rowNumber,
      totalFields: Object.keys(fullData).length - 1,
      timestamp: new Date().toISOString()
    };

    console.log(`Datos obtenidos: ${fullData._metadata.totalFields} campos`);
    
    return fullData;
  } catch (error) {
    console.error('Error al obtener datos de Google Sheets:', error);
    throw error;
  }
}