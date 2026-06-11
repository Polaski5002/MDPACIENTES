import { promises as fs } from 'fs';
import path from 'path';
import Handlebars from 'handlebars';

/* Helper para numeración 1-based dentro de {{#each}} (Handlebars no permite aritmética inline) */
Handlebars.registerHelper('inc', value => parseInt(value, 10) + 1);

/* Utilidad para elegir el primer campo existente */
function pick(p, ...keys){ for(const k of keys) if(p[k]) return p[k]; return ''; }

/* Carga y compila una plantilla Handlebars */
async function tpl(file){
  const src = await fs.readFile(path.join('src','templates',file), 'utf8');
  return Handlebars.compile(src);
}

export async function generateMarkdownFiles(p){
  /* ── Mapeo de campos de la hoja ── */
  const data = {
    nombre:          pick(p,'nombre','Nombre'),
    apellidos:       pick(p,'apellidos','Apellidos'),
    edad:            pick(p,'edad','Edad'),
    genero:          pick(p,'genero','Género','Sexo'),
    altura:          pick(p,'altura','Altura'),
    peso:            pick(p,'peso','Peso'),
    peso_objetivo:   pick(p,'peso_objetivo','Peso objetivo'),
    tiempo_mismo_peso:pick(p,'tiempo_mismo_peso','Tiempo en el mismo peso'),
    ocupacion:       pick(p,'ocupacion','Profesión'),
    actividad_laboral:pick(p,'actividad_laboral','Actividad Laboral'),
    /* Añade más alias según tu hoja… */
    programa_titulo:'Desafío Vitabit 6 Meses – Modalidad Senior',
    razones:[
      'Porque tus objetivos requieren estrategia, tiempo y apoyo constante.',
      'Porque buscas una evolución real y duradera.',
      'Porque valoras la personalización y la motivación continua.'
    ],
    conclusion:`${pick(p,'nombre','Nombre')}, este programa es perfecto para lograr tus metas de forma efectiva y personalizada. ¿Empezamos?`,
    objetivos:[{
      titulo:'Pérdida de Peso Saludable',
      especifico: pick(p,'obj1_especifico'),
      medible:    pick(p,'obj1_medible'),
      alcanzable: pick(p,'obj1_alcanzable'),
      relevante:  pick(p,'obj1_relevante'),
      tiempo:     pick(p,'obj1_tiempo'),
      motivaciones: pick(p,'obj1_motiv'),
      historia:     pick(p,'obj1_historia'),
      barreras:     pick(p,'obj1_barreras'),
      apoyo:        pick(p,'obj1_apoyo')
    }]
  };

  const folder = path.join('output', `${data.nombre} ${data.apellidos}`.trim() || 'Paciente');
  await fs.mkdir(folder, { recursive: true });

  const resumen   = await tpl('resumenPaciente.hbs');
  const smart     = await tpl('objetivosSmart.hbs');
  const propuesta = await tpl('propuestaPersonalizada.hbs');

  await fs.writeFile(path.join(folder,'Resumen del Paciente.md'),     resumen(data));
  await fs.writeFile(path.join(folder,'Objetivos SMART.md'),         smart(data));
  await fs.writeFile(path.join(folder,'Propuesta Personalizada.md'), propuesta(data));

  return folder;
}
