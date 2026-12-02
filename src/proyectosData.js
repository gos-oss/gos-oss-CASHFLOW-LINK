// MODELO DE DATOS DE OBRAS Y CURVAS DE EJECUCIÓN - LINK INVERSIONES
// Cartera Oficial de Proyectos (7 obras): DUO, #300 - T2 + AM, #300 - CORPORATIVO, #300 - INFRA, TORRE GREEN, +DUO y AURIA.

export const OBRAS_DATA_SUMMARY = [
  {
    id: "duo",
    nombre: "DUO",
    tipo: "Propio",
    avance_pct: 97.0,
    saldo_presupuesto: 840880705,
    presupuesto_total: 28029356833.33,
    ejecutado: 27188476128.33,
    m2_totales: 11864,
    fecha_inicio: "2024-12",
    fecha_fin: "2026-11",
    fecha_inicio_label: "dic-24",
    fecha_fin_label: "nov-26",
    duracion_meses: 1, // 1 mes restante (noviembre 2026, mes de posesión / entrega pactada)
    duracion_historica_total: 23,
    meses_restantes: 1,
    color: "#3B82F6", // Azul
    estado: "Fase Final / Entrega",
    tipologia: "Edificio Residencial DUO",
    descripcion: "Edificio residencial en fase final de terminaciones y posesión (97,0% avance). Saldo pendiente actualizado de $840,9M en 1 mes restante hasta entrega pactada (nov-26)."
  },
  {
    id: "300_t2_am",
    nombre: "#300 - T2 + AM",
    tipo: "Propio",
    avance_pct: 84.5,
    saldo_presupuesto: 760991625,
    presupuesto_total: 4909623387.10,
    ejecutado: 4148631762.10,
    m2_totales: 3848,
    fecha_inicio: "2024-12",
    fecha_fin: "2026-12",
    fecha_inicio_label: "dic-24",
    fecha_fin_label: "dic-26",
    duracion_meses: 2, // 2 meses restantes (nov-26 y dic-26) para entrega pactada dic-26
    duracion_historica_total: 24,
    meses_restantes: 2,
    color: "#6366F1", // Indigo
    estado: "En Ejecución (Fase Final)",
    tipologia: "Torre 2 + Amenidades #300",
    descripcion: "Torre 2 y áreas de amenidades #300 (84,5% avance). Saldo pendiente actualizado de $761,0M distribuido en 2 meses (nov-26 y dic-26) hasta fecha pactada."
  },
  {
    id: "300_corp",
    nombre: "#300 - CORPORATIVO",
    tipo: "Propio",
    avance_pct: 82.8,
    saldo_presupuesto: 841287451,
    presupuesto_total: 4891206110.47,
    ejecutado: 4049918659.47,
    m2_totales: 3660,
    fecha_inicio: "2024-12",
    fecha_fin: "2026-12",
    fecha_inicio_label: "dic-24",
    fecha_fin_label: "dic-26",
    duracion_meses: 2, // 2 meses restantes (nov-26 y dic-26) para entrega pactada dic-26
    duracion_historica_total: 24,
    meses_restantes: 2,
    color: "#EC4899", // Rosa fucsia
    estado: "En Ejecución (Fase Final)",
    tipologia: "Edificio Corporativo / Oficinas #300",
    descripcion: "Edificio de oficinas corporativas #300 (82,8% avance). Saldo pendiente actualizado de $841,3M distribuido en 2 meses (nov-26 y dic-26) hasta fecha pactada."
  },
  {
    id: "300_infra",
    nombre: "#300 - INFRA",
    tipo: "Propio",
    avance_pct: 72.6,
    saldo_presupuesto: 823590676,
    presupuesto_total: 3005805386.86,
    ejecutado: 2182214710.86,
    m2_totales: 18877,
    fecha_inicio: "2024-12",
    fecha_fin: "2026-12",
    fecha_inicio_label: "dic-24",
    fecha_fin_label: "dic-26",
    duracion_meses: 2, // 2 meses restantes (nov-26 y dic-26) para cierre complejo #300
    duracion_historica_total: 24,
    meses_restantes: 2,
    color: "#8B5CF6", // Violeta
    estado: "En Ejecución (Infraestructura)",
    tipologia: "Infraestructura General Complejo #300",
    descripcion: "Obras de infraestructura común del complejo #300 (72,6% avance). Saldo pendiente actualizado de $823,6M distribuido en 2 meses (nov-26 y dic-26) hasta dic-26."
  },
  {
    id: "torre_green",
    nombre: "TORRE GREEN",
    tipo: "Propio",
    avance_pct: 0.8,
    saldo_presupuesto: 3451564414,
    presupuesto_total: 3479399610.89,
    ejecutado: 27835196.89,
    m2_totales: 2699,
    fecha_inicio: "2026-07",
    fecha_fin: "2028-11",
    fecha_inicio_label: "jul-26",
    fecha_fin_label: "nov-28",
    duracion_meses: 25, // 25 meses restantes desde nov-26 a nov-28
    duracion_historica_total: 28,
    meses_restantes: 25,
    color: "#10B981", // Esmeralda
    estado: "En Despegue",
    tipologia: "Torre Green Residencial",
    descripcion: "Torre sustentable de alta gama (0,8% avance). Saldo pendiente actualizado de $3.451,6M en 25 meses restantes (curva S) hasta entrega pactada en noviembre 2028."
  },
  {
    id: "mas_duo",
    nombre: "+DUO",
    tipo: "Socios",
    avance_pct: 0,
    saldo_presupuesto: 8733237344,
    presupuesto_total: 8733237344,
    ejecutado: 0.00,
    m2_totales: 7388,
    fecha_inicio: "2026-12",
    fecha_fin: "2029-05",
    fecha_inicio_label: "dic-26",
    fecha_fin_label: "may-29",
    duracion_meses: 31, // 31 meses de horizonte restante (nov-26 a may-29)
    duracion_historica_total: 30,
    meses_restantes: 31,
    color: "#06B6D4", // Cyan
    estado: "Programada",
    tipologia: "Ampliación Complejo +DUO (Socios)",
    descripcion: "Ampliación del proyecto +DUO bajo modalidad Socios. Saldo pendiente actualizado de $8.733,2M en curva S hasta entrega pactada en mayo 2029."
  },
  {
    id: "auria",
    nombre: "AURIA",
    tipo: "Propio",
    avance_pct: 0,
    saldo_presupuesto: 6503463104,
    presupuesto_total: 6503463104,
    ejecutado: 0.00,
    m2_totales: 5461,
    fecha_inicio: "2027-06",
    fecha_fin: "2029-11",
    fecha_inicio_label: "jun-27",
    fecha_fin_label: "nov-29",
    duracion_meses: 29, // 29 meses de obra física programada (jun-27 a nov-29)
    duracion_historica_total: 30,
    meses_restantes: 37, // 37 meses de horizonte hasta entrega nov-29
    color: "#EAB308", // Amarillo dorado
    estado: "Programada",
    tipologia: "Edificio Residencial & Comercial Auria",
    descripcion: "Emprendimiento Auria (ex Marcos Paz 82). Saldo pendiente actualizado de $6.503,5M distribuido en curva S entre junio 2027 y noviembre 2029."
  }
];

// LISTADO DE MESES DEL HORIZONTE COMPLETO (2024-12 A 2029-11: 60 MESES)
export const MESES_HORIZONTE_OBRAS = [
  // 2024
  "2024-12",
  // 2025
  "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
  "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12",
  // 2026
  "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06",
  "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12",
  // 2027
  "2027-01", "2027-02", "2027-03", "2027-04", "2027-05", "2027-06",
  "2027-07", "2027-08", "2027-09", "2027-10", "2027-11", "2027-12",
  // 2028
  "2028-01", "2028-02", "2028-03", "2028-04", "2028-05", "2028-06",
  "2028-07", "2028-08", "2028-09", "2028-10", "2028-11", "2028-12",
  // 2029
  "2029-01", "2029-02", "2029-03", "2029-04", "2029-05", "2029-06",
  "2029-07", "2029-08", "2029-09", "2029-10", "2029-11"
];

// MATRIZ MENSUAL COMPLETA CON DESEMBOLSOS RECALCULADOS DESDE CORTE NOV-2026 SOBRE SALDOS PENDIENTES ACTUALIZADOS
export const CURVAS_MENSUALES_OBRAS = {
  duo: {
    "2024-12": 81959122,
    "2025-01": 92499807,
    "2025-02": 115726873,
    "2025-03": 143354697,
    "2025-04": 175411949,
    "2025-05": 211449122,
    "2025-06": 250349167,
    "2025-07": 290189317,
    "2025-08": 328239774,
    "2025-09": 361185188,
    "2025-10": 385603761,
    "2025-11": 398633052,
    "2025-12": 398633052,
    "2026-01": 385603761,
    "2026-02": 361185188,
    "2026-03": 328239774,
    "2026-04": 290189317,
    "2026-05": 250349167,
    "2026-06": 211449122,
    "2026-07": 175411949,
    "2026-08": 143354697,
    "2026-09": 115726873,
    "2026-10": 92499807,
    "2026-11": 840880705, // Nuevo saldo pendiente ($840.880.705) en 1 mes restante (entrega pactada nov-26)
    "2026-12": 0
  },
  "300_t2_am": {
    "2024-12": 26561767,
    "2025-01": 29824880,
    "2025-02": 36989936,
    "2025-03": 45467704,
    "2025-04": 55278791,
    "2025-05": 66319152,
    "2025-06": 78309333,
    "2025-07": 90753320,
    "2025-08": 102926993,
    "2025-09": 113918280,
    "2025-10": 122732795,
    "2025-11": 128457210,
    "2025-12": 130443630,
    "2026-01": 128457210,
    "2026-02": 122732795,
    "2026-03": 113918280,
    "2026-04": 102926993,
    "2026-05": 90753320,
    "2026-06": 78309333,
    "2026-07": 66319152,
    "2026-08": 55278791,
    "2026-09": 45467704,
    "2026-10": 36989936,
    "2026-11": 380495813, // Nuevo saldo $760.991.625 / 2 meses restantes
    "2026-12": 380495812  // Fin de obra pactado dic-26
  },
  "300_corp": {
    "2024-12": 30008298,
    "2025-01": 33694817,
    "2025-02": 41789578,
    "2025-03": 51367382,
    "2025-04": 62451509,
    "2025-05": 74924417,
    "2025-06": 88470387,
    "2025-07": 102529048,
    "2025-08": 116282320,
    "2025-09": 128699785,
    "2025-10": 138658031,
    "2025-11": 145125219,
    "2025-12": 147369388,
    "2026-01": 145125219,
    "2026-02": 138658031,
    "2026-03": 128699785,
    "2026-04": 116282320,
    "2026-05": 102529048,
    "2026-06": 88470387,
    "2026-07": 74924417,
    "2026-08": 62451509,
    "2026-09": 51367382,
    "2026-10": 41789578,
    "2026-11": 420643726, // Nuevo saldo $841.287.451 / 2 meses restantes
    "2026-12": 420643725  // Fin de obra pactado dic-26
  },
  "300_infra": {
    "2026-11": 411795338, // Nuevo saldo $823.590.676 / 2 meses restantes
    "2026-12": 411795338  // Cierre complejo #300 dic-26
  },
  torre_green: {
    "2026-07": 37948729,
    "2026-08": 41901366,
    "2026-09": 50476567,
    "2026-10": 60433585,
    // Desembolsos recalculados (2026-11 a 2028-11) = exacto $3.451.564.414
    "2026-11": 80886572,
    "2026-12": 95296728,
    "2027-01": 111127428,
    "2027-02": 128049121,
    "2027-03": 145535003,
    "2027-04": 162852752,
    "2027-05": 179090331,
    "2027-06": 193225126,
    "2027-07": 204235997,
    "2027-08": 211243569,
    "2027-09": 213650119,
    "2027-10": 211243569,
    "2027-11": 204235997,
    "2027-12": 193225126,
    "2028-01": 179090331,
    "2028-02": 162852752,
    "2028-03": 145535003,
    "2028-04": 128049121,
    "2028-05": 111127428,
    "2028-06": 95296728,
    "2028-07": 80886572,
    "2028-08": 68058672,
    "2028-09": 56845348,
    "2028-10": 47188186,
    "2028-11": 42736835
  },
  mas_duo: {
    // Desembolsos recalculados (2026-12 a 2029-05) = exacto $8.733.237.344
    "2026-12": 97997441,
    "2027-01": 107829997,
    "2027-02": 129106988,
    "2027-03": 153709869,
    "2027-04": 181773709,
    "2027-05": 213259956,
    "2027-06": 247882348,
    "2027-07": 285031259,
    "2027-08": 323711405,
    "2027-09": 362513836,
    "2027-10": 399645980,
    "2027-11": 433039441,
    "2027-12": 460541317,
    "2028-01": 480171651,
    "2028-02": 490403471,
    "2028-03": 490403472,
    "2028-04": 480171651,
    "2028-05": 460541317,
    "2028-06": 433039441,
    "2028-07": 399645980,
    "2028-08": 362513836,
    "2028-09": 323711405,
    "2028-10": 285031259,
    "2028-11": 247882348,
    "2028-12": 213259956,
    "2029-01": 181773709,
    "2029-02": 153709869,
    "2029-03": 129106988,
    "2029-04": 107829997,
    "2029-05": 97997448
  },
  auria: {
    // Desembolsos recalculados (2027-06 a 2029-11) = exacto $6.503.463.104
    "2027-06": 72976688,
    "2027-07": 80298792,
    "2027-08": 96143332,
    "2027-09": 114464594,
    "2027-10": 135363160,
    "2027-11": 158810325,
    "2027-12": 184592911,
    "2028-01": 212256944,
    "2028-02": 241061258,
    "2028-03": 269956634,
    "2028-04": 297608181,
    "2028-05": 322475608,
    "2028-06": 342955693,
    "2028-07": 357574001,
    "2028-08": 365193432,
    "2028-09": 365193428,
    "2028-10": 357574001,
    "2028-11": 342955693,
    "2028-12": 322475608,
    "2029-01": 297608181,
    "2029-02": 269956634,
    "2029-03": 241061258,
    "2029-04": 212256944,
    "2029-05": 184592911,
    "2029-06": 158810325,
    "2029-07": 135363160,
    "2029-08": 114464594,
    "2029-09": 96143332,
    "2029-10": 80298792,
    "2029-11": 72976690
  }
};

// Alias de retrocompatibilidad
CURVAS_MENSUALES_OBRAS["marcos_paz"] = CURVAS_MENSUALES_OBRAS["auria"];

export const MESES_HORIZONTE = MESES_HORIZONTE_OBRAS;

export const RUBROS_OBRA_ESTANDAR = [
  { nombre: "Estructura de Hormigón & Fundaciones", pct: 30, color: "#3B82F6" },
  { nombre: "Albañilería & Cerramientos", pct: 20, color: "#6366F1" },
  { nombre: "Instalaciones Sanitarias, Gas e Incendio", pct: 15, color: "#10B981" },
  { nombre: "Instalación Eléctrica & Conectividad", pct: 12, color: "#F59E0B" },
  { nombre: "Terminaciones, Carpinterías & Pintura", pct: 17, color: "#EC4899" },
  { nombre: "Ascensores & Equipamiento Especial", pct: 6, color: "#8B5CF6" }
];

// Generador de hitos de obra según fechas
const generarHitosObra = (fechaInicio, fechaFin, nombreObra) => {
  return [
    { mes: fechaInicio, titulo: "Inicio / Despliegue de Obra", desc: `Apertura de frentes y fundaciones de ${nombreObra}`, pct: 10 },
    { mes: fechaFin, titulo: "Fin de Obra & Posesión", desc: `Finalización de terminaciones y entrega`, pct: 100 }
  ];
};

// Generador de proyectos con sus costos integrados
export const getProyectosObrasCompletos = () => {
  return OBRAS_DATA_SUMMARY.map(obra => {
    return {
      ...obra,
      tag: obra.estado,
      categoria: "obra",
      fecha_entrega: obra.fecha_fin,
      m2_totales: obra.m2_totales || Math.round(obra.presupuesto_total / 1200000),
      unidades_totales: Math.round(obra.presupuesto_total / 85000000) || 1,
      hitos: generarHitosObra(obra.fecha_inicio, obra.fecha_fin, obra.nombre),
      rubros: RUBROS_OBRA_ESTANDAR,
      costos_mensuales: CURVAS_MENSUALES_OBRAS[obra.id] || CURVAS_MENSUALES_OBRAS[obra.id === "auria" ? "marcos_paz" : obra.id] || {}
    };
  });
};

export const PROYECTOS_INICIALES = getProyectosObrasCompletos();

export const NOMBRES_MESES = {
  "01": "Enero", "02": "Febrero", "03": "Marzo", "04": "Abril",
  "05": "Mayo", "06": "Junio", "07": "Julio", "08": "Agosto",
  "09": "Septiembre", "10": "Octubre", "11": "Noviembre", "12": "Diciembre"
};

export const formatearMes = (mesKey) => {
  if (!mesKey) return "";
  const [anio, mes] = mesKey.split("-");
  const mesNombre = NOMBRES_MESES[mes] || mes;
  return `${mesNombre.slice(0, 3)} ${anio}`;
};
