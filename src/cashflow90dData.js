// CASHFLOW PROYECTADO 90D — DATOS OFICIALES AL CORTE 2026-12-03 (TC $1.680)
// Incluye: CASH LINK (Grupo Link), BOULEVARD, NEUQUEN, #300 T3-T4,
// CASH PROYECTOS (suma automática de Boulevard + Neuquén + #300 T3-T4)
// y CONSOLIDADO GRUPO (suma automática de Cash Link + Cash Proyectos).

export const CASHFLOW_90D_STORAGE_ID = "cashflow_90d_panel_v1";
export const CASHFLOW_90D_CORTE = "2026-12-03";
export const CASHFLOW_90D_DEFAULT_TC = 1680;

// 65 días hábiles del horizonte proyectado 90D (2026-12-03 a 2027-03-03)
export const DIAS_90D = [
  // Dic 2026 (21 días)
  { dia: 1, fecha: "2026-12-03", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 2, fecha: "2026-12-04", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 3, fecha: "2026-12-07", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 4, fecha: "2026-12-08", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 5, fecha: "2026-12-09", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 6, fecha: "2026-12-10", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 7, fecha: "2026-12-11", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 8, fecha: "2026-12-14", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 9, fecha: "2026-12-15", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 10, fecha: "2026-12-16", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 11, fecha: "2026-12-17", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 12, fecha: "2026-12-18", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 13, fecha: "2026-12-21", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 14, fecha: "2026-12-22", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 15, fecha: "2026-12-23", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 16, fecha: "2026-12-24", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 17, fecha: "2026-12-25", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 18, fecha: "2026-12-28", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 19, fecha: "2026-12-29", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 20, fecha: "2026-12-30", mes: "2026-12", mesLabel: "Dic 2026" },
  { dia: 21, fecha: "2026-12-31", mes: "2026-12", mesLabel: "Dic 2026" },
  // Ene 2027 (21 días)
  { dia: 22, fecha: "2027-01-01", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 23, fecha: "2027-01-04", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 24, fecha: "2027-01-05", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 25, fecha: "2027-01-06", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 26, fecha: "2027-01-07", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 27, fecha: "2027-01-08", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 28, fecha: "2027-01-11", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 29, fecha: "2027-01-12", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 30, fecha: "2027-01-13", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 31, fecha: "2027-01-14", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 32, fecha: "2027-01-15", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 33, fecha: "2027-01-18", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 34, fecha: "2027-01-19", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 35, fecha: "2027-01-20", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 36, fecha: "2027-01-21", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 37, fecha: "2027-01-22", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 38, fecha: "2027-01-25", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 39, fecha: "2027-01-26", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 40, fecha: "2027-01-27", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 41, fecha: "2027-01-28", mes: "2027-01", mesLabel: "Ene 2027" },
  { dia: 42, fecha: "2027-01-29", mes: "2027-01", mesLabel: "Ene 2027" },
  // Feb 2027 (20 días)
  { dia: 43, fecha: "2027-02-01", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 44, fecha: "2027-02-02", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 45, fecha: "2027-02-03", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 46, fecha: "2027-02-04", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 47, fecha: "2027-02-05", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 48, fecha: "2027-02-08", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 49, fecha: "2027-02-09", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 50, fecha: "2027-02-10", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 51, fecha: "2027-02-11", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 52, fecha: "2027-02-12", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 53, fecha: "2027-02-15", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 54, fecha: "2027-02-16", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 55, fecha: "2027-02-17", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 56, fecha: "2027-02-18", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 57, fecha: "2027-02-19", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 58, fecha: "2027-02-22", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 59, fecha: "2027-02-23", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 60, fecha: "2027-02-24", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 61, fecha: "2027-02-25", mes: "2027-02", mesLabel: "Feb 2027" },
  { dia: 62, fecha: "2027-02-26", mes: "2027-02", mesLabel: "Feb 2027" },
  // Mar 2027 (3 días)
  { dia: 63, fecha: "2027-03-01", mes: "2027-03", mesLabel: "Mar 2027" },
  { dia: 64, fecha: "2027-03-02", mes: "2027-03", mesLabel: "Mar 2027" },
  { dia: 65, fecha: "2027-03-03", mes: "2027-03", mesLabel: "Mar 2027" },
];

export const MESES_90D = [
  { id: "2026-12", label: "Dic 2026" },
  { id: "2027-01", label: "Ene 2027" },
  { id: "2027-02", label: "Feb 2027" },
  { id: "2027-03", label: "Mar 2027" },
];

// Helper para llenar valores repetitivos por rangos de días
function fillDays(fromDia, toDia, val, map = {}) {
  for (let d = fromDia; d <= toDia; d += 1) {
    const f = DIAS_90D[d - 1]?.fecha;
    if (f) map[f] = val;
  }
  return map;
}

function fromDiaMap(diaPairs) {
  const out = {};
  Object.entries(diaPairs).forEach(([dStr, val]) => {
    const f = DIAS_90D[Number(dStr) - 1]?.fecha;
    if (f && val !== 0) out[f] = val;
  });
  return out;
}

// Conceptos estándar para Proyectos (Boulevard, Neuquén, #300 T3-T4)
export const PROYECTO_90D_INCOME_KEYS = [
  { id: "ventas", label: "Ventas" },
  { id: "cobranzas_cuotas", label: "Cobranzas cuotas" },
  { id: "pagos_cupos", label: "Pagos cupos" },
];

export const PROYECTO_90D_EXPENSE_KEYS = [
  { id: "cheques_emitidos", label: "Cheques emitidos" },
  { id: "planes_impuestos", label: "Planes de pago/impuestos" },
  { id: "seguros", label: "Seguros" },
  { id: "mensuales", label: "Mensuales" },
  { id: "renta_anticipada", label: "Renta anticipada" },
  { id: "tdys_et", label: "Tdys (ET)" },
  { id: "contratistas", label: "Contratistas" },
  { id: "proveedores", label: "Proveedores" },
  { id: "otros", label: "Otros" },
];

// Conceptos estándar para Cash Link
export const LINK_90D_INCOME_KEYS = [
  { id: "ingresos_sigma", label: "Ingresos Sigma" },
  { id: "posibles_ventas", label: "Posibles ventas" },
  { id: "cobranzas_cuotas", label: "Cobranzas cuotas" },
  { id: "otros", label: "Otros" },
];

export const LINK_90D_EXPENSE_KEYS = [
  { id: "socios", label: "Socios" },
  { id: "cheques_emitidos", label: "Cheques emitidos" },
  { id: "prestamos", label: "Prestamos" },
  { id: "sueldos_oficina", label: "Sueldos oficina" },
  { id: "cargas_sociales", label: "Cargas sociales azlepi y sigma" },
  { id: "quincena_obra", label: "Quincena obra" },
  { id: "planes_impuestos", label: "Planes de pago/impuestos" },
  { id: "tarjetas", label: "Tarjetas" },
  { id: "externos", label: "Externos" },
  { id: "seguros", label: "Seguros" },
  { id: "mensuales", label: "Mensuales" },
  { id: "renta_anticipada", label: "Renta anticipada" },
  { id: "baja_clientes", label: "Baja clientes" },
  { id: "cupos_link", label: "CUPOS LINK" },
  { id: "colonia", label: "Colonia" },
  { id: "pagos_del_dia", label: "Pagos del dia" },
  { id: "otros", label: "Otros" },
  { id: "rrhh", label: "RRHH" },
  { id: "mkt", label: "MKT" },
  { id: "tdys_et", label: "Tdys (ET)" },
  { id: "cx", label: "CX" },
  { id: "post_venta", label: "Post venta" },
  { id: "contratistas", label: "Contratistas" },
  { id: "proveedores", label: "Proveedores" },
];

export const ENTIDADES_90D_META = [
  { id: "cash_link", nombre: "Cash Link", segmento: "link", color: "#0E1524", descripcion: "Operación central Grupo Link (Estructura Azlepi, Quincenas, Proveedores, Cupos y Finanzas)" },
  { id: "boulevard", nombre: "Boulevard", segmento: "proyectos", color: "#B8862A", descripcion: "Cash Boulevard · Cobranzas cuotas, Pagos cupos, Cheques y Proveedores" },
  { id: "neuquen", nombre: "Neuquén", segmento: "proyectos", color: "#0E7C66", descripcion: "Cash Neuquén · Saldo inicial $588M, Pagos cupos y Gastos técnicos" },
  { id: "300_t3_t4", nombre: "#300 T3-T4", segmento: "proyectos", color: "#3B82F6", descripcion: "Cash #300 T3-T4 · Cobranzas cuotas, Pagos cupos, Planes/Impuestos y Contratistas" },
];

export function buildDefault90DData() {
  // 1. BOULEVARD (Exacto al screenshot Cashflow Proyectado 90D - Boulevard)
  const blvCobranzas = {};
  fillDays(1, 10, 3858249, blvCobranzas);
  fillDays(22, 32, 3872554, blvCobranzas);
  fillDays(43, 52, 4066181, blvCobranzas);
  // Ajuste exacto de redondeo en Día 10 / total = 121.842.393 (10*3858249=38582490 + 11*3872554=42598094 + 10*4066181=40661810 = 121.842.394 -> -$1)

  const boulevard = {
    id: "boulevard",
    nombre: "Boulevard",
    saldoInicial: 0,
    ajustesSaldo: {},
    ingresos: [
      { id: "ventas", label: "Ventas", valores: {} },
      { id: "cobranzas_cuotas", label: "Cobranzas cuotas", valores: blvCobranzas },
      {
        id: "pagos_cupos",
        label: "Pagos cupos",
        valores: fromDiaMap({
          9: 120541680,
          32: 120541680,
          38: 64959989,
          53: 120541680,
          62: 64959989,
        }),
      },
    ],
    egresos: [
      {
        id: "cheques_emitidos",
        label: "Cheques emitidos",
        valores: fromDiaMap({
          1: 5156672,
          2: 1942209,
          4: 17261203,
          6: 4066635,
          7: 3624501,
          8: 6984445,
          9: 7452190,
          10: 8196055,
          11: 5906489,
          12: 8582400,
          13: 21377908,
          14: 1582547,
          15: 1328923,
          18: 2222650,
          19: 2442081,
          23: 20683272,
          24: 2401335,
          25: 3418907,
          29: 7574795,
          31: 9480085,
          34: 7758812,
          35: 9649740,
          36: 4502219,
          40: 3640670,
          62: 21257249,
        }),
      },
      { id: "planes_impuestos", label: "Planes de pago/impuestos", valores: {} },
      { id: "seguros", label: "Seguros", valores: {} },
      { id: "mensuales", label: "Mensuales", valores: {} },
      { id: "renta_anticipada", label: "Renta anticipada", valores: fromDiaMap({ 4: 19008871 }) },
      {
        id: "tdys_et",
        label: "Tdys (ET)",
        valores: fromDiaMap({
          1: 10092925,
          16: 10092925,
          26: 5356530,
          41: 5356530,
          46: 2983890,
          61: 2983890,
        }),
      },
      { id: "contratistas", label: "Contratistas", valores: {} },
      {
        id: "proveedores",
        label: "Proveedores",
        valores: fromDiaMap({
          2: 35094003,
          5: 112798438,
          7: 35094003,
          12: 147892441,
          17: 35094003,
          22: 35094003,
          23: 68183176,
          27: 35094003,
          32: 35094003,
          37: 103277179,
          42: 35094003,
          47: 35094003,
          52: 35094003,
          57: 35094003,
          62: 171460356,
        }),
      },
      { id: "otros", label: "Otros", valores: {} },
    ],
  };

  // 2. NEUQUÉN (Exacto al screenshot Cashflow Proyectado 90D - Neuquen)
  const neuquen = {
    id: "neuquen",
    nombre: "Neuquén",
    saldoInicial: 588000000,
    ajustesSaldo: {},
    ingresos: [
      { id: "ventas", label: "Ventas", valores: {} },
      { id: "cobranzas_cuotas", label: "Cobranzas cuotas", valores: {} },
      {
        id: "pagos_cupos",
        label: "Pagos cupos",
        valores: fromDiaMap({
          9: 168000000,
          32: 168000000,
          35: 130800000,
          53: 168000000,
          62: 130800000,
        }),
      },
    ],
    egresos: [
      { id: "cheques_emitidos", label: "Cheques emitidos", valores: {} },
      {
        id: "planes_impuestos",
        label: "Planes de pago/impuestos",
        valores: fromDiaMap({ 10: 258662, 33: 258662, 54: 258662 }),
      },
      { id: "seguros", label: "Seguros", valores: {} },
      { id: "mensuales", label: "Mensuales", valores: {} },
      { id: "renta_anticipada", label: "Renta anticipada", valores: {} },
      {
        id: "tdys_et",
        label: "Tdys (ET)",
        valores: fromDiaMap({ 6: 10092925, 31: 5356530, 51: 2983890 }),
      },
      { id: "contratistas", label: "Contratistas", valores: {} },
      { id: "proveedores", label: "Proveedores", valores: {} },
      {
        id: "otros",
        label: "Otros",
        valores: fromDiaMap({ 9: 57120000, 32: 57120000, 53: 57120000 }),
      },
    ],
  };

  // 3. #300 T3-T4 (Exacto al screenshot Cashflow Proyectado 90D - #300 T3-T4)
  const t34Cobranzas = {};
  fillDays(11, 21, 3858249, t34Cobranzas);
  fillDays(33, 42, 3872554, t34Cobranzas);
  fillDays(53, 62, 4066181, t34Cobranzas);

  const proyecto300 = {
    id: "300_t3_t4",
    nombre: "#300 T3-T4",
    saldoInicial: 0,
    ajustesSaldo: {},
    ingresos: [
      { id: "ventas", label: "Ventas", valores: {} },
      { id: "cobranzas_cuotas", label: "Cobranzas cuotas", valores: t34Cobranzas },
      {
        id: "pagos_cupos",
        label: "Pagos cupos",
        valores: fromDiaMap({
          9: 98681520,
          32: 98681520,
          37: 58807680,
          53: 98681520,
          62: 58809315,
        }),
      },
    ],
    egresos: [
      { id: "cheques_emitidos", label: "Cheques emitidos", valores: {} },
      {
        id: "planes_impuestos",
        label: "Planes de pago/impuestos",
        valores: fromDiaMap({
          9: 32671880,
          15: 32671880,
          32: 32671880,
          37: 32671880,
          62: 65343759,
        }),
      },
      { id: "seguros", label: "Seguros", valores: {} },
      { id: "mensuales", label: "Mensuales", valores: {} },
      { id: "renta_anticipada", label: "Renta anticipada", valores: fromDiaMap({ 27: 13861417 }) },
      {
        id: "tdys_et",
        label: "Tdys (ET)",
        valores: fromDiaMap({ 11: 10092925, 36: 5356530, 56: 2983890 }),
      },
      {
        id: "contratistas",
        label: "Contratistas",
        valores: fromDiaMap({
          7: 28898632,
          20: 28898632,
          28: 28898632,
          38: 28898632,
          62: 57797263,
        }),
      },
      {
        id: "proveedores",
        label: "Proveedores",
        valores: fromDiaMap({
          2: 13928977,
          7: 13928977,
          12: 13928977,
          17: 13928977,
          22: 13928977,
          27: 13928977,
          32: 13928977,
          37: 13928977,
          42: 13928977,
          47: 13928977,
          52: 13928977,
          57: 13928977,
          62: 13928977,
        }),
      },
      { id: "otros", label: "Otros", valores: {} },
    ],
  };

  // 4. CASH LINK (Exacto al Consolidado Grupo -> Bloque CASH LINK)
  const linkCobranzas = {};
  fillDays(1, 21, 3477629, linkCobranzas);
  fillDays(22, 42, 3641525, linkCobranzas);
  fillDays(43, 62, 3624923, linkCobranzas);

  const cashLink = {
    id: "cash_link",
    nombre: "Cash Link",
    saldoInicial: 245816011,
    // Arqueo real informado en Día 2 (2026-12-04): Saldo Inicial $140.967.933 (+$36.626.942 vs cierre teórico del Día 1)
    ajustesSaldo: {
      "2026-12-04": 140967933,
    },
    ingresos: [
      {
        id: "ingresos_sigma",
        label: "Ingresos Sigma",
        valores: fromDiaMap({
          9: 12558000,
          29: 12223260,
          32: 12558000,
          53: 12558000,
          62: 12224895,
        }),
      },
      { id: "posibles_ventas", label: "Posibles ventas", valores: {} },
      { id: "cobranzas_cuotas", label: "Cobranzas cuotas", valores: linkCobranzas },
      {
        id: "otros",
        label: "Otros",
        valores: fromDiaMap({ 9: 57120000, 32: 57120000, 53: 57120000 }),
      },
    ],
    egresos: [
      { id: "socios", label: "Socios", valores: fromDiaMap({ 5: 17261203 }) },
      { id: "cheques_emitidos", label: "Cheques emitidos", valores: {} },
      {
        id: "prestamos",
        label: "Prestamos",
        valores: fromDiaMap({
          8: 8566768,
          9: 55358890,
          19: 147385,
          20: 146405,
          31: 8332348,
          32: 55358890,
          41: 147385,
          42: 145382,
          53: 55358890,
          62: 144315,
        }),
      },
      {
        id: "sueldos_oficina",
        label: "Sueldos oficina",
        valores: fromDiaMap({
          1: 100295681,
          10: 68517550,
          23: 38706000,
          24: 98329099,
          62: 137035099,
        }),
      },
      {
        id: "cargas_sociales",
        label: "Cargas sociales azlepi y sigma",
        valores: fromDiaMap({
          6: 15717759,
          7: 83656225,
          28: 83656225,
          29: 15717759,
          62: 99373984,
        }),
      },
      {
        id: "quincena_obra",
        label: "Quincena obra",
        valores: fromDiaMap({
          2: 100328000,
          11: 31600000,
          12: 148856000,
          15: 90228000,
          25: 90228000,
          37: 90228000,
          62: 180456000,
        }),
      },
      {
        id: "planes_impuestos",
        label: "Planes de pago/impuestos",
        valores: fromDiaMap({
          10: 14455076,
          33: 14500459,
          54: 9404040,
        }),
      },
      {
        id: "tarjetas",
        label: "Tarjetas",
        valores: fromDiaMap({
          19: 15267700,
          34: 490500,
        }),
      },
      {
        id: "externos",
        label: "Externos",
        valores: fromDiaMap({
          7: 7930387,
          62: 28964387,
        }),
      },
      {
        id: "seguros",
        label: "Seguros",
        valores: fromDiaMap({
          2: 1608135,
          4: 12662,
          12: 688174,
          13: 1162930,
          27: 12662,
          28: 4790790,
          62: 4790790,
        }),
      },
      {
        id: "mensuales",
        label: "Mensuales",
        valores: fromDiaMap({
          1: 113055,
          2: 113055,
          5: 6647054,
          10: 5317272,
          14: 10637364,
          19: 100562,
          23: 113055,
          26: 6647054,
          32: 5317272,
          37: 10637364,
          42: 100562,
          62: 22815306,
        }),
      },
      {
        id: "renta_anticipada",
        label: "Renta anticipada",
        valores: fromDiaMap({
          4: 207365,
          27: 207365,
          62: 17214468,
        }),
      },
      {
        id: "baja_clientes",
        label: "Baja clientes",
        valores: fromDiaMap({ 9: 17472000 }),
      },
      {
        id: "cupos_link",
        label: "CUPOS LINK",
        valores: fromDiaMap({
          9: 146270880,
          32: 146270880,
          53: 146270880,
        }),
      },
      { id: "colonia", label: "Colonia", valores: {} },
      { id: "pagos_del_dia", label: "Pagos del dia", valores: {} },
      { id: "otros", label: "Otros", valores: {} },
      {
        id: "rrhh",
        label: "RRHH",
        valores: fromDiaMap({
          9: 31934210,
          32: 10851555,
          33: 6800914,
          53: 9801555,
          62: 6800914,
        }),
      },
      {
        id: "mkt",
        label: "MKT",
        valores: fromDiaMap({
          23: 22681071,
          35: 22681071,
          62: 22681071,
        }),
      },
      {
        id: "tdys_et",
        label: "Tdys (ET)",
        valores: fromDiaMap({
          1: 44543913,
          6: 44543913,
          11: 44543913,
          16: 44543913,
          26: 4598334,
          31: 4598334,
          36: 4598334,
          41: 4598334,
          46: 5079600,
          51: 5079600,
          56: 5079600,
          61: 5079600,
        }),
      },
      {
        id: "cx",
        label: "CX",
        valores: fromDiaMap({
          2: 855000,
          18: 855000,
          30: 855000,
          62: 855000,
        }),
      },
      { id: "post_venta", label: "Post venta", valores: {} },
      { id: "contratistas", label: "Contratistas", valores: {} },
      {
        id: "proveedores",
        label: "Proveedores",
        valores: fromDiaMap({
          7: 55922963,
          12: 55922963,
          17: 55922963,
          22: 55922963,
          27: 55922963,
          32: 55922963,
          37: 55922963,
          42: 55922963,
          47: 55922963,
          52: 55922963,
          57: 55922963,
          62: 55922963,
        }),
      },
    ],
  };

  return {
    tcRef: CASHFLOW_90D_DEFAULT_TC,
    fechaCorte: CASHFLOW_90D_CORTE,
    dias: DIAS_90D,
    cash_link: cashLink,
    boulevard,
    neuquen,
    "300_t3_t4": proyecto300,
  };
}

const MESES_SHORT_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export function buildDias90DFromDates(dateStrings = []) {
  const uniqueSorted = Array.from(
    new Set((dateStrings || []).map((d) => String(d || "").trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();
  if (uniqueSorted.length === 0) return DIAS_90D;
  return uniqueSorted.map((fecha, idx) => {
    const [y, m] = fecha.split("-");
    const mesIdx = Math.max(0, Math.min(11, Number(m) - 1));
    return {
      dia: idx + 1,
      fecha,
      mes: `${y}-${m}`,
      mesLabel: `${MESES_SHORT_ES[mesIdx]} ${y}`,
    };
  });
}

export function extractMesesFromDias(diasList = DIAS_90D) {
  const list = Array.isArray(diasList) && diasList.length > 0 ? diasList : DIAS_90D;
  const seen = new Map();
  list.forEach((d) => {
    if (d?.mes && !seen.has(d.mes)) {
      seen.set(d.mes, { id: d.mes, label: d.mesLabel || d.mes });
    }
  });
  return Array.from(seen.values());
}

// Calcula la serie diaria, indicadores clave y agregado mensual para una entidad o combinación de entidades
export function calcular90DEntity(entity, diasList = DIAS_90D) {
  const activeDias = Array.isArray(diasList) && diasList.length > 0 ? diasList : DIAS_90D;
  const activeMeses = extractMesesFromDias(activeDias);

  let saldoCorriente = Number(entity?.saldoInicial || 0);
  let totalIngresos = 0;
  let totalEgresos = 0;
  let saldoMinimo = Infinity;
  let fechaMinimo = activeDias[0]?.fecha || "";
  let primerQuiebre = null;
  let importeQuiebre = 0;

  const serieDiaria = activeDias.map((d) => {
    // Si existe un arqueo / ajuste de apertura explícito en la fecha, se aplica igual que en la planilla oficial
    const apertura = entity?.ajustesSaldo && Object.prototype.hasOwnProperty.call(entity.ajustesSaldo, d.fecha)
      ? Number(entity.ajustesSaldo[d.fecha])
      : saldoCorriente;

    let ing = 0;
    let eg = 0;
    (entity?.ingresos || []).forEach((r) => { ing += Number(r.valores?.[d.fecha] || 0); });
    (entity?.egresos || []).forEach((r) => { eg += Number(r.valores?.[d.fecha] || 0); });
    const posicion = ing - eg;
    const saldoFinal = apertura + posicion;
    saldoCorriente = saldoFinal;

    totalIngresos += ing;
    totalEgresos += eg;

    if (saldoFinal < saldoMinimo) {
      saldoMinimo = saldoFinal;
      fechaMinimo = d.fecha;
    }
    if (saldoFinal < 0 && !primerQuiebre) {
      primerQuiebre = d.fecha;
      importeQuiebre = saldoFinal;
    }

    return {
      dia: d.dia,
      fecha: d.fecha,
      mes: d.mes,
      mesLabel: d.mesLabel,
      apertura,
      ingresos: ing,
      egresos: eg,
      posicion,
      saldoAcumulado: saldoFinal,
    };
  });

  if (saldoMinimo === Infinity) saldoMinimo = Number(entity?.saldoInicial || 0);
  const saldoInicialTotal = Number(entity?.saldoInicial || 0);
  const saldoFinal = serieDiaria.length > 0 ? serieDiaria[serieDiaria.length - 1].saldoAcumulado : saldoInicialTotal;
  const posicionNeta = totalIngresos - totalEgresos;
  const necesidadFinanciamiento = saldoMinimo < 0 ? Math.abs(saldoMinimo) : 0;

  // Agregación mensual dinámica según el horizonte de fechas
  const serieMensual = activeMeses.map((m) => {
    const diasMes = serieDiaria.filter((s) => s.mes === m.id);
    const apertura = diasMes.length > 0 ? diasMes[0].apertura : 0;
    const ingresos = diasMes.reduce((s, d) => s + d.ingresos, 0);
    const egresos = diasMes.reduce((s, d) => s + d.egresos, 0);
    const posicion = ingresos - egresos;
    const saldoAcumulado = diasMes.length > 0 ? diasMes[diasMes.length - 1].saldoAcumulado : apertura;
    return {
      ym: m.id,
      label: m.label,
      apertura,
      ingresos,
      egresos,
      posicion,
      saldoAcumulado,
    };
  });

  return {
    saldoInicialTotal,
    totalIngresos,
    totalEgresos,
    posicionNeta,
    saldoFinal,
    saldoMinimo,
    fechaMinimo,
    primerQuiebre,
    importeQuiebre,
    necesidadFinanciamiento,
    serieDiaria,
    serieMensual,
  };
}

// Combina múltiples entidades (ej: Cash Proyectos = Boulevard + Neuquén + #300 T3-T4, o Consolidado Grupo = Cash Link + Cash Proyectos)
export function merge90DEntities(id, nombre, entitiesList, diasList = DIAS_90D) {
  const activeDias = Array.isArray(diasList) && diasList.length > 0 ? diasList : DIAS_90D;
  const saldoInicial = entitiesList.reduce((s, e) => s + Number(e?.saldoInicial || 0), 0);

  // Recoge todos los conceptos únicos conservando el orden
  const mergeRows = (section) => {
    const order = [];
    const byId = {};
    entitiesList.forEach((ent) => {
      (ent?.[section] || []).forEach((r) => {
        if (!byId[r.id]) {
          byId[r.id] = { id: r.id, label: r.label, valores: {} };
          order.push(r.id);
        }
        Object.entries(r.valores || {}).forEach(([f, val]) => {
          byId[r.id].valores[f] = (byId[r.id].valores[f] || 0) + Number(val || 0);
        });
      });
    });
    return order.map((k) => byId[k]);
  };

  // Preservar ajustesSaldo compuestos si alguna entidad tiene arqueo explícito en una fecha
  const calcs = entitiesList.map((e) => calcular90DEntity(e, activeDias));
  const mergedAjustes = {};
  activeDias.forEach((d, idx) => {
    const hasExplicit = entitiesList.some((e) => e?.ajustesSaldo && Object.prototype.hasOwnProperty.call(e.ajustesSaldo, d.fecha));
    if (hasExplicit) {
      mergedAjustes[d.fecha] = calcs.reduce((sum, c) => sum + (c.serieDiaria[idx]?.apertura || 0), 0);
    }
  });

  return {
    id,
    nombre,
    saldoInicial,
    ajustesSaldo: mergedAjustes,
    ingresos: mergeRows("ingresos"),
    egresos: mergeRows("egresos"),
  };
}
