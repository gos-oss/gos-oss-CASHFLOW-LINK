// MODELO FINANCIERO DE CASHFLOW POR PROYECTO — GRUPO LINK & PROYECTOS SOCIOS
// Segmento 1: Grupo Link (Estructura, Obras Propios y Participaciones)
// Segmento 2: Proyectos Socios (Neuquén, Boulevard, #300 - T3 + AM, #300 - T4 + AM)

import { DEFAULT_PLAN_2026, DEFAULT_PLAN_2027 } from "./budgetData";
import { CURVAS_MENSUALES_OBRAS } from "./proyectosData";
import { DEFAULT_STOCK_UNITS } from "./stockData";
import { DEFAULT_CC_VENTAS, DEFAULT_CC_CUOTAS } from "./cuentasCorrientesData";

export const CASHFLOW_PROYECTOS_STORAGE_ID = "cashflow_proyectos_v1";

// Horizonte completo de 36 meses (Dic-2026 a Nov-2029) para poder filtrar 2027 (12M), Dic26-Dic27 (13M), o Horizonte Completo (36M)
export const MESES_CASHFLOW_PROYECTOS = [
  "2026-12",
  "2027-01", "2027-02", "2027-03", "2027-04", "2027-05", "2027-06",
  "2027-07", "2027-08", "2027-09", "2027-10", "2027-11", "2027-12",
  "2028-01", "2028-02", "2028-03", "2028-04", "2028-05", "2028-06",
  "2028-07", "2028-08", "2028-09", "2028-10", "2028-11", "2028-12",
  "2029-01", "2029-02", "2029-03", "2029-04", "2029-05", "2029-06",
  "2029-07", "2029-08", "2029-09", "2029-10", "2029-11",
];

const MESES_CORTOS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export function formatMesCorto(ym) {
  if (!ym || !ym.includes("-")) return ym;
  const [y, m] = ym.split("-");
  const idx = Math.max(0, Math.min(11, Number(m) - 1));
  return `${MESES_CORTOS[idx]} ${y.slice(2)}`;
}

// Genera una distribución en Curva S (perfil sinusoidal acumulado tipo ejecución de obra) cuya suma es exactamente `totalAmount`
export function generarCurvaS(meses, totalAmount) {
  const out = {};
  if (!Array.isArray(meses) || meses.length === 0 || !totalAmount) return out;
  const n = meses.length;
  if (n === 1) {
    out[meses[0]] = Math.round(totalAmount);
    return out;
  }
  const weights = meses.map((_, idx) => {
    const t = (idx + 0.5) / n;
    // Campana suave tipo S-curve derivada (mínimo 0.25 en extremos, pico ~1.0 en centro)
    return 0.25 + 0.75 * Math.sin(Math.PI * t);
  });
  const sumW = weights.reduce((acc, w) => acc + w, 0) || 1;
  let acum = 0;
  meses.forEach((m, i) => {
    if (i === n - 1) {
      out[m] = Math.round(totalAmount - acum);
    } else {
      const val = Math.round((totalAmount * weights[i]) / sumW);
      out[m] = val;
      acum += val;
    }
  });
  return out;
}

// Distribución lineal exacta sobre un rango de meses
export function generarCurvaLineal(meses, totalAmount) {
  const out = {};
  if (!Array.isArray(meses) || meses.length === 0 || !totalAmount) return out;
  const n = meses.length;
  const base = Math.round(totalAmount / n);
  let acum = 0;
  meses.forEach((m, i) => {
    if (i === n - 1) out[m] = Math.round(totalAmount - acum);
    else {
      out[m] = base;
      acum += base;
    }
  });
  return out;
}

export function rangeMeses(startYM, endYM) {
  const sIdx = MESES_CASHFLOW_PROYECTOS.indexOf(startYM);
  const eIdx = MESES_CASHFLOW_PROYECTOS.indexOf(endYM);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return [];
  return MESES_CASHFLOW_PROYECTOS.slice(sIdx, eIdx + 1);
}

// Calcula resumen de Stock real por nombres de proyecto en `DEFAULT_STOCK_UNITS`
export function getStockSummaryForProjects(projectNames = []) {
  const nameSet = new Set(projectNames.map((p) => String(p).toLowerCase()));
  let totalUnidades = 0;
  let disponibles = 0;
  let vendidas = 0;
  let valorDisponibleUsd = 0;
  let valorDisponibleArs = 0;
  let valorTotalUsd = 0;
  let m2Disponibles = 0;

  for (const u of DEFAULT_STOCK_UNITS) {
    const pName = String(u.proyecto || "").toLowerCase();
    if (!nameSet.has(pName)) continue;
    totalUnidades += 1;
    const pUsd = Number(u.precio_usd || 0);
    const pArs = Number(u.precio_ars || 0);
    const m2 = Number(u.m2_totales || 0);
    valorTotalUsd += pUsd;
    if (u.disponible === true || String(u.estado || "").toLowerCase() === "disponible") {
      disponibles += 1;
      valorDisponibleUsd += pUsd;
      valorDisponibleArs += pArs;
      m2Disponibles += m2;
    } else {
      vendidas += 1;
    }
  }

  return {
    totalUnidades,
    disponibles,
    vendidas,
    valorDisponibleUsd,
    valorDisponibleArs,
    valorTotalUsd,
    m2Disponibles,
  };
}

// Extrae la cobranza mensual pendiente desde Cuentas Corrientes reales para un proyecto específico ("BOULEVARD" o "#300")
export function getCCScheduleByProyecto(proyectoCCName, ratio = 1) {
  const ventaMap = {};
  for (const v of DEFAULT_CC_VENTAS) {
    ventaMap[v.id] = v;
  }
  const byMonth = {};
  for (const c of DEFAULT_CC_CUOTAS) {
    if (String(c.estado || "").toUpperCase() === "COBRADA") continue;
    const v = ventaMap[c.venta_id];
    if (!v || v.proyecto !== proyectoCCName) continue;
    const per = String(c.fecha_vencimiento || c.periodo || "").slice(0, 7);
    if (!MESES_CASHFLOW_PROYECTOS.includes(per)) continue;
    byMonth[per] = (byMonth[per] || 0) + Math.round(Number(c.importe_actualizado || c.importe_base || 0) * ratio);
  }
  return byMonth;
}

// Extrae las líneas mensuales de Grupo Link directamente desde el Presupuesto Anual (2026 + 2027)
export function buildGrupoLinkRowsFromPlan(plan2027 = DEFAULT_PLAN_2027, plan2026 = DEFAULT_PLAN_2026) {
  const p27 = plan2027?.ingreso ? plan2027 : DEFAULT_PLAN_2027;
  const p26 = plan2026?.ingreso ? plan2026 : DEFAULT_PLAN_2026;

  const mapFromPlan = (section, key, dec26FallbackKey = null) => {
    const out = {};
    // Diciembre 2026
    if (dec26FallbackKey && p26?.[section]?.[dec26FallbackKey]) {
      out["2026-12"] = Math.round(Number(p26[section][dec26FallbackKey]["12"] || 0));
    } else if (p26?.[section]?.[key]) {
      out["2026-12"] = Math.round(Number(p26[section][key]["12"] || 0));
    } else {
      out["2026-12"] = 0;
    }
    // Meses 2027 (01..12)
    for (let m = 1; m <= 12; m += 1) {
      const mm = String(m).padStart(2, "0");
      out[`2027-${mm}`] = Math.round(Number(p27?.[section]?.[key]?.[mm] || 0));
    }
    return out;
  };

  const combineMaps = (maps) => {
    const out = {};
    MESES_CASHFLOW_PROYECTOS.forEach((ym) => {
      let sum = 0;
      maps.forEach((mp) => {
        sum += Number(mp?.[ym] || 0);
      });
      if (sum !== 0) out[ym] = Math.round(sum);
    });
    return out;
  };

  // Para 2028-2029, proyectamos continuidad de obras de Torre Green, +DUO y Auria desde CURVAS_MENSUALES_OBRAS
  const mapCurva2028Plus = (obraId) => {
    const out = {};
    const c = CURVAS_MENSUALES_OBRAS[obraId] || {};
    MESES_CASHFLOW_PROYECTOS.forEach((ym) => {
      if (ym >= "2028-01" && c[ym]) {
        out[ym] = Math.round(Number(c[ym] || 0));
      }
    });
    return out;
  };

  const ingCC = mapFromPlan("ingreso", "custom_cuotas-mensuales");
  const ingHon = mapFromPlan("ingreso", "custom_honorarios-proyectos");
  const ingSigmaProp = mapFromPlan("ingreso", "custom_sigma-propios");
  const ingSigmaSoc = mapFromPlan("ingreso", "custom_sigma-socios");
  const ingComerc = mapFromPlan("ingreso", "custom_comercializacion");
  const ingGestionCom = mapFromPlan("ingreso", "custom_gestion-comercial", "custom_ventas-cdo");
  // En dic-26 sumar cupos socios históricos si había
  if (p26?.ingreso?.["custom_cupos-socios"]?.["12"]) {
    ingGestionCom["2026-12"] = Math.round(Number(p26.ingreso["custom_cupos-socios"]["12"] || 0) + Number(ingGestionCom["2026-12"] || 0));
  }

  const egGreen = combineMaps([mapFromPlan("egreso", "proy_torre-green"), mapCurva2028Plus("torre_green")]);
  const egMasDuo = combineMaps([mapFromPlan("egreso", "proy_mas-duo"), mapCurva2028Plus("mas_duo")]);
  const egAuria = combineMaps([mapFromPlan("egreso", "proy_auria"), mapCurva2028Plus("auria")]);
  const eg300Cierre = {
    "2026-12": Math.round(
      Number(CURVAS_MENSUALES_OBRAS["300_t2_am"]?.["2026-12"] || 0) +
      Number(CURVAS_MENSUALES_OBRAS["300_corp"]?.["2026-12"] || 0) +
      Number(CURVAS_MENSUALES_OBRAS["300_infra"]?.["2026-12"] || 0)
    ),
    ...mapFromPlan("egreso", "proy_tdys"),
  };
  const egComerc = mapFromPlan("egreso", "proy_comercializacion");
  const egCupo300 = mapFromPlan("egreso", "proy_300");
  const egCupoBoulevard = mapFromPlan("egreso", "proy_boulevard");
  const egCupoNeuquen = mapFromPlan("egreso", "proy_neuquen");

  const egEstructura = combineMaps([
    mapFromPlan("egreso", "est_sueldos-azlepi", "est_sueldos"),
    mapFromPlan("egreso", "est_cargas-sociales-azlepi"),
    mapFromPlan("egreso", "est_rrhh"),
    mapFromPlan("egreso", "est_impuestos"),
    mapFromPlan("egreso", "est_gastos-admin-link", "est_gastos-admin"),
    mapFromPlan("egreso", "est_gastos-admin-otros"),
    mapFromPlan("egreso", "est_cx"),
    mapFromPlan("egreso", "est_post-venta"),
    mapFromPlan("egreso", "est_renta-anticipada"),
  ]);

  const egInversionPasivos = combineMaps([
    mapFromPlan("egreso", "inv_colonia"),
    mapFromPlan("egreso", "pas_cudmani"),
    mapFromPlan("egreso", "pas_otros-bancos"),
    mapFromPlan("egreso", "pas_baja-sposito"),
  ]);

  return {
    ingresos: [
      { id: "gl_ing_cc", label: "Cobranzas CC Clientes", source: "Presupuesto 2027", valores: ingCC },
      { id: "gl_ing_hon", label: "Honorarios Proyectos", source: "Presupuesto 2027", valores: ingHon },
      { id: "gl_ing_sigmap", label: "SIGMA Proy. Propios", source: "Presupuesto 2027", valores: ingSigmaProp },
      { id: "gl_ing_sigmas", label: "SIGMA Proy. Socios", source: "Presupuesto 2027", valores: ingSigmaSoc },
      { id: "gl_ing_comerc", label: "Comercialización", source: "Presupuesto 2027", valores: ingComerc },
      { id: "gl_ing_gcom", label: "Gestión Comercial (Mostrador / Paquetes / Canjes)", source: "Presupuesto Equilibrio", valores: ingGestionCom },
    ],
    egresos: [
      { id: "gl_eg_green", label: "Obra Torre Green (Propia)", source: "Curva S / Presupuesto", valores: egGreen },
      { id: "gl_eg_masduo", label: "Obra +DUO (Participación)", source: "Curva S / Presupuesto", valores: egMasDuo },
      { id: "gl_eg_auria", label: "Obra Auria (Propia)", source: "Curva S / Presupuesto", valores: egAuria },
      { id: "gl_eg_cierre", label: "Cierre #300 Propios & Tdys", source: "Obras / Presupuesto", valores: eg300Cierre },
      { id: "gl_eg_cupo300", label: "Cupo Link # 300 (Aporte mensual)", source: "Presupuesto 2027", valores: egCupo300 },
      { id: "gl_eg_cupoblv", label: "Cupo Link Boulevard (Aporte mensual)", source: "Presupuesto 2027", valores: egCupoBoulevard },
      { id: "gl_eg_cupongn", label: "Cupo Link Neuquén (Aporte mensual)", source: "Presupuesto 2027", valores: egCupoNeuquen },
      { id: "gl_eg_comerc", label: "Costo Comercialización Proyectos", source: "Presupuesto 2027", valores: egComerc },
      { id: "gl_eg_est", label: "Estructura Azlepi, Impuestos & Admin Link", source: "Presupuesto 2027", valores: egEstructura },
      { id: "gl_eg_pas", label: "Inversión Colonia & Pasivos Financieros", source: "Presupuesto 2027", valores: egInversionPasivos },
    ],
  };
}

// Metadatos y configuraciones iniciales de los 5 cashflows solicitados
export const PROYECTOS_CASHFLOW_META = [
  {
    id: "grupo_link",
    nombre: "Grupo Link",
    subtitulo: "Estructura Azlepi, Obras Propios & Cupos Socios",
    segmento: "grupo_link",
    segmentoLabel: "Grupo Link",
    tipo: "Grupo Consolidado",
    color: "#0E1524",
    m2_totales: 50793,
    avance_pct: 48.2,
    saldo_obra_pendiente: 21954975319, // Obras Link activas (DUO, #300 T2/Corp/Infra, Green, +DUO, Auria)
    cupo_mensual_2027: 0,
    stockProjectNames: ["Torre Corporativa", "Cupo Link # 300 - Torre 2", "+ DUO Proyecto", "Auria Proyecto", "Torre Green Proyecto"],
    horizonteDefault: "2027-01 a 2027-12",
    saldoInicialDefault: 194966878,
    nota: "Consolida los ingresos y egresos de la operación Grupo Link según Presupuesto de Equilibrio 2027, cierre #300 Dic-26 y continuidad de obras."
  },
  {
    id: "neuquen",
    nombre: "Neuquén",
    subtitulo: "Desarrollo en Neuquén · Participación Socios & Cupo Link",
    segmento: "socios",
    segmentoLabel: "Proyectos Socios",
    tipo: "Socios",
    color: "#0E7C66",
    m2_totales: 6313,
    avance_pct: 0.0,
    saldo_obra_pendiente: 13580274438,
    cupo_mensual_2027: 30800000,
    stockProjectNames: ["Cupo Link Neuquén"],
    horizonteDefault: "2027-03 a 2029-08",
    saldoInicialDefault: 0,
    nota: "Saldo pendiente de obra $13.580,3M (6.313 m², 0% avance). Incluye aporte Cupo Link ($30,8M/mes en 2027) y stock disponible US$ 2,78M (906 m²)."
  },
  {
    id: "boulevard",
    nombre: "Boulevard",
    subtitulo: "Fideicomiso Boulevard · Ejecución activa & Cartera CC",
    segmento: "socios",
    segmentoLabel: "Proyectos Socios",
    tipo: "Socios",
    color: "#B8862A",
    m2_totales: 5143,
    avance_pct: 37.6,
    saldo_obra_pendiente: 3888610261,
    cupo_mensual_2027: 49310786.16,
    stockProjectNames: ["Cupo Link Boulevard"],
    horizonteDefault: "2026-12 a 2028-05",
    saldoInicialDefault: 0,
    nota: "Avance físico 37,6% (5.143 m²). Saldo pendiente de obra $3.888,6M, Cupo Link $49,31M/mes, stock Link 100% colocado y cartera CC activa de $1.038,4M."
  },
  {
    id: "300_t3_am",
    nombre: "#300 - T3 + AM",
    subtitulo: "Complejo #300 Torre 3 + Amenidades · Socios",
    segmento: "socios",
    segmentoLabel: "Proyectos Socios",
    tipo: "Socios",
    color: "#3B82F6",
    m2_totales: 3870,
    avance_pct: 18.7,
    saldo_obra_pendiente: 3502548709,
    cupo_mensual_2027: 26985559.5, // ~50% asignable referencial de Cupo #300 ($53,97M/mes)
    stockProjectNames: ["Cupo Link # 300 - Torre 3"],
    horizonteDefault: "2027-01 a 2028-10",
    saldoInicialDefault: 0,
    nota: "Torre 3 y Amenidades (3.870 m², 18,7% avance). Saldo de obra pendiente $3.502,5M. Stock Cupo Link 100% vendido (19/19 unidades)."
  },
  {
    id: "300_t4_am",
    nombre: "#300 - T4 + AM",
    subtitulo: "Complejo #300 Torre 4 + Amenidades · Socios",
    segmento: "socios",
    segmentoLabel: "Proyectos Socios",
    tipo: "Socios",
    color: "#6366F1",
    m2_totales: 3740,
    avance_pct: 0.0,
    saldo_obra_pendiente: 4022714935,
    cupo_mensual_2027: 26985559.5, // ~50% asignable referencial de Cupo #300 ($53,97M/mes)
    stockProjectNames: ["Cupo Link # 300 - Torre 4"],
    horizonteDefault: "2027-04 a 2029-07",
    saldoInicialDefault: 0,
    nota: "Torre 4 y Amenidades (3.740 m², 0% avance). Saldo de obra pendiente $4.022,7M. Stock Link disponible: 19 de 20 unidades (US$ 2,04M)."
  }
];

export function buildDefaultProjectCashflows(plan2027 = DEFAULT_PLAN_2027, plan2026 = DEFAULT_PLAN_2026, tcRef = 1550) {
  const result = {};

  // 1. GRUPO LINK
  const glRows = buildGrupoLinkRowsFromPlan(plan2027, plan2026);
  result.grupo_link = {
    id: "grupo_link",
    saldoInicial: 194966878,
    obraStart: "2026-12",
    obraEnd: "2029-11",
    syncWithPlan: true,
    ingresos: glRows.ingresos,
    egresos: glRows.egresos,
  };

  // 2. NEUQUÉN
  const nqnObraMeses = rangeMeses("2027-03", "2029-08"); // 30 meses
  const nqnObraCurva = generarCurvaS(nqnObraMeses, 13580274438);
  const nqnCupoLink = {};
  rangeMeses("2027-01", "2028-12").forEach((m) => {
    nqnCupoLink[m] = 30800000;
  });
  const nqnStockUsd = getStockSummaryForProjects(["Cupo Link Neuquén"]).valorDisponibleUsd || 2781881.85;
  const nqnPreventaStock = generarCurvaLineal(rangeMeses("2027-05", "2028-10"), Math.round(nqnStockUsd * tcRef));

  result.neuquen = {
    id: "neuquen",
    saldoInicial: 0,
    obraStart: "2027-03",
    obraEnd: "2029-08",
    syncWithPlan: false,
    ingresos: [
      { id: "nqn_ing_cupo", label: "Aporte Cupo Link ($30,8M/mes)", source: "Presupuesto 2027", valores: nqnCupoLink },
      { id: "nqn_ing_stock", label: "Realización Stock Link Disponible (US$ 2,78M)", source: "Stock Oficial", valores: nqnPreventaStock },
      { id: "nqn_ing_socios", label: "Aportes Socios / Preventa Unidades Socios", source: "Proyección Editable", valores: {} },
    ],
    egresos: [
      { id: "nqn_eg_obra", label: "Ejecución de Obra (Curva S Saldo $13.580M)", source: "Curva S Saldo Obra", valores: nqnObraCurva },
      { id: "nqn_eg_admin", label: "Gastos Técnicos, Municipales & Admin Obra", source: "Proyección Editable", valores: {} },
    ],
  };

  // 3. BOULEVARD
  const blvObraMeses = rangeMeses("2026-12", "2028-05"); // 18 meses
  const blvObraCurva = generarCurvaS(blvObraMeses, 3888610261);
  const blvCupoLink = {};
  rangeMeses("2026-12", "2027-12").forEach((m) => {
    blvCupoLink[m] = m === "2026-12" ? 105764448 : 49310786;
  });
  const blvCCReal = getCCScheduleByProyecto("BOULEVARD", 1);

  result.boulevard = {
    id: "boulevard",
    saldoInicial: 0,
    obraStart: "2026-12",
    obraEnd: "2028-05",
    syncWithPlan: false,
    ingresos: [
      { id: "blv_ing_cupo", label: "Aporte Cupo Link ($49,31M/mes)", source: "Presupuesto 2027", valores: blvCupoLink },
      { id: "blv_ing_cc", label: "Cobranzas Cartera CC Clientes (Boulevard)", source: "Cartera CC Real", valores: blvCCReal },
      { id: "blv_ing_socios", label: "Aportes Socios / Cuotas Unidades Socios", source: "Proyección Editable", valores: {} },
    ],
    egresos: [
      { id: "blv_eg_obra", label: "Ejecución de Obra (Curva S Saldo $3.889M)", source: "Curva S Saldo Obra", valores: blvObraCurva },
      { id: "blv_eg_admin", label: "Gastos Administrativos & Honorarios Obra", source: "Proyección Editable", valores: {} },
    ],
  };

  // 4. #300 - T3 + AM
  const t3ObraMeses = rangeMeses("2027-01", "2028-10"); // 22 meses
  const t3ObraCurva = generarCurvaS(t3ObraMeses, 3502548709);
  const cc300Half = getCCScheduleByProyecto("#300", 0.5);
  const t3Cupo300 = {};
  rangeMeses("2027-01", "2027-12").forEach((m) => {
    t3Cupo300[m] = Math.round(53971118.99 * 0.5);
  });

  result["300_t3_am"] = {
    id: "300_t3_am",
    saldoInicial: 0,
    obraStart: "2027-01",
    obraEnd: "2028-10",
    syncWithPlan: false,
    ingresos: [
      { id: "t3_ing_cupo", label: "Participación Cupo #300 (50% asignado T3)", source: "Ref. Presupuesto #300", valores: t3Cupo300 },
      { id: "t3_ing_cc", label: "Cobranzas Cartera CC #300 (Cuota Parte T3)", source: "Cartera CC #300", valores: cc300Half },
      { id: "t3_ing_socios", label: "Aportes Socios / Preventa Unidades Socios", source: "Proyección Editable", valores: {} },
    ],
    egresos: [
      { id: "t3_eg_obra", label: "Ejecución de Obra T3 + AM (Curva S $3.503M)", source: "Curva S Saldo Obra", valores: t3ObraCurva },
      { id: "t3_eg_admin", label: "Infraestructura Común & Gastos Técnicos T3", source: "Proyección Editable", valores: {} },
    ],
  };

  // 5. #300 - T4 + AM
  const t4ObraMeses = rangeMeses("2027-04", "2029-07"); // 28 meses
  const t4ObraCurva = generarCurvaS(t4ObraMeses, 4022714935);
  const t4StockUsd = getStockSummaryForProjects(["Cupo Link # 300 - Torre 4"]).valorDisponibleUsd || 2041303.98;
  const t4VentasStock = generarCurvaLineal(rangeMeses("2027-04", "2028-11"), Math.round(t4StockUsd * tcRef));
  const t4Cupo300 = {};
  rangeMeses("2027-01", "2027-12").forEach((m) => {
    t4Cupo300[m] = Math.round(53971118.99 * 0.5);
  });

  result["300_t4_am"] = {
    id: "300_t4_am",
    saldoInicial: 0,
    obraStart: "2027-04",
    obraEnd: "2029-07",
    syncWithPlan: false,
    ingresos: [
      { id: "t4_ing_stock", label: "Ventas Stock Link Disponible (19 u. · US$ 2,04M)", source: "Stock Oficial", valores: t4VentasStock },
      { id: "t4_ing_cupo", label: "Participación Cupo #300 (50% asignado T4)", source: "Ref. Presupuesto #300", valores: t4Cupo300 },
      { id: "t4_ing_socios", label: "Aportes Socios / Preventa Unidades Socios", source: "Proyección Editable", valores: {} },
    ],
    egresos: [
      { id: "t4_eg_obra", label: "Ejecución de Obra T4 + AM (Curva S $4.023M)", source: "Curva S Saldo Obra", valores: t4ObraCurva },
      { id: "t4_eg_admin", label: "Infraestructura Común & Gastos Técnicos T4", source: "Proyección Editable", valores: {} },
    ],
  };

  return result;
}

// Calcula serie mensual y KPIs de un Cashflow de proyecto para una lista de meses visible
export function calcularCashflowProyecto(projectCashflow, mesesVisibles) {
  const saldoInicial = Number(projectCashflow?.saldoInicial || 0);
  const ingresosRows = projectCashflow?.ingresos || [];
  const egresosRows = projectCashflow?.egresos || [];

  // Calcular saldo acumulado previo al primer mes visible si mesesVisibles empieza después de 2026-12
  let saldoCorriente = saldoInicial;
  const firstVisible = mesesVisibles[0];
  for (const ym of MESES_CASHFLOW_PROYECTOS) {
    if (ym >= firstVisible) break;
    let ingM = 0;
    let egM = 0;
    ingresosRows.forEach((r) => { ingM += Number(r.valores?.[ym] || 0); });
    egresosRows.forEach((r) => { egM += Number(r.valores?.[ym] || 0); });
    saldoCorriente += ingM - egM;
  }

  const saldoAperturaPeriodo = saldoCorriente;
  let totalIngresos = 0;
  let totalEgresos = 0;
  let saldoMinimo = saldoAperturaPeriodo;
  let mesSaldoMinimo = firstVisible || "";
  let primerMesDeficit = null;
  let mayorEgresoMensual = 0;
  let mesMayorEgreso = "";

  const serie = mesesVisibles.map((ym) => {
    const apertura = saldoCorriente;
    let ing = 0;
    let eg = 0;
    ingresosRows.forEach((r) => { ing += Number(r.valores?.[ym] || 0); });
    egresosRows.forEach((r) => { eg += Number(r.valores?.[ym] || 0); });
    const neto = ing - eg;
    saldoCorriente = apertura + neto;

    totalIngresos += ing;
    totalEgresos += eg;

    if (saldoCorriente < saldoMinimo) {
      saldoMinimo = saldoCorriente;
      mesSaldoMinimo = ym;
    }
    if (saldoCorriente < 0 && !primerMesDeficit) {
      primerMesDeficit = ym;
    }
    if (eg > mayorEgresoMensual) {
      mayorEgresoMensual = eg;
      mesMayorEgreso = ym;
    }

    return {
      ym,
      label: formatMesCorto(ym),
      apertura,
      ingresos: ing,
      egresos: eg,
      neto,
      saldoAcumulado: saldoCorriente,
    };
  });

  const saldoFinal = saldoCorriente;
  const posicionNeta = totalIngresos - totalEgresos;
  const coberturaPct = totalEgresos > 0 ? Math.round((totalIngresos / totalEgresos) * 100) : (totalIngresos > 0 ? 100 : 0);
  const necesidadCapital = saldoMinimo < 0 ? Math.abs(saldoMinimo) : 0;

  return {
    saldoAperturaPeriodo,
    totalIngresos,
    totalEgresos,
    posicionNeta,
    saldoFinal,
    coberturaPct,
    saldoMinimo,
    mesSaldoMinimo,
    necesidadCapital,
    primerMesDeficit,
    mayorEgresoMensual,
    mesMayorEgreso,
    serie,
  };
}
