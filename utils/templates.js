export function buildHtml(data) {
  const full = data.full || {};

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Informe del Paciente</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 30px; }
        h1 { color: #007bff; }
        h2 { color: #333; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
        p, li { font-size: 14px; line-height: 1.6; }
        ul { padding-left: 20px; }
        .campo { font-weight: bold; color: #444; }
        .valor { color: #222; }
      </style>
    </head>
    <body>
      <h1>Resumen del Paciente</h1>
      <h2>Datos generales</h2>
      <p><span class="campo">Nombre:</span> <span class="valor">${data.nombre}</span></p>
      <p><span class="campo">Email:</span> <span class="valor">${data.email}</span></p>

      <h2>Todos los datos</h2>
      <ul>
        ${Object.entries(full)
          .map(([campo, valor]) => 
            `<li><span class="campo">${campo}:</span> <span class="valor">${valor}</span></li>`)
          .join('')}
      </ul>
    </body>
    </html>
  `;
}
