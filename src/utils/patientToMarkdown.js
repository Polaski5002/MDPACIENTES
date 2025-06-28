export function patientToMarkdown(p) {
const edad      = p.edad      || p.Edad      || p["Edad (años)"]      || '—';
const altura    = p.altura    || p.Altura    || p["Altura (cm)"]      || '—';
const peso      = p.peso      || p.Peso      || '—';
const ocupacion = p.ocupacion || p.Ocupación || '—';

const objetivo  = p.objetivo_principal || p.Objetivo || '—';
const motiv     = p.motivaciones        || p.Motivaciones || '—';

const progTipo  = p.programa_preferido  || p["Programa"] || '—';
const tiempo    = p.meta_tiempo         || p["Tiempo"]   || '—';

const freq      = p.frecuencia_ejercicio|| p["Frecuencia"] || '—';
const tipoFav   = p.tipo_ejercicio      || p["Ejercicio"]  || '—';

const dietaAct  = p.dieta_actual        || p["Dieta actual"] || '—';
const comidas   = p.comidas_dia         || p["Comidas/día"]  || '—';
const agua      = p.agua_dia            || p["Agua (vasos)"] || '—';

const dietaDese = p.tipo_dieta          || p["Dieta deseada"] || '—';
const presupuesto = p.presupuesto       || p["Presupuesto"]   || '—';

return `- ${p.nombre || p.Nombre || 'Paciente'}
  - Información General
    - Edad: ${edad}
    - Altura: ${altura} cm
    - Peso: ${peso} kg
    - Ocupación: ${ocupacion}
  - Objetivos de Salud
    - Objetivos: ${objetivo}
    - Motivaciones: ${motiv}
  - Programa Preferido
    - Tipo: ${progTipo}
    - Tiempo deseado: ${tiempo}
  - Actividad Física
    - Frecuencia: ${freq}
    - Tipo favorito: ${tipoFav}
  - Alimentación
    - Dieta actual: ${dietaAct}
    - Comidas al día: ${comidas}
    - Agua (vasos): ${agua}
  - Preferencias de Programa
    - Dieta deseada: ${dietaDese}
    - Presupuesto: ${presupuesto}
`;
}

