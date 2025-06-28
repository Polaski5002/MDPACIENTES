// src/index.js
import express from 'express';
import { config } from 'dotenv';
import { reportController } from './controllers/reportController.js';
import { validateGoogleAuth } from './services/googleSheetsService.js';

// Cargar variables de entorno
config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON
app.use(express.json());

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Ruta principal para generar informes
app.post('/api/reports/generate', reportController.generate);

// Ruta antigua para compatibilidad
app.post('/', reportController.generate);

// Iniciar servidor
async function startServer() {
  try {
    // Validar conexión con Google Sheets
    console.log('Validando autenticación con Google Sheets...');
    await validateGoogleAuth();
    console.log('✅ Autenticación exitosa');
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor escuchando en puerto ${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar:', error);
    process.exit(1);
  }
}

startServer();