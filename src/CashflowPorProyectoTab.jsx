import React, { useState, useMemo, useEffect } from "react";
import * as XLSX from "xlsx";
import {
  ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine, ReferenceDot, Legend
} from "recharts";
import {
  Download, RotateCcw, Plus, Trash2, ChevronDown, ChevronRight,
  RefreshCw, Wand2, Layers, Building2, Check, SlidersHorizontal,
  CalendarRange, CalendarDays, FileSpreadsheet
} from "lucide-react";
import { tokens } from "./tokens";
import {
  DIAS_90D,
  ENTIDADES_90D_META,
  CASHFLOW_90D_DEFAULT_TC,
  buildDefault90DData,
  extractMesesFromDias,
  calcular90DEntity,
  merge90DEntities,
} from "./cashflow90dData";
import {
  MESES_CASHFLOW_PROYECTOS,
  PROYECTOS_CASHFLOW_META,
  formatMesCorto,
  generarCurvaS,
  generarCurvaLineal,
  rangeMeses,
  getStockSummaryForProjects,
  buildGrupoLinkRowsFromPlan,
  buildDefaultProjectCashflows,
  calcularCashflowProyecto,
} from "./cashflowProyectosData";

const HORIZONTES_ANUAL = [
  { id: "2027", label: "Año 2027 (12M)", start: "2027-01", end: "2027-12" },
  { id: "dic26_dic27", label: "Dic 26 – Dic 27 (13M)", start: "2026-12", end: "2027-12" },
  { id: "2027_2028", label: "2027 – 2028 (24M)", start: "2027-01", end: "2028-12" },
  { id: "completo", label: "Horizonte Completo (36M)", start: "2026-12", end: "2029-11" },
];

const formatDateShort = (iso) => {
  if (!iso || !iso.includes("-")) return iso || "Sin quiebre";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export default function CashflowPorProyectoTab({
  tcList = [],
  planesFondos = {},
  arqueosList = [],
  fmt = (n) => Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 }),
  savedProjectCashflows = null,
  onSaveProjectCashflows,
  saved90DData = null,
  onSave90DData,
  onSyncLink90DToMain,
  sheetConfig = null,
  hasGoogleSession = false,
  isGoogleLoggingIn = false,
  onSync90DFromSheet = null,
  onIrAConfig = null,
}) {
  const tcSistema = useMemo(() => {
    if (Array.isArray(tcList) && tcList.length > 0) {
      const sorted = [...tcList].sort((a, b) => (b.fecha_corte || "").localeCompare(a.fecha_corte || ""));
      const val = Number(sorted[0]?.saldo_efectivo || 0);
      if (val > 0) return val;
    }
    return CASHFLOW_90D_DEFAULT_TC;
  }, [tcList]);

  const arqueoReciente = useMemo(() => {
    if (!Array.isArray(arqueosList) || arqueosList.length === 0) return 194966878;
    const sorted = [...arqueosList].sort((a, b) => (b.fecha_corte || "").localeCompare(a.fecha_corte || ""));
    const top = sorted[0];
    if (!top) return 194966878;
    const total = Number(top.saldo_efectivo || 0) + Number(top.saldo_banco || 0);
    return total !== 0 ? total : 194966878;
  }, [arqueosList]);

  // MODO PRINCIPAL: "panel_90d" (Datos reales corte 03/12/2026) | "anual" (Proyección Presupuestaria 2027–2029)
  const [modoDashboard, setModoDashboard] = useState("panel_90d");
  const [moneda, setMoneda] = useState("ARS"); // "ARS" | "USD"
  const [tcCustom, setTcCustom] = useState(() => Number(saved90DData?.tcRef || CASHFLOW_90D_DEFAULT_TC));
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3600);
  };

  // ================= ESTADO PANEL 90D =================
  const [data90D, setData90D] = useState(() => {
    if (saved90DData && saved90DData.cash_link && saved90DData.boulevard && saved90DData.neuquen && saved90DData["300_t3_t4"]) {
      return saved90DData;
    }
    return buildDefault90DData();
  });

  useEffect(() => {
    if (saved90DData && saved90DData.cash_link && saved90DData.boulevard && saved90DData.neuquen && saved90DData["300_t3_t4"]) {
      setData90D(saved90DData);
      if (saved90DData.tcRef && Number(saved90DData.tcRef) > 0) {
        setTcCustom(Number(saved90DData.tcRef));
      }
    }
  }, [saved90DData]);

  const [tab90D, setTab90D] = useState("consolidado"); // "consolidado" | "cash_link" | "proyectos" | "boulevard" | "neuquen" | "300_t3_t4"
  const [escala90D, setEscala90D] = useState("mensual"); // "mensual" | "diaria" (para la planilla matricial)
  const [mesFiltro90D, setMesFiltro90D] = useState("TODOS"); // "TODOS" | mes id
  const [chartMode90D, setChartMode90D] = useState("saldo"); // "saldo" | "flujos" | "comparativa"
  const [chartMes90D, setChartMes90D] = useState("TODOS"); // "TODOS" | mes id
  const [openSections90D, setOpenSections90D] = useState({
    link: true,
    proyectos: true,
    consolidado: true,
    ingresos: true,
    egresos: true,
  });
  const [editing90DCell, setEditing90DCell] = useState(null); // { entId, section, rowId, fecha, value } | { entId, field: "saldoInicial", value }
  const [syncingMain, setSyncingMain] = useState(false);
  const [sheetSyncBusy, setSheetSyncBusy] = useState(false);
  const [sheetSyncError, setSheetSyncError] = useState("");

  // ================= ESTADO PROYECCIÓN ANUAL 2027–2029 =================
  const [horizonteId, setHorizonteId] = useState("2027");
  const [vistaId, setVistaId] = useState("consolidado");
  const [projectFlows, setProjectFlows] = useState(() => {
    if (savedProjectCashflows && savedProjectCashflows.grupo_link && savedProjectCashflows.neuquen) {
      return savedProjectCashflows;
    }
    return buildDefaultProjectCashflows(planesFondos?.["2027"], planesFondos?.["2026"], tcSistema);
  });

  useEffect(() => {
    if (savedProjectCashflows && savedProjectCashflows.grupo_link && savedProjectCashflows.neuquen) {
      setProjectFlows(savedProjectCashflows);
    }
  }, [savedProjectCashflows]);

  const [verIngresos, setVerIngresos] = useState(true);
  const [verEgresos, setVerEgresos] = useState(true);
  const [editingCell, setEditingCell] = useState(null);
  const [addingRow, setAddingRow] = useState(null);
  const [distModalOpen, setDistModalOpen] = useState(false);
  const [distConfig, setDistConfig] = useState({
    section: "egresos",
    rowId: "",
    montoTotal: 0,
    startYM: "2027-01",
    endYM: "2028-12",
    modo: "curva_s",
  });

  const tc = Number(tcCustom) > 0 ? Number(tcCustom) : CASHFLOW_90D_DEFAULT_TC;
  const divisor = moneda === "USD" ? tc : 1;
  const simbolo = moneda === "USD" ? "US$" : "$";

  const formatVal = (arsVal, compact = false) => {
    const val = Number(arsVal || 0) / divisor;
    if (compact) {
      const abs = Math.abs(val);
      const sign = val < 0 ? "-" : "";
      if (abs >= 1e9) return `${sign}${simbolo} ${(abs / 1e9).toFixed(2)}B`;
      if (abs >= 1e6) return `${sign}${simbolo} ${(abs / 1e6).toFixed(1)}M`;
      if (abs >= 1e3) return `${sign}${simbolo} ${(abs / 1e3).toFixed(0)}K`;
      return `${sign}${simbolo} ${fmt(abs)}`;
    }
    return `${val < 0 ? "-" : ""}${simbolo} ${fmt(Math.abs(Math.round(val)))}`;
  };

  const formatPlainNum = (arsVal) => {
    const val = Math.round(Number(arsVal || 0) / divisor);
    if (val === 0) return "$0";
    return val < 0 ? `(${simbolo}${fmt(Math.abs(val))})` : `${simbolo}${fmt(val)}`;
  };

  // ================= CÁLCULOS PANEL 90D EN TIEMPO REAL =================
  const activeDias90D = useMemo(() => {
    return Array.isArray(data90D?.dias) && data90D.dias.length > 0 ? data90D.dias : DIAS_90D;
  }, [data90D?.dias]);

  const activeMeses90D = useMemo(() => extractMesesFromDias(activeDias90D), [activeDias90D]);

  const cashProyectos90D = useMemo(() => {
    return merge90DEntities("proyectos", "Cash Proyectos (Boulevard + Neuquén + #300 T3-T4)", [
      data90D.boulevard,
      data90D.neuquen,
      data90D["300_t3_t4"],
    ], activeDias90D);
  }, [data90D, activeDias90D]);

  const consolidadoGrupo90D = useMemo(() => {
    return merge90DEntities("consolidado", "Consolidado Grupo (Link + Proyectos)", [
      data90D.cash_link,
      cashProyectos90D,
    ], activeDias90D);
  }, [data90D.cash_link, cashProyectos90D, activeDias90D]);

  const calcs90D = useMemo(() => {
    return {
      cash_link: calcular90DEntity(data90D.cash_link, activeDias90D),
      boulevard: calcular90DEntity(data90D.boulevard, activeDias90D),
      neuquen: calcular90DEntity(data90D.neuquen, activeDias90D),
      "300_t3_t4": calcular90DEntity(data90D["300_t3_t4"], activeDias90D),
      proyectos: calcular90DEntity(cashProyectos90D, activeDias90D),
      consolidado: calcular90DEntity(consolidadoGrupo90D, activeDias90D),
    };
  }, [data90D, cashProyectos90D, consolidadoGrupo90D, activeDias90D]);

  const diasVisibles90D = useMemo(() => {
    if (mesFiltro90D === "TODOS") return activeDias90D;
    const filtered = activeDias90D.filter((d) => d.mes === mesFiltro90D);
    return filtered.length > 0 ? filtered : activeDias90D;
  }, [mesFiltro90D, activeDias90D]);

  const active90DEntity = useMemo(() => {
    if (tab90D === "consolidado") return consolidadoGrupo90D;
    if (tab90D === "proyectos") return cashProyectos90D;
    return data90D[tab90D];
  }, [tab90D, data90D, cashProyectos90D, consolidadoGrupo90D]);

  const active90DCalc = calcs90D[tab90D] || calcs90D.consolidado;

  const persist90D = (nextData) => {
    setData90D(nextData);
    if (typeof onSave90DData === "function") {
      onSave90DData(nextData);
    }
  };

  const commit90DCellEdit = () => {
    if (!editing90DCell) return;
    const rawNum = Number(String(editing90DCell.value).replace(/\./g, "").replace(/,/g, ".")) || 0;
    const arsValue = Math.round(rawNum * divisor);
    const { entId } = editing90DCell;
    const ent = data90D[entId];
    if (!ent) {
      setEditing90DCell(null);
      return;
    }

    if (editing90DCell.field === "saldoInicial") {
      persist90D({
        ...data90D,
        [entId]: { ...ent, saldoInicial: arsValue },
      });
      setEditing90DCell(null);
      showToast(`Saldo inicial de ${ent.nombre} actualizado en el Consolidado`);
      return;
    }

    const { section, rowId, fecha } = editing90DCell;
    const nextRows = (ent[section] || []).map((r) => {
      if (r.id !== rowId) return r;
      return {
        ...r,
        valores: {
          ...(r.valores || {}),
          [fecha]: arsValue,
        },
      };
    });
    persist90D({
      ...data90D,
      [entId]: { ...ent, [section]: nextRows },
    });
    setEditing90DCell(null);
    showToast(`Celda actualizada y reflejada en el Consolidado`);
  };

  const handleReset90D = () => {
    const fresh = buildDefault90DData();
    persist90D(fresh);
    setTcCustom(CASHFLOW_90D_DEFAULT_TC);
    setSheetSyncError("");
    showToast("Panel 90D restaurado con los valores oficiales al 03/12/2026");
  };

  const handlePull90DFromSheet = async () => {
    if (!sheetConfig?.spreadsheetId) {
      if (typeof onIrAConfig === "function") onIrAConfig();
      else showToast("Configurá primero tu Google Sheet en Configuración");
      return;
    }
    if (typeof onSync90DFromSheet !== "function") return;
    setSheetSyncBusy(true);
    setSheetSyncError("");
    try {
      const res = await onSync90DFromSheet(data90D, { interactiveAuth: true });
      if (res?.next90DData) {
        setData90D(res.next90DData);
      }
      if (res?.detectedTC) {
        setTcCustom(Number(res.detectedTC));
      }
      showToast(`Panel 90D actualizado desde Google Sheets (${res?.sourceSummary || "Link & Proyectos"})`);
    } catch (err) {
      const msg = err?.message || "No se pudo actualizar desde Google Sheets.";
      setSheetSyncError(msg);
      showToast(msg);
    } finally {
      setSheetSyncBusy(false);
    }
  };

  const handleSyncToMainClick = async () => {
    if (typeof onSyncLink90DToMain !== "function") return;
    setSyncingMain(true);
    setSheetSyncError("");
    try {
      let latestData = data90D;
      let latestTc = tc;
      let fromSheet = false;

      if (sheetConfig?.spreadsheetId && typeof onSync90DFromSheet === "function") {
        const res = await onSync90DFromSheet(data90D, { interactiveAuth: true });
        if (res?.next90DData) {
          latestData = res.next90DData;
          setData90D(res.next90DData);
        }
        if (res?.detectedTC) {
          latestTc = Number(res.detectedTC);
          setTcCustom(latestTc);
        }
        fromSheet = true;
      }

      await onSyncLink90DToMain(latestData, latestTc);
      showToast(
        fromSheet
          ? `Actualizado desde Google Sheet y aplicado a Resumen (TC $${fmt(latestTc)})`
          : `Cash Link 90D local y TC $${fmt(latestTc)} aplicados a Resumen y Movimientos`
      );
    } catch (err) {
      const msg = err?.message || "No se pudo actualizar desde Google Sheets.";
      setSheetSyncError(msg);
      showToast(msg);
    } finally {
      setSyncingMain(false);
    }
  };

  const handleExport90DExcel = () => {
    const wb = XLSX.utils.book_new();
    const resumenRows = [
      { id: "cash_link", nombre: "CASH LINK (Grupo Link)" },
      { id: "boulevard", nombre: "CASH BOULEVARD" },
      { id: "neuquen", nombre: "CASH NEUQUÉN" },
      { id: "300_t3_t4", nombre: "CASH #300 T3-T4" },
      { id: "proyectos", nombre: "SUBTOTAL CASH PROYECTOS" },
      { id: "consolidado", nombre: "CONSOLIDADO GRUPO (LINK + PROYECTOS)" },
    ].map((item) => {
      const c = calcs90D[item.id];
      return {
        Entidad: item.nombre,
        Saldo_Inicial: Math.round(c.saldoInicialTotal / divisor),
        Ingresos_90D: Math.round(c.totalIngresos / divisor),
        Egresos_90D: Math.round(c.totalEgresos / divisor),
        Posicion_Neta_90D: Math.round(c.posicionNeta / divisor),
        Saldo_Final_90D: Math.round(c.saldoFinal / divisor),
        Saldo_Minimo_Proyectado: Math.round(c.saldoMinimo / divisor),
        Dia_Quiebre: c.primerQuiebre || "Sin quiebre",
        Importe_Quiebre: Math.round((c.importeQuiebre || 0) / divisor),
        Necesidad_Financiamiento: Math.round(c.necesidadFinanciamiento / divisor),
      };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumenRows), "Resumen Consolidado");

    const buildEntitySheet = (ent, calc) => {
      const rows = [];
      const pushLine = (rubro, getter, totalVal) => {
        const r = { Concepto: rubro };
        activeDias90D.forEach((d, idx) => {
          r[d.fecha] = Math.round(Number(getter(d.fecha, idx) || 0) / divisor);
        });
        r.TOTAL_90D = Math.round(Number(totalVal || 0) / divisor);
        rows.push(r);
      };
      pushLine("Saldo Inicial", (_, idx) => calc.serieDiaria[idx]?.apertura || 0, calc.saldoInicialTotal);
      ent.ingresos.forEach((row) => {
        const tot = activeDias90D.reduce((s, d) => s + Number(row.valores?.[d.fecha] || 0), 0);
        pushLine(`[+] ${row.label}`, (f) => row.valores?.[f] || 0, tot);
      });
      pushLine("Total Ingresos", (_, idx) => calc.serieDiaria[idx]?.ingresos || 0, calc.totalIngresos);
      ent.egresos.forEach((row) => {
        const tot = activeDias90D.reduce((s, d) => s + Number(row.valores?.[d.fecha] || 0), 0);
        pushLine(`[-] ${row.label}`, (f) => row.valores?.[f] || 0, tot);
      });
      pushLine("Total Egresos", (_, idx) => calc.serieDiaria[idx]?.egresos || 0, calc.totalEgresos);
      pushLine("Posición Diaria", (_, idx) => calc.serieDiaria[idx]?.posicion || 0, calc.posicionNeta);
      pushLine("Saldo Acumulado", (_, idx) => calc.serieDiaria[idx]?.saldoAcumulado || 0, calc.saldoFinal);
      return XLSX.utils.json_to_sheet(rows);
    };

    XLSX.utils.book_append_sheet(wb, buildEntitySheet(data90D.cash_link, calcs90D.cash_link), "Cash Link 90D");
    XLSX.utils.book_append_sheet(wb, buildEntitySheet(data90D.boulevard, calcs90D.boulevard), "Boulevard 90D");
    XLSX.utils.book_append_sheet(wb, buildEntitySheet(data90D.neuquen, calcs90D.neuquen), "Neuquen 90D");
    XLSX.utils.book_append_sheet(wb, buildEntitySheet(data90D["300_t3_t4"], calcs90D["300_t3_t4"]), "300 T3-T4 90D");
    XLSX.utils.book_append_sheet(wb, buildEntitySheet(consolidadoGrupo90D, calcs90D.consolidado), "Consolidado Grupo 90D");

    XLSX.writeFile(wb, `Cashflow_90D_Link_Proyectos_Consolidado_${moneda}.xlsx`);
    showToast("Excel 90D exportado con todas las hojas");
  };

  // ================= CÁLCULOS PROYECCIÓN ANUAL 2027-2029 =================
  const mesesVisibles = useMemo(() => {
    const h = HORIZONTES_ANUAL.find((x) => x.id === horizonteId) || HORIZONTES_ANUAL[0];
    return rangeMeses(h.start, h.end);
  }, [horizonteId]);

  const persistFlows = (nextFlows) => {
    setProjectFlows(nextFlows);
    if (typeof onSaveProjectCashflows === "function") {
      onSaveProjectCashflows(nextFlows);
    }
  };

  const stockByProject = useMemo(() => {
    const map = {};
    PROYECTOS_CASHFLOW_META.forEach((meta) => {
      map[meta.id] = getStockSummaryForProjects(meta.stockProjectNames);
    });
    return map;
  }, []);

  const calculosPorProyecto = useMemo(() => {
    const map = {};
    PROYECTOS_CASHFLOW_META.forEach((meta) => {
      const cf = projectFlows[meta.id] || { saldoInicial: 0, ingresos: [], egresos: [] };
      map[meta.id] = calcularCashflowProyecto(cf, mesesVisibles);
    });
    return map;
  }, [projectFlows, mesesVisibles]);

  const sociosConsolidado = useMemo(() => {
    const sociosIds = ["neuquen", "boulevard", "300_t3_am", "300_t4_am"];
    const synthetic = {
      saldoInicial: sociosIds.reduce((s, id) => s + Number(projectFlows[id]?.saldoInicial || 0), 0),
      ingresos: sociosIds.map((id) => {
        const meta = PROYECTOS_CASHFLOW_META.find((m) => m.id === id);
        const valores = {};
        MESES_CASHFLOW_PROYECTOS.forEach((ym) => {
          const sum = (projectFlows[id]?.ingresos || []).reduce((acc, r) => acc + Number(r.valores?.[ym] || 0), 0);
          if (sum !== 0) valores[ym] = sum;
        });
        return { id: `soc_ing_${id}`, label: `Ingresos ${meta?.nombre || id}`, source: "Consolidado Socios", valores };
      }),
      egresos: sociosIds.map((id) => {
        const meta = PROYECTOS_CASHFLOW_META.find((m) => m.id === id);
        const valores = {};
        MESES_CASHFLOW_PROYECTOS.forEach((ym) => {
          const sum = (projectFlows[id]?.egresos || []).reduce((acc, r) => acc + Number(r.valores?.[ym] || 0), 0);
          if (sum !== 0) valores[ym] = sum;
        });
        return { id: `soc_eg_${id}`, label: `Egresos ${meta?.nombre || id}`, source: "Consolidado Socios", valores };
      }),
    };
    return {
      flow: synthetic,
      calc: calcularCashflowProyecto(synthetic, mesesVisibles),
    };
  }, [projectFlows, mesesVisibles]);

  const carteraConsolidada = useMemo(() => {
    const gl = calculosPorProyecto.grupo_link;
    const soc = sociosConsolidado.calc;
    return mesesVisibles.map((ym, idx) => {
      const gRow = gl?.serie?.[idx] || { saldoAcumulado: 0 };
      const sRow = soc?.serie?.[idx] || { saldoAcumulado: 0 };
      return {
        ym,
        label: formatMesCorto(ym),
        grupoLinkSaldo: Math.round(gRow.saldoAcumulado / divisor),
        sociosSaldo: Math.round(sRow.saldoAcumulado / divisor),
        neuquenSaldo: Math.round((calculosPorProyecto.neuquen?.serie?.[idx]?.saldoAcumulado || 0) / divisor),
        boulevardSaldo: Math.round((calculosPorProyecto.boulevard?.serie?.[idx]?.saldoAcumulado || 0) / divisor),
        t3Saldo: Math.round((calculosPorProyecto["300_t3_am"]?.serie?.[idx]?.saldoAcumulado || 0) / divisor),
        t4Saldo: Math.round((calculosPorProyecto["300_t4_am"]?.serie?.[idx]?.saldoAcumulado || 0) / divisor),
      };
    });
  }, [calculosPorProyecto, sociosConsolidado, mesesVisibles, divisor]);

  const isIndividualAnual = PROYECTOS_CASHFLOW_META.some((m) => m.id === vistaId);
  const activeMeta = isIndividualAnual ? PROYECTOS_CASHFLOW_META.find((m) => m.id === vistaId) : null;
  const activeFlow = isIndividualAnual
    ? projectFlows[vistaId]
    : (vistaId === "socios_consolidado" ? sociosConsolidado.flow : null);
  const activeCalc = isIndividualAnual
    ? calculosPorProyecto[vistaId]
    : (vistaId === "socios_consolidado" ? sociosConsolidado.calc : null);

  const commitCellEdit = () => {
    if (!editingCell) return;
    const rawNum = Number(String(editingCell.value).replace(/\./g, "").replace(/,/g, ".")) || 0;
    const arsValue = Math.round(rawNum * divisor);

    if (editingCell.field === "saldoInicial") {
      persistFlows({
        ...projectFlows,
        [editingCell.projId]: {
          ...projectFlows[editingCell.projId],
          saldoInicial: arsValue,
        },
      });
      setEditingCell(null);
      showToast("Saldo inicial actualizado");
      return;
    }

    const { projId, section, rowId, ym } = editingCell;
    const proj = projectFlows[projId];
    if (!proj) {
      setEditingCell(null);
      return;
    }
    const updatedRows = (proj[section] || []).map((r) => {
      if (r.id !== rowId) return r;
      return { ...r, valores: { ...(r.valores || {}), [ym]: arsValue } };
    });
    persistFlows({
      ...projectFlows,
      [projId]: { ...proj, [section]: updatedRows },
    });
    setEditingCell(null);
  };

  const handleSyncGrupoLinkWithPlan = () => {
    const freshRows = buildGrupoLinkRowsFromPlan(planesFondos?.["2027"], planesFondos?.["2026"]);
    persistFlows({
      ...projectFlows,
      grupo_link: {
        ...projectFlows.grupo_link,
        saldoInicial: arqueoReciente,
        ingresos: freshRows.ingresos,
        egresos: freshRows.egresos,
      },
    });
    showToast("Grupo Link sincronizado con Presupuesto Anual y Arqueo vigente");
  };

  const handleCubrirDeficitSocios = (projId) => {
    const proj = projectFlows[projId];
    const calc = calculosPorProyecto[projId];
    if (!proj || !calc) return;
    let targetRow = proj.ingresos.find((r) => r.id.includes("socios") || r.label.toLowerCase().includes("socios"));
    const nextIngresos = [...proj.ingresos];
    if (!targetRow) {
      targetRow = {
        id: `${projId}_ing_aportes_auto`,
        label: "Aportes Socios / Capitalización Equilibrio",
        source: "Cobertura Déficit",
        custom: true,
        valores: {},
      };
      nextIngresos.push(targetRow);
    }
    const updatedValores = { ...(targetRow.valores || {}) };
    let running = Number(proj.saldoInicial || 0);
    for (const ym of MESES_CASHFLOW_PROYECTOS) {
      const ingSinTarget = proj.ingresos.filter((r) => r.id !== targetRow.id).reduce((s, r) => s + Number(r.valores?.[ym] || 0), 0);
      const egMes = proj.egresos.reduce((s, r) => s + Number(r.valores?.[ym] || 0), 0);
      const valTargetPrev = Number(updatedValores[ym] || 0);
      const saldoPost = running + ingSinTarget + valTargetPrev - egMes;
      if (mesesVisibles.includes(ym) && saldoPost < 0) {
        updatedValores[ym] = Math.round(valTargetPrev + Math.abs(saldoPost));
        running = 0;
      } else {
        running = saldoPost;
      }
    }
    persistFlows({
      ...projectFlows,
      [projId]: {
        ...proj,
        ingresos: nextIngresos.map((r) => (r.id === targetRow.id ? { ...r, valores: updatedValores } : r)),
      },
    });
    showToast("Aportes Socios calculados para cubrir déficit mensual");
  };

  const handleAddRow = () => {
    if (!isIndividualAnual || !addingRow || !addingRow.label.trim()) return;
    const proj = projectFlows[vistaId];
    const newRow = {
      id: `${vistaId}_${addingRow.section}_${Date.now()}`,
      label: addingRow.label.trim(),
      source: "Carga Manual",
      custom: true,
      valores: {},
    };
    persistFlows({
      ...projectFlows,
      [vistaId]: { ...proj, [addingRow.section]: [...(proj[addingRow.section] || []), newRow] },
    });
    setAddingRow(null);
    showToast(`Rubro "${newRow.label}" agregado`);
  };

  const handleDeleteRow = (section, rowId) => {
    if (!isIndividualAnual) return;
    const proj = projectFlows[vistaId];
    persistFlows({
      ...projectFlows,
      [vistaId]: { ...proj, [section]: (proj[section] || []).filter((r) => r.id !== rowId) },
    });
    showToast("Rubro eliminado");
  };

  const openDistModal = () => {
    if (!isIndividualAnual || !activeFlow) return;
    const defaultRow = activeFlow.egresos[0] || activeFlow.ingresos[0];
    const parts = String(activeMeta?.horizonteDefault || "2027-01 a 2028-12").split(" a ");
    setDistConfig({
      section: activeFlow.egresos[0] ? "egresos" : "ingresos",
      rowId: defaultRow?.id || "",
      montoTotal: activeMeta?.saldo_obra_pendiente || 0,
      startYM: parts[0] || "2027-01",
      endYM: parts[1] || "2028-12",
      modo: "curva_s",
    });
    setDistModalOpen(true);
  };

  const applyDistribution = () => {
    if (!isIndividualAnual || !distConfig.rowId) return;
    const mesesRango = rangeMeses(distConfig.startYM, distConfig.endYM);
    if (mesesRango.length === 0) {
      showToast("El mes fin debe ser posterior o igual al inicio");
      return;
    }
    const montoArs = Math.round(Number(distConfig.montoTotal || 0) * (moneda === "USD" ? tc : 1));
    const mapaDist = distConfig.modo === "curva_s" ? generarCurvaS(mesesRango, montoArs) : generarCurvaLineal(mesesRango, montoArs);
    const proj = projectFlows[vistaId];
    persistFlows({
      ...projectFlows,
      [vistaId]: {
        ...proj,
        [distConfig.section]: (proj[distConfig.section] || []).map((r) => (r.id === distConfig.rowId ? { ...r, valores: mapaDist } : r)),
      },
    });
    setDistModalOpen(false);
    showToast("Distribución aplicada al flujo mensual");
  };

  const handleResetProjectOrAll = () => {
    const freshAll = buildDefaultProjectCashflows(planesFondos?.["2027"], planesFondos?.["2026"], tc);
    if (isIndividualAnual) {
      persistFlows({ ...projectFlows, [vistaId]: freshAll[vistaId] });
      showToast(`Cashflow de ${activeMeta?.nombre} restaurado`);
    } else {
      persistFlows(freshAll);
      showToast("Todos los cashflows anuales restaurados");
    }
  };

  const handleExportAnualExcel = () => {
    const wb = XLSX.utils.book_new();
    const summaryRows = PROYECTOS_CASHFLOW_META.map((m) => {
      const c = calculosPorProyecto[m.id];
      const st = stockByProject[m.id];
      return {
        Segmento: m.segmentoLabel,
        Proyecto: m.nombre,
        Tipo: m.tipo,
        Superficie_m2: m.m2_totales,
        Avance_Pct: m.avance_pct,
        Saldo_Obra_ARS: Math.round(m.saldo_obra_pendiente),
        Stock_Disp_Unidades: st?.disponibles || 0,
        Stock_Disp_USD: Math.round(st?.valorDisponibleUsd || 0),
        Ingresos_Periodo: Math.round(c.totalIngresos / divisor),
        Egresos_Periodo: Math.round(c.totalEgresos / divisor),
        Posicion_Neta: Math.round(c.posicionNeta / divisor),
        Saldo_Final: Math.round(c.saldoFinal / divisor),
      };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), "Consolidado");
    XLSX.writeFile(wb, `Cashflow_Anual_Proyectos_${horizonteId}_${moneda}.xlsx`);
    showToast("Excel anual exportado");
  };

  // Datos diarios para el gráfico del Panel 90D (siempre refleja movimiento diario, independiente de si la tabla está agrupada por mes)
  const chartDias90D = useMemo(() => {
    if (chartMes90D === "TODOS") return activeDias90D;
    const filtered = activeDias90D.filter((d) => d.mes === chartMes90D);
    return filtered.length > 0 ? filtered : activeDias90D;
  }, [chartMes90D, activeDias90D]);

  const chartData90D = useMemo(() => {
    return chartDias90D.map((d) => {
      const idx = d.dia - 1;
      const act = active90DCalc.serieDiaria[idx] || { apertura: 0, ingresos: 0, egresos: 0, posicion: 0, saldoAcumulado: 0 };
      const cons = calcs90D.consolidado.serieDiaria[idx] || { saldoAcumulado: 0 };
      const link = calcs90D.cash_link.serieDiaria[idx] || { saldoAcumulado: 0 };
      const proy = calcs90D.proyectos.serieDiaria[idx] || { saldoAcumulado: 0 };
      const blv = calcs90D.boulevard.serieDiaria[idx] || { saldoAcumulado: 0 };
      const nqn = calcs90D.neuquen.serieDiaria[idx] || { saldoAcumulado: 0 };
      const t300 = calcs90D["300_t3_t4"].serieDiaria[idx] || { saldoAcumulado: 0 };

      return {
        dia: d.dia,
        fecha: d.fecha,
        label: `${d.fecha.slice(8, 10)}/${d.fecha.slice(5, 7)}`,
        apertura: Math.round(act.apertura / divisor),
        ingresos: Math.round(act.ingresos / divisor),
        egresos: Math.round(act.egresos / divisor),
        posicion: Math.round(act.posicion / divisor),
        saldo: Math.round(act.saldoAcumulado / divisor),
        consSaldo: Math.round(cons.saldoAcumulado / divisor),
        linkSaldo: Math.round(link.saldoAcumulado / divisor),
        proySaldo: Math.round(proy.saldoAcumulado / divisor),
        blvSaldo: Math.round(blv.saldoAcumulado / divisor),
        nqnSaldo: Math.round(nqn.saldoAcumulado / divisor),
        t300Saldo: Math.round(t300.saldoAcumulado / divisor),
      };
    });
  }, [chartDias90D, active90DCalc, calcs90D, divisor]);

  const chartMeta90D = useMemo(() => {
    if (!chartData90D.length) {
      return { splitOffset: 0.5, minPoint: null, breakPoint: null, apertura: 0, cierre: 0 };
    }
    const field = tab90D === "consolidado" ? "consSaldo" : tab90D === "proyectos" ? "proySaldo" : "saldo";
    let maxVal = -Infinity;
    let minVal = Infinity;
    let minPoint = chartData90D[0];
    let breakPoint = null;

    chartData90D.forEach((pt) => {
      const v = Number(pt[field] || 0);
      if (v > maxVal) maxVal = v;
      if (v < minVal) {
        minVal = v;
        minPoint = pt;
      }
      if (v < 0 && !breakPoint) {
        breakPoint = pt;
      }
    });

    let splitOffset = 0.5;
    if (maxVal <= 0) splitOffset = 0;
    else if (minVal >= 0) splitOffset = 1;
    else splitOffset = maxVal / (maxVal - minVal);

    return {
      splitOffset,
      minPoint,
      breakPoint,
      apertura: chartData90D[0].apertura,
      cierre: chartData90D[chartData90D.length - 1][field],
      firstFecha: chartData90D[0].fecha,
      lastFecha: chartData90D[chartData90D.length - 1].fecha,
    };
  }, [chartData90D, tab90D]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 1200,
            background: tokens.ink,
            color: "#FFFFFF",
            padding: "10px 16px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            boxShadow: "0 6px 20px rgba(14,21,36,0.25)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Check size={15} color="#7FD9BE" />
          {toast}
        </div>
      )}

      {/* CABECERA GLOBAL */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px", color: tokens.gold, marginBottom: 4 }}>
            Tablero Ejecutivo · Corte {formatDateShort(data90D?.fechaCorte || activeDias90D[0]?.fecha)}
          </div>
          <h1 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 24, fontWeight: 600, color: tokens.ink }}>
            {modoDashboard === "panel_90d"
              ? "Cashflow Proyectado 90D — Link, Proyectos & Consolidado"
              : "Cashflow Anual por Proyecto — 2027 a 2029"}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: tokens.textMuted }}>
            {modoDashboard === "panel_90d"
              ? "Cualquier cambio en Cash Link, Boulevard, Neuquén o #300 T3-T4 recalcula y se refleja en tiempo real en el Consolidado Grupo."
              : "Presupuesto de equilibrio 2027 y curvas de obra 2027–2029 por emprendimiento."}
          </p>
          {modoDashboard === "panel_90d" && sheetConfig?.spreadsheetId && (
            <div style={{ marginTop: 4, fontSize: 11.5, color: tokens.textMuted }}>
              Planilla vinculada: <strong style={{ color: tokens.ink }}>{sheetConfig.spreadsheetTitle || "Google Sheets"}</strong>
              {sheetConfig.sheetName ? ` · ${sheetConfig.sheetName}` : ""}
              {hasGoogleSession ? " · Sesión Google conectada" : " · Se solicitará acceso Google al sincronizar"}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {/* Selector de Modo Principal: 90D Oficial vs Anual 2027 */}
          <div style={{ display: "inline-flex", alignItems: "center", background: tokens.surface, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, overflow: "hidden" }}>
            <button
              type="button"
              onClick={() => setModoDashboard("panel_90d")}
              style={{
                padding: "7px 12px",
                fontSize: 12,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                whiteSpace: "nowrap",
                background: modoDashboard === "panel_90d" ? tokens.ink : "transparent",
                color: modoDashboard === "panel_90d" ? "#fff" : tokens.textMuted,
              }}
            >
              Panel 90D (Dic 26 – Mar 27)
            </button>
            <button
              type="button"
              onClick={() => setModoDashboard("anual")}
              style={{
                padding: "7px 12px",
                fontSize: 12,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                whiteSpace: "nowrap",
                background: modoDashboard === "anual" ? tokens.ink : "transparent",
                color: modoDashboard === "anual" ? "#fff" : tokens.textMuted,
              }}
            >
              Curvas 2027–2029
            </button>
          </div>

          {/* Toggle ARS / USD + TC */}
          <div style={{ display: "inline-flex", alignItems: "center", background: tokens.surface, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, overflow: "hidden" }}>
            <button
              type="button"
              onClick={() => setMoneda("ARS")}
              style={{
                padding: "6px 11px",
                fontSize: 12,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                whiteSpace: "nowrap",
                background: moneda === "ARS" ? tokens.ink : "transparent",
                color: moneda === "ARS" ? "#fff" : tokens.textMuted,
              }}
            >
              ARS ($)
            </button>
            <button
              type="button"
              onClick={() => setMoneda("USD")}
              style={{
                padding: "6px 11px",
                fontSize: 12,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                whiteSpace: "nowrap",
                background: moneda === "USD" ? tokens.ink : "transparent",
                color: moneda === "USD" ? "#fff" : tokens.textMuted,
              }}
            >
              USD (US$)
            </button>
          </div>

          <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: tokens.surface, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, padding: "5px 9px" }}>
            <span style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 600 }}>TC</span>
            <input
              type="number"
              value={tcCustom}
              onChange={(e) => setTcCustom(e.target.value)}
              style={{ width: 58, border: "none", outline: "none", fontFamily: tokens.fontMono, fontSize: 12.5, fontWeight: 600, color: tokens.ink, textAlign: "right" }}
            />
          </div>

          <button
            type="button"
            onClick={modoDashboard === "panel_90d" ? handleExport90DExcel : handleExportAnualExcel}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 13px",
              background: tokens.ink,
              color: "#fff",
              border: `1px solid ${tokens.ink}`,
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <Download size={14} color={tokens.gold} />
            Exportar Excel
          </button>
        </div>
      </div>

      {/* ========================================================================
          MODO 1: PANEL CASHFLOW PROYECTADO 90D (CORTE 2026-12-03 · TC $1.680)
          ======================================================================== */}
      {modoDashboard === "panel_90d" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* NAVEGACIÓN DE ENTIDADES 90D + CONTROLES DE ESCALA */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
              padding: "8px 10px",
              background: tokens.surface,
              border: `1px solid ${tokens.rule}`,
              borderRadius: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <TabButton
                active={tab90D === "consolidado"}
                onClick={() => setTab90D("consolidado")}
                icon={<Layers size={14} />}
                label="Consolidado Grupo"
              />
              <span style={{ width: 1, height: 20, background: tokens.rule, margin: "0 2px" }} />
              <TabButton
                active={tab90D === "cash_link"}
                onClick={() => setTab90D("cash_link")}
                icon={<Building2 size={14} />}
                label="Cash Link"
                dotColor="#0E1524"
              />
              <span style={{ width: 1, height: 20, background: tokens.rule, margin: "0 2px" }} />
              <TabButton
                active={tab90D === "proyectos"}
                onClick={() => setTab90D("proyectos")}
                label="Cash Proyectos (3)"
                dotColor={tokens.gold}
              />
              {ENTIDADES_90D_META.filter((m) => m.segmento === "proyectos").map((m) => (
                <TabButton
                  key={m.id}
                  active={tab90D === m.id}
                  onClick={() => setTab90D(m.id)}
                  label={m.nombre}
                  dotColor={m.color}
                />
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {/* Toggle Mensual vs Diaria (65 días) */}
              <div style={{ display: "inline-flex", alignItems: "center", background: tokens.surfaceMuted, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, overflow: "hidden" }}>
                <button
                  type="button"
                  onClick={() => setEscala90D("mensual")}
                  style={{
                    padding: "5px 10px",
                    fontSize: 11.5,
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    background: escala90D === "mensual" ? tokens.ink : "transparent",
                    color: escala90D === "mensual" ? "#fff" : tokens.textMuted,
                  }}
                >
                  Resumen Mensual
                </button>
                <button
                  type="button"
                  onClick={() => setEscala90D("diaria")}
                  style={{
                    padding: "5px 10px",
                    fontSize: 11.5,
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    background: escala90D === "diaria" ? tokens.ink : "transparent",
                    color: escala90D === "diaria" ? "#fff" : tokens.textMuted,
                  }}
                >
                  Detalle {activeDias90D.length} Días
                </button>
              </div>

              {escala90D === "diaria" && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: tokens.surface, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, padding: "4px 8px" }}>
                  <CalendarDays size={13} color={tokens.textMuted} />
                  <select
                    value={mesFiltro90D}
                    onChange={(e) => setMesFiltro90D(e.target.value)}
                    style={{ border: "none", background: "transparent", fontSize: 11.5, fontWeight: 600, color: tokens.ink, outline: "none", cursor: "pointer" }}
                  >
                    <option value="TODOS">Todos ({activeDias90D.length} días)</option>
                    {activeMeses90D.map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {typeof onSync90DFromSheet === "function" && (
                <button
                  type="button"
                  onClick={handlePull90DFromSheet}
                  disabled={sheetSyncBusy || isGoogleLoggingIn || syncingMain}
                  title={sheetConfig?.spreadsheetId ? "Leer Cash Link y Proyectos directamente desde tu Google Sheet" : "Vincular Google Sheet en Configuración"}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "6px 11px",
                    background: "#FFFFFF",
                    color: tokens.ink,
                    border: `1px solid ${tokens.ruleStrong}`,
                    borderRadius: 6,
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: sheetSyncBusy || isGoogleLoggingIn ? "wait" : "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  <FileSpreadsheet size={12} color="#1E7B5E" />
                  {sheetSyncBusy
                    ? "Leyendo Sheet..."
                    : sheetConfig?.spreadsheetId
                    ? "Actualizar desde Sheet"
                    : "Vincular Google Sheet"}
                </button>
              )}

              {typeof onSyncLink90DToMain === "function" && (
                <button
                  type="button"
                  onClick={handleSyncToMainClick}
                  disabled={syncingMain || sheetSyncBusy}
                  title="Toma los últimos valores del Google Sheet (si está vinculado) y actualiza Resumen y Movimientos Diarios con Cash Link y el TC"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "6px 11px",
                    background: "#F0FDF4",
                    color: tokens.positive,
                    border: "1px solid #BBF7D0",
                    borderRadius: 6,
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: syncingMain ? "wait" : "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  <RefreshCw size={12} />
                  {syncingMain ? "Actualizando..." : "Aplicar Link a Resumen"}
                </button>
              )}

              <button
                type="button"
                onClick={handleReset90D}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "6px 10px",
                  background: tokens.surface,
                  color: tokens.textMuted,
                  border: `1px solid ${tokens.rule}`,
                  borderRadius: 6,
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <RotateCcw size={12} />
                Restaurar 90D
              </button>
            </div>
          </div>

          {sheetSyncError && (
            <div style={{
              fontSize: 12.5,
              padding: "9px 13px",
              borderRadius: 8,
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              color: "#991B1B",
              fontWeight: 500,
            }}>
              {sheetSyncError}
            </div>
          )}

          {/* 4 INDICADORES CLAVE DE LA VISTA ACTIVA */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <KpiCard
              label="Saldo Inicial Total"
              value={formatVal(active90DCalc.saldoInicialTotal)}
              sub={`Corte ${formatDateShort(data90D?.fechaCorte || activeDias90D[0]?.fecha)} · Ingresos 90D: ${formatVal(active90DCalc.totalIngresos, true)}`}
              color={tokens.ink}
            />
            <KpiCard
              label="Día de Quiebre"
              value={active90DCalc.primerQuiebre ? formatDateShort(active90DCalc.primerQuiebre) : "Sin quiebre"}
              sub={
                active90DCalc.primerQuiebre
                  ? `Primer saldo negativo en proyección 90D`
                  : `Caja positiva los 65 días hábiles`
              }
              color={active90DCalc.primerQuiebre ? tokens.negative : tokens.positive}
            />
            <KpiCard
              label="Importe de Quiebre"
              value={active90DCalc.primerQuiebre ? formatVal(active90DCalc.importeQuiebre) : formatVal(0)}
              sub={
                active90DCalc.primerQuiebre
                  ? `Saldo el ${formatDateShort(active90DCalc.primerQuiebre)} · Mín: ${formatVal(active90DCalc.saldoMinimo, true)}`
                  : `Cierre 90D: ${formatVal(active90DCalc.saldoFinal, true)}`
              }
              color={active90DCalc.primerQuiebre ? tokens.negative : tokens.positive}
            />
            <KpiCard
              label="Necesidad de Financiamiento"
              value={formatVal(active90DCalc.necesidadFinanciamiento)}
              sub={
                active90DCalc.necesidadFinanciamiento > 0
                  ? `Pico máx. el ${formatDateShort(active90DCalc.fechaMinimo)} · Cierre: ${formatVal(active90DCalc.saldoFinal, true)}`
                  : `Egresos 90D: ${formatVal(active90DCalc.totalEgresos, true)} · Posición: ${formatVal(active90DCalc.posicionNeta, true)}`
              }
              color={active90DCalc.necesidadFinanciamiento > 0 ? tokens.negative : tokens.positive}
            />
          </div>

          {/* GRÁFICO EVOLUCIÓN DIARIA 90D (PRIMERO EL GRÁFICO, LUEGO LA TABLA) */}
          <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16.5, fontWeight: 600, color: tokens.ink }}>
                  {chartMode90D === "comparativa"
                    ? "Comparativa Diaria por Unidad · Consolidado vs Link vs Proyectos"
                    : chartMode90D === "flujos"
                    ? `Flujo Diario de Ingresos vs Egresos · ${active90DEntity?.nombre || ""}`
                    : tab90D === "consolidado"
                    ? "Evolución Diaria de Caja · Consolidado vs Cash Link vs Cash Proyectos"
                    : tab90D === "proyectos"
                    ? "Evolución Diaria de Caja · Cash Proyectos vs Boulevard, Neuquén y #300 T3-T4"
                    : `Evolución Diaria de Saldo Acumulado · ${active90DEntity?.nombre || ""}`}
                </h3>
                <div style={{ fontSize: 12, color: tokens.textMuted, marginTop: 2 }}>
                  Trayectoria día a día ({chartData90D.length} días hábiles · {moneda}) · Umbral de solvencia en {simbolo}0
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {/* Selector de vista del gráfico */}
                <div style={{ display: "inline-flex", background: "#F3F4F0", borderRadius: 7, padding: 3, border: `1px solid ${tokens.rule}` }}>
                  {[
                    { id: "saldo", label: "Curva de Caja" },
                    { id: "flujos", label: "Ingresos vs Egresos" },
                    { id: "comparativa", label: "Por Unidad" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setChartMode90D(m.id)}
                      style={{
                        padding: "5px 11px",
                        borderRadius: 5,
                        border: "none",
                        fontSize: 11.5,
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        background: chartMode90D === m.id ? tokens.ink : "transparent",
                        color: chartMode90D === m.id ? "#FFFFFF" : tokens.textMuted,
                        transition: "all 0.15s ease",
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Zoom rápido por mes en el gráfico */}
                <div style={{ display: "inline-flex", background: "#F3F4F0", borderRadius: 7, padding: 3, border: `1px solid ${tokens.rule}` }}>
                  {[
                    { id: "TODOS", label: `${activeDias90D.length}D` },
                    ...activeMeses90D.map((m) => ({
                      id: m.id,
                      label: m.label.split(" ")[0],
                    })),
                  ].map((mz) => (
                    <button
                      key={mz.id}
                      type="button"
                      onClick={() => setChartMes90D(mz.id)}
                      style={{
                        padding: "5px 8px",
                        borderRadius: 5,
                        border: "none",
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        background: chartMes90D === mz.id ? "#FFFFFF" : "transparent",
                        color: chartMes90D === mz.id ? tokens.ink : tokens.textMuted,
                        boxShadow: chartMes90D === mz.id ? "0 1px 2px rgba(14,21,36,0.08)" : "none",
                      }}
                    >
                      {mz.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ width: "100%", height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData90D} margin={{ top: 12, right: 18, left: 4, bottom: 4 }}>
                  <defs>
                    <linearGradient id="splitSaldo90DFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={tokens.positive} stopOpacity={0.24} />
                      <stop offset={`${(chartMeta90D.splitOffset * 100).toFixed(2)}%`} stopColor={tokens.positive} stopOpacity={0.04} />
                      <stop offset={`${(chartMeta90D.splitOffset * 100).toFixed(2)}%`} stopColor={tokens.negative} stopOpacity={0.06} />
                      <stop offset="100%" stopColor={tokens.negative} stopOpacity={0.24} />
                    </linearGradient>
                    <linearGradient id="ingresosLineFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={tokens.positive} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={tokens.positive} stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="egresosLineFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={tokens.negative} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={tokens.negative} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECE7" />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={26}
                    tick={{ fontSize: 11, fill: tokens.textMuted, fontFamily: tokens.fontMono }}
                    dy={6}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={72}
                    tick={{ fontSize: 11, fill: tokens.textMuted, fontFamily: tokens.fontMono }}
                    tickFormatter={(v) => {
                      const abs = Math.abs(v);
                      const s = v < 0 ? "-" : "";
                      if (abs >= 1e9) return `${s}${simbolo}${(abs / 1e9).toFixed(1)}B`;
                      if (abs >= 1e6) return `${s}${simbolo}${(abs / 1e6).toFixed(0)}M`;
                      if (abs >= 1e3) return `${s}${simbolo}${(abs / 1e3).toFixed(0)}K`;
                      return `${s}${simbolo}${v}`;
                    }}
                  />
                  <Tooltip
                    cursor={{ stroke: "#94A3B8", strokeWidth: 1, strokeDasharray: "3 3" }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const pt = payload[0]?.payload;
                      if (!pt) return null;
                      return (
                        <div style={{
                          background: "#0F172A",
                          color: "#FFFFFF",
                          padding: "11px 14px",
                          borderRadius: 8,
                          border: "1px solid #334155",
                          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.28)",
                          minWidth: 230,
                          fontFamily: tokens.fontBody,
                        }}>
                          <div style={{ fontSize: 11, color: "#94A3B8", fontWeight: 600, marginBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 5 }}>
                            Día {pt.dia} · {formatDateShort(pt.fecha)}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
                            {payload.map((entry) => {
                              const val = Number(entry.value || 0);
                              return (
                                <div key={entry.dataKey} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
                                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#E2E8F0" }}>
                                    <span style={{ width: 8, height: 2.5, background: entry.color || "#fff", borderRadius: 2 }} />
                                    {entry.name}
                                  </span>
                                  <span style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, color: val < 0 ? "#FCA5A5" : "#F8FAFC" }}>
                                    {val < 0 ? "-" : ""}{simbolo} {fmt(Math.abs(val))}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                          {chartMode90D === "saldo" && (
                            <div style={{ marginTop: 8, paddingTop: 6, borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11, color: "#94A3B8" }}>
                              <span>Ing: <strong style={{ color: "#86EFAC", fontFamily: tokens.fontMono }}>{simbolo} {fmt(pt.ingresos)}</strong></span>
                              <span>Egr: <strong style={{ color: "#FCA5A5", fontFamily: tokens.fontMono }}>{simbolo} {fmt(pt.egresos)}</strong></span>
                            </div>
                          )}
                          {chartMode90D === "flujos" && (
                            <div style={{ marginTop: 8, paddingTop: 6, borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11, color: "#94A3B8" }}>
                              <span>Saldo acum.:</span>
                              <strong style={{ color: pt.saldo < 0 ? "#FCA5A5" : "#86EFAC", fontFamily: tokens.fontMono }}>
                                {pt.saldo < 0 ? "-" : ""}{simbolo} {fmt(Math.abs(pt.saldo))}
                              </strong>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} iconType="plainline" />
                  <ReferenceLine y={0} stroke="#64748B" strokeDasharray="4 4" strokeWidth={1.2} />

                  {chartMode90D === "saldo" && (
                    tab90D === "consolidado" ? (
                      <>
                        <Area
                          type="monotone"
                          dataKey="consSaldo"
                          name="Saldo Consolidado Grupo"
                          stroke={tokens.ink}
                          strokeWidth={2.6}
                          fill="url(#splitSaldo90DFill)"
                          dot={false}
                          activeDot={{ r: 4.5, fill: tokens.ink, stroke: "#fff", strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="linkSaldo"
                          name="Cash Link"
                          stroke="#64748B"
                          strokeWidth={1.8}
                          strokeDasharray="5 3"
                          dot={false}
                          activeDot={{ r: 3.5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="proySaldo"
                          name="Cash Proyectos"
                          stroke={tokens.gold}
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4 }}
                        />
                      </>
                    ) : tab90D === "proyectos" ? (
                      <>
                        <Area
                          type="monotone"
                          dataKey="proySaldo"
                          name="Subtotal Cash Proyectos"
                          stroke={tokens.ink}
                          strokeWidth={2.6}
                          fill="url(#splitSaldo90DFill)"
                          dot={false}
                          activeDot={{ r: 4.5, fill: tokens.ink, stroke: "#fff", strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="blvSaldo"
                          name="Boulevard"
                          stroke="#B8862A"
                          strokeWidth={1.9}
                          dot={false}
                          activeDot={{ r: 3.5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="nqnSaldo"
                          name="Neuquén"
                          stroke="#0E7C66"
                          strokeWidth={1.9}
                          dot={false}
                          activeDot={{ r: 3.5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="t300Saldo"
                          name="#300 T3-T4"
                          stroke="#3B82F6"
                          strokeWidth={1.9}
                          dot={false}
                          activeDot={{ r: 3.5 }}
                        />
                      </>
                    ) : (
                      <Area
                        type="monotone"
                        dataKey="saldo"
                        name={`Saldo ${active90DEntity?.nombre || ""}`}
                        stroke={tokens.ink}
                        strokeWidth={2.5}
                        fill="url(#splitSaldo90DFill)"
                        dot={false}
                        activeDot={{ r: 4.5, fill: tokens.ink, stroke: "#fff", strokeWidth: 2 }}
                      />
                    )
                  )}

                  {chartMode90D === "saldo" && chartMeta90D.breakPoint && (
                    <ReferenceDot
                      x={chartMeta90D.breakPoint.label}
                      y={tab90D === "consolidado" ? chartMeta90D.breakPoint.consSaldo : tab90D === "proyectos" ? chartMeta90D.breakPoint.proySaldo : chartMeta90D.breakPoint.saldo}
                      r={5}
                      fill={tokens.negative}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  )}

                  {chartMode90D === "flujos" && (
                    <>
                      <Area
                        type="monotone"
                        dataKey="ingresos"
                        name="Ingresos Diarios"
                        stroke={tokens.positive}
                        strokeWidth={2.2}
                        fill="url(#ingresosLineFill)"
                        dot={false}
                        activeDot={{ r: 4, fill: tokens.positive }}
                      />
                      <Area
                        type="monotone"
                        dataKey="egresos"
                        name="Egresos Diarios"
                        stroke={tokens.negative}
                        strokeWidth={2.2}
                        fill="url(#egresosLineFill)"
                        dot={false}
                        activeDot={{ r: 4, fill: tokens.negative }}
                      />
                    </>
                  )}

                  {chartMode90D === "comparativa" && (
                    <>
                      <Line type="monotone" dataKey="consSaldo" name="Consolidado Grupo" stroke={tokens.ink} strokeWidth={2.6} dot={false} activeDot={{ r: 4 }} />
                      <Line type="monotone" dataKey="linkSaldo" name="Cash Link" stroke="#64748B" strokeWidth={1.9} dot={false} activeDot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="blvSaldo" name="Boulevard" stroke="#B8862A" strokeWidth={1.9} dot={false} activeDot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="nqnSaldo" name="Neuquén" stroke="#0E7C66" strokeWidth={1.9} dot={false} activeDot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="t300Saldo" name="#300 T3-T4" stroke="#3B82F6" strokeWidth={1.9} dot={false} activeDot={{ r: 3.5 }} />
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Franja de exposición del gráfico (lectura rápida del período visible) */}
            <div style={{
              paddingTop: 12,
              borderTop: `1px solid ${tokens.rule}`,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
              gap: 12,
              fontSize: 12,
            }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", color: tokens.textMuted, letterSpacing: "0.4px" }}>
                  Apertura ({formatDateShort(chartMeta90D.firstFecha)})
                </div>
                <div style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: 13.5, color: chartMeta90D.apertura < 0 ? tokens.negative : tokens.ink, marginTop: 2 }}>
                  {chartMeta90D.apertura < 0 ? "-" : ""}{simbolo} {fmt(Math.abs(chartMeta90D.apertura))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", color: tokens.textMuted, letterSpacing: "0.4px" }}>
                  Día de Quiebre (Tramo)
                </div>
                <div style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: 13.5, color: chartMeta90D.breakPoint ? tokens.negative : tokens.positive, marginTop: 2 }}>
                  {chartMeta90D.breakPoint
                    ? `${formatDateShort(chartMeta90D.breakPoint.fecha)} · -${simbolo} ${fmt(Math.abs(tab90D === "consolidado" ? chartMeta90D.breakPoint.consSaldo : tab90D === "proyectos" ? chartMeta90D.breakPoint.proySaldo : chartMeta90D.breakPoint.saldo))}`
                    : "Sin quiebre en tramo"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", color: tokens.textMuted, letterSpacing: "0.4px" }}>
                  Piso / Valle del Tramo
                </div>
                <div style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: 13.5, color: chartMeta90D.minPoint && (tab90D === "consolidado" ? chartMeta90D.minPoint.consSaldo : tab90D === "proyectos" ? chartMeta90D.minPoint.proySaldo : chartMeta90D.minPoint.saldo) < 0 ? tokens.negative : tokens.positive, marginTop: 2 }}>
                  {chartMeta90D.minPoint
                    ? `${(tab90D === "consolidado" ? chartMeta90D.minPoint.consSaldo : tab90D === "proyectos" ? chartMeta90D.minPoint.proySaldo : chartMeta90D.minPoint.saldo) < 0 ? "-" : ""}${simbolo} ${fmt(Math.abs(tab90D === "consolidado" ? chartMeta90D.minPoint.consSaldo : tab90D === "proyectos" ? chartMeta90D.minPoint.proySaldo : chartMeta90D.minPoint.saldo))} (${chartMeta90D.minPoint.label})`
                    : `${simbolo} 0`}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", color: tokens.textMuted, letterSpacing: "0.4px" }}>
                  Cierre ({formatDateShort(chartMeta90D.lastFecha)})
                </div>
                <div style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, fontSize: 13.5, color: chartMeta90D.cierre < 0 ? tokens.negative : tokens.positive, marginTop: 2 }}>
                  {chartMeta90D.cierre < 0 ? "-" : ""}{simbolo} {fmt(Math.abs(chartMeta90D.cierre))}
                </div>
              </div>
            </div>
          </div>

          {/* TABLA RESUMEN DE LAS ENTIDADES DENTRO DEL CONSOLIDADO O CASH PROYECTOS */}
          {(tab90D === "consolidado" || tab90D === "proyectos") && (
            <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, overflow: "hidden" }}>
              <div style={{ padding: "13px 18px", borderBottom: `1px solid ${tokens.rule}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16.5, fontWeight: 600, color: tokens.ink }}>
                    {tab90D === "consolidado"
                      ? "Desglose Consolidado 90D · Cash Link + Cash Proyectos"
                      : "Desglose Cash Proyectos (Boulevard + Neuquén + #300 T3-T4)"}
                  </h2>
                  <div style={{ fontSize: 12, color: tokens.textMuted, marginTop: 2 }}>
                    Hacé clic en cualquier entidad para editar sus días o rubros; el consolidado se recalcula al instante.
                  </div>
                </div>
              </div>

              <div className="table-scroll" style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: "#F6F7F4", borderBottom: `1px solid ${tokens.ruleStrong}`, color: tokens.textMuted, textTransform: "uppercase", fontSize: 10.5, letterSpacing: "0.4px" }}>
                      <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 700 }}>Entidad / Bloque</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Saldo Inicial</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Ingresos 90D</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Egresos 90D</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Posición 90D</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Saldo Final</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Día de Quiebre</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>Importe de Quiebre</th>
                      <th style={{ padding: "10px 16px", textAlign: "right", fontWeight: 700 }}>Necesidad Financiamiento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ...(tab90D === "consolidado" ? [{ id: "cash_link", nombre: "Cash Link (Grupo Link)", color: "#0E1524", isLink: true }] : []),
                      { id: "boulevard", nombre: "Boulevard", color: "#B8862A" },
                      { id: "neuquen", nombre: "Neuquén", color: "#0E7C66" },
                      { id: "300_t3_t4", nombre: "#300 T3-T4", color: "#3B82F6" },
                      { id: "proyectos", nombre: "Subtotal Cash Proyectos", color: tokens.gold, isSubtotal: true },
                      ...(tab90D === "consolidado" ? [{ id: "consolidado", nombre: "Consolidado Grupo (Link + Proyectos)", color: tokens.ink, isTotal: true }] : []),
                    ].map((row) => {
                      const c = calcs90D[row.id];
                      const rowBg = row.isTotal ? tokens.ink : row.isSubtotal ? "#F4F6F1" : "#FFFFFF";
                      const rowColor = row.isTotal ? "#FFFFFF" : tokens.ink;
                      return (
                        <tr
                          key={row.id}
                          onClick={() => {
                            if (row.id !== tab90D) setTab90D(row.id);
                          }}
                          style={{
                            borderBottom: `1px solid ${tokens.rule}`,
                            background: rowBg,
                            color: rowColor,
                            cursor: row.id !== tab90D ? "pointer" : "default",
                            fontWeight: row.isTotal || row.isSubtotal ? 700 : 500,
                          }}
                        >
                          <td style={{ padding: "11px 16px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", background: row.isTotal ? "#7FD9BE" : row.color, flexShrink: 0 }} />
                              <span>{row.nombre}</span>
                            </div>
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums" }}>
                            {formatVal(c.saldoInicialTotal)}
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: row.isTotal ? "#86EFAC" : tokens.positive }}>
                            {formatVal(c.totalIngresos)}
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: row.isTotal ? "#FCA5A5" : tokens.negative }}>
                            {formatVal(c.totalEgresos)}
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: c.posicionNeta >= 0 ? (row.isTotal ? "#86EFAC" : tokens.positive) : (row.isTotal ? "#FCA5A5" : tokens.negative) }}>
                            {formatVal(c.posicionNeta)}
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: c.saldoFinal >= 0 ? rowColor : (row.isTotal ? "#FCA5A5" : tokens.negative) }}>
                            {formatVal(c.saldoFinal)}
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontSize: 11.5, color: c.primerQuiebre ? (row.isTotal ? "#FCA5A5" : tokens.negative) : (row.isTotal ? "#86EFAC" : tokens.positive) }}>
                            {c.primerQuiebre ? formatDateShort(c.primerQuiebre) : "Sin quiebre"}
                          </td>
                          <td style={{ padding: "11px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: c.primerQuiebre ? (row.isTotal ? "#FCA5A5" : tokens.negative) : (row.isTotal ? "#86EFAC" : tokens.positive) }}>
                            {c.primerQuiebre ? formatVal(c.importeQuiebre) : formatVal(0)}
                          </td>
                          <td style={{ padding: "11px 16px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: c.necesidadFinanciamiento > 0 ? (row.isTotal ? "#FCA5A5" : tokens.negative) : (row.isTotal ? "#86EFAC" : tokens.positive) }}>
                            {c.necesidadFinanciamiento > 0 ? formatVal(c.necesidadFinanciamiento) : formatVal(0)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MATRIZ 90D: SI ESTÁ EN CONSOLIDADO RENDERIZA LOS 3 BLOQUES (LINK + PROYECTOS + CONSOLIDADO GRUPO) */}
          {tab90D === "consolidado" ? (
            <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: `1px solid ${tokens.rule}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: tokens.ink }}>
                  Planilla Consolidada 90D ({escala90D === "mensual" ? "Acumulado por Mes" : `${diasVisibles90D.length} Días Hábiles`} · {moneda})
                </div>
                <div style={{ fontSize: 12, color: tokens.textMuted }}>
                  Para editar montos, ingresá a la pestaña de Cash Link, Boulevard, Neuquén o #300 T3-T4.
                </div>
              </div>

              <div className="flujo-table-wrap" style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                  <thead>
                    <tr style={{ background: tokens.ink, color: "#fff" }}>
                      <th className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 4, background: tokens.ink, padding: "10px 14px", textAlign: "left", minWidth: 250, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>
                        Concepto ({moneda})
                      </th>
                      {escala90D === "mensual"
                        ? activeMeses90D.map((m) => (
                            <th key={m.id} style={{ padding: "10px 12px", textAlign: "right", minWidth: 120, fontFamily: tokens.fontMono, fontSize: 11, fontWeight: 600 }}>
                              {m.label}
                            </th>
                          ))
                        : diasVisibles90D.map((d) => (
                            <th key={d.fecha} style={{ padding: "8px 10px", textAlign: "right", minWidth: 105, fontFamily: tokens.fontMono, fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap" }}>
                              <div>Día {d.dia}</div>
                              <div style={{ fontSize: 9.5, color: "#CBD5E1", fontWeight: 400 }}>{formatDateShort(d.fecha)}</div>
                            </th>
                          ))}
                      <th style={{ padding: "10px 14px", textAlign: "right", minWidth: 130, background: "#0B1120", fontFamily: tokens.fontMono, fontSize: 11, fontWeight: 700 }}>
                        TOTAL 90D
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* BLOQUE 1: CASH LINK */}
                    <ConsolidatedBlockRows
                      title="CASH LINK (Grupo Link)"
                      open={openSections90D.link}
                      onToggle={() => setOpenSections90D((p) => ({ ...p, link: !p.link }))}
                      entity={data90D.cash_link}
                      calc={calcs90D.cash_link}
                      escala={escala90D}
                      activeDias={activeDias90D}
                      activeMeses={activeMeses90D}
                      diasVisibles={diasVisibles90D}
                      formatPlainNum={formatPlainNum}
                    />
                    {/* BLOQUE 2: CASH PROYECTOS */}
                    <ConsolidatedBlockRows
                      title="CASH PROYECTOS (BOULEVARD + NEUQUEN + #300 T3-T4)"
                      open={openSections90D.proyectos}
                      onToggle={() => setOpenSections90D((p) => ({ ...p, proyectos: !p.proyectos }))}
                      entity={cashProyectos90D}
                      calc={calcs90D.proyectos}
                      escala={escala90D}
                      activeDias={activeDias90D}
                      activeMeses={activeMeses90D}
                      diasVisibles={diasVisibles90D}
                      formatPlainNum={formatPlainNum}
                    />
                    {/* BLOQUE 3: CONSOLIDADO GRUPO */}
                    <tr style={{ background: "#E2E8F0", borderTop: `2px solid ${tokens.ink}` }}>
                      <td colSpan={(escala90D === "mensual" ? activeMeses90D.length : diasVisibles90D.length) + 2} style={{ padding: "8px 14px", fontWeight: 800, fontSize: 11, letterSpacing: "0.4px", color: tokens.ink }}>
                        CONSOLIDADO GRUPO (CASH LINK + CASH PROYECTOS)
                      </td>
                    </tr>
                    <SummaryRow90D label="Saldo Inicial Consolidado" getter={(idx, isM) => (isM ? calcs90D.consolidado.serieMensual[idx].apertura : calcs90D.consolidado.serieDiaria[idx].apertura)} totalVal={calcs90D.consolidado.saldoInicialTotal} escala={escala90D} activeMeses={activeMeses90D} diasVisibles={diasVisibles90D} formatPlainNum={formatPlainNum} bg="#F8FAFC" bold />
                    <SummaryRow90D label="Total Ingresos Consolidado" getter={(idx, isM) => (isM ? calcs90D.consolidado.serieMensual[idx].ingresos : calcs90D.consolidado.serieDiaria[idx].ingresos)} totalVal={calcs90D.consolidado.totalIngresos} escala={escala90D} activeMeses={activeMeses90D} diasVisibles={diasVisibles90D} formatPlainNum={formatPlainNum} bg="#ECFDF5" color={tokens.positive} bold />
                    <SummaryRow90D label="Total Egresos Consolidado" getter={(idx, isM) => (isM ? calcs90D.consolidado.serieMensual[idx].egresos : calcs90D.consolidado.serieDiaria[idx].egresos)} totalVal={calcs90D.consolidado.totalEgresos} escala={escala90D} activeMeses={activeMeses90D} diasVisibles={diasVisibles90D} formatPlainNum={formatPlainNum} bg="#FEF2F2" color={tokens.negative} bold />
                    <SummaryRow90D label="Posición Neta Consolidada" getter={(idx, isM) => (isM ? calcs90D.consolidado.serieMensual[idx].posicion : calcs90D.consolidado.serieDiaria[idx].posicion)} totalVal={calcs90D.consolidado.posicionNeta} escala={escala90D} activeMeses={activeMeses90D} diasVisibles={diasVisibles90D} formatPlainNum={formatPlainNum} bg="#F1F5F9" bold autoColor />
                    <SummaryRow90D label="Saldo Acumulado Consolidado" getter={(idx, isM) => (isM ? calcs90D.consolidado.serieMensual[idx].saldoAcumulado : calcs90D.consolidado.serieDiaria[idx].saldoAcumulado)} totalVal={calcs90D.consolidado.saldoFinal} escala={escala90D} activeMeses={activeMeses90D} diasVisibles={diasVisibles90D} formatPlainNum={formatPlainNum} bg={tokens.ink} color="#FFFFFF" bold dark />
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* MATRIZ INDIVIDUAL O SUBTOTAL PROYECTOS */
            <Entity90DMatrix
              entId={tab90D}
              entity={active90DEntity}
              calc={active90DCalc}
              editable={tab90D !== "proyectos"}
              escala={escala90D}
              activeDias={activeDias90D}
              activeMeses={activeMeses90D}
              diasVisibles={diasVisibles90D}
              moneda={moneda}
              divisor={divisor}
              formatPlainNum={formatPlainNum}
              openIng={openSections90D.ingresos}
              openEg={openSections90D.egresos}
              onToggleIng={() => setOpenSections90D((p) => ({ ...p, ingresos: !p.ingresos }))}
              onToggleEg={() => setOpenSections90D((p) => ({ ...p, egresos: !p.egresos }))}
              editingCell={editing90DCell}
              onStartEdit={setEditing90DCell}
              onCommitEdit={commit90DCellEdit}
              onSwitchToDiaria={() => setEscala90D("diaria")}
            />
          )}
        </div>
      )}

      {/* ========================================================================
          MODO 2: PROYECCIÓN ANUAL PRESUPUESTARIA 2027–2029 (CONSERVA EL MODELO)
          ======================================================================== */}
      {modoDashboard === "anual" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "8px 10px", background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <TabButton active={vistaId === "consolidado"} onClick={() => setVistaId("consolidado")} icon={<Layers size={14} />} label="Consolidado (Link vs Socios)" />
              <span style={{ width: 1, height: 20, background: tokens.rule, margin: "0 2px" }} />
              <TabButton active={vistaId === "grupo_link"} onClick={() => setVistaId("grupo_link")} icon={<Building2 size={14} />} label="Grupo Link" dotColor="#0E1524" />
              <span style={{ width: 1, height: 20, background: tokens.rule, margin: "0 2px" }} />
              <TabButton active={vistaId === "socios_consolidado"} onClick={() => setVistaId("socios_consolidado")} label="Socios (4 Proyectos)" />
              {PROYECTOS_CASHFLOW_META.filter((m) => m.segmento === "socios").map((m) => (
                <TabButton key={m.id} active={vistaId === m.id} onClick={() => setVistaId(m.id)} label={m.nombre} dotColor={m.color} />
              ))}
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: tokens.surfaceMuted, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, padding: "5px 10px" }}>
              <CalendarRange size={14} color={tokens.textMuted} />
              <select
                value={horizonteId}
                onChange={(e) => setHorizonteId(e.target.value)}
                style={{ border: "none", background: "transparent", fontSize: 12, fontWeight: 600, color: tokens.ink, outline: "none", cursor: "pointer" }}
              >
                {HORIZONTES_ANUAL.map((h) => (
                  <option key={h.id} value={h.id}>{h.label}</option>
                ))}
              </select>
            </div>
          </div>

          {vistaId === "consolidado" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
                <SegmentSummaryCard
                  title="Bloque 1 · Grupo Link (Presupuesto 2027)"
                  subtitle="Estructura Azlepi, Obras Propios y Cupos"
                  calc={calculosPorProyecto.grupo_link}
                  formatVal={formatVal}
                  onAbrir={() => setVistaId("grupo_link")}
                  accentColor="#0E1524"
                />
                <SegmentSummaryCard
                  title="Bloque 2 · Proyectos Socios (4)"
                  subtitle="Neuquén, Boulevard, #300 - T3 + AM y #300 - T4 + AM"
                  calc={sociosConsolidado.calc}
                  formatVal={formatVal}
                  onAbrir={() => setVistaId("socios_consolidado")}
                  accentColor={tokens.gold}
                />
              </div>

              <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, padding: "18px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16.5, fontWeight: 600, color: tokens.ink }}>
                      Curva Anual Comparativa por Proyecto ({moneda})
                    </h3>
                    <div style={{ fontSize: 12, color: tokens.textMuted, marginTop: 2 }}>
                      Evolución mensual de saldo acumulado proyectado por unidad
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetProjectOrAll}
                    style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 10px", background: tokens.surfaceMuted, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                  >
                    <RotateCcw size={13} color={tokens.gold} />
                    Restaurar Base
                  </button>
                </div>
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={carteraConsolidada} margin={{ top: 12, right: 18, left: 4, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAECE7" />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: tokens.textMuted, fontFamily: tokens.fontMono }} dy={6} />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        width={72}
                        tick={{ fontSize: 11, fill: tokens.textMuted, fontFamily: tokens.fontMono }}
                        tickFormatter={(v) => (Math.abs(v) >= 1e9 ? `${simbolo}${(v / 1e9).toFixed(1)}B` : Math.abs(v) >= 1e6 ? `${simbolo}${(v / 1e6).toFixed(0)}M` : `${simbolo}${v}`)}
                      />
                      <Tooltip
                        cursor={{ stroke: "#94A3B8", strokeWidth: 1, strokeDasharray: "3 3" }}
                        content={({ active, payload, label }) => {
                          if (!active || !payload || !payload.length) return null;
                          return (
                            <div style={{ background: "#0F172A", color: "#fff", padding: "10px 14px", borderRadius: 8, border: "1px solid #334155", boxShadow: "0 8px 24px rgba(15,23,42,0.28)", minWidth: 210 }}>
                              <div style={{ fontSize: 11, color: "#94A3B8", fontWeight: 600, marginBottom: 6, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 4 }}>{label}</div>
                              <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
                                {payload.map((entry) => {
                                  const val = Number(entry.value || 0);
                                  return (
                                    <div key={entry.dataKey} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#E2E8F0" }}>
                                        <span style={{ width: 8, height: 2.5, background: entry.color || "#fff", borderRadius: 2 }} />
                                        {entry.name}
                                      </span>
                                      <span style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, color: val < 0 ? "#FCA5A5" : "#F8FAFC" }}>
                                        {val < 0 ? "-" : ""}{simbolo} {fmt(Math.abs(val))}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} iconType="plainline" />
                      <ReferenceLine y={0} stroke="#64748B" strokeDasharray="4 4" strokeWidth={1.2} />
                      <Line type="monotone" dataKey="grupoLinkSaldo" name="Grupo Link" stroke="#0E1524" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                      <Line type="monotone" dataKey="neuquenSaldo" name="Neuquén" stroke="#0E7C66" strokeWidth={2} dot={false} activeDot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="boulevardSaldo" name="Boulevard" stroke="#B8862A" strokeWidth={2} dot={false} activeDot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="t3Saldo" name="#300 - T3 + AM" stroke="#3B82F6" strokeWidth={2} dot={false} activeDot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="t4Saldo" name="#300 - T4 + AM" stroke="#6366F1" strokeWidth={2} dot={false} activeDot={{ r: 3.5 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {(isIndividualAnual || vistaId === "socios_consolidado") && activeCalc && activeFlow && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <h2 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 18, fontWeight: 600, color: tokens.ink }}>
                    {activeMeta ? activeMeta.nombre : "Consolidado Proyectos Socios (4)"}
                  </h2>
                  {activeMeta && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 6, fontSize: 12, color: tokens.inkSoft }}>
                      <span>Superficie: <strong style={{ fontFamily: tokens.fontMono }}>{fmt(activeMeta.m2_totales)} m²</strong></span>
                      <span>·</span>
                      <span>Avance: <strong style={{ fontFamily: tokens.fontMono }}>{activeMeta.avance_pct.toFixed(1)}%</strong></span>
                      <span>·</span>
                      <span>Saldo obra: <strong style={{ fontFamily: tokens.fontMono }}>{formatVal(activeMeta.saldo_obra_pendiente, true)}</strong></span>
                      <span>·</span>
                      <span>Stock Link: <strong style={{ fontFamily: tokens.fontMono }}>{stockByProject[activeMeta.id]?.disponibles || 0} u. (US$ {fmt(Math.round(stockByProject[activeMeta.id]?.valorDisponibleUsd || 0))})</strong></span>
                    </div>
                  )}
                </div>
                {isIndividualAnual && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {vistaId === "grupo_link" && (
                      <button type="button" onClick={handleSyncGrupoLinkWithPlan} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 11px", background: tokens.surfaceMuted, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                        <RefreshCw size={13} color={tokens.gold} /> Sincronizar Presupuesto
                      </button>
                    )}
                    {activeMeta?.segmento === "socios" && (
                      <button type="button" onClick={() => handleCubrirDeficitSocios(vistaId)} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 11px", background: "#F0FDF4", color: tokens.positive, border: "1px solid #BBF7D0", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                        <Wand2 size={13} /> Cubrir Déficit
                      </button>
                    )}
                    <button type="button" onClick={openDistModal} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "7px 11px", background: tokens.surfaceMuted, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                      <SlidersHorizontal size={13} color={tokens.gold} /> Distribuir Curva S
                    </button>
                  </div>
                )}
              </div>

              {distModalOpen && isIndividualAnual && (
                <div style={{ background: "#F9FAF7", border: `1px solid ${tokens.ruleStrong}`, borderRadius: 10, padding: "14px 16px", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end" }}>
                  <div>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: tokens.textMuted, marginBottom: 4 }}>Rubro</label>
                    <select value={distConfig.rowId} onChange={(e) => setDistConfig((p) => ({ ...p, rowId: e.target.value }))} style={{ padding: "6px 9px", borderRadius: 6, border: `1px solid ${tokens.ruleStrong}`, fontSize: 12 }}>
                      {[...(activeFlow.egresos || []), ...(activeFlow.ingresos || [])].map((r) => (
                        <option key={r.id} value={r.id}>{r.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: tokens.textMuted, marginBottom: 4 }}>Monto Total ({moneda})</label>
                    <input type="number" value={Math.round(Number(distConfig.montoTotal || 0) / divisor)} onChange={(e) => setDistConfig((p) => ({ ...p, montoTotal: Number(e.target.value || 0) * divisor }))} style={{ width: 130, padding: "6px 9px", borderRadius: 6, border: `1px solid ${tokens.ruleStrong}`, fontFamily: tokens.fontMono, fontSize: 12 }} />
                  </div>
                  <button type="button" onClick={applyDistribution} style={{ padding: "7px 13px", background: tokens.ink, color: "#fff", border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                    Aplicar
                  </button>
                  <button type="button" onClick={() => setDistModalOpen(false)} style={{ padding: "7px 10px", background: "transparent", border: `1px solid ${tokens.rule}`, borderRadius: 6, fontSize: 12, cursor: "pointer" }}>
                    Cerrar
                  </button>
                </div>
              )}

              <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, overflow: "hidden" }}>
                <div style={{ padding: "10px 14px", borderBottom: `1px solid ${tokens.rule}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>Matriz Mensual Anual ({moneda})</span>
                  {isIndividualAnual && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" onClick={() => setAddingRow({ section: "ingresos", label: "" })} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 9px", background: "#F0FDF4", color: tokens.positive, border: "1px solid #BBF7D0", borderRadius: 6, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                        <Plus size={12} /> Ingreso
                      </button>
                      <button type="button" onClick={() => setAddingRow({ section: "egresos", label: "" })} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 9px", background: "#FEF2F2", color: tokens.negative, border: "1px solid #FECACA", borderRadius: 6, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                        <Plus size={12} /> Egreso
                      </button>
                    </div>
                  )}
                </div>

                {addingRow && isIndividualAnual && (
                  <div style={{ padding: "8px 14px", background: "#F9FAF7", borderBottom: `1px solid ${tokens.rule}`, display: "flex", gap: 8, alignItems: "center" }}>
                    <input type="text" placeholder="Nombre del rubro..." value={addingRow.label} onChange={(e) => setAddingRow((p) => ({ ...p, label: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") handleAddRow(); }} autoFocus style={{ flex: 1, padding: "5px 9px", borderRadius: 5, border: `1px solid ${tokens.ruleStrong}`, fontSize: 12 }} />
                    <button type="button" onClick={handleAddRow} style={{ padding: "5px 11px", background: tokens.ink, color: "#fff", border: "none", borderRadius: 5, fontSize: 12, cursor: "pointer" }}>Agregar</button>
                    <button type="button" onClick={() => setAddingRow(null)} style={{ padding: "5px 9px", background: "transparent", border: `1px solid ${tokens.rule}`, borderRadius: 5, fontSize: 12, cursor: "pointer" }}>Cancelar</button>
                  </div>
                )}

                <div className="flujo-table-wrap" style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                    <thead>
                      <tr style={{ background: tokens.ink, color: "#fff" }}>
                        <th className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 4, background: tokens.ink, padding: "10px 14px", textAlign: "left", minWidth: 250 }}>Concepto</th>
                        {mesesVisibles.map((ym) => (
                          <th key={ym} style={{ padding: "10px 12px", textAlign: "right", minWidth: 100, fontFamily: tokens.fontMono }}>{formatMesCorto(ym)}</th>
                        ))}
                        <th style={{ padding: "10px 14px", textAlign: "right", minWidth: 120, background: "#0B1120", fontFamily: tokens.fontMono }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr onClick={() => setVerIngresos((v) => !v)} style={{ background: "#FAFBF9", cursor: "pointer" }}>
                        <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#FAFBF9", padding: "9px 14px", fontWeight: 700, fontSize: 11, color: tokens.positive }}>
                          {verIngresos ? "▾" : "▸"} INGRESOS
                        </td>
                        <td colSpan={mesesVisibles.length + 1} />
                      </tr>
                      {verIngresos && activeFlow.ingresos.map((row) => {
                        const tot = mesesVisibles.reduce((s, ym) => s + Number(row.valores?.[ym] || 0), 0);
                        return (
                          <tr key={row.id} style={{ borderBottom: `1px solid ${tokens.rule}` }}>
                            <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#fff", padding: "7px 14px 7px 26px" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span>{row.label}</span>
                                {isIndividualAnual && row.custom && (
                                  <button type="button" onClick={() => handleDeleteRow("ingresos", row.id)} style={{ border: "none", background: "transparent", color: tokens.textMuted, cursor: "pointer" }}><Trash2 size={12} /></button>
                                )}
                              </div>
                            </td>
                            {mesesVisibles.map((ym) => {
                              const val = Number(row.valores?.[ym] || 0);
                              const isEd = editingCell && editingCell.section === "ingresos" && editingCell.rowId === row.id && editingCell.ym === ym;
                              return (
                                <td key={ym} onClick={() => { if (isIndividualAnual) setEditingCell({ projId: vistaId, section: "ingresos", rowId: row.id, ym, value: String(Math.round(val / divisor)) }); }} style={{ padding: "7px 12px", textAlign: "right", fontFamily: tokens.fontMono, color: val > 0 ? tokens.positive : tokens.textSoft, cursor: isIndividualAnual ? "pointer" : "default" }}>
                                  {isEd ? (
                                    <input type="number" value={editingCell.value} onChange={(e) => setEditingCell((p) => ({ ...p, value: e.target.value }))} onBlur={commitCellEdit} onKeyDown={(e) => { if (e.key === "Enter") commitCellEdit(); if (e.key === "Escape") setEditingCell(null); }} autoFocus style={{ width: 85, textAlign: "right", fontFamily: tokens.fontMono }} />
                                  ) : formatPlainNum(val)}
                                </td>
                              );
                            })}
                            <td style={{ padding: "7px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, background: "#F5F7F4", color: tokens.positive }}>{formatPlainNum(tot)}</td>
                          </tr>
                        );
                      })}
                      <tr onClick={() => setVerEgresos((v) => !v)} style={{ background: "#FAFBF9", cursor: "pointer" }}>
                        <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#FAFBF9", padding: "12px 14px 9px", fontWeight: 700, fontSize: 11, color: tokens.negative }}>
                          {verEgresos ? "▾" : "▸"} EGRESOS
                        </td>
                        <td colSpan={mesesVisibles.length + 1} />
                      </tr>
                      {verEgresos && activeFlow.egresos.map((row) => {
                        const tot = mesesVisibles.reduce((s, ym) => s + Number(row.valores?.[ym] || 0), 0);
                        return (
                          <tr key={row.id} style={{ borderBottom: `1px solid ${tokens.rule}` }}>
                            <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#fff", padding: "7px 14px 7px 26px" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span>{row.label}</span>
                                {isIndividualAnual && row.custom && (
                                  <button type="button" onClick={() => handleDeleteRow("egresos", row.id)} style={{ border: "none", background: "transparent", color: tokens.textMuted, cursor: "pointer" }}><Trash2 size={12} /></button>
                                )}
                              </div>
                            </td>
                            {mesesVisibles.map((ym) => {
                              const val = Number(row.valores?.[ym] || 0);
                              const isEd = editingCell && editingCell.section === "egresos" && editingCell.rowId === row.id && editingCell.ym === ym;
                              return (
                                <td key={ym} onClick={() => { if (isIndividualAnual) setEditingCell({ projId: vistaId, section: "egresos", rowId: row.id, ym, value: String(Math.round(val / divisor)) }); }} style={{ padding: "7px 12px", textAlign: "right", fontFamily: tokens.fontMono, color: val > 0 ? tokens.negative : tokens.textSoft, cursor: isIndividualAnual ? "pointer" : "default" }}>
                                  {isEd ? (
                                    <input type="number" value={editingCell.value} onChange={(e) => setEditingCell((p) => ({ ...p, value: e.target.value }))} onBlur={commitCellEdit} onKeyDown={(e) => { if (e.key === "Enter") commitCellEdit(); if (e.key === "Escape") setEditingCell(null); }} autoFocus style={{ width: 85, textAlign: "right", fontFamily: tokens.fontMono }} />
                                  ) : formatPlainNum(val)}
                                </td>
                              );
                            })}
                            <td style={{ padding: "7px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, background: "#F5F7F4", color: tokens.negative }}>{formatPlainNum(tot)}</td>
                          </tr>
                        );
                      })}
                      <tr style={{ background: tokens.ink, color: "#fff" }}>
                        <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: tokens.ink, padding: "12px 14px", fontWeight: 700 }}>Saldo Acumulado</td>
                        {activeCalc.serie.map((s) => (
                          <td key={s.ym} style={{ padding: "12px 12px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, color: s.saldoAcumulado < 0 ? "#FCA5A5" : "#fff" }}>{formatPlainNum(s.saldoAcumulado)}</td>
                        ))}
                        <td style={{ padding: "12px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 800, background: "#0B1120", color: activeCalc.saldoFinal < 0 ? "#FCA5A5" : "#86EFAC" }}>{formatPlainNum(activeCalc.saldoFinal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ================= SUBCOMPONENTES TABLAS 90D =================

function getPeriodCols(escala, diasVisibles, activeMeses) {
  return escala === "mensual" ? activeMeses : diasVisibles;
}

function sumRowInPeriod(valores, col, escala, activeDias) {
  if (escala === "mensual") {
    return activeDias.filter((d) => d.mes === col.id).reduce((s, d) => s + Number(valores?.[d.fecha] || 0), 0);
  }
  return Number(valores?.[col.fecha] || 0);
}

function ConsolidatedBlockRows({ title, open, onToggle, entity, calc, escala, activeDias, activeMeses, diasVisibles, formatPlainNum }) {
  const cols = getPeriodCols(escala, diasVisibles, activeMeses);
  const colSpan = cols.length + 2;

  return (
    <>
      <tr onClick={onToggle} style={{ background: "#E9EDF2", cursor: "pointer", borderTop: `2px solid ${tokens.ruleStrong}`, borderBottom: `1px solid ${tokens.ruleStrong}` }}>
        <td colSpan={colSpan} style={{ padding: "9px 14px", fontWeight: 800, fontSize: 11.5, color: tokens.ink }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            {title}
          </div>
        </td>
      </tr>

      <SummaryRow90D label="Saldo Inicial" getter={(idx, m) => (m ? calc.serieMensual[idx].apertura : calc.serieDiaria[idx].apertura)} totalVal={calc.saldoInicialTotal} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#F8FAFC" bold />

      {open && (entity?.ingresos || []).map((r) => {
        const tot = activeDias.reduce((s, d) => s + Number(r.valores?.[d.fecha] || 0), 0);
        return (
          <tr key={`${entity.id}_ing_${r.id}`} style={{ borderBottom: `1px solid ${tokens.rule}` }}>
            <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#fff", padding: "6px 14px 6px 26px", color: tokens.textMuted }}>{r.label}</td>
            {cols.map((col) => {
              const v = sumRowInPeriod(r.valores, col, escala, activeDias);
              return (
                <td key={col.id || col.fecha} style={{ padding: "6px 10px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: v > 0 ? tokens.positive : tokens.textSoft }}>
                  {formatPlainNum(v)}
                </td>
              );
            })}
            <td style={{ padding: "6px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 600, background: "#F5F7F4", color: tot > 0 ? tokens.positive : tokens.textSoft }}>
              {formatPlainNum(tot)}
            </td>
          </tr>
        );
      })}

      <SummaryRow90D label="Total Ingresos" getter={(idx, m) => (m ? calc.serieMensual[idx].ingresos : calc.serieDiaria[idx].ingresos)} totalVal={calc.totalIngresos} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#ECFDF5" color={tokens.positive} bold />

      {open && (entity?.egresos || []).map((r) => {
        const tot = activeDias.reduce((s, d) => s + Number(r.valores?.[d.fecha] || 0), 0);
        return (
          <tr key={`${entity.id}_eg_${r.id}`} style={{ borderBottom: `1px solid ${tokens.rule}` }}>
            <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#fff", padding: "6px 14px 6px 26px", color: tokens.textMuted }}>{r.label}</td>
            {cols.map((col) => {
              const v = sumRowInPeriod(r.valores, col, escala, activeDias);
              return (
                <td key={col.id || col.fecha} style={{ padding: "6px 10px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: v > 0 ? tokens.negative : tokens.textSoft }}>
                  {formatPlainNum(v)}
                </td>
              );
            })}
            <td style={{ padding: "6px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 600, background: "#F5F7F4", color: tot > 0 ? tokens.negative : tokens.textSoft }}>
              {formatPlainNum(tot)}
            </td>
          </tr>
        );
      })}

      <SummaryRow90D label="Total Egresos" getter={(idx, m) => (m ? calc.serieMensual[idx].egresos : calc.serieDiaria[idx].egresos)} totalVal={calc.totalEgresos} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#FEF2F2" color={tokens.negative} bold />
      <SummaryRow90D label="Posición Neta" getter={(idx, m) => (m ? calc.serieMensual[idx].posicion : calc.serieDiaria[idx].posicion)} totalVal={calc.posicionNeta} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#F1F5F9" bold autoColor />
      <SummaryRow90D label="Saldo Acumulado" getter={(idx, m) => (m ? calc.serieMensual[idx].saldoAcumulado : calc.serieDiaria[idx].saldoAcumulado)} totalVal={calc.saldoFinal} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#1E293B" color="#FFFFFF" bold dark />
    </>
  );
}

function Entity90DMatrix({
  entId,
  entity,
  calc,
  editable,
  escala,
  activeDias,
  activeMeses,
  diasVisibles,
  moneda,
  divisor,
  formatPlainNum,
  openIng,
  openEg,
  onToggleIng,
  onToggleEg,
  editingCell,
  onStartEdit,
  onCommitEdit,
  onSwitchToDiaria,
}) {
  const cols = getPeriodCols(escala, diasVisibles, activeMeses);
  const periodoLabel = activeMeses.length > 0
    ? `${activeMeses[0].label} – ${activeMeses[activeMeses.length - 1].label}`
    : "Dic 26 – Mar 27";

  return (
    <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, overflow: "hidden" }}>
      <div style={{ padding: "12px 16px", borderBottom: `1px solid ${tokens.rule}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: tokens.ink }}>
          Cashflow 90D · {entity?.nombre} ({escala === "mensual" ? `Resumen Mensual ${periodoLabel}` : `Detalle Diario ${activeDias.length} Días`})
        </div>
        {editable && escala === "mensual" && (
          <button
            type="button"
            onClick={onSwitchToDiaria}
            style={{
              padding: "5px 10px",
              background: tokens.surfaceMuted,
              border: `1px solid ${tokens.ruleStrong}`,
              borderRadius: 6,
              fontSize: 11.5,
              fontWeight: 600,
              color: tokens.ink,
              cursor: "pointer",
            }}
          >
            Pasar a Detalle {activeDias.length} Días para editar celdas diarias
          </button>
        )}
        {editable && escala === "diaria" && (
          <div style={{ fontSize: 11.5, color: tokens.textMuted }}>
            Hacé clic en el Saldo Inicial o en cualquier día para editar (se refleja en Consolidado)
          </div>
        )}
      </div>

      <div className="flujo-table-wrap" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
          <thead>
            <tr style={{ background: tokens.ink, color: "#fff" }}>
              <th className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 4, background: tokens.ink, padding: "10px 14px", textAlign: "left", minWidth: 245, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>
                Concepto ({moneda})
              </th>
              {cols.map((col) => (
                <th key={col.id || col.fecha} style={{ padding: "9px 10px", textAlign: "right", minWidth: escala === "mensual" ? 120 : 104, fontFamily: tokens.fontMono, fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap" }}>
                  {escala === "mensual" ? col.label : (
                    <>
                      <div>Día {col.dia}</div>
                      <div style={{ fontSize: 9.5, color: "#CBD5E1", fontWeight: 400 }}>{formatDateShort(col.fecha)}</div>
                    </>
                  )}
                </th>
              ))}
              <th style={{ padding: "10px 14px", textAlign: "right", minWidth: 128, background: "#0B1120", fontFamily: tokens.fontMono, fontSize: 11, fontWeight: 700 }}>
                TOTAL 90D
              </th>
            </tr>
          </thead>
          <tbody>
            {/* SALDO INICIAL EDITABLE */}
            <tr style={{ background: "#F8FAFC", borderBottom: `1px solid ${tokens.ruleStrong}` }}>
              <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#F8FAFC", padding: "9px 14px", fontWeight: 700, color: tokens.ink }}>
                Saldo Inicial
              </td>
              {cols.map((col, i) => {
                const idx = escala === "mensual" ? i : col.dia - 1;
                const val = escala === "mensual" ? calc.serieMensual[idx].apertura : calc.serieDiaria[idx].apertura;
                const isFirstEditable = editable && idx === 0;
                const isEd = isFirstEditable && editingCell && editingCell.field === "saldoInicial" && editingCell.entId === entId;
                return (
                  <td
                    key={col.id || col.fecha}
                    onClick={() => {
                      if (!isFirstEditable) return;
                      onStartEdit({ entId, field: "saldoInicial", value: String(Math.round(Number(entity.saldoInicial || 0) / divisor)) });
                    }}
                    style={{
                      padding: "9px 10px",
                      textAlign: "right",
                      fontFamily: tokens.fontMono,
                      fontVariantNumeric: "tabular-nums",
                      fontWeight: 600,
                      color: val < 0 ? tokens.negative : isFirstEditable ? "#1D4ED8" : tokens.ink,
                      cursor: isFirstEditable ? "pointer" : "default",
                    }}
                  >
                    {isEd ? (
                      <input
                        type="number"
                        value={editingCell.value}
                        onChange={(e) => onStartEdit((p) => ({ ...p, value: e.target.value }))}
                        onBlur={onCommitEdit}
                        onKeyDown={(e) => { if (e.key === "Enter") onCommitEdit(); if (e.key === "Escape") onStartEdit(null); }}
                        autoFocus
                        style={{ width: 92, padding: "2px 5px", textAlign: "right", fontFamily: tokens.fontMono, fontSize: 11.5 }}
                      />
                    ) : formatPlainNum(val)}
                  </td>
                );
              })}
              <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, background: "#E2E8F0", color: calc.saldoInicialTotal < 0 ? tokens.negative : tokens.ink }}>
                {formatPlainNum(calc.saldoInicialTotal)}
              </td>
            </tr>

            {/* INGRESOS */}
            <tr onClick={onToggleIng} style={{ background: "#FAFBF9", cursor: "pointer", borderBottom: `1px solid ${tokens.rule}` }}>
              <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#FAFBF9", padding: "9px 14px", fontWeight: 700, fontSize: 11, color: tokens.positive }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {openIng ? <ChevronDown size={13} /> : <ChevronRight size={13} />} INGRESOS
                </div>
              </td>
              <td colSpan={cols.length + 1} />
            </tr>

            {openIng && (entity?.ingresos || []).map((r) => {
              const tot = activeDias.reduce((s, d) => s + Number(r.valores?.[d.fecha] || 0), 0);
              return (
                <tr key={r.id} style={{ borderBottom: `1px solid ${tokens.rule}` }}>
                  <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#fff", padding: "7px 14px 7px 26px", color: tokens.inkSoft }}>{r.label}</td>
                  {cols.map((col) => {
                    const v = sumRowInPeriod(r.valores, col, escala, activeDias);
                    const canEd = editable && escala === "diaria";
                    const isEd = canEd && editingCell && editingCell.entId === entId && editingCell.section === "ingresos" && editingCell.rowId === r.id && editingCell.fecha === col.fecha;
                    return (
                      <td
                        key={col.id || col.fecha}
                        onClick={() => {
                          if (!canEd) return;
                          onStartEdit({ entId, section: "ingresos", rowId: r.id, fecha: col.fecha, value: String(Math.round(v / divisor)) });
                        }}
                        style={{ padding: "7px 10px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: v > 0 ? tokens.positive : tokens.textSoft, cursor: canEd ? "pointer" : "default" }}
                      >
                        {isEd ? (
                          <input
                            type="number"
                            value={editingCell.value}
                            onChange={(e) => onStartEdit((p) => ({ ...p, value: e.target.value }))}
                            onBlur={onCommitEdit}
                            onKeyDown={(e) => { if (e.key === "Enter") onCommitEdit(); if (e.key === "Escape") onStartEdit(null); }}
                            autoFocus
                            style={{ width: 88, padding: "2px 5px", textAlign: "right", fontFamily: tokens.fontMono, fontSize: 11.5 }}
                          />
                        ) : formatPlainNum(v)}
                      </td>
                    );
                  })}
                  <td style={{ padding: "7px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, background: "#F5F7F4", color: tot > 0 ? tokens.positive : tokens.textSoft }}>
                    {formatPlainNum(tot)}
                  </td>
                </tr>
              );
            })}

            <SummaryRow90D label="Total Ingresos" getter={(idx, m) => (m ? calc.serieMensual[idx].ingresos : calc.serieDiaria[idx].ingresos)} totalVal={calc.totalIngresos} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#ECFDF5" color={tokens.positive} bold />

            {/* EGRESOS */}
            <tr onClick={onToggleEg} style={{ background: "#FAFBF9", cursor: "pointer", borderBottom: `1px solid ${tokens.rule}` }}>
              <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#FAFBF9", padding: "11px 14px 9px", fontWeight: 700, fontSize: 11, color: tokens.negative }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {openEg ? <ChevronDown size={13} /> : <ChevronRight size={13} />} EGRESOS
                </div>
              </td>
              <td colSpan={cols.length + 1} />
            </tr>

            {openEg && (entity?.egresos || []).map((r) => {
              const tot = activeDias.reduce((s, d) => s + Number(r.valores?.[d.fecha] || 0), 0);
              return (
                <tr key={r.id} style={{ borderBottom: `1px solid ${tokens.rule}` }}>
                  <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: "#fff", padding: "7px 14px 7px 26px", color: tokens.inkSoft }}>{r.label}</td>
                  {cols.map((col) => {
                    const v = sumRowInPeriod(r.valores, col, escala, activeDias);
                    const canEd = editable && escala === "diaria";
                    const isEd = canEd && editingCell && editingCell.entId === entId && editingCell.section === "egresos" && editingCell.rowId === r.id && editingCell.fecha === col.fecha;
                    return (
                      <td
                        key={col.id || col.fecha}
                        onClick={() => {
                          if (!canEd) return;
                          onStartEdit({ entId, section: "egresos", rowId: r.id, fecha: col.fecha, value: String(Math.round(v / divisor)) });
                        }}
                        style={{ padding: "7px 10px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", color: v > 0 ? tokens.negative : tokens.textSoft, cursor: canEd ? "pointer" : "default" }}
                      >
                        {isEd ? (
                          <input
                            type="number"
                            value={editingCell.value}
                            onChange={(e) => onStartEdit((p) => ({ ...p, value: e.target.value }))}
                            onBlur={onCommitEdit}
                            onKeyDown={(e) => { if (e.key === "Enter") onCommitEdit(); if (e.key === "Escape") onStartEdit(null); }}
                            autoFocus
                            style={{ width: 88, padding: "2px 5px", textAlign: "right", fontFamily: tokens.fontMono, fontSize: 11.5 }}
                          />
                        ) : formatPlainNum(v)}
                      </td>
                    );
                  })}
                  <td style={{ padding: "7px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, background: "#F5F7F4", color: tot > 0 ? tokens.negative : tokens.textSoft }}>
                    {formatPlainNum(tot)}
                  </td>
                </tr>
              );
            })}

            <SummaryRow90D label="Total Egresos" getter={(idx, m) => (m ? calc.serieMensual[idx].egresos : calc.serieDiaria[idx].egresos)} totalVal={calc.totalEgresos} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#FEF2F2" color={tokens.negative} bold />
            <SummaryRow90D label={escala === "mensual" ? "Posición Mensual" : "Posición Diaria"} getter={(idx, m) => (m ? calc.serieMensual[idx].posicion : calc.serieDiaria[idx].posicion)} totalVal={calc.posicionNeta} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg="#F1F5F9" bold autoColor />
            <SummaryRow90D label="Saldo Acumulado" getter={(idx, m) => (m ? calc.serieMensual[idx].saldoAcumulado : calc.serieDiaria[idx].saldoAcumulado)} totalVal={calc.saldoFinal} escala={escala} activeMeses={activeMeses} diasVisibles={diasVisibles} formatPlainNum={formatPlainNum} bg={tokens.ink} color="#FFFFFF" bold dark />
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryRow90D({ label, getter, totalVal, escala, activeMeses, diasVisibles, formatPlainNum, bg = "#FFFFFF", color = tokens.ink, bold = false, autoColor = false, dark = false }) {
  const isM = escala === "mensual";
  const cols = isM ? activeMeses : diasVisibles;
  return (
    <tr style={{ background: bg, borderBottom: `1px solid ${dark ? "#0B1120" : tokens.ruleStrong}`, color }}>
      <td className="sticky-col" style={{ position: "sticky", left: 0, zIndex: 3, background: bg, padding: "9px 14px", fontWeight: bold ? 700 : 500, color }}>
        {label}
      </td>
      {cols.map((col, i) => {
        const idx = isM ? i : col.dia - 1;
        const val = getter(idx, isM);
        const cellColor = dark
          ? (val < 0 ? "#FCA5A5" : "#86EFAC")
          : autoColor
          ? (val >= 0 ? tokens.positive : tokens.negative)
          : color;
        return (
          <td key={col.id || col.fecha} style={{ padding: "9px 10px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: bold ? 700 : 500, color: cellColor }}>
            {formatPlainNum(val)}
          </td>
        );
      })}
      <td style={{ padding: "9px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 800, background: dark ? "#0B1120" : "#E2E8F0", color: dark ? (totalVal < 0 ? "#FCA5A5" : "#86EFAC") : autoColor ? (totalVal >= 0 ? tokens.positive : tokens.negative) : color }}>
        {formatPlainNum(totalVal)}
      </td>
    </tr>
  );
}

function TabButton({ active, onClick, icon = null, label, dotColor = null }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "7px 12px",
        borderRadius: 6,
        border: active ? `1px solid ${tokens.ink}` : "1px solid transparent",
        background: active ? tokens.ink : "transparent",
        color: active ? "#FFFFFF" : tokens.inkSoft,
        fontSize: 12.5,
        fontWeight: active ? 600 : 500,
        cursor: "pointer",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {dotColor && (
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: active ? "#7FD9BE" : dotColor, flexShrink: 0 }} />
      )}
      {icon}
      <span>{label}</span>
    </button>
  );
}

function KpiCard({ label, value, sub, color }) {
  return (
    <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, padding: "15px 18px", display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: tokens.textMuted }}>{label}</div>
      <div style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontSize: 21, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11.5, color: tokens.textMuted }}>{sub}</div>
    </div>
  );
}

function SegmentSummaryCard({ title, subtitle, calc, formatVal, onAbrir, accentColor }) {
  if (!calc) return null;
  return (
    <div style={{ background: tokens.surface, border: `1px solid ${tokens.rule}`, borderRadius: 10, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: accentColor, flexShrink: 0 }} />
            <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 17, fontWeight: 600, color: tokens.ink }}>{title}</h3>
          </div>
          <div style={{ fontSize: 12, color: tokens.textMuted, marginTop: 3 }}>{subtitle}</div>
        </div>
        <button type="button" onClick={onAbrir} style={{ padding: "6px 12px", background: tokens.surfaceMuted, color: tokens.ink, border: `1px solid ${tokens.ruleStrong}`, borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
          Ver detalle
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10, paddingTop: 10, borderTop: `1px solid ${tokens.rule}` }}>
        <div>
          <div style={{ fontSize: 10.5, color: tokens.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Ingresos</div>
          <div style={{ fontFamily: tokens.fontMono, fontSize: 14.5, fontWeight: 700, color: tokens.positive, marginTop: 3 }}>{formatVal(calc.totalIngresos, true)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10.5, color: tokens.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Egresos</div>
          <div style={{ fontFamily: tokens.fontMono, fontSize: 14.5, fontWeight: 700, color: tokens.negative, marginTop: 3 }}>{formatVal(calc.totalEgresos, true)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10.5, color: tokens.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Neto</div>
          <div style={{ fontFamily: tokens.fontMono, fontSize: 14.5, fontWeight: 700, color: calc.posicionNeta >= 0 ? tokens.positive : tokens.negative, marginTop: 3 }}>{formatVal(calc.posicionNeta, true)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10.5, color: tokens.textMuted, fontWeight: 600, textTransform: "uppercase" }}>Cierre / Déficit</div>
          <div style={{ fontFamily: tokens.fontMono, fontSize: 14.5, fontWeight: 700, color: calc.necesidadCapital > 0 ? tokens.negative : tokens.ink, marginTop: 3 }}>
            {calc.necesidadCapital > 0 ? formatVal(-calc.necesidadCapital, true) : formatVal(calc.saldoFinal, true)}
          </div>
        </div>
      </div>
    </div>
  );
}
