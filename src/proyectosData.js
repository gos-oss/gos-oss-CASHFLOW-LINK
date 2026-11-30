// MODELO DE DATOS DE OBRAS Y CURVAS DE EJECUCIÓN - LINK INVERSIONES
// Cartera Oficial de Proyectos (7 obras): DUO, #300 - T2 + AM, #300 - CORPORATIVO, #300 - INFRA, TORRE GREEN, +DUO y AURIA.

export const OBRAS_DATA_SUMMARY = [
  {
    id: "duo",
    nombre: "DUO",
    tipo: "Propio",
    avance_pct: 80,
    saldo_presupuesto: 1226223969,
    presupuesto_total: 6003554507.96,
    ejecutado: 4777330538.96,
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
    descripcion: "Edificio residencial en fase final de terminaciones y posesión. Saldo pendiente actualizado de $1.226,2M en 1 mes restante hasta entrega pactada (nov-26)."
  },
  {
    id: "300_t2_am",
    nombre: "#300 - T2 + AM",
    tipo: "Propio",
    avance_pct: 42,
    saldo_presupuesto: 1104440769,
    presupuesto_total: 1898134359.97,
    ejecutado: 793693590.97,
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
    descripcion: "Torre 2 y áreas de amenidades #300. Saldo pendiente de $1.104,4M distribuido en 2 meses (nov-26 y dic-26) hasta fecha pactada."
  },
  {
    id: "300_corp",
    nombre: "#300 - CORPORATIVO",
    tipo: "Propio",
    avance_pct: 47,
    saldo_presupuesto: 1158584321,
    presupuesto_total: 2180205566.25,
    ejecutado: 1021621245.25,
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
    descripcion: "Edificio de oficinas corporativas #300. Saldo pendiente de $1.158,6M distribuido en 2 meses (nov-26 y dic-26) hasta fecha pactada."
  },
  {
    id: "300_infra",
    nombre: "#300 - INFRA",
    tipo: "Propio",
    avance_pct: 0,
    saldo_presupuesto: 794603972,
    presupuesto_total: 794603972,
    ejecutado: 0,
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
    descripcion: "Obras de infraestructura común del complejo #300. Saldo pendiente de $794,6M distribuido en 2 meses (nov-26 y dic-26) hasta dic-26."
  },
  {
    id: "torre_green",
    nombre: "TORRE GREEN",
    tipo: "Propio",
    avance_pct: 1,
    saldo_presupuesto: 3231098229,
    presupuesto_total: 3262703981.45,
    ejecutado: 31605752.45,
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
    descripcion: "Torre sustentable de alta gama. Saldo pendiente de $3.231,1M en 25 meses restantes (curva S) hasta entrega pactada en noviembre 2028."
  },
  {
    id: "mas_duo",
    nombre: "+DUO",
    tipo: "Socios",
    avance_pct: 0,
    saldo_presupuesto: 8454372955,
    presupuesto_total: 8454372955,
    ejecutado: 0.00,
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
    descripcion: "Ampliación del proyecto +DUO bajo modalidad Socios. Saldo actualizado de $8.454,4M en curva S hasta entrega pactada en mayo 2029."
  },
  {
    id: "auria",
    nombre: "AURIA",
    tipo: "Propio",
    avance_pct: 0,
    saldo_presupuesto: 6249185365,
    presupuesto_total: 6249185365,
    ejecutado: 0.00,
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
    descripcion: "Emprendimiento Auria (ex Marcos Paz 82). Saldo actualizado de $6.249,2M distribuido en curva S entre junio 2027 y noviembre 2029."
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
    "2026-11": 1226223969, // Nuevo saldo pendiente ($1.226.223.969) en 1 mes restante (entrega pactada nov-26)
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
    "2026-11": 552220385, // Nuevo saldo $1.104.440.769 / 2 meses restantes
    "2026-12": 552220384  // Fin de obra pactado dic-26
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
    "2026-11": 579292161, // Nuevo saldo $1.158.584.321 / 2 meses restantes
    "2026-12": 579292160  // Fin de obra pactado dic-26
  },
  "300_infra": {
    "2026-11": 397301986, // Nuevo saldo $794.603.972 / 2 meses restantes
    "2026-12": 397301986  // Cierre complejo #300 dic-26
  },
  torre_green: {
    "2026-07": 37948729,
    "2026-08": 41901366,
    "2026-09": 50476567,
    "2026-10": 60433585,
    // Desembolsos recalculados (2026-11 a 2028-11) = exacto $3.231.098.229
    "2026-11": 75720001,
    "2026-12": 89209718,
    "2027-01": 104029244,
    "2027-02": 119870076,
    "2027-03": 136239060,
    "2027-04": 152450650,
    "2027-05": 167651065,
    "2027-06": 180883011,
    "2027-07": 191190570,
    "2027-08": 197750539,
    "2027-09": 200003372,
    "2027-10": 197750539,
    "2027-11": 191190570,
    "2027-12": 180883011,
    "2028-01": 167651065,
    "2028-02": 152450650,
    "2028-03": 136239060,
    "2028-04": 119870076,
    "2028-05": 104029244,
    "2028-06": 89209718,
    "2028-07": 75720001,
    "2028-08": 63711473,
    "2028-09": 53214392,
    "2028-10": 44174075,
    "2028-11": 40007049
  },
  mas_duo: {
    // Desembolsos recalculados (2026-12 a 2029-05) = exacto $8.454.372.955
    "2026-12": 94868247,
    "2027-01": 104386836,
    "2027-02": 124984423,
    "2027-03": 148801700,
    "2027-04": 175969422,
    "2027-05": 206450270,
    "2027-06": 239967121,
    "2027-07": 275929815,
    "2027-08": 313374851,
    "2027-09": 350938266,
    "2027-10": 386884729,
    "2027-11": 419211891,
    "2027-12": 445835594,
    "2028-01": 464839104,
    "2028-02": 474744208,
    "2028-03": 474744209,
    "2028-04": 464839104,
    "2028-05": 445835594,
    "2028-06": 419211891,
    "2028-07": 386884729,
    "2028-08": 350938266,
    "2028-09": 313374851,
    "2028-10": 275929815,
    "2028-11": 239967121,
    "2028-12": 206450270,
    "2029-01": 175969422,
    "2029-02": 148801700,
    "2029-03": 124984423,
    "2029-04": 104386836,
    "2029-05": 94868247
  },
  auria: {
    // Desembolsos recalculados (2027-06 a 2029-11) = exacto $6.249.185.365
    "2027-06": 70123386,
    "2027-07": 77159204,
    "2027-08": 92384241,
    "2027-09": 109989163,
    "2027-10": 130070620,
    "2027-11": 152601029,
    "2027-12": 177375546,
    "2028-01": 203957948,
    "2028-02": 231636047,
    "2028-03": 259401648,
    "2028-04": 285972052,
    "2028-05": 309867192,
    "2028-06": 329546530,
    "2028-07": 343593279,
    "2028-08": 350914799,
    "2028-09": 350914796,
    "2028-10": 343593279,
    "2028-11": 329546530,
    "2028-12": 309867192,
    "2029-01": 285972052,
    "2029-02": 259401648,
    "2029-03": 231636047,
    "2029-04": 203957948,
    "2029-05": 177375546,
    "2029-06": 152601029,
    "2029-07": 130070620,
    "2029-08": 109989163,
    "2029-09": 92384241,
    "2029-10": 77159204,
    "2029-11": 70123386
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
      m2_totales: Math.round(obra.presupuesto_total / 1200000), // m2 estimados según presupuesto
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
