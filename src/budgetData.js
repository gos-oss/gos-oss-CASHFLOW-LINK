// CATÁLOGOS BASE PARA 2026 (HISTÓRICO)
export const PLAN_INCOME_CATS_2026 = [
  { key: "custom_cuotas-mensuales", label: "Cobranzas CC Clientes", sublabel: "Cobro planes históricos", type: "clientes" },
  { key: "custom_ventas-cdo", label: "Ventas Estimadas", sublabel: "Ventas nuevas presupuestadas", type: "ventas" },
  { key: "custom_cupos-socios", label: "Cupos Socios", sublabel: "Aportes societarios externos", type: "socios" },
  { key: "custom_pesa", label: "PESA", sublabel: "Fondos PESA", type: "otros" },
  { key: "custom_aportes", label: "Aportes", sublabel: "Aportes extraordinarios", type: "otros" }
];

// CATÁLOGO OFICIAL 2027 - PROYECCIÓN LINK INVERSIONES (EXCEL OFICIAL)
// 1. Cuenta corriente Clientes
// 2. Honorarios Proyectos
// 3. SIGMA Proy Propios
// 4. SIGMA Proy Socios
// 5. Comercializacion
// 6. Gestión Comercial (Ventas mostrador, Canjes, Paquetes)
export const PLAN_INCOME_GROUPS_2027 = [
  {
    id: "clientes",
    label: "CC Clientes",
    sublabel: "Cobranzas cuentas corrientes cuotas",
    badge: "Cobranzas",
    isGroup: false,
    keys: ["custom_cuotas-mensuales"]
  },
  {
    id: "honorarios",
    label: "Honorarios Proyectos",
    sublabel: "Honorarios gerenciamiento de obras",
    badge: "Gerenciamiento",
    isGroup: false,
    keys: ["custom_honorarios-proyectos"]
  },
  {
    id: "sigma-propios",
    label: "Sigma Proy Propios",
    sublabel: "Fondos proyectos propios Sigma",
    badge: "Sigma",
    isGroup: false,
    keys: ["custom_sigma-propios"]
  },
  {
    id: "sigma-socios",
    label: "Sigma Proy Socios",
    sublabel: "Fondos proyectos socios Sigma",
    badge: "Sigma",
    isGroup: false,
    keys: ["custom_sigma-socios"]
  },
  {
    id: "comercializacion",
    label: "Comercializacion",
    sublabel: "Comisiones y comercialización de obras",
    badge: "Comercial",
    isGroup: false,
    keys: ["custom_comercializacion"]
  },
  {
    id: "comercial",
    label: "Gestión Comercial",
    sublabel: "Ventas mostrador, Canjes y Paquetes",
    badge: "Comercial",
    isGroup: true,
    keys: ["custom_gestion-comercial"]
  }
];

export const PLAN_INCOME_CATS_2027 = [
  // 1. Cuenta corriente Clientes
  { key: "custom_cuotas-mensuales", label: "CC Clientes", sublabel: "Cobranzas cuentas corrientes cuotas", type: "clientes", group: "clientes", groupLabel: "CC Clientes", pctTotal: 11.55 },
  
  // 2. Honorarios Proyectos
  { key: "custom_honorarios-proyectos", label: "Honorarios Proyectos", sublabel: "Honorarios gerenciamiento de obras", type: "honorarios", group: "honorarios", groupLabel: "Honorarios Proyectos", pctTotal: 6.25 },
  
  // 3. SIGMA Proy Propios
  { key: "custom_sigma-propios", label: "Sigma Proy Propios", sublabel: "Fondos proyectos propios Sigma", type: "sigma", group: "sigma", groupLabel: "SIGMA", pctTotal: 2.45 },

  // 4. SIGMA Proy Socios
  { key: "custom_sigma-socios", label: "Sigma Proy Socios", sublabel: "Fondos proyectos socios Sigma", type: "sigma", group: "sigma", groupLabel: "SIGMA", pctTotal: 2.06 },

  // 5. Comercializacion
  { key: "custom_comercializacion", label: "Comercializacion", sublabel: "Comisiones y comercialización de obras", type: "comercializacion", group: "comercializacion", groupLabel: "Comercializacion", pctTotal: 0.54 },

  // 6. Gestión Comercial
  { key: "custom_gestion-comercial", label: "Gestión Comercial", sublabel: "Ventas mostrador, Canjes y Paquetes", type: "ventas", group: "comercial", groupLabel: "Gestión Comercial", pctTotal: 77.16 }
];

export const PLAN_INCOME_SUB_CATS_2027 = [
  { key: "custom_ventas-paquetes", label: "Ventas Paquetes", sublabel: "Venta mayorista de paquetes ($168,00M/mes)", parentKey: "custom_gestion-comercial", pctTotal: 19.29 },
  { key: "custom_ventas-canjes", label: "Ventas Canjes", sublabel: "Canjes comerciales de unidades ($168,00M/mes)", parentKey: "custom_gestion-comercial", pctTotal: 19.29 },
  { key: "custom_ventas-mostrador", label: "Ventas Mostrador", sublabel: "Venta directa en pozo ($336,00M/mes)", parentKey: "custom_gestion-comercial", pctTotal: 38.58 }
];

export const PLAN_INCOME_CATS = PLAN_INCOME_CATS_2027;

// PROYECTOS LINK 2027 - PRESUPUESTO DE EQUILIBRIO (EGRESOS OBRAS Y CUPOS)
export const PLAN_PROJECT_CATS_2027 = [
  // 1. Comercialización (Primer rubro oficial de Proyectos)
  { key: "proy_comercializacion", label: "Comercialización", tag: "Comercial", sublabel: "Costo comercial de proyectos ($4,70M/mes)", group: "obras", pctEgreso: 0.54, pctProy: 0.79 },
  // Cupos Fijos
  { key: "proy_300", label: "Cupo Link # 300", tag: "Cupo Fijo", sublabel: "Aporte mensual societario ($53,97M)", group: "cupos", pctEgreso: 6.20, pctProy: 9.06 },
  { key: "proy_boulevard", label: "Cupo Link Boulevard", tag: "Cupo Fijo", sublabel: "Aporte mensual societario ($49,31M)", group: "cupos", pctEgreso: 5.66, pctProy: 8.28 },
  { key: "proy_neuquen", label: "Cupo Link Neuquén", tag: "Cupo Fijo", sublabel: "Aporte mensual societario ($30,80M)", group: "cupos", pctEgreso: 3.54, pctProy: 5.17 },
  // Curvas de Obras Activas
  { key: "proy_torre-green", label: "Torre Green Proyecto", tag: "Curva S", sublabel: "Obra activa en ejecución", group: "obras", pctEgreso: 18.34, pctProy: 26.81 },
  { key: "proy_gastos-admin-green", label: "Gastos Admin Green", tag: "Admin Obra", sublabel: "Sin desembolsos en presupuesto de equilibrio", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_mas-duo", label: "+ DUO Proyecto", tag: "Curva S", sublabel: "Obra activa en expansión", group: "obras", pctEgreso: 24.87, pctProy: 36.36 },
  { key: "proy_gastos-admin-duo", label: "Gastos Admin + DUO", tag: "Admin Obra", sublabel: "Sin desembolsos en presupuesto de equilibrio", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_auria", label: "Auria Proyecto", tag: "Nueva Obra", sublabel: "Inicio proyectado en junio", group: "obras", pctEgreso: 7.31, pctProy: 10.69 },
  { key: "proy_gastos-admin-auria", label: "Gastos Admin Auria", tag: "Admin Obra", sublabel: "Sin desembolsos en presupuesto de equilibrio", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_tdys", label: "Tdys (ET)", tag: "Técnica", sublabel: "Gastos y ensayos técnicos", group: "obras", pctEgreso: 1.95, pctProy: 2.85 },
  // Obras anteriores sin desembolso 2027
  { key: "proy_duo", label: "DUO", tag: "Cierre", sublabel: "Finalizada dic 2026", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_torre-blue", label: "Torre Blue", tag: "Finalizada", sublabel: "Sin desembolsos 2027", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_zoe", label: "Zoe", tag: "Finalizada", sublabel: "Sin desembolsos 2027", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_torre-red", label: "Torre Red", tag: "Finalizada", sublabel: "Sin desembolsos 2027", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_isaura", label: "Isaura", tag: "Finalizada", sublabel: "Sin desembolsos 2027", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_300-t3-am", label: "#300 - T3 + AM", tag: "Etapa previa", sublabel: "Sin desembolsos 2027", group: "obras", pctEgreso: 0, pctProy: 0 },
  { key: "proy_300-t4-am", label: "#300 - T4 + AM", tag: "Etapa previa", sublabel: "Sin desembolsos 2027", group: "obras", pctEgreso: 0, pctProy: 0 }
];

export const PLAN_PROJECT_CATS = PLAN_PROJECT_CATS_2027;

// ESTRUCTURA 2027 - PRESUPUESTO DE EQUILIBRIO
export const PLAN_ESTRUCTURA_CATS_2027 = [
  { key: "est_rrhh", label: "RRHH", sublabel: "Recursos humanos y capacitaciones ($8,37M/mes)", group: "estructura", pctEgreso: 0.96, pctEstructura: 3.43 },
  { key: "est_sueldos-azlepi", label: "Sueldos Azlepi", sublabel: "Nómina fija Azlepi ($142,82M/mes, jun/dic SAC $214,23M)", group: "estructura", pctEgreso: 17.77, pctEstructura: 63.41 },
  { key: "est_cargas-sociales-azlepi", label: "Cargas Sociales Azlepi", sublabel: "Aportes patronales Azlepi ($11,48M/mes, jun/dic $17,22M)", group: "estructura", pctEgreso: 1.43, pctEstructura: 5.10 },
  { key: "est_impuestos", label: "Impuestos", sublabel: "Obligaciones impositivas mensuales ($31,17M–$43,15M/mes)", group: "estructura", pctEgreso: 4.23, pctEstructura: 15.11 },
  { key: "est_gastos-admin-link", label: "Gastos Admin Link", sublabel: "Operación general y suministros Link ($19,68M/mes)", group: "estructura", pctEgreso: 2.26, pctEstructura: 8.07 },
  { key: "est_gastos-admin-otros", label: "Gastos Admin Otros", sublabel: "Otros gastos administrativos corrientes ($9,41M/mes)", group: "estructura", pctEgreso: 1.08, pctEstructura: 3.86 },
  { key: "est_cx", label: "CX", sublabel: "Experiencia de clientes y fidelización ($0,39M/mes)", group: "estructura", pctEgreso: 0.04, pctEstructura: 0.16 },
  { key: "est_post-venta", label: "Post Venta", sublabel: "Garantías y atención post entrega ($0,97M/mes)", group: "estructura", pctEgreso: 0.11, pctEstructura: 0.40 },
  { key: "est_renta-anticipada", label: "Renta Anticipada", sublabel: "Renta comprometida a inversores (Enero $14,07M)", group: "estructura", pctEgreso: 0.13, pctEstructura: 0.48 }
];

// INVERSIONES Y PASIVOS FINANCIEROS 2027 - PRESUPUESTO DE EQUILIBRIO
export const PLAN_FINANCIERO_CATS_2027 = [
  { key: "inv_colonia", label: "Colonia (Inversión)", sublabel: "Inversión fija mensual ($7,19M)", group: "inversiones", pctEgreso: 0.83 },
  { key: "pas_cudmani", label: "Cudmani (Pasivo)", sublabel: "Cuotas mensuales ene-abr ($50,75M)", group: "pasivos", pctEgreso: 1.94 },
  { key: "pas_otros-bancos", label: "Otros / Bancos", sublabel: "Vencimientos bancarios ene-mar ($8,77M)", group: "pasivos", pctEgreso: 0.08 },
  { key: "pas_baja-sposito", label: "Baja Sposito", sublabel: "Cuotas mensuales ene-abr ($18,99M)", group: "pasivos", pctEgreso: 0.73 }
];

// TOTAL DE EGRESOS PARA EL PLAN 2027
export const PLAN_EXPENSE_CATS_2027 = [
  ...PLAN_PROJECT_CATS_2027,
  ...PLAN_ESTRUCTURA_CATS_2027,
  ...PLAN_FINANCIERO_CATS_2027
];

// TOTAL DE EGRESOS PARA EL PLAN 2026 (HISTÓRICO)
export const PLAN_EXPENSE_CATS_2026 = [
  ...PLAN_PROJECT_CATS_2027,
  { key: "est_sueldos", label: "Sueldos y Cargas Sociales", sublabel: "Estructura RRHH 2026", group: "estructura", pctEgreso: 30.5 },
  { key: "est_gastos-admin", label: "Gastos Administrativos e Impuestos", sublabel: "Operación y estructura 2026", group: "estructura", pctEgreso: 12.0 },
  { key: "inv_colonia", label: "Colonia (Inversión)", sublabel: "Inversión fija mensual", group: "inversiones", pctEgreso: 5.5 },
  { key: "pas_cudmani", label: "Cudmani (Pasivo)", sublabel: "Obligaciones financieras", group: "pasivos", pctEgreso: 4.8 }
];

export const PLAN_EXPENSE_CATS = PLAN_EXPENSE_CATS_2027;

// DATOS 2026 (HISTÓRICOS)
export const DEFAULT_PLAN_2026 = {
  "ingreso": {
    "custom_cupos-socios": { "01": 188542320, "02": 188542320, "03": 188542320, "04": 188542320, "05": 188542320, "06": 188542320, "07": 233273820, "08": 233273820, "09": 233273820, "10": 233273820, "11": 233273820, "12": 233273820 },
    "custom_cuotas-mensuales": { "01": 216094107, "02": 210193927, "03": 207243837, "04": 208718882, "05": 210931449, "06": 221256765, "07": 166503716, "08": 394424755, "09": 391424755, "10": 138308206, "11": 135987535, "12": 120871098 },
    "custom_ventas-cdo": { "01": 471643593, "02": 477543773, "03": 480493863, "04": 479018818, "05": 179921317, "06": 217557504, "07": 214152451, "08": 271670000, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_pesa": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 389439155, "06": 248923431, "07": 248923431, "08": 248923431, "09": 248923431, "10": 0, "11": 0, "12": 0 },
    "custom_aportes": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
  },
  "egreso": {
    "proy_torre-blue": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_zoe": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_torre-red": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_isaura": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_duo": { "01": 356384338, "02": 356384338, "03": 356384338, "04": 356384338, "05": 356384338, "06": 356384338, "07": 34161635, "08": 97952376, "09": 287148043, "10": 124680990, "11": 0, "12": 0 },
    "proy_300": { "01": 38681705, "02": 38936292, "03": 38457672, "04": 38651151, "05": 39700052, "06": 37021814, "07": 39231587, "08": 42846754, "09": 28987102, "10": 29403226, "11": 24324540, "12": 24226764 },
    "proy_boulevard": { "01": 59173435, "02": 57847286, "03": 54816315, "04": 64856703, "05": 53868840, "06": 45723403, "07": 94977865, "08": 20905253, "09": 21287090, "10": 43573541, "11": 84850271, "12": 105764448 },
    "proy_torre-green": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 22809604, "08": 0, "09": 15495939, "10": 14429867, "11": 9950226, "12": 19195745 },
    "proy_mas-duo": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_auria": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_neuquen": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_300-t3-am": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "proy_300-t4-am": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "est_sueldos": { "01": 369633317, "02": 397685053, "03": 441780756, "04": 358521345, "05": 475970162, "06": 331050035, "07": 536536134, "08": 513321326, "09": 648915774, "10": 551957302, "11": 520529781, "12": 548314385 },
    "est_gastos-admin": { "01": 71586530, "02": 80850508, "03": 103285984, "04": 151720670, "05": 167830241, "06": 233343182, "07": 242145502, "08": 290031520, "09": 243703467, "10": 257845660, "11": 226979694, "12": 118455502 },
    "inv_colonia": { "01": 80318625, "02": 78125625, "03": 77029125, "04": 77577375, "05": 78399750, "06": 80592750, "07": 84736950, "08": 84736950, "09": 84736950, "10": 84736950, "11": 7236950, "12": 7236950 },
    "pas_cudmani": { "01": 57268446, "02": 55950406, "03": 55291386, "04": 55620896, "05": 73580581, "06": 75387164, "07": 79000330, "08": 79743600, "09": 79000330, "10": 79000330, "11": 79000330, "12": 79000330 },
  },
};

// DATOS EXACTOS OFICIALES 2027 - PRESUPUESTO DE EQUILIBRIO ("PROYECCION 2027 , PROYECTOS LINK")
// 1. Cuenta corriente Clientes ($1.206.790.615,23)
// 2. Honorarios Proyectos ($652.860.000,00)
// 3. SIGMA Proy Propios ($256.133.494,00)
// 4. SIGMA Proy Socios ($215.088.221,60)
// 5. Comercialización ($56.448.000,00)
// 6. Gestión Comercial ($8.064.000.000,00)
//    - Ventas Paquetes ($2.016.000.000,00)
//    - Ventas Canjes ($2.016.000.000,00)
//    - Ventas Mostrador ($4.032.000.000,00)
// TOTAL INGRESOS: $10.451.320.330,83 | TOTAL EGRESOS: $10.449.239.377,98 | POSICION NETA: +$2.080.952,85 (USD 1.342,55 a TC 1550)
export const DEFAULT_PLAN_2027 = {
  "_version": "equilibrio_2027_v1",
  "ingreso": {
    // 1. CC CLIENTES
    "custom_cuotas-mensuales": {
      "01": 120696032.56, "02": 105792934.43, "03": 109766481.77, "04": 103560121.43,
      "05": 103560121.43, "06": 103560121.43, "07": 100537168.47, "08": 95220183.31,
      "09": 93118900.00, "10": 92167120.31, "11": 90313604.46, "12": 88497825.63
    },
    // 2. HONORARIOS PROYECTOS
    "custom_honorarios-proyectos": {
      "01": 54405000.00, "02": 54405000.00, "03": 54405000.00, "04": 54405000.00,
      "05": 54405000.00, "06": 54405000.00, "07": 54405000.00, "08": 54405000.00,
      "09": 54405000.00, "10": 54405000.00, "11": 54405000.00, "12": 54405000.00
    },
    // 3. SIGMA PROY PROPIOS
    "custom_sigma-propios": {
      "01": 8871983.80, "02": 10422572.40, "03": 12132390.00, "04": 13977725.10,
      "05": 15920550.10, "06": 20885174.30, "07": 23150559.00, "08": 25666563.50,
      "09": 28104777.40, "10": 30387159.40, "11": 32436007.60, "12": 34178031.40
    },
    // 4. SIGMA PROY SOCIOS
    "custom_sigma-socios": {
      "01": 16998334.80, "02": 17643958.20, "03": 20024414.20, "04": 20252842.00,
      "05": 20266145.30, "06": 19865001.30, "07": 19109616.50, "08": 18122663.40,
      "09": 17051978.30, "10": 16029550.70, "11": 15142621.40, "12": 14581095.50
    },
    // 5. COMERCIALIZACION ($4.704.000,00 / mes)
    "custom_comercializacion": {
      "01": 4704000.00, "02": 4704000.00, "03": 4704000.00, "04": 4704000.00,
      "05": 4704000.00, "06": 4704000.00, "07": 4704000.00, "08": 4704000.00,
      "09": 4704000.00, "10": 4704000.00, "11": 4704000.00, "12": 4704000.00
    },
    // 6. GESTION COMERCIAL ($672.000.000,00 / mes)
    "custom_gestion-comercial": {
      "01": 672000000.00, "02": 672000000.00, "03": 672000000.00, "04": 672000000.00,
      "05": 672000000.00, "06": 672000000.00, "07": 672000000.00, "08": 672000000.00,
      "09": 672000000.00, "10": 672000000.00, "11": 672000000.00, "12": 672000000.00
    },
    // Subdesglose de Gestión Comercial (Paquetes, Canjes, Mostrador)
    "custom_ventas-paquetes": {
      "01": 168000000.00, "02": 168000000.00, "03": 168000000.00, "04": 168000000.00,
      "05": 168000000.00, "06": 168000000.00, "07": 168000000.00, "08": 168000000.00,
      "09": 168000000.00, "10": 168000000.00, "11": 168000000.00, "12": 168000000.00
    },
    "custom_ventas-canjes": {
      "01": 168000000.00, "02": 168000000.00, "03": 168000000.00, "04": 168000000.00,
      "05": 168000000.00, "06": 168000000.00, "07": 168000000.00, "08": 168000000.00,
      "09": 168000000.00, "10": 168000000.00, "11": 168000000.00, "12": 168000000.00
    },
    "custom_ventas-mostrador": {
      "01": 336000000.00, "02": 336000000.00, "03": 336000000.00, "04": 336000000.00,
      "05": 336000000.00, "06": 336000000.00, "07": 336000000.00, "08": 336000000.00,
      "09": 336000000.00, "10": 336000000.00, "11": 336000000.00, "12": 336000000.00
    },
    // Llaves anteriores inicializadas en 0 para retrocompatibilidad
    "custom_sigma": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_ventas-cdo": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_cupos-socios": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_pesa": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_aportes": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 }
  },
  "egreso": {
    // PROYECTOS (Comercialización como 1er rubro oficial)
    "proy_comercializacion": {
      "01": 4704000.00, "02": 4704000.00, "03": 4704000.00, "04": 4704000.00,
      "05": 4704000.00, "06": 4704000.00, "07": 4704000.00, "08": 4704000.00,
      "09": 4704000.00, "10": 4704000.00, "11": 4704000.00, "12": 4704000.00
    },
    "proy_300": {
      "01": 53971118.99, "02": 53971118.99, "03": 53971118.99, "04": 53971118.99,
      "05": 53971118.99, "06": 53971118.99, "07": 53971118.99, "08": 53971118.99,
      "09": 53971118.99, "10": 53971118.99, "11": 53971118.99, "12": 53971118.99
    },
    "proy_boulevard": {
      "01": 49310786.16, "02": 49310786.16, "03": 49310786.16, "04": 49310786.16,
      "05": 49310786.16, "06": 49310786.16, "07": 49310786.16, "08": 49310786.16,
      "09": 49310786.16, "10": 49310786.16, "11": 49310786.16, "12": 49310786.16
    },
    "proy_neuquen": {
      "01": 30800000.00, "02": 30800000.00, "03": 30800000.00, "04": 30800000.00,
      "05": 30800000.00, "06": 30800000.00, "07": 30800000.00, "08": 30800000.00,
      "09": 30800000.00, "10": 30800000.00, "11": 30800000.00, "12": 30800000.00
    },
    "proy_torre-green": {
      "01": 98677049.46, "02": 113702886.58, "03": 129229704.06, "04": 144607225.04,
      "05": 159025595.17, "06": 171576771.39, "07": 181354016.76, "08": 187576482.62,
      "09": 189713411.30, "10": 187576482.62, "11": 181354016.76, "12": 171576771.39
    },
    "proy_gastos-admin-green": {
      "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0,
      "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0
    },
    "proy_mas-duo": {
      "01": 98478146.69, "02": 117909832.71, "03": 140378962.23, "04": 166008888.51,
      "05": 194764406.26, "06": 226384076.41, "07": 208248916.65, "08": 236509321.43,
      "09": 264859069.16, "10": 291988474.40, "11": 316386332.73, "12": 336479693.97
    },
    "proy_gastos-admin-duo": {
      "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0,
      "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0
    },
    "proy_auria": {
      "01": 0.00, "02": 0.00, "03": 0.00, "04": 0.00, "05": 0.00,
      "06": 66154138.13, "07": 72791701.56, "08": 87154943.93,
      "09": 103763361.39, "10": 122708132.46, "11": 143963234.60, "12": 167335420.92
    },
    "proy_gastos-admin-auria": {
      "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0,
      "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0
    },
    "proy_tdys": {
      "01": 78175652.79, "02": 18393336.76, "03": 20318400.29, "04": 45911508.51,
      "05": 35000.00, "06": 20862254.00, "07": 200980.00, "08": 9500.00,
      "09": 9843178.85, "10": 888419.50, "11": 3488880.00, "12": 5349505.07
    },
    // ESTRUCTURA (Nómina Azlepi con SAC junio y diciembre, Gastos Admin e Impuestos)
    "est_rrhh": {
      "01": 8368943.51, "02": 8368943.51, "03": 8368943.51, "04": 8368943.51,
      "05": 8368943.51, "06": 8368943.51, "07": 8368943.51, "08": 8368943.51,
      "09": 8368943.51, "10": 8368943.51, "11": 8368943.51, "12": 8368943.51
    },
    "est_sueldos-azlepi": {
      "01": 142818449.34, "02": 142818449.34, "03": 142818449.34, "04": 142818449.34,
      "05": 142818449.34, "06": 214227674.01, "07": 142818449.34, "08": 142818449.34,
      "09": 142818449.34, "10": 142818449.34, "11": 142818449.34, "12": 214227674.01
    },
    "est_cargas-sociales-azlepi": {
      "01": 11481966.35, "02": 11481966.35, "03": 11481966.35, "04": 11481966.35,
      "05": 11481966.35, "06": 17222949.52, "07": 11481966.35, "08": 11481966.35,
      "09": 11481966.35, "10": 11481966.35, "11": 11481966.35, "12": 17222949.52
    },
    "est_impuestos": {
      "01": 31170110.06, "02": 32105213.36, "03": 33068369.76, "04": 34060420.86,
      "05": 35082233.48, "06": 36134700.49, "07": 37218741.50, "08": 38335303.75,
      "09": 39485362.86, "10": 40669923.74, "11": 41890021.46, "12": 43146722.10
    },
    "est_gastos-admin-link": {
      "01": 19682409.99, "02": 19682409.99, "03": 19682409.99, "04": 19682409.99,
      "05": 19682409.99, "06": 19682409.99, "07": 19682409.99, "08": 19682409.99,
      "09": 19682409.99, "10": 19682409.99, "11": 19682409.99, "12": 19682409.99
    },
    "est_gastos-admin-otros": {
      "01": 9410202.48, "02": 9410202.48, "03": 9410202.48, "04": 9410202.48,
      "05": 9410202.48, "06": 9410202.48, "07": 9410202.48, "08": 9410202.48,
      "09": 9410202.48, "10": 9410202.48, "11": 9410202.48, "12": 9410202.48
    },
    "est_cx": {
      "01": 385818.18, "02": 385818.18, "03": 385818.18, "04": 385818.18,
      "05": 385818.18, "06": 385818.18, "07": 385818.18, "08": 385818.18,
      "09": 385818.18, "10": 385818.18, "11": 385818.18, "12": 385818.18
    },
    "est_post-venta": {
      "01": 968662.33, "02": 968662.33, "03": 968662.33, "04": 968662.33,
      "05": 968662.33, "06": 968662.33, "07": 968662.33, "08": 968662.33,
      "09": 968662.33, "10": 968662.33, "11": 968662.33, "12": 968662.33
    },
    "est_renta-anticipada": {
      "01": 14068782.00, "02": 0.00, "03": 0.00, "04": 0.00,
      "05": 0.00, "06": 0.00, "07": 0.00, "08": 0.00,
      "09": 0.00, "10": 0.00, "11": 0.00, "12": 0.00
    },
    // Sueldos comercial unificados en comercialización de proyectos
    "est_sueldos-comercial": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "est_cargas-sociales-comercial": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "est_gastos-admin-comercial": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },

    // INVERSIONES
    "inv_colonia": {
      "01": 7187180.00, "02": 7187180.00, "03": 7187180.00, "04": 7187180.00,
      "05": 7187180.00, "06": 7187180.00, "07": 7187180.00, "08": 7187180.00,
      "09": 7187180.00, "10": 7187180.00, "11": 7187180.00, "12": 7187180.00
    },

    // PASIVOS FINANCIEROS
    "pas_cudmani": {
      "01": 50745203.06, "02": 50745203.06, "03": 50745203.06, "04": 50745203.06,
      "05": 0.00, "06": 0.00, "07": 0.00, "08": 0.00,
      "09": 0.00, "10": 0.00, "11": 0.00, "12": 0.00
    },
    "pas_otros-bancos": {
      "01": 8477729.66, "02": 144314.86, "03": 143201.38, "04": 0.00,
      "05": 0.00, "06": 0.00, "07": 0.00, "08": 0.00,
      "09": 0.00, "10": 0.00, "11": 0.00, "12": 0.00
    },
    "pas_baja-sposito": {
      "01": 18992116.90, "02": 18992116.90, "03": 18992116.90, "04": 18992116.90,
      "05": 0.00, "06": 0.00, "07": 0.00, "08": 0.00,
      "09": 0.00, "10": 0.00, "11": 0.00, "12": 0.00
    },

    // Llaves anteriores inicializadas en 0 para retrocompatibilidad
    "est_sueldos": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "est_cargas-sociales": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "est_gastos-admin": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_rrhh": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_administracion": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_inversiones": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 },
    "custom_pasivos-financieros": { "01": 0, "02": 0, "03": 0, "04": 0, "05": 0, "06": 0, "07": 0, "08": 0, "09": 0, "10": 0, "11": 0, "12": 0 }
  }
};
