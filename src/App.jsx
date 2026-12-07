import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { supabase, isSupabaseConfigured, configuredSupabaseUrl, getLocalStoreData } from "./supabaseClient";
import ImportadorCashflow from "./ImportadorCashflow";
import CargarMovimiento from "./CargarMovimiento";
import CategoryManager from "./CategoryManager";
import IndicadoresFinancierosTab from "./IndicadoresFinancierosTab";
import ImportadorMatrizExcel from "./ImportadorMatrizExcel";
import ImportadorPresupuestoExcel from "./ImportadorPresupuestoExcel";
import { tokens, fontImport } from "./tokens";
import { BASE_INCOME, BASE_EXPENSE, slugify, discoverCategories } from "./categories";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, ComposedChart, Line, BarChart, Bar, LabelList,
  ReferenceLine
} from "recharts";
import {
  Wallet, CalendarX2, AlertTriangle, Save, Settings,
  ListChecks, Tag, SlidersHorizontal, Compass, CalendarRange,
  ChevronDown, ChevronRight, ChevronLeft, BarChart3, Pencil, Link as LinkIcon, Trash2,
  CalendarDays, Calendar, Scale, Percent, TrendingDown, TrendingUp, DollarSign, Activity, Wand2, RotateCcw, Upload,
  Cpu, Building2, Users, HardHat, FileSpreadsheet, CheckCircle2, XCircle, Loader2, Clock,
  ShieldCheck, ArrowUpRight, ArrowDownRight, Layers, Plus,
  Menu, X, Smartphone, Receipt, FolderKanban
} from "lucide-react";
import { PWAInstallButton } from "./PWAInstallButton";

import PresupuestoAnualTab from "./PresupuestoAnualTab";
import CashflowPorProyectoTab from "./CashflowPorProyectoTab";
import { CASHFLOW_PROYECTOS_STORAGE_ID } from "./cashflowProyectosData";
import {
  CASHFLOW_90D_STORAGE_ID,
  CASHFLOW_90D_DEFAULT_TC,
  DIAS_90D,
  buildDefault90DData,
  calcular90DEntity,
  merge90DEntities,
} from "./cashflow90dData";
import StockDisponibleTab from "./StockDisponibleTab";
import ProyectosTab from "./ProyectosTab";
import CuentasCorrientesTab from "./CuentasCorrientesTab";
import {
  initGoogleAuth,
  googleSignIn,
  googleDirectTokenSignIn,
  googleLogout,
} from "./googleSheetsAuth";
import {
  DEFAULT_SHEET_CONFIG,
  fetchSpreadsheetMeta,
  fetchSheetRawRows,
  fetchSingleCellValue,
  parseSheetAuto,
  matchConceptKey,
  aggregateSheetMovementsToWeeks,
  computeSyncDiff,
  updateMatrixCellInSheet,
  appendMovementRowToSheet,
  updateMovementRowInSheet,
  deleteMovementRowInSheet,
  sync90DDataFromGoogleSheet,
} from "./googleSheetsSync";
import {
  GoogleSheetsConnector,
  GoogleSheetsMovimientosBar,
  SheetMovementsAuditPanel,
  SheetConfirmModal,
} from "./GoogleSheetsConnector";
import {
  PLAN_INCOME_CATS,
  PLAN_PROJECT_CATS,
  PLAN_EXPENSE_CATS,
  DEFAULT_PLAN_2026,
  DEFAULT_PLAN_2027
} from "./budgetData";

const colorTablaBg = "#F4F6F8";       
const colorLineaSuave = "#DCE1E8";    
const colorLineaFuerte = "#C2CAD4";   
const colorTotalBg = "#E6EAEE";       
const colorHover = "#DEE3E9";         

const globalStyles = `
  ${fontImport}
  * { box-sizing: border-box; }
  body { margin: 0; padding: 0; background: ${tokens.paper}; }
  #root { max-width: 100% !important; margin: 0 !important; padding: 0 !important; text-align: left !important; width: 100vw !important; overflow-x: hidden; }
  ::-webkit-scrollbar { height: 8px; width: 8px; }
  ::-webkit-scrollbar-track { background: ${tokens.ruleSoft}; border-radius: 4px; }
  ::-webkit-scrollbar-thumb { background: ${tokens.rule}; border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: #B9BEB3; }
  
  .table-container { overflow-x: auto; overflow-y: auto; max-height: calc(100vh - 190px); }
  .flujo-table thead th { position: sticky; top: 0; z-index: 10; box-shadow: inset 0 -1px 0 ${colorLineaFuerte}; }
  .flujo-table thead tr:nth-child(2) th { top: 36px; }
  .flujo-table thead th.sticky-col { z-index: 12 !important; }

  .flujo-table th, .flujo-table td { border-right: 1px solid ${colorLineaSuave}; }
  .flujo-table th:last-child, .flujo-table td:last-child { border-right: none; }
  .flujo-row:hover td { background: ${colorHover} !important; transition: background 0.15s; }
  
  .sticky-col { position: sticky; left: 0; z-index: 2; box-shadow: 3px 0 6px -3px rgba(14,21,36,0.08); }
  .nav-item { transition: background 0.15s ease, color 0.15s ease; }
  button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid ${tokens.gold}; outline-offset: 1px; }
  .draggable-chip:hover { transform: scale(1.05); box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  
  .plan-input {
    width: 100%; min-width: 80px; padding: 6px; border: 1px solid ${tokens.rule}; 
    border-radius: 4px; font-family: ${tokens.fontMono}; font-size: 11.5px; text-align: right;
    outline: none; transition: border-color 0.2s;
  }
  .plan-input:focus { border-color: ${tokens.gold}; }
  
  .map-select {
    width: 100%; padding: 8px 10px; border: 1px solid ${tokens.rule}; border-radius: 4px;
    font-family: ${tokens.fontBody}; font-size: 12px; background: #fff; outline: none;
  }
  
  .custom-pie-tooltip {
    background: #fff; border: 1px solid ${colorLineaFuerte}; border-radius: 6px; 
    padding: 8px 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); font-family: ${tokens.fontBody};
  }

  /* --- ADAPTACIÓN RESPONSIVE CELULARES / SMARTPHONES --- */
  @media (max-width: 768px) {
    .desktop-sidebar {
      position: fixed !important;
      left: 0 !important;
      top: 0 !important;
      bottom: 0 !important;
      z-index: 1000 !important;
      box-shadow: 8px 0 28px rgba(0,0,0,0.5) !important;
      transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1) !important;
      width: 275px !important;
      max-width: 85vw !important;
    }
    .desktop-sidebar.closed {
      transform: translateX(-105%) !important;
    }
    .desktop-sidebar.open {
      transform: translateX(0) !important;
    }
    .mobile-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(3px);
      z-index: 999;
    }
    .mobile-topbar {
      display: flex !important;
      padding-top: max(14px, env(safe-area-inset-top, 14px)) !important;
      padding-bottom: 12px !important;
      padding-left: max(14px, env(safe-area-inset-left, 14px)) !important;
      padding-right: max(14px, env(safe-area-inset-right, 14px)) !important;
    }
    .mobile-bottomnav {
      display: flex !important;
      padding-bottom: max(10px, env(safe-area-inset-bottom, 10px)) !important;
    }
    .mobile-bottomnav-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      background: transparent;
      border: none;
      padding: 5px 2px;
      border-radius: 8px;
      color: #94A3B8;
      font-size: 9.5px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s ease;
      flex: 1 1 0;
      min-width: 0;
      max-width: 82px;
      text-align: center;
    }
    .mobile-bottomnav-btn.active {
      color: #E2A03F !important;
      background: rgba(226, 160, 63, 0.12) !important;
      font-weight: 700 !important;
    }
    .main-canvas {
      padding: 16px 14px calc(80px + env(safe-area-inset-bottom, 20px)) 14px !important;
      width: 100% !important;
      max-width: 100vw !important;
      overflow-x: clip !important;
      box-sizing: border-box !important;
    }
    .desktop-only {
      display: none !important;
    }
    .table-container {
      max-height: calc(100vh - 210px) !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-x pan-y !important;
    }
    .horizontal-scroll-menu {
      display: flex !important;
      align-items: center !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-x pan-y !important;
      overscroll-behavior-x: contain !important;
      max-width: 100% !important;
      white-space: nowrap !important;
      scrollbar-width: thin !important;
      padding-bottom: 6px !important;
      cursor: grab;
    }
    .horizontal-scroll-menu:active {
      cursor: grabbing;
    }
    .horizontal-scroll-menu > * {
      flex-shrink: 0 !important;
    }

    /* CARRUSEL DESLIZABLE DE KPIS (HORIZONTAL SLIDER FLUIDO EN TOUCH Y MOUSE) */
    .kpi-carousel-wrapper {
      width: 100%;
      position: relative;
    }
    .kpi-carousel-container {
      display: flex !important;
      flex-direction: row !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-x pan-y !important;
      overscroll-behavior-x: contain !important;
      gap: 16px !important;
      padding: 6px 4px 12px 4px !important;
      scrollbar-width: thin !important;
      max-width: 100% !important;
      scroll-behavior: smooth !important;
      cursor: grab;
      user-select: none;
    }
    .kpi-carousel-container:active {
      cursor: grabbing;
    }
    .kpi-carousel-card {
      flex: 0 0 310px !important;
      min-width: 290px !important;
      max-width: 360px !important;
      box-sizing: border-box !important;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .kpi-carousel-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(14,21,36,0.08) !important;
    }
    .mobile-kpi-controls {
      display: flex !important;
    }

    .responsive-kpi-grid {
      display: grid !important;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) !important;
      gap: 14px !important;
    }
    @media (max-width: 640px) {
      .responsive-kpi-grid {
        grid-template-columns: 1fr !important;
      }
      .kpi-carousel-card {
        flex: 0 0 85% !important;
        min-width: 275px !important;
        max-width: 330px !important;
      }
      .sticky-col, th.sticky-col, td.sticky-col {
        min-width: 140px !important;
        max-width: 170px !important;
        font-size: 11px !important;
        padding-left: 8px !important;
        padding-right: 8px !important;
      }
    }
    /* Adaptación responsive para el módulo de Proyectos */
    .proyectos-header-row {
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 12px !important;
    }
    .proyectos-header-title h1 {
      font-size: 20px !important;
    }
    .proyectos-actions-row {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      gap: 6px !important;
      padding-bottom: 4px !important;
      width: 100% !important;
    }
    .proyectos-actions-row button {
      padding: 7px 11px !important;
      font-size: 11.5px !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
    }
    .proyectos-filters-row {
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 10px !important;
      padding-top: 10px !important;
    }
    .proyectos-filter-group {
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 8px !important;
      width: 100% !important;
    }
    .proyectos-obra-wrap {
      max-width: 100% !important;
      width: 100% !important;
    }
    .proyectos-currency-wrap {
      justify-content: space-between !important;
      width: 100% !important;
    }
    .proyectos-subnav-menu {
      display: flex !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-x pan-y !important;
      gap: 6px !important;
      padding: 4px 2px 8px 2px !important;
      width: 100% !important;
    }
    .proyectos-subnav-btn {
      padding: 7px 10px !important;
      font-size: 12px !important;
      white-space: nowrap !important;
      flex-shrink: 0 !important;
    }
    .proyectos-kpi-grid {
      display: grid !important;
      grid-template-columns: repeat(2, 1fr) !important;
      gap: 10px !important;
    }
    .proyectos-kpi-card {
      padding: 12px 14px !important;
    }
    .proyectos-chart-box {
      padding: 14px 12px !important;
    }
    .proyectos-chart-container {
      height: 270px !important;
    }
    .proyectos-pie-grid {
      grid-template-columns: 1fr !important;
      gap: 14px !important;
    }
    .proyectos-fichas-grid {
      grid-template-columns: 1fr !important;
      gap: 12px !important;
    }
  }

  @media (min-width: 1200px) {
    .kpi-carousel-container,
    .kpi-carousel-container.desktop-grid {
      display: grid !important;
      grid-template-columns: repeat(4, 1fr) !important;
      overflow-x: visible !important;
      gap: 18px !important;
      padding: 0 !important;
      cursor: default;
    }
    .kpi-carousel-container .kpi-carousel-card,
    .kpi-carousel-container.desktop-grid .kpi-carousel-card {
      flex: none !important;
      min-width: 0 !important;
      max-width: none !important;
      width: 100% !important;
    }
  }

  @media (min-width: 769px) {
    .desktop-sidebar {
      transform: none !important;
      position: sticky !important;
      width: 232px !important;
    }
    .mobile-backdrop {
      display: none !important;
    }
    .mobile-topbar {
      display: none !important;
    }
    .mobile-bottomnav {
      display: none !important;
    }
    .main-canvas {
      padding: 32px 40px !important;
    }
    .mobile-only {
      display: none !important;
    }
  }

  /* Touch scrolling optimizado para tablas en celulares */
  .table-container, .table-scroll, .flujo-table-wrap {
    -webkit-overflow-scrolling: touch;
    overflow-x: auto;
    max-width: 100%;
  }
  
  .recharts-legend-item-text { color: #94A3B8 !important; }

  /* ESTILOS PARA LAS BARRITAS DEL SIMULADOR */
  .sim-slider {
    -webkit-appearance: none; width: 100%; height: 5px; border-radius: 3px; background: #DCE1E8; outline: none; cursor: pointer;
  }
  .sim-slider::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none; width: 14px; height: 14px; border-radius: 50%; background: ${tokens.gold}; cursor: pointer; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.3);
  }
  .sim-slider:active::-webkit-slider-thumb { transform: scale(1.2); }
`;

const formatDate = (isoStr) => {
  if (!isoStr || !isoStr.includes("-")) return isoStr;
  const [y, m, d] = isoStr.split("-");
  return `${d}/${m}/${y}`;
};

const fmt = (n) => Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 });
const todayISO = () => {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
  } catch (e) {
    return new Date().toISOString().slice(0, 10);
  }
};

// DATOS BASE EXACTOS (Coincidentes con la captura del usuario: $124.596.986 Liquidez, 13 Días de Caja, Arqueo al 16/09/2026)
const DEFAULT_REAL_ARQUEOS = [
  {
    id: "arqueo_2026-09-16",
    fecha_corte: "2026-09-16",
    saldo_efectivo: 0,
    saldo_banco: 124596986,
    tipo_cambio: 1250
  },
  {
    id: "tc_2026-09-16",
    fecha_corte: "2026-09-16",
    saldo_efectivo: 1250,
    saldo_banco: 0,
    tipo_cambio: 1250
  }
];

const DEFAULT_REAL_WEEKS = [
  {
    id: "2026-09-16",
    week_start: "2026-09-16",
    status: "real",
    income: {},
    expense: {}
  },
  {
    id: "2026-09-17",
    week_start: "2026-09-17",
    status: "proyectado",
    income: {
      cobranzasCuotas: { ars: 0, usd: 0 }
    },
    expense: {
      mensuales: { ars: 1621200, usd: 0 }
    }
  },
  {
    id: "2026-09-18",
    week_start: "2026-09-18",
    status: "proyectado",
    income: {
      cobranzasCuotas: { ars: 0, usd: 0 }
    },
    expense: {
      cargasSociales: { ars: 54084835, usd: 0 },
      quincenaObra: { ars: 83753208, usd: 0 },
      planesImpuestos: { ars: 30178, usd: 0 },
      tarjetas: { ars: 772400, usd: 0 },
      externos: { ars: 20956000, usd: 0 },
      seguros: { ars: 4645351, usd: 0 },
      mensuales: { ars: 6161166, usd: 0 },
      rentaAnticipada: { ars: 10174716, usd: 0 }
    }
  },
  {
    id: "2026-09-21",
    week_start: "2026-09-21",
    status: "proyectado",
    income: {
      cobranzasCuotas: { ars: 0, usd: 0 }
    },
    expense: {
      externos: { ars: 10446337, usd: 0 },
      mensuales: { ars: 618060, usd: 0 }
    }
  },
  {
    id: "2026-09-22",
    week_start: "2026-09-22",
    status: "proyectado",
    income: {
      cobranzasCuotas: { ars: 0, usd: 0 }
    },
    expense: {
      planesImpuestos: { ars: 18998, usd: 0 },
      mensuales: { ars: 746201, usd: 0 }
    }
  },
  {
    id: "2026-09-23",
    week_start: "2026-09-23",
    status: "proyectado",
    income: {
      cobranzasCuotas: { ars: 0, usd: 0 }
    },
    expense: {
      mensuales: { ars: 1092570, usd: 0 }
    }
  },
  {
    id: "2026-09-28",
    week_start: "2026-09-28",
    status: "proyectado",
    income: { cuposNeuquen: { ars: 25000000, usd: 0 } },
    expense: { contratistas: { ars: 98000000, usd: 0 }, planesImpuestos: { ars: 42000000, usd: 0 } }
  },
  {
    id: "2026-09-29",
    week_start: "2026-09-29",
    status: "proyectado",
    income: { otrosIngresos: { ars: 0, usd: 0 } },
    expense: { contratistas: { ars: 65000000, usd: 0 } }
  },
  {
    id: "2026-10-01",
    week_start: "2026-10-01",
    status: "proyectado",
    income: { cobranzasCuotas: { ars: 20000000, usd: 0 } },
    expense: { contratistas: { ars: 55000000, usd: 0 }, sueldosOficina: { ars: 32000000, usd: 0 } }
  },
  {
    id: "2026-10-16",
    week_start: "2026-10-16",
    status: "proyectado",
    income: { posiblesVentas: { ars: 35000000, usd: 0 } },
    expense: { contratistas: { ars: 48000000, usd: 0 } }
  },
  {
    id: "2026-11-30",
    week_start: "2026-11-30",
    status: "proyectado",
    income: { cobranzasCuotas: { ars: 15000000, usd: 0 } },
    expense: { chequesEmitidos: { ars: 45000000, usd: 0 } }
  }
];

// NAVEGACIÓN
const NAV = [
  { id: "resumen", label: "Resumen", icon: Compass },
  { id: "presupuesto", label: "Presupuesto Anual", icon: BarChart3 },
  { id: "cashflow-proyectos", label: "Cashflow Proyectos", icon: FolderKanban },
  { id: "proyectos", label: "Proyectos", icon: HardHat },
  { id: "stock", label: "Stock Disponible", icon: Building2 },
  { id: "cuentas", label: "Cuentas Corrientes", icon: Receipt },
  { id: "movimientos", label: "Movimientos", icon: ListChecks },
  { id: "monitor", label: "Monitor Financiero", icon: Activity },
  { id: "conceptos", label: "Conceptos", icon: Tag },
  { id: "configuracion", label: "Configuración", icon: SlidersHorizontal },
];

export default function App() {
  const [weeks, setWeeks] = useState([]);
  const [planesFondos, setPlanesFondos] = useState({});
  const [mapping, setMapping] = useState({ ingreso: {}, egreso: {} });
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("resumen");
  
  const [mostrarPanel, setMostrarPanel] = useState(true);
  const [mostrarImportadorMatriz, setMostrarImportadorMatriz] = useState(false);
  const [movimientoAEditar, setMovimientoAEditar] = useState(null); 

  const [arqueosList, setArqueosList] = useState([]);
  const [saldoEfectivo, setSaldoEfectivo] = useState("");
  const [saldoBanco, setSaldoBanco] = useState("");
  const [fechaSaldo, setFechaSaldo] = useState(todayISO());

  const [tcList, setTcList] = useState([]);
  const [fechaTC, setFechaTC] = useState(todayISO());
  const [valorTC, setValorTC] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [liveDolarQuotes, setLiveDolarQuotes] = useState([]);
  const [testSupabaseStatus, setTestSupabaseStatus] = useState(null);
  const [probandoSupabase, setProbandoSupabase] = useState(false);

  // Google Sheets Bidireccional
  const [googleUser, setGoogleUser] = useState(null);
  const [googleAccessToken, setGoogleAccessToken] = useState(null);
  const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState(false);
  const [sheetConfig, setSheetConfig] = useState(() => {
    try {
      const saved = typeof window !== "undefined" && window.localStorage.getItem("cf_gsheets_cashflow_config");
      if (saved) return { ...DEFAULT_SHEET_CONFIG, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_SHEET_CONFIG;
  });
  const [savedProjectCashflows, setSavedProjectCashflows] = useState(() => {
    try {
      const saved = typeof window !== "undefined" && window.localStorage.getItem("cf_" + CASHFLOW_PROYECTOS_STORAGE_ID);
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });
  const [saved90DData, setSaved90DData] = useState(() => {
    try {
      const saved = typeof window !== "undefined" && window.localStorage.getItem("cf_" + CASHFLOW_90D_STORAGE_ID);
      if (saved) return JSON.parse(saved);
    } catch {}
    return null;
  });
  const [sheetMovements, setSheetMovements] = useState([]);
  const [sheetMatrixMeta, setSheetMatrixMeta] = useState({
    format: "tabular",
    dateColumns: [],
    conceptRows: [],
    sections: [],
  });
  const [sheetSyncStatus, setSheetSyncStatus] = useState({ syncing: false, message: "", error: false });
  const [showSheetAudit, setShowSheetAudit] = useState(false);
  const [sheetAuditAddOpen, setSheetAuditAddOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [confirmDialogBusy, setConfirmDialogBusy] = useState(false);
  const autoSyncAttemptedRef = useRef(false);
  const sheetCatsRef = useRef({ income: BASE_INCOME, expense: BASE_EXPENSE });

  const tcActual = useMemo(() => {
    if (tcList && tcList.length > 0) {
      const sorted = [...tcList].sort((a, b) => b.fecha_corte.localeCompare(a.fecha_corte));
      const val = Number(sorted[0].saldo_efectivo);
      if (val > 0) return val;
    }
    return 1550;
  }, [tcList]);

  const getTC = useCallback((date) => {
    if (!tcList || tcList.length === 0) return 1;
    const validTCs = tcList.filter(t => t.fecha_corte <= date).sort((a, b) => b.fecha_corte.localeCompare(a.fecha_corte));
    return validTCs.length > 0 ? Number(validTCs[0].saldo_efectivo) || 1 : 1;
  }, [tcList]);

  const handleSyncTCFromMonitor = async (valor, label = "Dólar") => {
    if (!valor) return;
    const hoy = todayISO();
    const { error } = await supabase.from("cashflow_settings").upsert({
      id: "tc_" + hoy,
      fecha_corte: hoy,
      saldo_efectivo: Number(valor),
      saldo_banco: 0,
      tipo_cambio: Number(valor),
    });
    if (error) {
      alert("Error al sincronizar Tipo de Cambio: " + error.message);
    } else {
      setValorTC(valor);
      setFechaTC(hoy);
      fetchData();
    }
  };

  useEffect(() => {
    fetchData();
    // Obtener cotizaciones del dólar para atajos rápidos
    fetch("https://dolarapi.com/v1/dolares")
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setLiveDolarQuotes(data); })
      .catch(() => {});

    // Sincronización automática ante cambios en matrices o monitor externo
    const handleStorage = (e) => {
      if (["cf_indice_link_data", "cf_cac_cache", "cf_h21_cache", "cf_tc_cache"].includes(e.key)) {
        fetchData();
      }
    };
    const handleMsg = (e) => {
      if (e?.data?.type === "SYNC_INDICATORS" || e?.data?.type === "UPDATE_CASHFLOW") {
        fetchData();
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("message", handleMsg);
    const unsubGoogle = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleAccessToken(token);
      },
      (userWithoutToken) => {
        setGoogleUser(userWithoutToken || null);
        setGoogleAccessToken(null);
      }
    );
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("message", handleMsg);
      if (typeof unsubGoogle === "function") unsubGoogle();
    };
  }, []);

  useEffect(() => {
    if (fechaSaldo) {
      const existing = arqueosList.find(a => a.fecha_corte === fechaSaldo);
      if (existing) {
        setSaldoEfectivo(existing.saldo_efectivo); setSaldoBanco(existing.saldo_banco);
      } else {
        setSaldoEfectivo(""); setSaldoBanco("");
      }
    }
  }, [fechaSaldo, arqueosList]);

  useEffect(() => {
    if (fechaTC) {
      const existing = tcList.find(t => t.fecha_corte === fechaTC);
      if (existing) setValorTC(existing.saldo_efectivo);
      else setValorTC("");
    }
  }, [fechaTC, tcList]);

  const fetchData = async () => {
    let { data: wData } = await supabase.from("cashflow_weeks").select("*").order("week_start", { ascending: true });
    let { data: sData } = await supabase.from("cashflow_settings").select("*");
    
    // Solo si la base está completamente vacía (primera inicialización de la historia),
    // cargamos la semilla inicial de ejemplo. Nunca sobreescribimos si ya existen semanas.
    if (!wData || wData.length === 0) {
      await supabase.from("cashflow_weeks").upsert(DEFAULT_REAL_WEEKS);
      wData = [...DEFAULT_REAL_WEEKS];
      
      await supabase.from("cashflow_settings").upsert(DEFAULT_REAL_ARQUEOS);
      sData = [...(sData || []).filter(s => !s.id.startsWith("arqueo_2026-08")), ...DEFAULT_REAL_ARQUEOS];
    }

    if (wData) setWeeks(wData);
    
    if (sData) {
      setArqueosList(sData.filter(s => s.id.startsWith("arqueo_") || s.id === "general"));
      setTcList(sData.filter(s => s.id.startsWith("tc_")));
    }

    const { data: pData } = await supabase.from("cashflow_plan").select("*");
    if (pData) {
      const mapRow = pData.find(r => r.id === "mapping");
      if (mapRow) setMapping(mapRow.data || { ingreso: {}, egreso: {} });

      const gsheetsRow = pData.find(r => r.id === "gsheets_cashflow_config");
      if (gsheetsRow?.data) {
        const mergedCfg = { ...DEFAULT_SHEET_CONFIG, ...gsheetsRow.data };
        setSheetConfig(mergedCfg);
        try {
          window.localStorage.setItem("cf_gsheets_cashflow_config", JSON.stringify(mergedCfg));
        } catch {}
      }

      const projCfRow = pData.find(r => r.id === CASHFLOW_PROYECTOS_STORAGE_ID);
      if (projCfRow?.data) {
        setSavedProjectCashflows(projCfRow.data);
        try {
          window.localStorage.setItem("cf_" + CASHFLOW_PROYECTOS_STORAGE_ID, JSON.stringify(projCfRow.data));
        } catch {}
      }

      const panel90DRow = pData.find(r => r.id === CASHFLOW_90D_STORAGE_ID);
      if (panel90DRow?.data) {
        setSaved90DData(panel90DRow.data);
        try {
          window.localStorage.setItem("cf_" + CASHFLOW_90D_STORAGE_ID, JSON.stringify(panel90DRow.data));
        } catch {}
      }

      let planesTemporales = {};
      pData.forEach(r => {
        if (
          r.id !== "mapping" &&
          r.id !== "gsheets_cashflow_config" &&
          r.id !== CASHFLOW_PROYECTOS_STORAGE_ID &&
          r.id !== CASHFLOW_90D_STORAGE_ID
        ) {
          planesTemporales[r.id] = r.data;
        }
      });

      // Migración: si el 2026 todavía tiene el esquema viejo (Proyectos como una sola fila
      // agregada, sin desglose por proyecto individual), lo reemplaza por los datos reales
      // ya desglosados. Una vez migrado (existe "proy_duo"), no se vuelve a tocar.
      const necesitaMigracion2026 = !planesTemporales["2026"]
        || !planesTemporales["2026"].egreso
        || !planesTemporales["2026"].egreso["proy_duo"];
      if (necesitaMigracion2026) {
        planesTemporales["2026"] = DEFAULT_PLAN_2026;
        await supabase.from("cashflow_plan").upsert({ id: "2026", data: DEFAULT_PLAN_2026 });
      }

      // Inicialización y Migración 2027: sincroniza y asegura el Presupuesto de Equilibrio Link 2027
      const necesitaInicializacion2027 = !planesTemporales["2027"]
        || !planesTemporales["2027"].ingreso
        || !planesTemporales["2027"].egreso
        || !planesTemporales["2027"].egreso["proy_comercializacion"]
        || !planesTemporales["2027"].ingreso["custom_comercializacion"]
        || !planesTemporales["2027"].egreso["est_sueldos-azlepi"]
        || planesTemporales["2027"]._version !== "equilibrio_2027_v1"
        || Object.keys(planesTemporales["2027"].egreso || {}).length === 0;
      if (necesitaInicializacion2027) {
        planesTemporales["2027"] = DEFAULT_PLAN_2027;
        await supabase.from("cashflow_plan").upsert({ id: "2027", data: DEFAULT_PLAN_2027 });
      }

      setPlanesFondos(planesTemporales);
    } else {
      setPlanesFondos({ "2026": DEFAULT_PLAN_2026, "2027": DEFAULT_PLAN_2027 });
      await supabase.from("cashflow_plan").upsert({ id: "2026", data: DEFAULT_PLAN_2026 });
      await supabase.from("cashflow_plan").upsert({ id: "2027", data: DEFAULT_PLAN_2027 });
    }
    setLoaded(true);
  };

  const guardarSaldos = async () => {
    if (!fechaSaldo) return alert("Seleccioná una fecha para el arqueo.");
    const { error } = await supabase.from("cashflow_settings").upsert({
      id: "arqueo_" + fechaSaldo, fecha_corte: fechaSaldo, saldo_efectivo: Number(saldoEfectivo) || 0, saldo_banco: Number(saldoBanco) || 0,
    });
    if (error) alert("Error al guardar arqueo: " + error.message);
    else { alert(`¡Arqueo guardado!`); fetchData(); }
  };

  const eliminarArqueo = async (id) => {
    if (!window.confirm("¿Eliminar este arqueo?")) return;
    await supabase.from("cashflow_settings").delete().eq("id", id);
    fetchData();
  };

  const guardarTC = async () => {
    if (!fechaTC || !valorTC) return alert("Seleccioná una fecha y un valor para el Tipo de Cambio.");
    const { error } = await supabase.from("cashflow_settings").upsert({
      id: "tc_" + fechaTC, fecha_corte: fechaTC, saldo_efectivo: Number(valorTC), saldo_banco: 0,
    });
    if (error) alert("Error al guardar TC: " + error.message);
    else { alert(`¡Tipo de Cambio guardado!`); fetchData(); }
  };

  const eliminarTC = async (id) => {
    if (!window.confirm("¿Eliminar este Tipo de Cambio?")) return;
    await supabase.from("cashflow_settings").delete().eq("id", id);
    fetchData();
  };

  const guardarPlanDeFondos = async (nuevoPlan, year) => {
    try {
      setPlanesFondos(prev => ({ ...prev, [year]: nuevoPlan }));
      const { error } = await supabase.from("cashflow_plan").upsert({ id: year, data: nuevoPlan });
      if (error) {
        console.error("Error al persistir presupuesto en Supabase:", error);
        alert("Error al guardar en la nube de Supabase: " + error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error("Excepción en guardarPlanDeFondos:", err);
      alert("Error de conexión al guardar presupuesto: " + err.message);
      return false;
    }
  };

  const guardarMapeo = async (nuevoMapeo) => {
    setMapping(nuevoMapeo);
    await supabase.from("cashflow_plan").upsert({ id: "mapping", data: nuevoMapeo });
    alert("Mapeo actualizado.");
  };

  const guardarProjectCashflows = useCallback(async (nextFlows) => {
    setSavedProjectCashflows(nextFlows);
    try {
      window.localStorage.setItem("cf_" + CASHFLOW_PROYECTOS_STORAGE_ID, JSON.stringify(nextFlows));
    } catch {}
    await supabase.from("cashflow_plan").upsert({ id: CASHFLOW_PROYECTOS_STORAGE_ID, data: nextFlows });
  }, []);

  const guardar90DData = useCallback(async (next90D) => {
    setSaved90DData(next90D);
    try {
      window.localStorage.setItem("cf_" + CASHFLOW_90D_STORAGE_ID, JSON.stringify(next90D));
    } catch {}
    await supabase.from("cashflow_plan").upsert({ id: CASHFLOW_90D_STORAGE_ID, data: next90D });
  }, []);

  const syncCashLink90DToMain = useCallback(async (data90d, tcVal = CASHFLOW_90D_DEFAULT_TC) => {
    const fallback90D = buildDefault90DData();
    const linkEnt = data90d?.cash_link || fallback90D.cash_link;
    const activeDias = Array.isArray(data90d?.dias) && data90d.dias.length > 0 ? data90d.dias : DIAS_90D;
    const firstDate = activeDias[0]?.fecha || data90d?.fechaCorte || "2026-12-03";
    const resolvedTc = Number(tcVal || data90d?.tcRef || CASHFLOW_90D_DEFAULT_TC);

    const ingKeyMap = {
      ingresos_sigma: "otrosIngresos",
      posibles_ventas: "posiblesVentas",
      cobranzas_cuotas: "cobranzasCuotas",
      otros: "otrosIngresos",
      otros_ingresos: "otrosIngresos",
      cupos_neuquen: "cuposNeuquen",
      cupos_boulevard: "cuposBoulevard",
      cupo_duo: "cupoDuo",
      cupos_300: "cupos300",
    };
    const egKeyMap = {
      socios: "socios",
      cheques_emitidos: "chequesEmitidos",
      prestamos: "prestamos",
      sueldos_oficina: "sueldosOficina",
      cargas_sociales: "cargasSociales",
      quincena_obra: "quincenaObra",
      planes_impuestos: "planesImpuestos",
      tarjetas: "tarjetas",
      externos: "externos",
      seguros: "seguros",
      mensuales: "mensuales",
      renta_anticipada: "rentaAnticipada",
      baja_clientes: "bajaClientes",
      terreno_neuquen: "terrenoNeuquen",
      cupos_link: "custom_cupos_link",
      colonia: "colonia",
      pagos_del_dia: "pagosDia",
      otros: "otros",
      rrhh: "rrhh",
      mkt: "mkt",
      tdys_et: "tdys",
      cx: "cx",
      post_venta: "postVenta",
      contratistas: "contratistas",
      proveedores: "proveedores",
    };

    const newWeeks = activeDias.map((d) => {
      const income = {};
      const expense = {};
      (linkEnt.ingresos || []).forEach((r) => {
        const val = Number(r.valores?.[d.fecha] || 0);
        if (val !== 0) {
          const k = ingKeyMap[r.id] || `custom_${r.id}`;
          income[k] = { ars: (income[k]?.ars || 0) + val, usd: 0 };
        }
      });
      (linkEnt.egresos || []).forEach((r) => {
        const val = Number(r.valores?.[d.fecha] || 0);
        if (val !== 0) {
          const k = egKeyMap[r.id] || `custom_${r.id}`;
          expense[k] = { ars: (expense[k]?.ars || 0) + val, usd: 0 };
        }
      });
      return {
        id: d.fecha,
        week_start: d.fecha,
        status: d.dia === 1 ? "real" : "proyectado",
        income,
        expense,
      };
    });

    await supabase.from("cashflow_weeks").delete().neq("id", "never_match_row");
    for (let i = 0; i < newWeeks.length; i += 30) {
      await supabase.from("cashflow_weeks").upsert(newWeeks.slice(i, i + 30));
    }

    const settingsUpserts = [
      {
        id: `arqueo_${firstDate}`,
        fecha_corte: firstDate,
        saldo_efectivo: 0,
        saldo_banco: Number(linkEnt.saldoInicial || 0),
        tipo_cambio: resolvedTc,
      },
      {
        id: `tc_${firstDate}`,
        fecha_corte: firstDate,
        saldo_efectivo: resolvedTc,
        saldo_banco: 0,
        tipo_cambio: resolvedTc,
      },
    ];

    Object.entries(linkEnt.ajustesSaldo || {}).forEach(([adjFecha, adjVal]) => {
      if (adjFecha && adjFecha !== firstDate) {
        settingsUpserts.push({
          id: `arqueo_${adjFecha}`,
          fecha_corte: adjFecha,
          saldo_efectivo: 0,
          saldo_banco: Number(adjVal || 0),
          tipo_cambio: resolvedTc,
        });
      }
    });

    await supabase.from("cashflow_settings").delete().like("id", "arqueo_%");
    await supabase.from("cashflow_settings").upsert(settingsUpserts);
    await fetchData();
  }, []);

  const handleImportarSemanas = async (semanasNuevas) => {
    await supabase.from("cashflow_weeks").upsert(semanasNuevas);
    fetchData();
  };

  const handleSaveSheetConfig = useCallback(async (nextCfg) => {
    const clean = {
      ...DEFAULT_SHEET_CONFIG,
      ...nextCfg,
      mapping: { ...DEFAULT_SHEET_CONFIG.mapping, ...(nextCfg?.mapping || {}) },
    };
    setSheetConfig(clean);
    try {
      window.localStorage.setItem("cf_gsheets_cashflow_config", JSON.stringify(clean));
    } catch {}
    await supabase.from("cashflow_plan").upsert({ id: "gsheets_cashflow_config", data: clean });
    setSheetSyncStatus({ syncing: false, message: "Configuración de Google Sheets guardada.", error: false });
  }, []);

  const applyAggregatedSheetToCashflow = useCallback(async (cfg, agg, saldoInicialVal, detectedTC = null) => {
    const incomingWeeks = agg.semanasAgregadas || [];
    const incomingSet = new Set(incomingWeeks.map((w) => w.week_start));
    const idsToDelete = (weeks || [])
      .filter((w) => !incomingSet.has(w.week_start))
      .map((w) => w.id || w.week_start)
      .filter(Boolean);

    if (idsToDelete.length > 0) {
      for (let i = 0; i < idsToDelete.length; i += 50) {
        await supabase.from("cashflow_weeks").delete().in("id", idsToDelete.slice(i, i + 50));
      }
    }

    if (incomingWeeks.length > 0) {
      const sanitized = incomingWeeks.map((w) => ({
        id: w.id || w.week_start,
        week_start: w.week_start,
        status: w.status || "proyectado",
        income: w.income || {},
        expense: w.expense || {},
        notes: typeof w.notes === "string" ? w.notes : JSON.stringify(w.notes || {}),
      }));
      for (let i = 0; i < sanitized.length; i += 30) {
        await supabase.from("cashflow_weeks").upsert(sanitized.slice(i, i + 30));
      }
    }

    if (detectedTC && Number(detectedTC) > 100 && incomingWeeks.length > 0) {
      const fechaTCInicio = incomingWeeks[0].week_start;
      await supabase.from("cashflow_settings").upsert({
        id: "tc_" + fechaTCInicio,
        fecha_corte: fechaTCInicio,
        saldo_efectivo: Number(detectedTC),
        saldo_banco: 0,
        tipo_cambio: Number(detectedTC),
      });
    }

    if (saldoInicialVal !== null && saldoInicialVal !== undefined && !isNaN(saldoInicialVal) && incomingWeeks.length > 0) {
      const fechaArqueo = incomingWeeks[0].week_start;
      const tcUsado = detectedTC && Number(detectedTC) > 100 ? Number(detectedTC) : (getTC(fechaArqueo) || 1550);
      await supabase.from("cashflow_settings").upsert({
        id: "arqueo_" + fechaArqueo,
        fecha_corte: fechaArqueo,
        saldo_efectivo: 0,
        saldo_banco: Number(saldoInicialVal) || 0,
        tipo_cambio: tcUsado,
      });
    }

    const updatedCfg = { ...cfg, lastSyncAt: new Date().toISOString() };
    await handleSaveSheetConfig(updatedCfg);
    await fetchData();
  }, [weeks, getTC, handleSaveSheetConfig]);

  const handlePullFromSheet = useCallback(async (cfgOverride = null, { isAuto = false } = {}) => {
    const cfg = cfgOverride || sheetConfig;
    if (!googleAccessToken || !cfg?.spreadsheetId || !cfg?.sheetName) return;

    setSheetSyncStatus({ syncing: true, message: "Leyendo movimientos desde Google Sheets...", error: false });
    try {
      const rows = await fetchSheetRawRows(googleAccessToken, cfg.spreadsheetId, cfg.sheetName);
      const parsed = parseSheetAuto(rows, cfg, sheetCatsRef.current.income, sheetCatsRef.current.expense);
      setSheetMovements(parsed.movements);
      setSheetMatrixMeta({
        format: parsed.format || "tabular",
        dateColumns: parsed.dateColumns || [],
        conceptRows: parsed.conceptRows || [],
        sections: parsed.sections || [],
      });

      let saldoInicialVal = null;
      if (cfg.saldoInicialCell) {
        try {
          saldoInicialVal = await fetchSingleCellValue(
            googleAccessToken,
            cfg.spreadsheetId,
            cfg.sheetName,
            cfg.saldoInicialCell
          );
        } catch {
          saldoInicialVal = null;
        }
      } else if (parsed.saldoInicialVal !== null && parsed.saldoInicialVal !== undefined) {
        saldoInicialVal = parsed.saldoInicialVal;
      }

      const detectedTC = parsed.detectedTC ?? null;
      const agg = aggregateSheetMovementsToWeeks(parsed.movements, parsed.dateColumns || []);
      const diff = computeSyncDiff(weeks, agg.semanasAgregadas, "reemplazar");
      const hasChanges =
        diff.agregadas > 0 ||
        diff.actualizadas > 0 ||
        diff.eliminadas > 0 ||
        saldoInicialVal !== null ||
        detectedTC !== null;

      if (isAuto && !hasChanges) {
        const updatedCfg = { ...cfg, lastSyncAt: new Date().toISOString() };
        await handleSaveSheetConfig(updatedCfg);
        setSheetSyncStatus({
          syncing: false,
          message: `Sincronizado al día (${parsed.movements.length} movimientos en Sheet).`,
          error: false,
        });
        return;
      }

      setSheetSyncStatus({ syncing: false, message: "", error: false });
      const items = [
        { label: "Planilla / Pestaña", value: `${cfg.spreadsheetTitle || cfg.spreadsheetId} · ${cfg.sheetName}` },
        {
          label: "Estructura / Bloque",
          value:
            parsed.format === "matriz"
              ? `Matriz Horizontal · ${cfg.sectionFilter === "ALL" ? "Consolidado" : (cfg.sectionFilter || "CASH LINK")}`
              : "Tabla de Movimientos",
        },
        { label: "Datos leídos del Sheet", value: `${parsed.movements.length} movimientos (${agg.fechasUnicas} días)` },
        { label: "Cambios vs Cashflow local", value: `+${diff.agregadas} nuevas · ${diff.actualizadas} modificadas · ${diff.eliminadas} quitadas` },
        { label: "Total Ingresos (ARS / USD)", value: `$ ${fmt(agg.totalIngresosArs)} / U$D ${fmt(agg.totalIngresosUsd)}` },
        { label: "Total Egresos (ARS / USD)", value: `$ ${fmt(agg.totalEgresosArs)} / U$D ${fmt(agg.totalEgresosUsd)}` },
      ];
      if (saldoInicialVal !== null) {
        items.push({
          label: cfg.saldoInicialCell ? `Saldo Inicial (${cfg.saldoInicialCell})` : "Saldo Inicial detectado",
          value: `$ ${fmt(saldoInicialVal)}`,
        });
      }
      if (detectedTC) {
        items.push({ label: "Tipo de Cambio USD Sheet", value: `$ ${fmt(detectedTC)}` });
      }

      setConfirmDialog({
        title: isAuto ? "Novedades en tu Google Sheet" : "Confirmar sincronización desde Google Sheets",
        description: "Se actualizarán las fechas del Cashflow local para reflejar exactamente los valores de tu Google Sheet.",
        items,
        warning: diff.eliminadas > 0
          ? `Se quitarán ${diff.eliminadas} fechas locales que no figuran en el Google Sheet actual.`
          : null,
        confirmLabel: "Aplicar Cash desde Sheet",
        cancelLabel: "Omitir por ahora",
        onConfirmAction: async () => {
          await applyAggregatedSheetToCashflow(cfg, agg, saldoInicialVal, detectedTC);
          setSheetSyncStatus({
            syncing: false,
            message: `¡Cash sincronizado desde Google Sheets (${parsed.movements.length} movimientos en ${agg.fechasUnicas} días)!`,
            error: false,
          });
        },
      });
    } catch (err) {
      if (err.code === "AUTH_EXPIRED") {
        setGoogleAccessToken(null);
      }
      setSheetSyncStatus({
        syncing: false,
        message: err.message || "Error al sincronizar desde Google Sheets.",
        error: true,
      });
    }
  }, [googleAccessToken, sheetConfig, weeks, handleSaveSheetConfig, applyAggregatedSheetToCashflow]);

  const handleGoogleSignInAction = async () => {
    setIsGoogleLoggingIn(true);
    setSheetSyncStatus({ syncing: false, message: "", error: false, canTryDirectGsi: false });
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setGoogleAccessToken(res.accessToken);
        autoSyncAttemptedRef.current = false;
        setSheetSyncStatus({ syncing: false, message: "Cuenta Google conectada correctamente.", error: false });
        return res;
      }
      return null;
    } catch (err) {
      setSheetSyncStatus({
        syncing: false,
        message: err?.message || "No se pudo completar el inicio de sesión con Google.",
        error: true,
        canTryDirectGsi: Boolean(err?.canTryDirectGsi),
      });
      return null;
    } finally {
      setIsGoogleLoggingIn(false);
    }
  };

  const handleGoogleDirectSignInAction = async () => {
    setIsGoogleLoggingIn(true);
    setSheetSyncStatus({ syncing: false, message: "", error: false });
    try {
      const res = await googleDirectTokenSignIn();
      if (res) {
        setGoogleUser(res.user);
        setGoogleAccessToken(res.accessToken);
        autoSyncAttemptedRef.current = false;
        setSheetSyncStatus({ syncing: false, message: "Sesión directa de Google Sheets conectada.", error: false });
        return res;
      }
      return null;
    } catch (err) {
      setSheetSyncStatus({
        syncing: false,
        message: err?.message || "No se pudo completar la autorización directa de Google.",
        error: true,
      });
      return null;
    } finally {
      setIsGoogleLoggingIn(false);
    }
  };

  const handleGoogleLogoutAction = async () => {
    await googleLogout();
    setGoogleUser(null);
    setGoogleAccessToken(null);
    setSheetMovements([]);
    autoSyncAttemptedRef.current = false;
  };

  const sync90DFromGoogleSheet = useCallback(async (current90d = null, { interactiveAuth = true } = {}) => {
    if (!sheetConfig?.spreadsheetId) {
      throw new Error("No hay una planilla de Google Sheets vinculada en Configuración.");
    }
    let token = googleAccessToken;
    if (!token) {
      if (!interactiveAuth) {
        const err = new Error("Iniciá sesión con Google para leer los datos del Sheet.");
        err.code = "NO_TOKEN";
        throw err;
      }
      const authRes = await googleSignIn();
      if (authRes?.accessToken) {
        setGoogleUser(authRes.user);
        setGoogleAccessToken(authRes.accessToken);
        token = authRes.accessToken;
      } else {
        throw new Error("Se requiere iniciar sesión con Google para actualizar desde el Sheet.");
      }
    }
    try {
      const res = await sync90DDataFromGoogleSheet({
        accessToken: token,
        sheetConfig,
        current90DData: current90d || saved90DData || buildDefault90DData(),
        extraIncomeCats: sheetCatsRef.current.income,
        extraExpenseCats: sheetCatsRef.current.expense,
      });
      await guardar90DData(res.next90DData);
      const updatedCfg = { ...sheetConfig, lastSyncAt: new Date().toISOString() };
      await handleSaveSheetConfig(updatedCfg);
      return res;
    } catch (err) {
      if (err?.code === "AUTH_EXPIRED") {
        setGoogleAccessToken(null);
      }
      throw err;
    }
  }, [googleAccessToken, sheetConfig, saved90DData, guardar90DData, handleSaveSheetConfig]);

  useEffect(() => {
    if (
      loaded &&
      googleAccessToken &&
      sheetConfig?.autoSyncOnLoad &&
      sheetConfig?.spreadsheetId &&
      sheetConfig?.sheetName &&
      !autoSyncAttemptedRef.current
    ) {
      autoSyncAttemptedRef.current = true;
      handlePullFromSheet(sheetConfig, { isAuto: true });
    }
  }, [loaded, googleAccessToken, sheetConfig, handlePullFromSheet]);

  const handleImportarMatrizExcel = async ({
    semanas,
    saldoInicial,
    saldoEfectivo,
    saldoBancos,
    fechaSaldoInicial,
    modoReemplazo,
    reemplazarParaAdelante,
    fechaCorteReemplazo
  }) => {
    try {
      const fechasNuevasSet = new Set((semanas || []).map(w => w.week_start).filter(Boolean));
      const desdeCorte = fechaCorteReemplazo || (semanas && semanas.length > 0
        ? [...semanas].map(s => s.week_start).sort()[0]
        : null);

      // Si es Reemplazo Total hacia adelante, eliminar semanas y arqueos posteriores previos que no figuren en el nuevo Excel
      if (modoReemplazo === "completo" && reemplazarParaAdelante && desdeCorte) {
        const idsWeeksAEliminar = (weeks || [])
          .filter(w => w.week_start >= desdeCorte && !fechasNuevasSet.has(w.week_start))
          .map(w => w.id || w.week_start)
          .filter(Boolean);

        if (idsWeeksAEliminar.length > 0) {
          for (let i = 0; i < idsWeeksAEliminar.length; i += 50) {
            await supabase.from("cashflow_weeks").delete().in("id", idsWeeksAEliminar.slice(i, i + 50));
          }
        }

        const targetArqueoId = fechaSaldoInicial ? `arqueo_${fechaSaldoInicial}` : null;
        const idsArqueosAEliminar = (arqueosList || [])
          .filter(a =>
            a.id &&
            a.id.startsWith("arqueo_") &&
            a.fecha_corte &&
            a.fecha_corte >= desdeCorte &&
            a.id !== targetArqueoId
          )
          .map(a => a.id);

        if (idsArqueosAEliminar.length > 0) {
          await supabase.from("cashflow_settings").delete().in("id", idsArqueosAEliminar);
        }
      }

      if (saldoInicial !== null && saldoInicial !== undefined && fechaSaldoInicial) {
        const efeVal = saldoEfectivo !== undefined ? Number(saldoEfectivo) || 0 : 0;
        const bcoVal = saldoBancos !== undefined ? Number(saldoBancos) || 0 : (Number(saldoInicial) || 0);
        await supabase.from("cashflow_settings").upsert({
          id: "arqueo_" + fechaSaldoInicial,
          fecha_corte: fechaSaldoInicial,
          saldo_efectivo: efeVal,
          saldo_banco: bcoVal,
          tipo_cambio: getTC(fechaSaldoInicial) || 1550
        });
      }

      if (semanas && semanas.length > 0) {
        const sanitized = semanas.map(w => ({
          id: w.id || w.week_start,
          week_start: w.week_start,
          status: w.status || "proyectado",
          saldo_inicial: Number(w.saldo_inicial) || 0,
          saldo_bancos: Number(w.saldo_bancos) || 0,
          saldo_credimas: Number(w.saldo_credimas) || 0,
          income: w.income || {},
          expense: w.expense || {},
          notes: typeof w.notes === "string" ? w.notes : JSON.stringify(w.notes || {})
        }));

        for (let i = 0; i < sanitized.length; i += 30) {
          const chunk = sanitized.slice(i, i + 30);
          const { error } = await supabase.from("cashflow_weeks").upsert(chunk);
          if (error) {
            console.error("[AI Studio] Error al guardar lote de semanas:", error);
            throw error;
          }
        }
      }
      await fetchData();
    } catch (err) {
      console.error("[AI Studio] Error en handleImportarMatrizExcel:", err);
      throw err;
    }
  };

  const handleBorrarDatos = async () => {
    if (!window.confirm("¿Borrar proyecciones?")) return;
    await supabase.from("cashflow_weeks").delete().not("week_start", "is", null);
    fetchData();
  };

  const handleBorrarAnteriores2026 = async () => {
    if (!window.confirm("¿Confirmas eliminar permanentemente todos los movimientos y semanas anteriores al año 2026?")) return;
    try {
      await supabase.from("cashflow_weeks").delete().lt("week_start", "2026-01-01");
      // Limpiar también del localStorage si quedaron remanentes
      if (typeof window !== "undefined" && window.localStorage) {
        try {
          const raw = window.localStorage.getItem("cf_mock_cashflow_weeks");
          if (raw) {
            const parsed = JSON.parse(raw);
            const filtrados = parsed.filter(w => (w.week_start || "") >= "2026-01-01");
            window.localStorage.setItem("cf_mock_cashflow_weeks", JSON.stringify(filtrados));
          }
        } catch(e) {}
      }
      await fetchData();
      alert("Se han eliminado exitosamente todos los datos y semanas anteriores al año 2026.");
    } catch(err) {
      console.error(err);
      alert("Error al eliminar datos anteriores a 2026: " + err.message);
    }
  };

  const handleBorrarAnterioresAHoy = async () => {
    const hoy = todayISO();
    if (!window.confirm(`¿Confirmas eliminar permanentemente los movimientos históricos anteriores al día de la fecha (${formatDate(hoy)})?\n\nEl saldo acumulado actual se preservará automáticamente como saldo de apertura de hoy.`)) return;
    try {
      const anteriores = procesadas.filter(w => w.week_start < hoy);
      const saldoPrevio = anteriores.length ? anteriores[anteriores.length - 1].saldoAcumulado : 0;
      
      await supabase.from("cashflow_settings").upsert({
        id: "arqueo_" + hoy,
        fecha_corte: hoy,
        saldo_efectivo: 0,
        saldo_banco: Math.round(saldoPrevio),
        tipo_cambio: getTC(hoy)
      });

      await supabase.from("cashflow_weeks").delete().lt("week_start", hoy);

      if (typeof window !== "undefined" && window.localStorage) {
        try {
          const raw = window.localStorage.getItem("cf_mock_cashflow_weeks");
          if (raw) {
            const parsed = JSON.parse(raw);
            const filtrados = parsed.filter(w => (w.week_start || "") >= hoy);
            window.localStorage.setItem("cf_mock_cashflow_weeks", JSON.stringify(filtrados));
          }
        } catch(e) {}
      }

      await fetchData();
      alert(`Se han purgado exitosamente los movimientos anteriores a ${formatDate(hoy)}. El flujo ahora arranca limpio desde el día de la fecha con saldo inicial de $ ${fmt(saldoPrevio)}.`);
    } catch(err) {
      console.error(err);
      alert("Error al purgar datos históricos: " + err.message);
    }
  };

  const handleSincronizarHaciaSupabase = async () => {
    try {
      const localWeeks = getLocalStoreData("cashflow_weeks");
      const localSettings = getLocalStoreData("cashflow_settings");
      const localPlan = getLocalStoreData("cashflow_plan");
      
      let totalMigrados = 0;
      if (localWeeks && localWeeks.length > 0) {
        await supabase.from("cashflow_weeks").upsert(localWeeks);
        totalMigrados += localWeeks.length;
      }
      if (localSettings && localSettings.length > 0) {
        await supabase.from("cashflow_settings").upsert(localSettings);
        totalMigrados += localSettings.length;
      }
      if (localPlan && localPlan.length > 0) {
        await supabase.from("cashflow_plan").upsert(localPlan);
        totalMigrados += localPlan.length;
      }

      await fetchData();
      alert(`¡Sincronización completada! Se verificaron y sincronizaron ${totalMigrados} registros hacia Supabase.`);
    } catch (e) {
      console.error(e);
      alert("Error al sincronizar: " + e.message);
    }
  };

  const ejecutarTestSupabase = async () => {
    setProbandoSupabase(true);
    setTestSupabaseStatus({ loading: true, msg: "Verificando conexión, lectura y guardado en Supabase..." });
    const inicio = performance.now();
    try {
      // 1. Probar lectura
      const { data: wData, error: wErr } = await supabase.from("cashflow_weeks").select("id").limit(1);
      if (wErr) throw new Error(`Lectura cashflow_weeks: ${wErr.message}`);

      const { data: sData, error: sErr } = await supabase.from("cashflow_settings").select("id").limit(1);
      if (sErr) throw new Error(`Lectura cashflow_settings: ${sErr.message}`);

      const { data: pData, error: pErr } = await supabase.from("cashflow_plan").select("id").limit(1);
      if (pErr) throw new Error(`Lectura cashflow_plan: ${pErr.message}`);

      // 2. Probar inserción / guardado (upsert) en tiempo real
      const testId = "test_ping_" + Date.now();
      const { error: upsertErr } = await supabase.from("cashflow_settings").upsert({
        id: testId,
        fecha_corte: new Date().toISOString().slice(0, 10),
        saldo_efectivo: 1,
        saldo_banco: 1,
        tipo_cambio: 1250
      });
      if (upsertErr) throw new Error(`Escritura en Supabase: ${upsertErr.message}`);

      // 3. Probar borrado del registro de prueba
      await supabase.from("cashflow_settings").delete().eq("id", testId);

      const duracionMs = Math.round(performance.now() - inicio);

      setTestSupabaseStatus({
        loading: false,
        success: true,
        duracionMs,
        msg: `¡Guardado confirmado! Se escribió, leyó y validó exitosamente un registro en Supabase en ${duracionMs} ms.`,
        timestamp: new Date().toLocaleTimeString(),
        stats: {
          weeks: weeks.length,
          settings: arqueosList.length + tcList.length,
          planes: Object.keys(planesFondos).length
        }
      });
    } catch (err) {
      setTestSupabaseStatus({
        loading: false,
        success: false,
        msg: `Error en la prueba de Supabase: ${err.message}`,
        timestamp: new Date().toLocaleTimeString()
      });
    } finally {
      setProbandoSupabase(false);
    }
  };

  const handleRestaurarDatosImagen = async () => {
    // 1. Arqueo inicial al 16/09/2026: Saldo inicial para arrancar la serie (coincidente con captura: $124.596.986)
    await supabase.from("cashflow_settings").upsert({
      id: "arqueo_2026-09-16",
      fecha_corte: "2026-09-16",
      saldo_efectivo: 0,
      saldo_banco: 124596986,
      tipo_cambio: 1250
    });

    // 2. Tipo de cambio
    await supabase.from("cashflow_settings").upsert({
      id: "tc_2026-09-16",
      fecha_corte: "2026-09-16",
      saldo_efectivo: 1250,
      saldo_banco: 0,
      tipo_cambio: 1250
    });

    await supabase.from("cashflow_weeks").upsert(DEFAULT_REAL_WEEKS);
    await supabase.from("cashflow_plan").upsert({ id: "2027", data: DEFAULT_PLAN_2027 });
    await supabase.from("cashflow_plan").upsert({ id: "2026", data: DEFAULT_PLAN_2026 });
    await fetchData();
  };

  const resolveMatrixTarget = ({ fecha, tipo, key, conceptoRaw = "", sectionName = "" }) => {
    const dc = (sheetMatrixMeta.dateColumns || []).find((d) => d.fecha === fecha);
    if (!dc) {
      return { ok: false, reason: `La fecha ${formatDate(fecha)} no tiene columna de día en la matriz actual del Sheet.` };
    }
    const targetKey =
      key ||
      matchConceptKey(conceptoRaw, tipo, sheetCatsRef.current.income, sheetCatsRef.current.expense);
    const normRaw = String(conceptoRaw || "").trim().toLowerCase();
    const candidates = (sheetMatrixMeta.conceptRows || []).filter((c) => {
      if (c.tipo !== tipo) return false;
      if (sectionName && c.sectionName !== sectionName) return false;
      if (normRaw && c.conceptoRaw.trim().toLowerCase() === normRaw) return true;
      return c.conceptoKey === targetKey;
    });
    const chosen =
      candidates.find((c) => c.sectionName === sheetConfig?.sectionFilter) ||
      candidates[0];
    if (!chosen) {
      return {
        ok: false,
        reason: `El concepto "${conceptoRaw || targetKey}" no se encontró en las filas de la matriz actual del Sheet.`,
      };
    }
    return {
      ok: true,
      cellA1: `${dc.colLetter}${chosen.rowNumber}`,
      rowNumber: chosen.rowNumber,
      colIndex: dc.colIndex,
      colLetter: dc.colLetter,
      sectionName: chosen.sectionName,
      conceptoRaw: chosen.conceptoRaw,
      fecha,
    };
  };

  const guardarMovimiento = async ({ fecha, tipo, key, montoArs, montoUsd, estado, nota, fechasFuturas = [] }) => {
    const todasLasFechas = [fecha, ...(fechasFuturas || [])];
    const field = tipo === "ingreso" ? "income" : "expense";
    const updates = [];

    for (const f of todasLasFechas) {
      const base = weeks.find((w) => w.week_start === f) || { 
        id: f, 
        week_start: f, 
        status: f === fecha ? (estado || "proyectado") : "proyectado", 
        income: {}, 
        expense: {}, 
        notes: "" 
      };
      let currentNotes = {}; 
      try { currentNotes = JSON.parse(base.notes || "{}"); } catch(e) {}
      if (nota) currentNotes[`${tipo}_${key}`] = nota; 
      else delete currentNotes[`${tipo}_${key}`];

      const actualizada = { 
        ...base, 
        status: f === fecha ? (estado || base.status || "proyectado") : "proyectado", 
        income: { ...(base.income || {}) }, 
        expense: { ...(base.expense || {}) }, 
        notes: JSON.stringify(currentNotes) 
      };
      
      actualizada[field][key] = { ars: Number(montoArs) || 0, usd: Number(montoUsd) || 0 };
      updates.push(actualizada);
    }

    await supabase.from("cashflow_weeks").upsert(updates);
    await fetchData();

    if (googleAccessToken && sheetConfig?.spreadsheetId && sheetConfig?.sheetName) {
      const cats = tipo === "ingreso" ? sheetCatsRef.current.income : sheetCatsRef.current.expense;
      const conceptoLabel = cats.find((c) => c.key === key)?.label || key.replace(/^custom_/, "");
      const isMatrix = sheetMatrixMeta.format === "matriz";

      if (isMatrix) {
        const resolvedTargets = todasLasFechas
          .map((f) => resolveMatrixTarget({ fecha: f, tipo, key, conceptoRaw: conceptoLabel }))
          .filter((r) => r.ok);

        if (resolvedTargets.length > 0) {
          setConfirmDialog({
            title: "Actualizar celda en Matriz Google Sheets",
            description: `Guardaste este movimiento en el sistema. ¿Deseas escribir el monto en la(s) celda(s) de "${sheetConfig.sheetName}"?`,
            items: [
              { label: "Celdas en Sheet", value: resolvedTargets.map((t) => `${t.cellA1} (${formatDate(t.fecha)})`).join(", ") },
              { label: "Bloque / Concepto", value: `${resolvedTargets[0].sectionName} · ${resolvedTargets[0].conceptoRaw}` },
              { label: "Nuevo Valor ARS", value: `$ ${fmt(montoArs)}` },
            ],
            confirmLabel: "Escribir en Google Sheets",
            cancelLabel: "Solo guardar en la app",
            onConfirmAction: async () => {
              for (const t of resolvedTargets) {
                await updateMatrixCellInSheet(
                  googleAccessToken,
                  sheetConfig.spreadsheetId,
                  sheetConfig.sheetName,
                  t.cellA1,
                  Number(montoArs) || 0
                );
              }
              const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
              const parsed = parseSheetAuto(rows, sheetConfig, sheetCatsRef.current.income, sheetCatsRef.current.expense);
              setSheetMovements(parsed.movements);
              setSheetMatrixMeta({
                format: parsed.format || "matriz",
                dateColumns: parsed.dateColumns || [],
                conceptRows: parsed.conceptRows || [],
                sections: parsed.sections || [],
              });
              await handleSaveSheetConfig({ ...sheetConfig, lastSyncAt: new Date().toISOString() });
            },
          });
        }
      } else {
        setConfirmDialog({
          title: "Sincronizar movimiento con Google Sheets",
          description: `Guardaste este movimiento en el sistema. ¿Deseas escribirlo también en tu hoja "${sheetConfig.spreadsheetTitle || "Google Sheets"}" (${sheetConfig.sheetName})?`,
          items: [
            { label: "Fechas a agregar en Sheet", value: todasLasFechas.map(formatDate).join(", ") },
            { label: "Tipo / Concepto", value: `${tipo === "ingreso" ? "Ingreso" : "Egreso"} · ${conceptoLabel}` },
            { label: "Importe ARS / USD", value: `$ ${fmt(montoArs)} · U$D ${fmt(montoUsd)}` },
            { label: "Estado", value: estado === "real" || estado === "ejecutado" ? "Ejecutado" : "Proyectado" },
          ],
          confirmLabel: "Escribir en Google Sheets",
          cancelLabel: "Solo guardar en la app",
          onConfirmAction: async () => {
            for (const f of todasLasFechas) {
              await appendMovementRowToSheet(
                googleAccessToken,
                sheetConfig.spreadsheetId,
                sheetConfig.sheetName,
                sheetConfig.mapping,
                {
                  fecha: f,
                  tipo,
                  conceptoRaw: conceptoLabel,
                  conceptoKey: key,
                  montoArs: Number(montoArs) || 0,
                  montoUsd: Number(montoUsd) || 0,
                  estado: f === fecha ? estado : "proyectado",
                  nota,
                }
              );
            }
            const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
            const parsed = parseSheetAuto(rows, sheetConfig, sheetCatsRef.current.income, sheetCatsRef.current.expense);
            setSheetMovements(parsed.movements);
            await handleSaveSheetConfig({ ...sheetConfig, lastSyncAt: new Date().toISOString() });
          },
        });
      }
    }
    return true;
  };

  const registrarCobranzaDesdeCC = async ({ fecha, montoArs = 0, montoUsd = 0, nota = "" }) => {
    if (!fecha) return false;
    const base = weeks.find((w) => w.week_start === fecha) || {
      id: fecha,
      week_start: fecha,
      status: fecha <= todayISO() ? "real" : "proyectado",
      income: {},
      expense: {},
      notes: "{}"
    };
    const prevVal = base.income?.cobranzasCuotas;
    const prevArs = typeof prevVal === "object" && prevVal !== null ? Number(prevVal.ars || 0) : Number(prevVal || 0);
    const prevUsd = typeof prevVal === "object" && prevVal !== null ? Number(prevVal.usd || 0) : 0;

    let currentNotes = {};
    try { currentNotes = JSON.parse(base.notes || "{}"); } catch {}
    if (nota) {
      currentNotes.ingreso_cobranzasCuotas = currentNotes.ingreso_cobranzasCuotas
        ? `${currentNotes.ingreso_cobranzasCuotas} | ${nota}`
        : nota;
    }

    const actualizada = {
      ...base,
      income: {
        ...(base.income || {}),
        cobranzasCuotas: {
          ars: prevArs + (Number(montoArs) || 0),
          usd: prevUsd + (Number(montoUsd) || 0)
        }
      },
      expense: { ...(base.expense || {}) },
      notes: JSON.stringify(currentNotes)
    };

    await supabase.from("cashflow_weeks").upsert([actualizada]);
    await fetchData();
    return true;
  };

  const handleIncorporarSemanasFuturas = async (cantidadSemanas = 4) => {
    const ordenadas = [...weeks].sort((a,b) => a.week_start.localeCompare(b.week_start));
    const ultFecha = ordenadas.length > 0 ? ordenadas[ordenadas.length - 1].week_start : new Date().toISOString().slice(0, 10);
    const [y, m, d] = ultFecha.split("-").map(Number);
    
    const nuevasSemanas = [];
    for (let i = 1; i <= cantidadSemanas; i++) {
      const dt = new Date(Date.UTC(y, m - 1, d + (i * 7)));
      const fIso = dt.toISOString().slice(0, 10);
      if (!weeks.some(w => w.week_start === fIso)) {
        nuevasSemanas.push({
          id: fIso,
          week_start: fIso,
          status: "proyectado",
          income: {},
          expense: {},
          notes: "{}"
        });
      }
    }

    if (nuevasSemanas.length > 0) {
      await supabase.from("cashflow_weeks").upsert(nuevasSemanas);
      await fetchData();
    }
  };

  const eliminarMovimiento = async (fecha, tipo, key) => {
    const existente = weeks.find((w) => w.week_start === fecha); if (!existente) return;
    let currentNotes = {}; try { currentNotes = JSON.parse(existente.notes || "{}"); } catch(e) {}
    delete currentNotes[`${tipo}_${key}`];
    
    const actualizada = { ...existente, income: { ...(existente.income || {}) }, expense: { ...(existente.expense || {}) }, notes: JSON.stringify(currentNotes) };
    const field = tipo === "ingreso" ? "income" : "expense"; delete actualizada[field][key];
    await supabase.from("cashflow_weeks").upsert(actualizada);
    await fetchData();

    if (googleAccessToken && sheetConfig?.spreadsheetId && sheetConfig?.sheetName) {
      const matchingRows = sheetMovements.filter(
        (m) => m.fecha === fecha && m.tipo === tipo && m.conceptoKey === key
      );
      if (matchingRows.length > 0) {
        const isMatrix =
          sheetMatrixMeta.format === "matriz" ||
          matchingRows.some((m) => m.sheetFormat === "matriz" && m.cellA1);

        if (isMatrix) {
          setConfirmDialog({
            variant: "danger",
            title: "Poner en $0 la celda en Google Sheets",
            description: `Se quitó el movimiento del Cashflow local. ¿Deseas poner en $0 la(s) celda(s) correspondiente(s) en tu matriz de Google Sheets?`,
            items: matchingRows.map((m) => ({
              label: `Celda ${m.cellA1 || `#${m.rowNumber}`} (${m.sectionName || "Matriz"}) · ${formatDate(m.fecha)}`,
              value: `${m.conceptoRaw}: $ ${fmt(m.montoArs)} → $ 0`,
            })),
            warning: "Solo se pondrá en $0 esa celda diaria sin borrar la fila de los 90 días ni alterar fórmulas.",
            confirmLabel: "Poner en $0 en Sheet",
            cancelLabel: "Mantener en el Sheet",
            onConfirmAction: async () => {
              for (const cellRow of matchingRows) {
                if (cellRow.cellA1) {
                  await updateMatrixCellInSheet(
                    googleAccessToken,
                    sheetConfig.spreadsheetId,
                    sheetConfig.sheetName,
                    cellRow.cellA1,
                    0
                  );
                }
              }
              const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
              const parsed = parseSheetAuto(rows, sheetConfig, sheetCatsRef.current.income, sheetCatsRef.current.expense);
              setSheetMovements(parsed.movements);
              setSheetMatrixMeta({
                format: parsed.format || "matriz",
                dateColumns: parsed.dateColumns || [],
                conceptRows: parsed.conceptRows || [],
                sections: parsed.sections || [],
              });
            },
          });
        } else {
          setConfirmDialog({
            variant: "danger",
            title: "Eliminar fila coincidente en Google Sheets",
            description: `Se eliminó el movimiento en el sistema local. Se encontraron ${matchingRows.length} fila(s) coincidente(s) en tu Google Sheet:`,
            items: matchingRows.map((m) => ({
              label: `Fila #${m.rowNumber} · ${formatDate(m.fecha)}`,
              value: `${m.conceptoRaw}: $ ${fmt(m.montoArs)}${m.montoUsd ? ` / U$D ${fmt(m.montoUsd)}` : ""}`,
            })),
            warning: "Si confirmas, estas filas se eliminarán permanentemente de tu Google Sheet.",
            confirmLabel: "Eliminar también del Sheet",
            cancelLabel: "Mantener en el Sheet",
            onConfirmAction: async () => {
              let tabId = sheetConfig.sheetId;
              if (tabId === null || tabId === undefined) {
                const meta = await fetchSpreadsheetMeta(googleAccessToken, sheetConfig.spreadsheetId);
                tabId = meta.sheets.find((s) => s.title === sheetConfig.sheetName)?.sheetId;
              }
              const descRows = [...matchingRows].sort((a, b) => b.rowNumber - a.rowNumber);
              for (const row of descRows) {
                await deleteMovementRowInSheet(googleAccessToken, sheetConfig.spreadsheetId, tabId, row.rowNumber);
              }
              const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
              const parsed = parseSheetAuto(rows, sheetConfig, sheetCatsRef.current.income, sheetCatsRef.current.expense);
              setSheetMovements(parsed.movements);
            },
          });
        }
      }
    }
  };

  const moverMovimiento = async (origenFecha, destinoFecha, tipo, key, ars, usd) => {
    if (origenFecha === destinoFecha) return;
    const origen = weeks.find((w) => w.week_start === origenFecha);
    let notaMovida = null;
    if (origen) {
      let upOrigen = { ...origen, income: { ...(origen.income || {}) }, expense: { ...(origen.expense || {}) } };
      const field = tipo === "ingreso" ? "income" : "expense"; delete upOrigen[field][key];
      let origenNotes = {}; try { origenNotes = JSON.parse(origen.notes || "{}"); } catch(e) {}
      if (origenNotes[`${tipo}_${key}`]) { notaMovida = origenNotes[`${tipo}_${key}`]; delete origenNotes[`${tipo}_${key}`]; }
      upOrigen.notes = JSON.stringify(origenNotes); await supabase.from("cashflow_weeks").upsert(upOrigen);
    }
    const destino = weeks.find((w) => w.week_start === destinoFecha) || { id: destinoFecha, week_start: destinoFecha, status: "proyectado", income: {}, expense: {}, notes: "" };
    let upDestino = { ...destino, income: { ...(destino.income || {}) }, expense: { ...(destino.expense || {}) } };
    const field2 = tipo === "ingreso" ? "income" : "expense";
    const valDest = upDestino[field2][key];
    let dArs = 0, dUsd = 0;
    if (typeof valDest === 'object' && valDest !== null) { dArs = Number(valDest.ars || 0); dUsd = Number(valDest.usd || 0); } 
    else { dArs = Number(valDest || 0); }
    upDestino[field2][key] = { ars: dArs + Number(ars), usd: dUsd + Number(usd) };

    if (notaMovida) {
      let destinoNotes = {}; try { destinoNotes = JSON.parse(destino.notes || "{}"); } catch(e) {}
      destinoNotes[`${tipo}_${key}`] = notaMovida; upDestino.notes = JSON.stringify(destinoNotes);
    }
    await supabase.from("cashflow_weeks").upsert(upDestino); fetchData();
  };

  const agregarConcepto = async (grupo, label) => {
    const field = grupo === "ingreso" ? "income" : "expense";
    const key = "custom_" + slugify(label); const anchor = new Date().toISOString().slice(0, 10);
    const existente = weeks.find((w) => w.week_start === anchor);
    const base = existente || { id: anchor, week_start: anchor, status: "proyectado", income: {}, expense: {}, notes: "" };
    const actualizada = { ...base, income: { ...(base.income || {}) }, expense: { ...(base.expense || {}) } };
    if (actualizada[field][key] === undefined) actualizada[field][key] = { ars: 0, usd: 0 };
    await supabase.from("cashflow_weeks").upsert(actualizada); fetchData(); return true;
  };

  const renombrarConcepto = async (grupo, oldKey, newLabel) => {
    const field = grupo === "ingreso" ? "income" : "expense"; const newKey = "custom_" + slugify(newLabel);
    const afectadas = weeks.filter((w) => w[field] && Object.prototype.hasOwnProperty.call(w[field], oldKey));
    if (afectadas.length === 0) return agregarConcepto(grupo, newLabel);
    const updates = afectadas.map((w) => {
      const obj = { ...(w[field] || {}) }; const val = obj[oldKey]; delete obj[oldKey]; obj[newKey] = val; return { ...w, [field]: obj };
    });
    await supabase.from("cashflow_weeks").upsert(updates); fetchData(); return true;
  };

  const eliminarConcepto = async (grupo, key) => {
    const field = grupo === "ingreso" ? "income" : "expense";
    const afectadas = weeks.filter((w) => w[field] && Object.prototype.hasOwnProperty.call(w[field], key));
    if (afectadas.length === 0) return true;
    const updates = afectadas.map((w) => {
      const obj = { ...(w[field] || {}) }; delete obj[key]; return { ...w, [field]: obj };
    });
    await supabase.from("cashflow_weeks").upsert(updates); fetchData(); return true;
  };

  const incomeCats = useMemo(() => discoverCategories(weeks, BASE_INCOME, "income"), [weeks]);
  const expenseCats = useMemo(() => discoverCategories(weeks, BASE_EXPENSE, "expense"), [weeks]);

  useEffect(() => {
    sheetCatsRef.current = { income: incomeCats, expense: expenseCats };
  }, [incomeCats, expenseCats]);

  const handleRequestSaveAuditRowToSheet = (rowData) => {
    if (!googleAccessToken || !sheetConfig?.spreadsheetId || !sheetConfig?.sheetName) return;
    const isMatrix = rowData.sheetFormat === "matriz" || sheetMatrixMeta.format === "matriz";
    const isEdit = rowData.mode === "edit" && (rowData.cellA1 || rowData.rowNumber);

    if (isMatrix) {
      let targetCellA1 = rowData.cellA1;
      let targetSection = rowData.sectionName || sheetConfig.sectionFilter || "";
      let targetConceptoRaw = rowData.conceptoRaw;

      if (!targetCellA1) {
        const res = resolveMatrixTarget({
          fecha: rowData.fecha,
          tipo: rowData.tipo,
          key: rowData.conceptoKey,
          conceptoRaw: rowData.conceptoRaw,
          sectionName: rowData.sectionName,
        });
        if (!res.ok) {
          setConfirmDialog({
            title: "Celda fuera de la matriz actual",
            description: res.reason,
            items: [
              { label: "Fecha solicitada", value: formatDate(rowData.fecha) },
              { label: "Concepto solicitado", value: rowData.conceptoRaw || "—" },
            ],
            warning: "En hojas de Matriz Horizontal solo se pueden editar fechas y conceptos existentes dentro de los 90 días para proteger las fórmulas del Sheet.",
            confirmLabel: "Entendido",
            cancelLabel: "Cerrar",
            onConfirmAction: async () => {},
          });
          return;
        }
        targetCellA1 = res.cellA1;
        targetSection = res.sectionName;
        targetConceptoRaw = res.conceptoRaw;
      }

      setConfirmDialog({
        title: `Actualizar celda ${targetCellA1} en Google Sheets`,
        description: `Se actualizará la celda ${targetCellA1} de "${sheetConfig.sheetName}" y se recalculará el Cashflow.`,
        items: [
          { label: "Celda / Bloque", value: `${targetCellA1} · ${targetSection}` },
          { label: "Fecha", value: formatDate(rowData.fecha) },
          { label: "Tipo / Concepto", value: `${rowData.tipo === "ingreso" ? "Ingreso" : "Egreso"} · ${targetConceptoRaw}` },
          { label: "Nuevo Monto ARS", value: `$ ${fmt(rowData.montoArs)}` },
        ],
        confirmLabel: `Actualizar ${targetCellA1}`,
        cancelLabel: "Cancelar",
        onConfirmAction: async () => {
          await updateMatrixCellInSheet(
            googleAccessToken,
            sheetConfig.spreadsheetId,
            sheetConfig.sheetName,
            targetCellA1,
            Number(rowData.montoArs) || 0
          );
          const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
          const parsed = parseSheetAuto(rows, sheetConfig, incomeCats, expenseCats);
          setSheetMovements(parsed.movements);
          setSheetMatrixMeta({
            format: parsed.format || "matriz",
            dateColumns: parsed.dateColumns || [],
            conceptRows: parsed.conceptRows || [],
            sections: parsed.sections || [],
          });
          const agg = aggregateSheetMovementsToWeeks(parsed.movements, parsed.dateColumns || []);
          let saldoVal = parsed.saldoInicialVal ?? null;
          if (sheetConfig.saldoInicialCell) {
            try {
              saldoVal = await fetchSingleCellValue(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName, sheetConfig.saldoInicialCell);
            } catch {}
          }
          await applyAggregatedSheetToCashflow(sheetConfig, agg, saldoVal, parsed.detectedTC ?? null);
        },
      });
      return;
    }

    setConfirmDialog({
      title: isEdit ? `Actualizar Fila #${rowData.rowNumber} en Google Sheets` : "Agregar nueva fila a Google Sheets",
      description: isEdit
        ? `Se sobrescribirá la fila #${rowData.rowNumber} de la pestaña "${sheetConfig.sheetName}" y se recalculará el Cashflow.`
        : `Se agregará un nuevo movimiento al final de la pestaña "${sheetConfig.sheetName}" y se recalculará el Cashflow.`,
      items: [
        { label: "Fecha", value: formatDate(rowData.fecha) },
        { label: "Tipo / Concepto", value: `${rowData.tipo === "ingreso" ? "Ingreso" : "Egreso"} · ${rowData.conceptoRaw}` },
        { label: "Monto ARS / USD", value: `$ ${fmt(rowData.montoArs)} · U$D ${fmt(rowData.montoUsd)}` },
        { label: "Estado / Nota", value: `${rowData.estado === "real" ? "Ejecutado" : "Proyectado"}${rowData.nota ? ` · ${rowData.nota}` : ""}` },
      ],
      confirmLabel: isEdit ? "Confirmar Actualización" : "Confirmar Alta en Sheet",
      cancelLabel: "Cancelar",
      onConfirmAction: async () => {
        if (isEdit) {
          await updateMovementRowInSheet(
            googleAccessToken,
            sheetConfig.spreadsheetId,
            sheetConfig.sheetName,
            sheetConfig.mapping,
            rowData.rowNumber,
            rowData
          );
        } else {
          await appendMovementRowToSheet(
            googleAccessToken,
            sheetConfig.spreadsheetId,
            sheetConfig.sheetName,
            sheetConfig.mapping,
            rowData
          );
        }
        const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
        const parsed = parseSheetAuto(rows, sheetConfig, incomeCats, expenseCats);
        setSheetMovements(parsed.movements);
        const agg = aggregateSheetMovementsToWeeks(parsed.movements, parsed.dateColumns || []);
        let saldoVal = parsed.saldoInicialVal ?? null;
        if (sheetConfig.saldoInicialCell) {
          try {
            saldoVal = await fetchSingleCellValue(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName, sheetConfig.saldoInicialCell);
          } catch {}
        }
        await applyAggregatedSheetToCashflow(sheetConfig, agg, saldoVal, parsed.detectedTC ?? null);
      },
    });
  };

  const handleRequestDeleteAuditRowFromSheet = (m) => {
    if (!googleAccessToken || !sheetConfig?.spreadsheetId || !sheetConfig?.sheetName) return;
    const isMatrix = m.sheetFormat === "matriz" || sheetMatrixMeta.format === "matriz";

    if (isMatrix && m.cellA1) {
      setConfirmDialog({
        variant: "danger",
        title: `Poner en $0 la celda ${m.cellA1} en Google Sheets`,
        description: `Se pondrá en $0 la celda ${m.cellA1} (${m.sectionName || "Matriz"}) de "${sheetConfig.sheetName}" y se recalculará el Cashflow.`,
        items: [
          { label: "Celda en Sheet", value: `${m.cellA1} · ${m.sectionName || "Matriz"}` },
          { label: "Fecha", value: formatDate(m.fecha) },
          { label: "Tipo / Concepto", value: `${m.tipo === "ingreso" ? "Ingreso" : "Egreso"} · ${m.conceptoRaw}` },
          { label: "Monto actual → Nuevo", value: `$ ${fmt(m.montoArs)} → $ 0` },
        ],
        warning: "En modo Matriz Horizontal no se elimina la fila completa para conservar las fechas y fórmulas restantes.",
        confirmLabel: `Poner ${m.cellA1} en $0`,
        cancelLabel: "Cancelar",
        onConfirmAction: async () => {
          await updateMatrixCellInSheet(
            googleAccessToken,
            sheetConfig.spreadsheetId,
            sheetConfig.sheetName,
            m.cellA1,
            0
          );
          const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
          const parsed = parseSheetAuto(rows, sheetConfig, incomeCats, expenseCats);
          setSheetMovements(parsed.movements);
          setSheetMatrixMeta({
            format: parsed.format || "matriz",
            dateColumns: parsed.dateColumns || [],
            conceptRows: parsed.conceptRows || [],
            sections: parsed.sections || [],
          });
          const agg = aggregateSheetMovementsToWeeks(parsed.movements, parsed.dateColumns || []);
          let saldoVal = parsed.saldoInicialVal ?? null;
          if (sheetConfig.saldoInicialCell) {
            try {
              saldoVal = await fetchSingleCellValue(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName, sheetConfig.saldoInicialCell);
            } catch {}
          }
          await applyAggregatedSheetToCashflow(sheetConfig, agg, saldoVal, parsed.detectedTC ?? null);
        },
      });
      return;
    }

    setConfirmDialog({
      variant: "danger",
      title: `Eliminar Fila #${m.rowNumber} en Google Sheets`,
      description: `Se eliminará permanentemente esta fila de la pestaña "${sheetConfig.sheetName}" y se actualizará el Cashflow.`,
      items: [
        { label: "Fila en Sheet", value: `#${m.rowNumber}` },
        { label: "Fecha", value: formatDate(m.fecha) },
        { label: "Tipo / Concepto", value: `${m.tipo === "ingreso" ? "Ingreso" : "Egreso"} · ${m.conceptoRaw}` },
        { label: "Monto ARS / USD", value: `$ ${fmt(m.montoArs)} · U$D ${fmt(m.montoUsd)}` },
      ],
      warning: "Esta operación elimina la fila directamente en tu hoja de cálculo de Google Sheets.",
      confirmLabel: "Eliminar Fila del Sheet",
      cancelLabel: "Cancelar",
      onConfirmAction: async () => {
        let tabId = sheetConfig.sheetId;
        if (tabId === null || tabId === undefined) {
          const meta = await fetchSpreadsheetMeta(googleAccessToken, sheetConfig.spreadsheetId);
          tabId = meta.sheets.find((s) => s.title === sheetConfig.sheetName)?.sheetId;
        }
        await deleteMovementRowInSheet(googleAccessToken, sheetConfig.spreadsheetId, tabId, m.rowNumber);
        const rows = await fetchSheetRawRows(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName);
        const parsed = parseSheetAuto(rows, sheetConfig, incomeCats, expenseCats);
        setSheetMovements(parsed.movements);
        const agg = aggregateSheetMovementsToWeeks(parsed.movements, parsed.dateColumns || []);
        let saldoVal = parsed.saldoInicialVal ?? null;
        if (sheetConfig.saldoInicialCell) {
          try {
            saldoVal = await fetchSingleCellValue(googleAccessToken, sheetConfig.spreadsheetId, sheetConfig.sheetName, sheetConfig.saldoInicialCell);
          } catch {}
        }
        await applyAggregatedSheetToCashflow({ ...sheetConfig, sheetId: tabId }, agg, saldoVal, parsed.detectedTC ?? null);
      },
    });
  };
  
  const procesadas = useMemo(() => {
    const arqueosDict = {};
    arqueosList.forEach(a => { if (a.fecha_corte) arqueosDict[a.fecha_corte] = Number(a.saldo_efectivo || 0) + Number(a.saldo_banco || 0); });
    const fechasSet = new Set(weeks.map((w) => w.week_start)); Object.keys(arqueosDict).forEach(f => fechasSet.add(f));
    const fechasArray = Array.from(fechasSet).sort();
    const fechasConArqueo = Object.keys(arqueosDict).sort();
    const firstArqueoDate = fechasConArqueo.length > 0 ? fechasConArqueo[0] : null;

    const getTC = (date) => {
      if (!tcList || tcList.length === 0) return 1;
      const validTCs = tcList.filter(t => t.fecha_corte <= date).sort((a,b) => b.fecha_corte.localeCompare(a.fecha_corte));
      return validTCs.length > 0 ? Number(validTCs[0].saldo_efectivo) || 1 : 1;
    };

    let currentSaldo = 0;
    if (firstArqueoDate) {
         let flowSum = 0;
         for (let f of fechasArray) {
             if (f >= firstArqueoDate) break; 
             const w = weeks.find(week => week.week_start === f) || {};
             const tcActual = getTC(f);
             const calcSum = (obj) => {
                 let t = 0; Object.values(obj || {}).forEach(v => {
                     if (typeof v === 'object' && v !== null) t += Number(v.ars || 0) + (Number(v.usd || 0) * tcActual);
                     else t += Number(v || 0);
                 }); return t;
             };
             flowSum += (calcSum(w.income) - calcSum(w.expense));
         }
         currentSaldo = arqueosDict[firstArqueoDate] - flowSum;
    }

    return fechasArray.map((fecha) => {
      const w = weeks.find((week) => week.week_start === fecha) || { income: {}, expense: {}, notes: "{}" };
      const tcActual = getTC(fecha);
      const calcSum = (obj) => {
          let t = 0; Object.values(obj || {}).forEach(v => {
              if (typeof v === 'object' && v !== null) t += Number(v.ars || 0) + (Number(v.usd || 0) * tcActual);
              else t += Number(v || 0);
          }); return t;
      };

      const ing = calcSum(w.income); const eg = calcSum(w.expense); const pos = ing - eg;
      let parsedNotes = {}; try { parsedNotes = JSON.parse(w.notes || "{}"); } catch(e) {}
      
      let esArqueo = false; let ajuste = 0;
      if (arqueosDict[fecha] !== undefined) {
          esArqueo = true; ajuste = arqueosDict[fecha] - currentSaldo; currentSaldo = arqueosDict[fecha];
      } else {
          const inyeccionSaldos = Number(w.saldo_bancos || 0) + Number(w.saldo_credimas || 0);
          if (inyeccionSaldos !== 0) {
              currentSaldo += inyeccionSaldos;
          }
      }
      currentSaldo += pos;

      return { ...w, week_start: fecha, totalIngresos: ing, totalEgresos: eg, posicion: pos, saldoAcumulado: currentSaldo, parsedNotes, esArqueo, ajuste };
    });
  }, [weeks, arqueosList, tcList]);

  const kpis = useMemo(() => {
    if (procesadas.length === 0) return null;
    const hoy = todayISO();
    const pasadas = procesadas.filter((w) => w.week_start <= hoy);
    const saldoHoy = pasadas.length ? pasadas[pasadas.length - 1].saldoAcumulado : (arqueosList.length ? (Number(arqueosList[0].saldo_efectivo) + Number(arqueosList[0].saldo_banco)) : 0);

    let diasDeCaja = null, deficitActual = false, sinQuemaNeta = false;
    const semanaDeficit = procesadas.find((w) => w.week_start >= hoy && w.saldoAcumulado < 0);
    const diaDeficit = semanaDeficit ? semanaDeficit.week_start : "Sin déficit";

    if (saldoHoy < 0) { deficitActual = true; diasDeCaja = 0; } 
    else if (semanaDeficit) {
      diasDeCaja = Math.ceil((new Date(semanaDeficit.week_start + "T00:00:00").getTime() - new Date(hoy + "T00:00:00").getTime()) / (1000 * 3600 * 24));
    } else { sinQuemaNeta = true; }

    const mesActual = hoy.substring(0, 7);
    const datosMesActual = procesadas.filter(w => w.week_start.startsWith(mesActual));
    const ingresosMes = datosMesActual.reduce((acc, cur) => acc + cur.totalIngresos, 0);
    const egresosMes = datosMesActual.reduce((acc, cur) => acc + cur.totalEgresos, 0);
    const flujoNetoMes = ingresosMes - egresosMes;
    const cobertura = egresosMes > 0 ? Math.round((ingresosMes / egresosMes) * 100) : (ingresosMes > 0 ? 100 : 0);

    const fechaLimite = new Date(); fechaLimite.setDate(fechaLimite.getDate() + 30);
    const fechaLimiteISO = fechaLimite.toISOString().slice(0, 10);
    const datosProyectados = procesadas.filter(w => w.week_start >= hoy && w.week_start <= fechaLimiteISO);
    const ingresosProximos30d = datosProyectados.reduce((acc, cur) => acc + cur.totalIngresos, 0);

    // 4. CAPITAL DE TRABAJO (NOF & MARGEN DE MANIOBRA OPERATIVO)
    // Compromisos operativos necesarios para mantener en marcha el negocio a 30 días
    const egresosProximos30d = datosProyectados.reduce((acc, cur) => acc + cur.totalEgresos, 0);
    const proximasSemanas = procesadas.filter(w => w.week_start >= hoy).slice(0, 4);
    const egresosProximasSemanas = proximasSemanas.reduce((acc, cur) => acc + cur.totalEgresos, 0);

    // Si la matriz de cashflow semanal no tiene semanas futuras inmediatas,
    // se toma el presupuesto operativo del mes corriente del plan anual (planesFondos)
    const mIdx = Math.max(0, Math.min(11, (new Date(hoy + "T12:00:00").getMonth())));
    const mKey = String(mIdx + 1).padStart(2, "0");
    const yStr = hoy.substring(0, 4);
    const planActivo = planesFondos?.[yStr] || planesFondos?.["2027"] || planesFondos?.["2026"];
    let egresoPlanMesActual = 0;
    let planMayorCat = "";
    let planMayorMonto = 0;
    if (planActivo?.egreso) {
      Object.entries(planActivo.egreso).forEach(([catKey, valores]) => {
        let valMes = 0;
        if (Array.isArray(valores)) {
          valMes = Number(valores[mIdx] || 0);
        } else if (valores && typeof valores === 'object') {
          valMes = Number(valores[mKey] ?? valores[String(mIdx + 1)] ?? valores[mIdx] ?? 0);
        } else {
          valMes = Number(valores || 0);
        }
        egresoPlanMesActual += valMes;
        if (valMes > planMayorMonto) {
          planMayorMonto = valMes;
          const catObj = expenseCats.find(c => c.key === catKey);
          planMayorCat = catObj ? catObj.label : catKey.replace("custom_", "").replace("proy_", "Obra ").replace("est_", "").replace("pas_", "Pasivo ");
        }
      });
    }

    const nofMensual = egresosProximos30d > 0
      ? egresosProximos30d
      : (egresosProximasSemanas > 0
          ? egresosProximasSemanas
          : (egresosMes > 0
              ? egresosMes
              : (egresoPlanMesActual > 0
                  ? egresoPlanMesActual
                  : 0)));
    const nofAnual = nofMensual * 12;

    let maxEgresoVal = 0;
    let maxEgresoCat = "Sin egresos registrados";
    const fuentesEgresos = datosProyectados.length > 0 ? datosProyectados : proximasSemanas;
    if (fuentesEgresos.length > 0) {
      const sumasEgresos = {};
      const getTC = (d) => {
        if (!tcList || tcList.length === 0) return 1;
        const vTC = tcList.filter(t => t.fecha_corte <= d).sort((a,b) => b.fecha_corte.localeCompare(a.fecha_corte));
        return vTC.length > 0 ? Number(vTC[0].saldo_efectivo) || 1 : 1;
      };

      fuentesEgresos.forEach(w => {
         const rawWeek = weeks.find(raw => raw.week_start === w.week_start) || {};
         const tc = getTC(w.week_start);
         Object.entries(rawWeek.expense || {}).forEach(([k, v]) => {
            let pVal = 0; if (typeof v === 'object' && v !== null) pVal = Number(v.ars||0) + Number(v.usd||0)*tc; else pVal = Number(v||0);
            sumasEgresos[k] = (sumasEgresos[k] || 0) + pVal;
         });
      });
      Object.entries(sumasEgresos).forEach(([k, v]) => {
         if (v > maxEgresoVal) {
            maxEgresoVal = v; const catObj = expenseCats.find(c => c.key === k); maxEgresoCat = catObj ? catObj.label : k.replace('custom_', '');
         }
      });
    } else if (planMayorMonto > 0) {
      maxEgresoVal = planMayorMonto;
      maxEgresoCat = planMayorCat;
    }

    // Capital de Trabajo Neto (Liquidez disponible vs Compromisos operativos)
    const capitalDeTrabajoNeto = saldoHoy - nofMensual;
    const coberturaNOF = nofMensual > 0 ? Math.round((saldoHoy / nofMensual) * 100) : (saldoHoy >= 0 ? 100 : 0);
    const cubiertoNOF = saldoHoy >= nofMensual;

    return {
      diasDeCaja,
      deficitActual,
      sinQuemaNeta,
      diaDeficit,
      nofMensual,
      nofAnual,
      capitalDeTrabajoNeto,
      coberturaNOF,
      cubiertoNOF,
      liquidez: saldoHoy,
      flujoNetoMes,
      cobertura,
      maxEgresoVal,
      maxEgresoCat,
      ingresosProximos30d
    };
  }, [procesadas, arqueosList, expenseCats, weeks, tcList, planesFondos]);

  const consolidado90DSummary = useMemo(() => {
    const active = (saved90DData && saved90DData.cash_link && saved90DData.boulevard && saved90DData.neuquen && saved90DData["300_t3_t4"])
      ? saved90DData
      : buildDefault90DData();
    const activeDias = Array.isArray(active.dias) && active.dias.length > 0 ? active.dias : DIAS_90D;
    const proys = merge90DEntities("proyectos", "Cash Proyectos", [active.boulevard, active.neuquen, active["300_t3_t4"]], activeDias);
    const cons = merge90DEntities("consolidado", "Consolidado Grupo", [active.cash_link, proys], activeDias);
    return {
      fechaCorte: active.fechaCorte || activeDias[0]?.fecha || "2026-12-03",
      tcRef: Number(active.tcRef || CASHFLOW_90D_DEFAULT_TC),
      cash_link: calcular90DEntity(active.cash_link, activeDias),
      boulevard: calcular90DEntity(active.boulevard, activeDias),
      neuquen: calcular90DEntity(active.neuquen, activeDias),
      "300_t3_t4": calcular90DEntity(active["300_t3_t4"], activeDias),
      proyectos: calcular90DEntity(proys, activeDias),
      consolidado: calcular90DEntity(cons, activeDias),
    };
  }, [saved90DData]);

  if (!loaded) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: tokens.ink, color: "#fff", fontFamily: tokens.fontBody }}><style>{fontImport}</style>Iniciando entorno seguro…</div>;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: tokens.paper, fontFamily: tokens.fontBody, color: tokens.text, position: "relative" }}>
      <style>{globalStyles}</style>

      {/* Backdrop oscuro para celular cuando el menú está abierto */}
      {mobileMenuOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Cerrar menú lateral"
        />
      )}

      {/* ---------- SIDEBAR (Drawer en celular / Barra lateral fija en desktop) ---------- */}
      <aside
        className={`desktop-sidebar ${mobileMenuOpen ? "open" : "closed"}`}
        style={{
          width: 232,
          flexShrink: 0,
          background: tokens.ink,
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          position: "sticky",
          top: 0,
          height: "100vh",
          zIndex: 1000
        }}
      >
        <div style={{ borderBottom: `1px solid ${tokens.inkRule}`, position: "relative" }}>
          {/* Botón cerrar para celulares */}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-only"
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              background: "rgba(255,255,255,0.18)",
              border: "none",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              cursor: "pointer",
              zIndex: 10
            }}
            title="Cerrar menú"
          >
            <X size={16} />
          </button>

          <img src="/link-banner.png" alt="LINK" style={{ width: "100%", height: "85px", objectFit: "cover", objectPosition: "left center", display: "block" }} />
          <div style={{ padding: "14px 20px 16px" }}>
            <div style={{ fontFamily: tokens.fontDisplay, fontSize: 18, fontWeight: 600, letterSpacing: "0.2px" }}>Finanzas</div>
            <div style={{ fontSize: 11, color: "#8590A6", marginTop: 2, letterSpacing: "0.3px" }}>Azlepi · Sigma</div>
          </div>
        </div>

        <div style={{ padding: "18px 20px", borderBottom: `1px solid ${tokens.inkRule}` }}>
          <div style={{ fontSize: 10, color: "#6B7690", textTransform: "uppercase", letterSpacing: "0.6px", fontWeight: 700, marginBottom: 6 }}>Liquidez actual</div>
          <div style={{ fontFamily: tokens.fontMono, fontSize: 20, fontWeight: 600, color: kpis && kpis.liquidez < 0 ? "#E0897A" : "#fff" }}>$ {kpis ? fmt(kpis.liquidez) : "—"}</div>
          <div style={{ fontSize: 10, color: "#6B7690", textTransform: "uppercase", letterSpacing: "0.6px", fontWeight: 700, margin: "14px 0 6px" }}>Días de caja</div>
          <div style={{ fontFamily: tokens.fontMono, fontSize: 18, fontWeight: 600, color: kpis?.deficitActual ? "#E0897A" : (kpis?.sinQuemaNeta || (kpis?.diasDeCaja != null && kpis?.diasDeCaja > 90)) ? "#7FD9BE" : "#fff" }}>{!kpis ? "—" : kpis.deficitActual ? "Déficit" : (kpis.sinQuemaNeta || (kpis.diasDeCaja != null && kpis.diasDeCaja > 90)) ? "Sin déficit próx 90 d" : `${kpis.diasDeCaja} d.`}</div>
        </div>

        <nav style={{ flex: 1, padding: "14px 12px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => {
                  setTab(n.id);
                  setMobileMenuOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: tokens.fontBody,
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  background: active ? tokens.inkSoft : "transparent",
                  color: active ? "#fff" : "#9AA3B8"
                }}
              >
                <Icon size={16} /> {n.label}
              </button>
            );
          })}
        </nav>

        {/* Botón PWA para instalar como App en el celular */}
        <div style={{ padding: "12px 14px", borderTop: `1px solid ${tokens.inkRule}` }}>
          <PWAInstallButton />
        </div>
      </aside>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, width: "100%", position: "relative" }}>
        {/* Cabecera superior para celulares (Mobile Topbar) */}
        <header
          className="mobile-topbar"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 900,
            background: tokens.ink,
            color: "#fff",
            padding: "10px 14px",
            display: "none",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: `1px solid ${tokens.inkRule}`,
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: `1px solid ${tokens.inkRule}`,
                borderRadius: 6,
                color: "#fff",
                padding: "7px 9px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer"
              }}
            >
              <Menu size={19} />
            </button>
            <div>
              <div style={{ fontFamily: tokens.fontDisplay, fontSize: 15, fontWeight: 700, letterSpacing: "0.2px", lineHeight: 1.15 }}>CASHFLOW LINK</div>
              <div style={{ fontSize: 10, color: "#8590A6", textTransform: "capitalize" }}>
                {NAV.find(n => n.id === tab)?.label || "Finanzas"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <PWAInstallButton compact={true} />
            <div style={{
              background: "rgba(255,255,255,0.07)",
              border: `1px solid ${tokens.inkRule}`,
              padding: "4px 8px",
              borderRadius: 6,
              textAlign: "right"
            }}>
              <div style={{ fontSize: 8.5, color: "#8590A6", textTransform: "uppercase", fontWeight: 700 }}>Caja</div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: 11.5, fontWeight: 700, color: kpis && kpis.liquidez < 0 ? "#E0897A" : "#7FD9BE" }}>
                ${kpis ? (Math.round(kpis.liquidez / 1000000)).toLocaleString("es-AR") + "M" : "—"}
              </div>
            </div>
          </div>
        </header>

        {/* ---------- CANVAS ---------- */}
        <main className="main-canvas" style={{ flex: 1, minWidth: 0, padding: "32px 40px", display: "flex", flexDirection: "column", gap: 24 }}>
        
        {tab === "resumen" && (
          <ResumenTab
            procesadas={procesadas}
            kpis={kpis}
            fmt={fmt}
            formatDate={formatDate}
            weeks={weeks}
            tcList={tcList}
            arqueosList={arqueosList}
            expenseCats={expenseCats}
            incomeCats={incomeCats}
            onIrAMovimientos={() => {
              setTab("movimientos");
            }}
            onNuevoMovimiento={() => {
              setTab("movimientos");
              setMostrarPanel(true);
            }}
            onAbrirImportadorMatriz={() => {
              setTab("movimientos");
              setMostrarImportadorMatriz(true);
            }}
            onIrAConfig={() => setTab("configuracion")}
            onIrAMonitor={() => setTab("monitor")}
            onIrAPresupuesto={() => setTab("presupuesto")}
            onIrACashflowProyectos={() => setTab("cashflow-proyectos")}
            consolidado90DSummary={consolidado90DSummary}
            onCargarDemo={handleRestaurarDatosImagen}
          />
        )}
        
        {/* MÓDULO: MONITOR FINANCIERO */}
        {tab === "monitor" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h2 style={{ margin: "0 0 4px 0", fontFamily: tokens.fontDisplay, fontSize: 22, fontWeight: 600 }}>Monitor Financiero Link</h2>
                <p style={{ margin: 0, fontSize: 13, color: tokens.textMuted }}>
                  Matrices económicas y series históricas de variables financieras, cambiarias e índices de referencia.
                </p>
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", background: tokens.ink, color: "#FFFFFF", borderRadius: 8, fontSize: 12, fontWeight: 700, boxShadow: "0 1px 3px rgba(0,0,0,0.15)" }}>
                <BarChart3 size={14} color={tokens.gold} />
                Matrices & Series Históricas
              </div>
            </div>

            <IndicadoresFinancierosTab 
              onSyncTC={handleSyncTCFromMonitor}
              onUpdate={fetchData}
            />
          </div>
        )}

        {tab === "presupuesto" && (
          <PresupuestoAnualTab 
            planIncomeCats={PLAN_INCOME_CATS} planExpenseCats={PLAN_EXPENSE_CATS}
            dailyIncomeCats={incomeCats} dailyExpenseCats={expenseCats} 
            fmt={fmt} planesFondos={planesFondos} mappingGuardado={mapping}
            onGuardarPlan={guardarPlanDeFondos} onGuardarMapeo={guardarMapeo} tcList={tcList} 
          />
        )}

        {tab === "cashflow-proyectos" && (
          <CashflowPorProyectoTab
            tcList={tcList}
            planesFondos={planesFondos}
            arqueosList={arqueosList}
            fmt={fmt}
            savedProjectCashflows={savedProjectCashflows}
            onSaveProjectCashflows={guardarProjectCashflows}
            saved90DData={saved90DData}
            onSave90DData={guardar90DData}
            onSyncLink90DToMain={syncCashLink90DToMain}
            sheetConfig={sheetConfig}
            hasGoogleSession={Boolean(googleAccessToken)}
            isGoogleLoggingIn={isGoogleLoggingIn}
            onSync90DFromSheet={sync90DFromGoogleSheet}
            onIrAConfig={() => setTab("configuracion")}
          />
        )}

        {tab === "proyectos" && (
          <ProyectosTab tcList={tcList} fmt={fmt} />
        )}

        {tab === "stock" && (
          <StockDisponibleTab tcList={tcList} fmt={fmt} />
        )}

        {tab === "cuentas" && (
          <CuentasCorrientesTab
            tcList={tcList}
            fmt={fmt}
            formatDate={formatDate}
            onRegistrarCobranzaCashflow={registrarCobranzaDesdeCC}
          />
        )}

        {tab === "movimientos" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h2 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 20, fontWeight: 600 }}>Movimientos y Proyección Diaria</h2>
                <button
                  onClick={handleRestaurarDatosImagen}
                  type="button"
                  title="Recarga y sincroniza los datos oficiales de apertura ($124.596.986 y flujo diario)"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 12px",
                    background: tokens.surface,
                    color: tokens.ink,
                    border: `1px solid ${colorLineaFuerte}`,
                    borderRadius: 6,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600
                  }}
                >
                  <RotateCcw size={13} color={tokens.gold} /> Sincronizar Datos Reales
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  onClick={() => handleIncorporarSemanasFuturas(4)}
                  type="button"
                  title="Incorpora 4 semanas futuras consecutivas para planificar proyecciones hacia adelante"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    background: tokens.surface,
                    color: tokens.ink,
                    border: `1px solid ${colorLineaFuerte}`,
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 13,
                    transition: "all 0.2s"
                  }}
                >
                  <CalendarRange size={14} color={tokens.gold} />
                  + Proyectar Semanas (+4)
                </button>

                <button
                  onClick={() => setMostrarImportadorMatriz(!mostrarImportadorMatriz)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "8px 16px",
                    background: mostrarImportadorMatriz ? tokens.gold : tokens.ink,
                    color: mostrarImportadorMatriz ? tokens.ink : "#fff",
                    border: `1px solid ${tokens.ink}`,
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: 13,
                    boxShadow: "0 2px 5px rgba(0,0,0,0.12)",
                    transition: "all 0.2s"
                  }}
                >
                  <Upload size={16} color={mostrarImportadorMatriz ? tokens.ink : tokens.gold} />
                  {mostrarImportadorMatriz ? "Cerrar Importador Excel" : "📥 Subir Excel (Hoy y Proyecciones)"}
                </button>

                <button
                  onClick={handleBorrarAnterioresAHoy}
                  type="button"
                  title={`Elimina semanas anteriores al día de hoy (${formatDate(todayISO())}) preservando el saldo acumulado como apertura`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 12px",
                    background: "#FEF2F2",
                    color: "#991B1B",
                    border: "1px solid #FECACA",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 12
                  }}
                >
                  <Trash2 size={13} color="#DC2626" /> Purgar anteriores a hoy
                </button>

                <button
                  onClick={() => setMostrarPanel(!mostrarPanel)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 16px",
                    background: mostrarPanel ? tokens.surface : tokens.ink,
                    color: mostrarPanel ? tokens.text : "#fff",
                    border: `1px solid ${mostrarPanel ? colorLineaFuerte : tokens.ink}`,
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 13,
                    transition: "all 0.2s"
                  }}
                >
                  {mostrarPanel ? "Ocultar panel de carga" : "+ Cargar movimiento"}
                </button>
              </div>
            </div>

            {/* BARRA BIDIRECCIONAL GOOGLE SHEETS */}
            <GoogleSheetsMovimientosBar
              sheetConfig={sheetConfig}
              hasAccessToken={Boolean(googleAccessToken)}
              isLoggingIn={isGoogleLoggingIn}
              onGoogleSignIn={handleGoogleSignInAction}
              onManualSync={() => handlePullFromSheet(sheetConfig, { isAuto: false })}
              syncing={sheetSyncStatus.syncing}
              lastSyncAt={sheetConfig?.lastSyncAt}
              sheetMovementsCount={sheetMovements.length}
              showAudit={showSheetAudit}
              onToggleAudit={() => setShowSheetAudit((p) => !p)}
              onIrAConfig={() => setTab("configuracion")}
              onAddSheetRow={() => {
                setShowSheetAudit(true);
                setSheetAuditAddOpen(true);
              }}
            />

            {sheetSyncStatus.message && (
              <div
                style={{
                  fontSize: 12.5,
                  padding: "8px 12px",
                  borderRadius: 7,
                  background: sheetSyncStatus.error ? "#FEF2F2" : "#ECFDF5",
                  border: `1px solid ${sheetSyncStatus.error ? "#FECACA" : "#A7F3D0"}`,
                  color: sheetSyncStatus.error ? "#991B1B" : "#065F46",
                  fontWeight: 600,
                }}
              >
                {sheetSyncStatus.message}
              </div>
            )}

            {showSheetAudit && googleAccessToken && sheetConfig?.spreadsheetId && (
              <SheetMovementsAuditPanel
                movements={sheetMovements}
                sheetFormat={sheetMatrixMeta.format}
                conceptRows={sheetMatrixMeta.conceptRows}
                incomeCats={incomeCats}
                expenseCats={expenseCats}
                onSaveRowToSheet={handleRequestSaveAuditRowToSheet}
                onDeleteRowFromSheet={handleRequestDeleteAuditRowFromSheet}
                externalEditorOpen={sheetAuditAddOpen}
                onCloseExternalEditor={() => setSheetAuditAddOpen(false)}
              />
            )}

            {/* MÓDULO IMPORTADOR DE EXCEL DIARIO MATRIZ */}
            {mostrarImportadorMatriz && (
              <ImportadorMatrizExcel
                incomeCats={incomeCats}
                expenseCats={expenseCats}
                weeks={weeks}
                onImportarMatriz={handleImportarMatrizExcel}
                onClose={() => setMostrarImportadorMatriz(false)}
              />
            )}

            <div style={{ display: "grid", gridTemplateColumns: mostrarPanel ? "360px 1fr" : "1fr", gap: 20, alignItems: "start", transition: "all 0.3s" }}>
              {mostrarPanel && (
                <div style={{
                  background: tokens.surface,
                  borderRadius: 12,
                  border: `1px solid ${colorLineaFuerte}`,
                  padding: "20px",
                  position: "sticky",
                  top: 24,
                  boxShadow: "0 4px 20px rgba(14,21,36,0.06)"
                }}>
                  <CargarMovimiento
                    incomeCats={incomeCats}
                    expenseCats={expenseCats}
                    weeks={weeks}
                    onGuardar={guardarMovimiento}
                    onEliminar={eliminarMovimiento}
                    formatDate={formatDate}
                    movimientoAEditar={movimientoAEditar}
                    setMovimientoAEditar={setMovimientoAEditar}
                    getTC={getTC}
                    onAbrirImportadorExcel={() => setMostrarImportadorMatriz(true)}
                  />
                </div>
              )}
              <FlujoTable procesadas={procesadas} weeks={weeks} tcList={tcList} incomeCats={incomeCats} expenseCats={expenseCats} fmt={fmt} onMoverMovimiento={moverMovimiento} formatDate={formatDate} onEditClick={(item) => { setMostrarPanel(true); setMovimientoAEditar(item); }} />
            </div>
          </div>
        )}

        {tab === "conceptos" && <CategoryManager incomeCats={incomeCats} expenseCats={expenseCats} weeks={weeks} onAdd={agregarConcepto} onRename={renombrarConcepto} onDelete={eliminarConcepto} />}

        {tab === "configuracion" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1200 }}>
            <div><h2 style={{ margin: "0 0 4px 0", fontFamily: tokens.fontDisplay, fontSize: 22, fontWeight: 600 }}>Configuración</h2></div>

            <GoogleSheetsConnector
              googleUser={googleUser}
              hasAccessToken={Boolean(googleAccessToken)}
              isLoggingIn={isGoogleLoggingIn}
              onGoogleSignIn={handleGoogleSignInAction}
              onGoogleDirectSignIn={handleGoogleDirectSignInAction}
              onGoogleLogout={handleGoogleLogoutAction}
              accessToken={googleAccessToken}
              sheetConfig={sheetConfig}
              onSaveSheetConfig={handleSaveSheetConfig}
              onRequestPullSync={(cfg) => handlePullFromSheet(cfg, { isAuto: false })}
              syncStatus={sheetSyncStatus}
              incomeCats={incomeCats}
              expenseCats={expenseCats}
            />

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20, alignItems: "start" }}>
                
                <div style={{ background: tokens.surface, borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, padding: 22 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <Settings size={16} color={tokens.textMuted} />
                    <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16, fontWeight: 600 }}>Cargar Arqueo (Saldo de Apertura)</h3>
                  </div>
                  <p style={{ fontSize: 12.5, color: tokens.textMuted, marginBottom: 18, lineHeight: 1.5 }}>
                    Carga el saldo real que tienes en el banco <strong>al arrancar el día</strong>. El sistema le sumará y restará automáticamente los movimientos programados.
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                    <Field label="Fecha de Apertura"><input type="date" value={fechaSaldo} onChange={(e) => setFechaSaldo(e.target.value)} style={fieldInputStyle} /></Field>
                    <Field label="Efectivo al Inicio ($)"><input type="number" value={saldoEfectivo} onChange={(e) => setSaldoEfectivo(e.target.value)} style={{ ...fieldInputStyle, fontFamily: tokens.fontMono }} /></Field>
                    <Field label="Bancos al Inicio ($)"><input type="number" value={saldoBanco} onChange={(e) => setSaldoBanco(e.target.value)} style={{ ...fieldInputStyle, fontFamily: tokens.fontMono }} /></Field>
                  </div>
                  <button onClick={guardarSaldos} style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", background: tokens.ink, color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, cursor: "pointer", fontSize: 13 }}><Save size={15} /> Guardar Arqueo</button>

                  {arqueosList.length > 0 && (
                    <div style={{ marginTop: 24, borderTop: `1px solid ${colorLineaSuave}`, paddingTop: 16 }}>
                      <h4 style={{ margin: "0 0 12px 0", fontSize: 11, color: tokens.textFaint, textTransform: "uppercase", letterSpacing: "0.5px" }}>Historial de Arqueos Guardados</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {arqueosList.sort((a,b) => b.fecha_corte.localeCompare(a.fecha_corte)).map(a => {
                          if(!a.fecha_corte) return null;
                          return (
                           <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: colorTablaBg, padding: "10px 14px", borderRadius: 6, border: `1px solid ${colorLineaSuave}` }}>
                              <div style={{ display: "flex", gap: 24 }}>
                                <span style={{ fontSize: 13, fontWeight: 600, color: tokens.text, width: 80 }}>{formatDate(a.fecha_corte)}</span>
                                <span style={{ fontSize: 13, fontFamily: tokens.fontMono, color: tokens.textMuted }}>Efe: $ {fmt(a.saldo_efectivo)}</span>
                                <span style={{ fontSize: 13, fontFamily: tokens.fontMono, color: tokens.textMuted }}>Bco: $ {fmt(a.saldo_banco)}</span>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: tokens.fontMono, color: tokens.text }}>Total: $ {fmt(Number(a.saldo_efectivo) + Number(a.saldo_banco))}</span>
                                <button onClick={() => eliminarArqueo(a.id)} style={{ background: "none", border: "none", color: tokens.negative, cursor: "pointer", padding: 4, display: "flex" }} title="Eliminar este arqueo"><Trash2 size={16}/></button>
                              </div>
                           </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ background: tokens.surface, borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, padding: 22 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <DollarSign size={16} color={tokens.textMuted} />
                    <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16, fontWeight: 600 }}>Cargar Tipo de Cambio (Dólar)</h3>
                  </div>
                  <p style={{ fontSize: 12.5, color: tokens.textMuted, marginBottom: 18, lineHeight: 1.5 }}>
                    Carga la cotización del dólar por fecha. Al cargar un movimiento en USD, el sistema buscará el último TC cargado hasta ese día.
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    <Field label="Fecha del TC"><input type="date" value={fechaTC} onChange={(e) => setFechaTC(e.target.value)} style={fieldInputStyle} /></Field>
                    <Field label="Valor TC ($)"><input type="number" value={valorTC} onChange={(e) => setValorTC(e.target.value)} style={{ ...fieldInputStyle, fontFamily: tokens.fontMono }} /></Field>
                  </div>

                  {liveDolarQuotes.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11, color: tokens.textFaint, marginBottom: 6, fontWeight: 600 }}>COPIAR COTIZACIÓN ACTUAL EN VIVO:</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {["bolsa", "blue", "oficial"].map(casaKey => {
                          const q = liveDolarQuotes.find(x => x.casa === casaKey);
                          if (!q || !q.venta) return null;
                          const nombre = casaKey === "bolsa" ? "MEP" : casaKey === "blue" ? "Blue" : "Oficial";
                          return (
                            <button
                              key={casaKey}
                              onClick={() => setValorTC(q.venta)}
                              type="button"
                              style={{
                                background: "rgba(201, 174, 107, 0.12)",
                                border: "1px solid rgba(201, 174, 107, 0.35)",
                                borderRadius: 5,
                                padding: "4px 10px",
                                fontSize: 11.5,
                                fontWeight: 600,
                                color: tokens.ink,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: 5,
                              }}
                            >
                              <span>{nombre}:</span>
                              <span style={{ fontFamily: tokens.fontMono }}>${q.venta}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button onClick={guardarTC} style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 6, padding: "10px 16px", background: tokens.ink, color: "#fff", border: "none", borderRadius: 6, fontWeight: 600, cursor: "pointer", fontSize: 13 }}><Save size={15} /> Guardar TC</button>

                  {tcList.length > 0 && (
                    <div style={{ marginTop: 24, borderTop: `1px solid ${colorLineaSuave}`, paddingTop: 16 }}>
                      <h4 style={{ margin: "0 0 12px 0", fontSize: 11, color: tokens.textFaint, textTransform: "uppercase", letterSpacing: "0.5px" }}>Historial de Tipos de Cambio</h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {tcList.sort((a,b) => b.fecha_corte.localeCompare(a.fecha_corte)).map(t => (
                           <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: colorTablaBg, padding: "10px 14px", borderRadius: 6, border: `1px solid ${colorLineaSuave}` }}>
                              <div style={{ display: "flex", gap: 24 }}>
                                <span style={{ fontSize: 13, fontWeight: 600, color: tokens.text, width: 80 }}>{formatDate(t.fecha_corte)}</span>
                                <span style={{ fontSize: 13, fontFamily: tokens.fontMono, color: tokens.positive }}>TC: $ {fmt(t.saldo_efectivo)}</span>
                              </div>
                              <button onClick={() => eliminarTC(t.id)} style={{ background: "none", border: "none", color: tokens.negative, cursor: "pointer", padding: 4, display: "flex" }} title="Eliminar este TC"><Trash2 size={16}/></button>
                           </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

            </div>

            {/* Tarjeta de Estado de Base de Datos y Vinculación */}
            <div style={{ background: tokens.surface, borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, padding: 22, maxWidth: 720 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <LinkIcon size={16} color={tokens.gold} />
                  <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16, fontWeight: 600 }}>
                    Estado de Vinculación y Base de Datos
                  </h3>
                </div>
                <span style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  padding: "4px 10px",
                  borderRadius: 12,
                  background: isSupabaseConfigured ? "#ECFDF5" : "#FEF3C7",
                  color: isSupabaseConfigured ? "#047857" : "#B45309",
                  border: `1px solid ${isSupabaseConfigured ? "#A7F3D0" : "#FDE68A"}`
                }}>
                  {isSupabaseConfigured ? "● Conectado a Supabase en la nube" : "○ Modo Local Resiliente (Activo)"}
                </span>
              </div>
              <p style={{ fontSize: 13, color: tokens.textMuted, margin: "0 0 14px 0", lineHeight: 1.5 }}>
                {isSupabaseConfigured ? (
                  <>El sistema está conectado exitosamente a tu proyecto de Supabase en <code>{configuredSupabaseUrl}</code>. Todas las cargas de semanas, arqueos, tipos de cambio y presupuestos se sincronizan en tiempo real con todo el equipo de Link Inversiones.</>
                ) : (
                  <>El sistema está operando con almacenamiento persistente local. Para sincronizar con la base de datos central de Link Inversiones en Supabase, configura las variables <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code>.</>
                )}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12, color: tokens.textMuted, background: colorTablaBg, padding: "12px 16px", borderRadius: 6, alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                  <div><strong>Semanas registradas:</strong> {weeks.length}</div>
                  <div><strong>Arqueos guardados:</strong> {arqueosList.length}</div>
                  <div><strong>Tipos de cambio:</strong> {tcList.length}</div>
                  <div><strong>Indicadores externos:</strong> DolarAPI / BCRA activos</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <button
                    onClick={ejecutarTestSupabase}
                    disabled={probandoSupabase}
                    type="button"
                    style={{
                      background: probandoSupabase ? tokens.textMuted : "rgba(201, 174, 107, 0.15)",
                      color: tokens.ink,
                      border: "1px solid rgba(201, 174, 107, 0.45)",
                      borderRadius: 6,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: probandoSupabase ? "wait" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6
                    }}
                  >
                    {probandoSupabase ? <Loader2 size={13} /> : <Activity size={13} color={tokens.gold} />}
                    {probandoSupabase ? "Probando..." : "Probar Guardado en Supabase"}
                  </button>
                  {isSupabaseConfigured && (
                    <button
                      onClick={handleSincronizarHaciaSupabase}
                      type="button"
                      style={{
                        background: tokens.ink,
                        color: "#fff",
                        border: "none",
                        borderRadius: 6,
                        padding: "6px 12px",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 6
                      }}
                    >
                      <RotateCcw size={13} /> Sincronizar a Supabase
                    </button>
                  )}
                </div>
              </div>

              {testSupabaseStatus && (
                <div style={{
                  marginTop: 12,
                  padding: "10px 14px",
                  borderRadius: 6,
                  fontSize: 12.5,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  background: testSupabaseStatus.loading
                    ? "#F3F4F6"
                    : testSupabaseStatus.success
                    ? "#ECFDF5"
                    : "#FEF2F2",
                  border: `1px solid ${
                    testSupabaseStatus.loading
                      ? "#E5E7EB"
                      : testSupabaseStatus.success
                      ? "#A7F3D0"
                      : "#FECACA"
                  }`,
                  color: testSupabaseStatus.loading
                    ? tokens.textMuted
                    : testSupabaseStatus.success
                    ? "#065F46"
                    : "#991B1B"
                }}>
                  <div style={{ marginTop: 1 }}>
                    {testSupabaseStatus.loading ? (
                      <Loader2 size={16} />
                    ) : testSupabaseStatus.success ? (
                      <CheckCircle2 size={16} color="#059669" />
                    ) : (
                      <XCircle size={16} color="#DC2626" />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{testSupabaseStatus.msg}</div>
                    {testSupabaseStatus.stats && (
                      <div style={{ fontSize: 11.5, marginTop: 4, opacity: 0.85 }}>
                        Tablas verificadas: <strong>cashflow_weeks</strong> ({testSupabaseStatus.stats.weeks} semanas), <strong>cashflow_settings</strong> ({testSupabaseStatus.stats.settings} arqueos/TC), <strong>cashflow_plan</strong> ({testSupabaseStatus.stats.planes} presupuestos) — Hora: {testSupabaseStatus.timestamp}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{ background: tokens.surface, borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, padding: 4, maxWidth: 720 }}><ImportadorCashflow baseIncome={BASE_INCOME} baseExpense={BASE_EXPENSE} onImportarSemanas={handleImportarSemanas} onBorrarDatos={handleBorrarDatos} semanasExistentes={weeks} /></div>
          </div>
        )}
      </main>

      {/* Barra de navegación inferior fija para celular (Mobile Bottom Nav) */}
      <nav
        className="mobile-bottomnav"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 950,
          background: "#0F172A",
          borderTop: "1px solid #1E293B",
          boxShadow: "0 -4px 16px rgba(0,0,0,0.25)",
          padding: "6px 2px",
          paddingBottom: "max(6px, env(safe-area-inset-bottom, 6px))",
          display: "none",
          justifyContent: "space-around",
          alignItems: "center"
        }}
      >
        <button
          onClick={() => { setTab("resumen"); setMobileMenuOpen(false); }}
          className={`mobile-bottomnav-btn ${tab === "resumen" ? "active" : ""}`}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            background: "transparent", border: "none", padding: "5px 2px", borderRadius: 8,
            color: tab === "resumen" ? tokens.gold : "#94A3B8", cursor: "pointer", flex: 1, minWidth: 0
          }}
          title="Resumen Ejecutivo"
        >
          <Compass size={18} />
          <span style={{ fontSize: 9.5, fontWeight: tab === "resumen" ? 700 : 500, textAlign: "center", lineHeight: 1.1 }}>Resumen</span>
        </button>

        <button
          onClick={() => { setTab("presupuesto"); setMobileMenuOpen(false); }}
          className={`mobile-bottomnav-btn ${tab === "presupuesto" ? "active" : ""}`}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            background: "transparent", border: "none", padding: "5px 2px", borderRadius: 8,
            color: tab === "presupuesto" ? tokens.gold : "#94A3B8", cursor: "pointer", flex: 1, minWidth: 0
          }}
          title="Presupuesto Anual"
        >
          <BarChart3 size={18} />
          <span style={{ fontSize: 9.5, fontWeight: tab === "presupuesto" ? 700 : 500, textAlign: "center", lineHeight: 1.1 }}>Presupuesto anual</span>
        </button>

        <button
          onClick={() => { setTab("monitor"); setMobileMenuOpen(false); }}
          className={`mobile-bottomnav-btn ${tab === "monitor" ? "active" : ""}`}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            background: "transparent", border: "none", padding: "5px 2px", borderRadius: 8,
            color: tab === "monitor" ? tokens.gold : "#94A3B8", cursor: "pointer", flex: 1, minWidth: 0
          }}
          title="Monitor Financiero"
        >
          <Activity size={18} />
          <span style={{ fontSize: 9.5, fontWeight: tab === "monitor" ? 700 : 500, textAlign: "center", lineHeight: 1.1 }}>Monitor</span>
        </button>

        <button
          onClick={() => { setTab("proyectos"); setMobileMenuOpen(false); }}
          className={`mobile-bottomnav-btn ${tab === "proyectos" ? "active" : ""}`}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            background: "transparent", border: "none", padding: "5px 2px", borderRadius: 8,
            color: tab === "proyectos" ? tokens.gold : "#94A3B8", cursor: "pointer", flex: 1, minWidth: 0
          }}
          title="Curvas y Costos de Obras"
        >
          <HardHat size={18} />
          <span style={{ fontSize: 9.5, fontWeight: tab === "proyectos" ? 700 : 500, textAlign: "center", lineHeight: 1.1 }}>Proyectos</span>
        </button>

        <button
          onClick={() => { setTab("stock"); setMobileMenuOpen(false); }}
          className={`mobile-bottomnav-btn ${tab === "stock" ? "active" : ""}`}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            background: "transparent", border: "none", padding: "5px 2px", borderRadius: 8,
            color: tab === "stock" ? tokens.gold : "#94A3B8", cursor: "pointer", flex: 1, minWidth: 0
          }}
          title="Stock Disponible"
        >
          <Building2 size={18} />
          <span style={{ fontSize: 9.5, fontWeight: tab === "stock" ? 700 : 500, textAlign: "center", lineHeight: 1.1 }}>Stock</span>
        </button>
      </nav>
      {/* Modal de Confirmación Obligatoria para Google Sheets */}
      <SheetConfirmModal
        dialog={confirmDialog}
        busy={confirmDialogBusy}
        onCancel={() => {
          if (!confirmDialogBusy) setConfirmDialog(null);
        }}
        onConfirm={async () => {
          if (!confirmDialog?.onConfirmAction) {
            setConfirmDialog(null);
            return;
          }
          setConfirmDialogBusy(true);
          try {
            await confirmDialog.onConfirmAction();
            setConfirmDialog(null);
          } catch (err) {
            setSheetSyncStatus({
              syncing: false,
              message: err?.message || "Ocurrió un error al sincronizar con Google Sheets.",
              error: true,
            });
            setConfirmDialog(null);
          } finally {
            setConfirmDialogBusy(false);
          }
        }}
      />
    </div>
  </div>
);
}

const fieldInputStyle = { width: "100%", padding: "8px 10px", border: `1px solid ${colorLineaFuerte}`, borderRadius: 5, fontSize: 13, fontFamily: tokens.fontBody, outline: "none", boxSizing: "border-box" };

function Field({ label, children }) {
  return <div><label style={{ display: "block", fontSize: 10.5, color: tokens.textFaint, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 5 }}>{label}</label>{children}</div>;
}

function KpiCard({ icon: Icon, label, value, sub, tone }) {
  const color = tone === "neg" ? tokens.negative : tone === "pos" ? tokens.positive : tokens.text;
  return (
    <div className="kf-card" style={{ background: tokens.surface, padding: "20px 22px", borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 11, color: tokens.textFaint, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</div>
        <div style={{ fontFamily: tokens.fontMono, fontSize: 25, fontWeight: 600, color, marginTop: 6, letterSpacing: "-0.5px" }}>{value}</div>
        {sub && <div style={{ fontSize: 11.5, color: tokens.textFaint, marginTop: 4 }}>{sub}</div>}
      </div>
      <div style={{ background: tokens.paper, padding: 10, borderRadius: 8, color }}><Icon size={19} /></div>
    </div>
  );
}

/* Interruptor on/off — usado para activar/desactivar proyectos en el simulador */
function ToggleSwitch({ on, onChange, size = 15 }) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onChange(!on); }}
      role="switch"
      aria-checked={on}
      style={{
        width: size * 1.8, height: size, borderRadius: size, flexShrink: 0,
        background: on ? tokens.positive : colorLineaFuerte, position: "relative",
        cursor: "pointer", transition: "background 0.15s ease",
      }}
    >
      <div style={{
        position: "absolute", top: 1.5, left: on ? size * 0.82 : 1.5,
        width: size - 3, height: size - 3, borderRadius: "50%", background: "#fff",
        transition: "left 0.15s ease", boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
      }} />
    </div>
  );
}

/* Pastilla de variación % (base → simulado). positiveIsGood invierte el semáforo para egresos. */
function DeltaBadge({ base, sim, positiveIsGood = true, size = "sm" }) {
  const diff = sim - base;
  if (Math.abs(diff) < 0.5) return null;
  const pct = base !== 0 ? (diff / Math.abs(base)) * 100 : 0;
  const isUp = diff > 0;
  const good = positiveIsGood ? isUp : !isUp;
  const color = good ? tokens.positive : tokens.negative;
  const bg = good ? tokens.positiveSoft : tokens.negativeSoft;
  const Icon = isUp ? TrendingUp : TrendingDown;
  const fs = size === "lg" ? 12 : 10.5;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: fs, fontWeight: 700, color, background: bg, padding: "2px 7px", borderRadius: 20, whiteSpace: "nowrap" }}>
      <Icon size={size === "lg" ? 13 : 11} /> {isUp ? "+" : ""}{pct.toFixed(1)}%
    </span>
  );
}

function SemesterCard({ title, ingresos, egresos, neto, fmt, ingresosBase, egresosBase }) {
  const showDelta = ingresosBase != null && egresosBase != null;
  const netoBase = showDelta ? ingresosBase - egresosBase : null;
  return (
    <div className="kf-card" style={{ background: tokens.surface, padding: "20px", borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, display: "flex", flexDirection: "column" }}>
      <h4 style={{ margin: "0 0 16px 0", fontSize: 12, color: tokens.textFaint, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700 }}>{title}</h4>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 12.5, color: tokens.textMuted }}>Ingresos</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {showDelta && <DeltaBadge base={ingresosBase} sim={ingresos} positiveIsGood={true} />}
          <span style={{ fontSize: 13.5, fontWeight: 600, color: tokens.positive, fontFamily: tokens.fontMono }}>$ {fmt(ingresos)}</span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 12, borderBottom: `1px solid ${colorLineaSuave}` }}>
        <span style={{ fontSize: 12.5, color: tokens.textMuted }}>Egresos</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {showDelta && <DeltaBadge base={egresosBase} sim={egresos} positiveIsGood={false} />}
          <span style={{ fontSize: 13.5, fontWeight: 600, color: tokens.negative, fontFamily: tokens.fontMono }}>$ {fmt(egresos)}</span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: tokens.text }}>Flujo Neto</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {showDelta && <DeltaBadge base={netoBase} sim={neto} positiveIsGood={true} size="lg" />}
          <span style={{ fontSize: 16, fontWeight: 700, fontFamily: tokens.fontMono, color: neto >= 0 ? tokens.positive : tokens.negative }}>$ {fmt(neto)}</span>
        </div>
      </div>
    </div>
  );
}

function ResumenTab({
  procesadas,
  kpis,
  fmt,
  formatDate,
  weeks = [],
  tcList = [],
  arqueosList = [],
  expenseCats = [],
  incomeCats = [],
  onIrAMovimientos,
  onNuevoMovimiento,
  onAbrirImportadorMatriz,
  onIrAConfig,
  onIrAMonitor,
  onIrAPresupuesto,
  onIrACashflowProyectos,
  consolidado90DSummary,
  onCargarDemo
}) {
  const [rangoFiltro, setRangoFiltro] = useState("13_semanas"); // "13_semanas" | "anio_2026" | "proyecciones"

  const hoy = useMemo(() => todayISO(), []);

  // Tipo de cambio de referencia
  const ultimoDolar = useMemo(() => {
    if (!tcList || tcList.length === 0) return 1540;
    const sorted = [...tcList].sort((a, b) => (b.fecha_corte || "").localeCompare(a.fecha_corte || ""));
    const val = Number(sorted[0]?.saldo_efectivo);
    return val > 0 ? val : 1540;
  }, [tcList]);

  // Formato USD consistente en kUSD
  const formatUSD = useCallback((valARS) => {
    if (valARS === null || valARS === undefined || isNaN(valARS)) return "-";
    const usd = valARS / ultimoDolar;
    if (Math.abs(usd) < 0.5) return "-";
    const enMiles = usd / 1000;
    const absMiles = Math.abs(enMiles);
    const signo = enMiles < 0 ? "-" : "";
    const strMiles = absMiles >= 10
      ? Math.round(absMiles).toLocaleString("es-AR")
      : absMiles.toFixed(1).replace(".", ",");
    return `${signo}USD ${strMiles}k`;
  }, [ultimoDolar]);

  // Semanas filtradas para la curva según el rango seleccionado
  const datosCurva = useMemo(() => {
    if (!procesadas || procesadas.length === 0) return [];
    if (rangoFiltro === "proyecciones") {
      const posteriores = procesadas.filter(w => w.week_start >= hoy);
      return posteriores.length > 0 ? posteriores : procesadas;
    }
    if (rangoFiltro === "anio_2026") {
      return procesadas.filter(w => w.week_start.startsWith("2026"));
    }
    // 13 semanas centradas en el presente o las primeras 13
    const idxHoy = procesadas.findIndex(w => w.week_start >= hoy);
    if (idxHoy !== -1) {
      const inicio = Math.max(0, idxHoy - 2);
      return procesadas.slice(inicio, inicio + 13);
    }
    return procesadas.slice(0, 13);
  }, [procesadas, rangoFiltro, hoy]);

  // Estadísticas del gráfico
  const statsCurva = useMemo(() => {
    if (datosCurva.length === 0) return { max: 0, min: 0, avg: 0, maxFecha: "", minFecha: "" };
    let max = -Infinity;
    let min = Infinity;
    let sum = 0;
    let maxFecha = "";
    let minFecha = "";

    datosCurva.forEach(w => {
      const s = w.saldoAcumulado || 0;
      sum += s;
      if (s > max) {
        max = s;
        maxFecha = w.week_start;
      }
      if (s < min) {
        min = s;
        minFecha = w.week_start;
      }
    });

    return {
      max: max === -Infinity ? 0 : max,
      min: min === Infinity ? 0 : min,
      avg: datosCurva.length > 0 ? Math.round(sum / datosCurva.length) : 0,
      maxFecha,
      minFecha
    };
  }, [datosCurva]);

  // Top 5 categorías de egreso proyectadas (desde hoy en adelante)
  const topEgresos = useMemo(() => {
    if (!weeks || weeks.length === 0) return [];
    const getTC = (d) => {
      if (!tcList || tcList.length === 0) return 1;
      const vTC = tcList.filter(t => t.fecha_corte <= d).sort((a, b) => b.fecha_corte.localeCompare(a.fecha_corte));
      return vTC.length > 0 ? Number(vTC[0].saldo_efectivo) || 1 : 1;
    };

    const semanasFuturas = weeks.filter(w => w.week_start >= hoy);
    const fuenteSemanas = semanasFuturas.length > 0 ? semanasFuturas : weeks;

    const sumas = {};
    let totalGeneral = 0;

    fuenteSemanas.forEach(w => {
      const tc = getTC(w.week_start);
      Object.entries(w.expense || {}).forEach(([k, v]) => {
        let pVal = 0;
        if (typeof v === 'object' && v !== null) {
          pVal = Number(v.ars || 0) + Number(v.usd || 0) * tc;
        } else {
          pVal = Number(v || 0);
        }
        if (pVal > 0) {
          sumas[k] = (sumas[k] || 0) + pVal;
          totalGeneral += pVal;
        }
      });
    });

    return Object.entries(sumas)
      .map(([key, val]) => {
        const catObj = expenseCats.find(c => c.key === key);
        return {
          key,
          label: catObj ? catObj.label : key.replace('custom_', ''),
          val,
          pct: totalGeneral > 0 ? Math.round((val / totalGeneral) * 100) : 0
        };
      })
      .sort((a, b) => b.val - a.val)
      .slice(0, 5);
  }, [weeks, expenseCats, tcList, hoy]);

  // Próximas 4 semanas críticas con saldo remanente
  const proximasSemanas = useMemo(() => {
    if (!procesadas || procesadas.length === 0) return [];
    const futuras = procesadas.filter(w => w.week_start >= hoy);
    const lista = futuras.length > 0 ? futuras.slice(0, 4) : procesadas.slice(0, 4);

    return lista.map(w => {
      const raw = weeks.find(r => r.week_start === w.week_start) || {};
      const ing = w.totalIngresos || 0;
      const egr = w.totalEgresos || 0;
      const neto = ing - egr;
      const saldo = w.saldoAcumulado || 0;
      return {
        week_start: w.week_start,
        ing,
        egr,
        neto,
        saldo,
        status: w.status
      };
    });
  }, [procesadas, weeks, hoy]);

  // Arqueo más reciente para desglose de efectivo y banco
  const ultimoArqueo = useMemo(() => {
    if (!arqueosList || arqueosList.length === 0) return null;
    const sorted = [...arqueosList].sort((a, b) => (b.fecha_corte || "").localeCompare(a.fecha_corte || ""));
    return sorted[0];
  }, [arqueosList]);
  const saldoBanco = ultimoArqueo ? Number(ultimoArqueo.saldo_banco || 0) : 0;
  const saldoEfectivo = ultimoArqueo ? Number(ultimoArqueo.saldo_efectivo || 0) : 0;

  const kpiScrollRef = useRef(null);
  const [activeKpiIndex, setActiveKpiIndex] = useState(0);
  const dragRef = useRef({ isDown: false, startX: 0, scrollLeft: 0, hasMoved: false });

  // Desplazamiento preciso al índice indicado basado en posición DOM real
  const scrollToKpi = useCallback((targetIdx) => {
    const container = kpiScrollRef.current;
    if (!container) return;
    const cards = container.querySelectorAll(".kpi-carousel-card");
    const idx = Math.max(0, Math.min(cards.length - 1, targetIdx));
    if (cards[idx]) {
      const leftPos = cards[idx].offsetLeft - container.offsetLeft - 8;
      container.scrollTo({ left: Math.max(0, leftPos), behavior: "smooth" });
      setActiveKpiIndex(idx);
    }
  }, []);

  const handleKpiScroll = useCallback(() => {
    const container = kpiScrollRef.current;
    if (!container) return;
    const cards = container.querySelectorAll(".kpi-carousel-card");
    if (!cards.length) return;
    const centerPoint = container.scrollLeft + container.clientWidth * 0.35;
    let closestIdx = 0;
    let minDistance = Infinity;
    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft - container.offsetLeft;
      const dist = Math.abs(cardCenter - centerPoint);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    });
    setActiveKpiIndex(closestIdx);
  }, []);

  // Soporte de arrastre con mouse (Drag-to-scroll) para que se deslice en computadoras y tablets
  const onMouseDown = (e) => {
    if (e.target.closest("button, a, input, select")) return;
    const container = kpiScrollRef.current;
    if (!container) return;
    dragRef.current = {
      isDown: true,
      startX: e.pageX - container.offsetLeft,
      scrollLeft: container.scrollLeft,
      hasMoved: false
    };
    container.style.cursor = "grabbing";
    container.style.userSelect = "none";
  };

  const onMouseMove = (e) => {
    if (!dragRef.current.isDown) return;
    const container = kpiScrollRef.current;
    if (!container) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - dragRef.current.startX) * 1.4;
    if (Math.abs(walk) > 4) dragRef.current.hasMoved = true;
    container.scrollLeft = dragRef.current.scrollLeft - walk;
  };

  const onMouseUpOrLeave = () => {
    if (!dragRef.current.isDown) return;
    dragRef.current.isDown = false;
    const container = kpiScrollRef.current;
    if (container) {
      container.style.cursor = "grab";
      container.style.removeProperty("user-select");
    }
  };

  // Runway progress calculation (cap at 60 days for bar visualization)
  const diasRunway = kpis?.diasDeCaja != null ? Number(kpis.diasDeCaja) : (kpis?.sinQuemaNeta ? 60 : 0);
  const pctRunway = Math.min(100, Math.max(5, (diasRunway / 60) * 100));

  if (procesadas.length === 0 || !kpis) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div>
          <h2 style={{ margin: "0 0 4px 0", fontFamily: tokens.fontDisplay, fontSize: 24, fontWeight: 600 }}>Dashboard Ejecutivo</h2>
          <p style={{ margin: 0, fontSize: 13, color: tokens.textMuted }}>Vista ejecutiva de liquidez, días de caja, NOF y evolución financiera.</p>
        </div>

        <div style={{
          background: tokens.surface,
          borderRadius: 12,
          border: `1px solid ${colorLineaFuerte}`,
          padding: "48px 32px",
          textAlign: "center",
          maxWidth: 680,
          margin: "20px auto 0",
          boxShadow: "0 4px 20px rgba(14,21,36,0.04)"
        }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "rgba(201, 174, 107, 0.14)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            color: tokens.gold
          }}>
            <Calendar size={28} />
          </div>

          <h3 style={{ fontFamily: tokens.fontDisplay, fontSize: 20, fontWeight: 600, margin: "0 0 8px 0", color: tokens.ink }}>
            Sin movimientos registrados
          </h3>
          <p style={{ fontSize: 13.5, color: tokens.textMuted, lineHeight: 1.6, maxWidth: 520, margin: "0 auto 24px" }}>
            Ingresa al módulo <strong>Movimientos</strong> para cargar los ingresos, egresos y saldos proyectados o importa la planilla Excel.
          </p>

          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12 }}>
            <button
              onClick={onIrAMovimientos}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "11px 22px",
                background: tokens.ink,
                color: "#fff",
                border: "none",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
              }}
            >
              <Calendar size={17} color={tokens.gold} /> Ir a Movimientos
            </button>

            <button
              onClick={onIrAConfig}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 18px",
                background: "transparent",
                color: tokens.ink,
                border: `1px solid ${colorLineaFuerte}`,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer"
              }}
            >
              <SlidersHorizontal size={15} /> Fijar Saldo / Arqueo Inicial
            </button>

            {onCargarDemo && (
              <button
                onClick={onCargarDemo}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  background: "rgba(201, 174, 107, 0.15)",
                  color: tokens.ink,
                  border: "1px solid rgba(201, 174, 107, 0.4)",
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer"
                }}
              >
                <RotateCcw size={14} color={tokens.gold} /> Restaurar Datos Reales
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      
      {/* 1. ENCABEZADO EJECUTIVO CON ESTADO EN TIEMPO REAL Y ACCIONES RÁPIDAS */}
      <div style={{
        background: tokens.surface,
        borderRadius: 12,
        border: `1px solid ${colorLineaFuerte}`,
        padding: "20px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 16,
        boxShadow: "0 2px 8px rgba(14,21,36,0.03)"
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{
              background: tokens.ink,
              color: "#fff",
              padding: "2px 8px",
              borderRadius: 4,
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.6px",
              textTransform: "uppercase"
            }}>
              Link Inversiones
            </span>
            <h1 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 24, fontWeight: 700, color: tokens.ink, letterSpacing: "-0.3px" }}>
              Panel Ejecutivo & Dashboard Financiero
            </h1>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: tokens.textMuted }}>
            Control integral de tesorería, posición de caja en pesos y dólares, runway operativo y curva de fondos.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: tokens.positive, fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: tokens.positive, boxShadow: "0 0 0 3px rgba(14, 124, 102, 0.2)" }} />
              Sincronizado en tiempo real
            </span>
            <span style={{ color: colorLineaFuerte }}>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, color: tokens.ink, fontWeight: 600 }}>
              <DollarSign size={13} color={tokens.gold} />
              Dólar ref: <strong>${fmt(ultimoDolar)}</strong>
            </span>
            <span style={{ color: colorLineaFuerte }}>•</span>
            <span style={{ fontSize: 11.5, color: tokens.textMuted }}>
              Fecha de corte: <strong>{formatDate(hoy)}</strong>
            </span>
          </div>
        </div>

        {/* BOTONES DE ACCIÓN RÁPIDA */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {onAbrirImportadorMatriz && (
            <button
              onClick={onAbrirImportadorMatriz}
              type="button"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 15px",
                background: tokens.ink,
                color: "#fff",
                border: "none",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 12.5,
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(14,21,36,0.15)",
                transition: "all 0.15s"
              }}
            >
              <Upload size={14} color={tokens.gold} /> Importar Planilla Excel
            </button>
          )}

          {onNuevoMovimiento && (
            <button
              onClick={onNuevoMovimiento}
              type="button"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                background: tokens.surface,
                color: tokens.ink,
                border: `1px solid ${colorLineaFuerte}`,
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 12.5,
                cursor: "pointer",
                transition: "all 0.15s"
              }}
            >
              <Plus size={14} color={tokens.positive} /> + Cargar Movimiento
            </button>
          )}

          {onCargarDemo && (
            <button
              onClick={onCargarDemo}
              type="button"
              title="Restaura la estructura y datos de partida reales"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 13px",
                background: "rgba(201, 174, 107, 0.12)",
                color: tokens.ink,
                border: "1px solid rgba(201, 174, 107, 0.35)",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 12,
                cursor: "pointer"
              }}
            >
              <RotateCcw size={13} color={tokens.gold} /> Restaurar Reales
            </button>
          )}
        </div>
      </div>

      {/* 2. KPIS EJECUTIVOS (CARRUSEL FLUIDO DESLIZABLE A LA DERECHA) */}
      <div className="kpi-carousel-wrapper" style={{ position: "relative" }}>
        {/* BARRA SUPERIOR DE NAVEGACIÓN Y CONTROL DEL CARRUSEL */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 10,
          padding: "0 2px"
        }}>
          {/* Identificación de tarjeta activa */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11.5,
              fontWeight: 700,
              color: tokens.ink,
              textTransform: "uppercase",
              letterSpacing: "0.5px"
            }}>
              <Activity size={14} color={tokens.gold} />
              Indicadores Clave
            </span>
            <span style={{
              fontSize: 11,
              fontWeight: 700,
              background: tokens.goldSoft,
              color: tokens.gold,
              padding: "2px 8px",
              borderRadius: 4
            }}>
              Tarjeta {activeKpiIndex + 1} de 4: {["Liquidez", "Runway", "Flujo Neto", "Capital de Trabajo"][activeKpiIndex]}
            </span>
          </div>

          {/* Accesos directos y botones de navegación Deslizar */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {/* Pestañas de salto directo a cada indicador */}
            <div style={{
              display: "flex",
              background: "#F1F5F9",
              padding: 2,
              borderRadius: 6,
              border: `1px solid ${colorLineaSuave}`
            }}>
              {[
                { idx: 0, label: "1. Liquidez" },
                { idx: 1, label: "2. Runway" },
                { idx: 2, label: "3. Flujo" },
                { idx: 3, label: "4. Cap. Trabajo" }
              ].map((btn) => (
                <button
                  key={btn.idx}
                  type="button"
                  onClick={() => scrollToKpi(btn.idx)}
                  style={{
                    padding: "4px 9px",
                    borderRadius: 4,
                    border: "none",
                    background: activeKpiIndex === btn.idx ? tokens.ink : "transparent",
                    color: activeKpiIndex === btn.idx ? "#FFFFFF" : tokens.textMuted,
                    fontSize: 11,
                    fontWeight: activeKpiIndex === btn.idx ? 700 : 500,
                    cursor: "pointer",
                    transition: "all 0.15s ease"
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Botón Anterior < */}
            <button
              type="button"
              onClick={() => scrollToKpi(Math.max(0, activeKpiIndex - 1))}
              disabled={activeKpiIndex === 0}
              aria-label="Deslizar a la izquierda"
              title="Ver indicador anterior"
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                border: `1px solid ${colorLineaFuerte}`,
                background: activeKpiIndex === 0 ? "#F8FAFC" : tokens.surface,
                color: activeKpiIndex === 0 ? "#CBD5E1" : tokens.ink,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: activeKpiIndex === 0 ? "not-allowed" : "pointer",
                transition: "all 0.15s ease"
              }}
            >
              <ChevronLeft size={16} />
            </button>

            {/* Botón Siguiente > Deslizar */}
            <button
              type="button"
              onClick={() => scrollToKpi(Math.min(3, activeKpiIndex + 1))}
              disabled={activeKpiIndex === 3}
              aria-label="Deslizar a la derecha"
              title="Deslizar a la siguiente tarjeta"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: 32,
                padding: "0 12px",
                borderRadius: 6,
                border: `1px solid ${activeKpiIndex === 3 ? colorLineaFuerte : tokens.gold}`,
                background: activeKpiIndex === 3 ? "#F8FAFC" : "rgba(201, 174, 107, 0.15)",
                color: activeKpiIndex === 3 ? "#94A3B8" : tokens.ink,
                fontSize: 12,
                fontWeight: 700,
                cursor: activeKpiIndex === 3 ? "not-allowed" : "pointer",
                transition: "all 0.15s ease"
              }}
            >
              <span>Deslizar</span>
              <ChevronRight size={15} color={activeKpiIndex === 3 ? "#94A3B8" : tokens.gold} />
            </button>
          </div>
        </div>

        {/* CONTENEDOR DESLIZABLE HORIZONTALMENTE (CON DRAG DE MOUSE Y SWIPE TÁCTIL) */}
        <div
          ref={kpiScrollRef}
          onScroll={handleKpiScroll}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUpOrLeave}
          onMouseLeave={onMouseUpOrLeave}
          className="kpi-carousel-container"
        >
          {/* KPI 1: HERO - LIQUIDEZ Y TESORERÍA ACTUAL */}
          <div className="kpi-carousel-card" style={{
            background: tokens.surface,
            borderRadius: 12,
            border: `1px solid ${colorLineaFuerte}`,
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: kpis.liquidez >= 0 ? tokens.positive : tokens.negative
            }} />
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: tokens.textMuted }}>
                  1. Liquidez & Tesorería Actual
                </span>
                <div style={{ width: 32, height: 32, borderRadius: 6, background: "rgba(14, 124, 102, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: tokens.positive }}>
                  <Wallet size={17} />
                </div>
              </div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: "clamp(22px, 5vw, 26px)", fontWeight: 700, color: kpis.liquidez >= 0 ? tokens.ink : tokens.negative, letterSpacing: "-0.5px" }}>
                $ {fmt(kpis.liquidez)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: tokens.textMuted, fontFamily: tokens.fontMono }}>
                  ≈ {formatUSD(kpis.liquidez)}
                </span>
                <span style={{ fontSize: 10.5, color: tokens.textFaint }}>
                  (TC Ref ${fmt(ultimoDolar)})
                </span>
              </div>
              {(saldoBanco > 0 || saldoEfectivo > 0) && (
                <div style={{ marginTop: 8, fontSize: 11, color: tokens.textMuted, display: "flex", gap: 10 }}>
                  <span>Banco: <strong>${fmt(saldoBanco)}</strong></span>
                  <span>•</span>
                  <span>Efectivo: <strong>${fmt(saldoEfectivo)}</strong></span>
                </div>
              )}
            </div>
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${colorLineaSuave}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 4,
                background: kpis.liquidez >= 0 ? tokens.positiveSoft : tokens.negativeSoft,
                color: kpis.liquidez >= 0 ? tokens.positive : tokens.negative
              }}>
                {kpis.liquidez >= 0 ? "✓ Superávit Operativo" : "⚠️ Alerta de Déficit"}
              </span>
              <span style={{ fontSize: 11, color: tokens.textFaint }}>Corte al {formatDate(hoy)}</span>
            </div>
          </div>

          {/* KPI 2: AUTONOMÍA DE CAJA (RUNWAY) */}
          <div className="kpi-carousel-card" style={{
            background: tokens.surface,
            borderRadius: 12,
            border: `1px solid ${colorLineaFuerte}`,
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: kpis.deficitActual || (kpis.diasDeCaja != null && kpis.diasDeCaja <= 15) ? tokens.negative : tokens.gold
            }} />
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: tokens.textMuted }}>
                  2. Autonomía Financiera (Runway)
                </span>
                <div style={{ width: 32, height: 32, borderRadius: 6, background: "rgba(184, 134, 42, 0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: tokens.gold }}>
                  <Clock size={17} />
                </div>
              </div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: "clamp(22px, 5vw, 26px)", fontWeight: 700, color: kpis.deficitActual ? tokens.negative : tokens.ink, letterSpacing: "-0.5px" }}>
                {kpis.deficitActual ? "Déficit Actual" : (kpis.sinQuemaNeta || (kpis.diasDeCaja != null && kpis.diasDeCaja > 90)) ? "Sin déficit próx 90 días" : `${kpis.diasDeCaja} Días de Caja`}
              </div>
              {/* Barra de progreso visual de runway */}
              <div style={{ marginTop: 8, height: 6, background: colorLineaSuave, borderRadius: 3, overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${pctRunway}%`,
                  background: diasRunway > 30 ? tokens.positive : diasRunway > 15 ? tokens.gold : tokens.negative,
                  borderRadius: 3,
                  transition: "width 0.3s ease"
                }} />
              </div>
            </div>
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${colorLineaSuave}` }}>
              <span style={{ fontSize: 11, color: kpis.diaDeficit !== "Sin déficit" && (kpis.diasDeCaja != null && kpis.diasDeCaja <= 90) ? tokens.negative : tokens.textMuted, fontWeight: 600 }}>
                {kpis.diaDeficit !== "Sin déficit" && (kpis.diasDeCaja != null && kpis.diasDeCaja <= 90)
                  ? `⚠️ Próximo déficit previsto: ${formatDate(kpis.diaDeficit)}`
                  : "✓ Superávit proyectado: sin déficit en los próximos 90 días"}
              </span>
            </div>
          </div>

          {/* KPI 3: FLUJO NETO DEL MES Y COBERTURA */}
          <div className="kpi-carousel-card" style={{
            background: tokens.surface,
            borderRadius: 12,
            border: `1px solid ${colorLineaFuerte}`,
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: kpis.flujoNetoMes >= 0 ? tokens.positive : tokens.negative
            }} />
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: tokens.textMuted }}>
                  3. Flujo Neto del Mes en Curso
                </span>
                <div style={{ width: 32, height: 32, borderRadius: 6, background: "rgba(14, 21, 36, 0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: tokens.ink }}>
                  <Scale size={17} />
                </div>
              </div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: "clamp(22px, 5vw, 26px)", fontWeight: 700, color: kpis.flujoNetoMes >= 0 ? tokens.positive : tokens.negative, letterSpacing: "-0.5px" }}>
                {kpis.flujoNetoMes >= 0 ? "+" : ""}$ {fmt(kpis.flujoNetoMes)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                <span style={{ fontSize: 12, color: tokens.textMuted, fontFamily: tokens.fontMono }}>
                  ≈ {formatUSD(kpis.flujoNetoMes)}
                </span>
                <span style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: "1px 6px",
                  borderRadius: 3,
                  background: kpis.cobertura >= 100 ? tokens.positiveSoft : tokens.negativeSoft,
                  color: kpis.cobertura >= 100 ? tokens.positive : tokens.negative
                }}>
                  {kpis.cobertura}% Cobertura de Pagos
                </span>
              </div>
            </div>
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${colorLineaSuave}` }}>
              <span style={{ fontSize: 11, color: tokens.textMuted }}>
                {kpis.cobertura >= 100
                  ? "✓ Cobranzas superan los pagos presupuestados"
                  : "⚠️ Faltan ingresos para cubrir los egresos del mes"}
              </span>
            </div>
          </div>

          {/* KPI 4: CAPITAL DE TRABAJO (NOF & MARGEN DE MANIOBRA) */}
          <div className="kpi-carousel-card" style={{
            background: tokens.surface,
            borderRadius: 12,
            border: `1px solid ${colorLineaFuerte}`,
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: kpis.cubiertoNOF ? tokens.positive : "#F59E0B"
            }} />
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: tokens.textMuted }}>
                  4. Capital de Trabajo (NOF)
                </span>
                <div style={{
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: kpis.cubiertoNOF ? "rgba(16, 185, 129, 0.12)" : "rgba(245, 158, 11, 0.15)",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: kpis.cubiertoNOF ? tokens.positive : "#D97706"
                }}>
                  {kpis.cubiertoNOF ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                  <span>{kpis.cubiertoNOF ? `Cubierto ${kpis.coberturaNOF}%` : `Brecha ${kpis.coberturaNOF}%`}</span>
                </div>
              </div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: "clamp(22px, 5vw, 26px)", fontWeight: 700, color: tokens.ink, letterSpacing: "-0.5px" }}>
                $ {fmt(kpis.nofMensual)}
              </div>
              <div style={{ fontSize: 11.5, color: tokens.textMuted, marginTop: 4, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 4 }}>
                <span>Compromisos operativos 30d</span>
                <span style={{
                  fontSize: 11,
                  fontFamily: tokens.fontMono,
                  fontWeight: 700,
                  color: kpis.capitalDeTrabajoNeto >= 0 ? tokens.positive : tokens.negative
                }}>
                  {kpis.capitalDeTrabajoNeto >= 0 ? "+$ " : "-$ "}{fmt(Math.abs(kpis.capitalDeTrabajoNeto))} neto
                </span>
              </div>
            </div>
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${colorLineaSuave}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: tokens.textMuted }}>Mayor salida 30d:</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: tokens.negative, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={`${kpis.maxEgresoCat} ($ ${fmt(kpis.maxEgresoVal)})`}>
                {kpis.maxEgresoCat} {kpis.maxEgresoVal > 0 ? `($ ${fmt(kpis.maxEgresoVal)})` : ""}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 3. CURVA DE EVOLUCIÓN FINANCIERA INTERACTIVA */}
      <div style={{
        background: tokens.surface,
        borderRadius: 12,
        border: `1px solid ${colorLineaFuerte}`,
        padding: "24px",
        boxShadow: "0 2px 8px rgba(14,21,36,0.03)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BarChart3 size={18} color={tokens.ink} />
              <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 18, fontWeight: 700, color: tokens.ink }}>
                Curva de Evolución Financiera y Liquidez Proyectada
              </h3>
            </div>
            <p style={{ margin: "3px 0 0", fontSize: 12.5, color: tokens.textMuted }}>
              Trayectoria de saldo acumulado semana a semana con umbral de solvencia en $0. Pasa el cursor para ver el importe en ARS y kUSD.
            </p>
          </div>

          {/* SELECTOR DE RANGO TEMPORAL */}
          <div style={{
            display: "inline-flex",
            background: tokens.paper,
            borderRadius: 8,
            padding: 3,
            border: `1px solid ${colorLineaSuave}`
          }}>
            {[
              { id: "13_semanas", label: "13 Semanas" },
              { id: "anio_2026", label: "Todo 2026" },
              { id: "proyecciones", label: "Solo Futuro" }
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setRangoFiltro(btn.id)}
                style={{
                  padding: "6px 14px",
                  fontSize: 12,
                  fontWeight: rangoFiltro === btn.id ? 700 : 500,
                  color: rangoFiltro === btn.id ? "#fff" : tokens.textMuted,
                  background: rangoFiltro === btn.id ? tokens.ink : "transparent",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  transition: "all 0.15s ease"
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* CONTENEDOR DEL GRÁFICO RECHARTS */}
        <div style={{ height: 320, width: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={datosCurva.map((w) => ({ name: w.week_start, saldo: w.saldoAcumulado }))} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSaldoPos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={tokens.positive} stopOpacity={0.35}/>
                  <stop offset="95%" stopColor={tokens.positive} stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colorLineaSuave} />
              <XAxis
                dataKey="name"
                tickFormatter={formatDate}
                tick={{ fill: tokens.textFaint, fontSize: 11, fontFamily: tokens.fontBody }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />
              <YAxis
                tick={{ fill: tokens.textFaint, fontSize: 11, fontFamily: tokens.fontMono }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => Math.abs(v) >= 1_000_000 ? `$${(v/1_000_000).toFixed(0)}M` : `$${fmt(v)}`}
                dx={-6}
                width={78}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const val = payload[0].value;
                    return (
                      <div style={{
                        background: "#0F172A",
                        color: "#fff",
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: "1px solid #334155",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
                        fontFamily: tokens.fontBody
                      }}>
                        <div style={{ fontSize: 11, color: "#94A3B8", marginBottom: 4, fontWeight: 600 }}>
                          {formatDate(label)} ({label})
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700, fontFamily: tokens.fontMono, color: val >= 0 ? "#86EFAC" : "#FCA5A5" }}>
                          $ {fmt(val)} ARS
                        </div>
                        <div style={{ fontSize: 12, fontFamily: tokens.fontMono, color: tokens.gold, marginTop: 2 }}>
                          {formatUSD(val)}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <ReferenceLine y={0} stroke="#E0897A" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: "Línea $0", fill: "#E0897A", fontSize: 11, position: "right" }} />
              <Area
                type="monotone"
                dataKey="saldo"
                stroke={tokens.positive}
                strokeWidth={2.5}
                fill="url(#colorSaldoPos)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* PIE DEL GRÁFICO: MÉTRICAS DE PICO, PISO Y PROMEDIO */}
        <div style={{
          marginTop: 18,
          paddingTop: 16,
          borderTop: `1px solid ${colorLineaSuave}`,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 6, background: tokens.positiveSoft, display: "flex", alignItems: "center", justifyContent: "center", color: tokens.positive }}>
              <TrendingUp size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 600 }}>Pico de Liquidez</div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 700, color: tokens.positive }}>
                $ {fmt(statsCurva.max)} <span style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 500 }}>({formatDate(statsCurva.maxFecha)})</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 6, background: statsCurva.min < 0 ? tokens.negativeSoft : tokens.paper, display: "flex", alignItems: "center", justifyContent: "center", color: statsCurva.min < 0 ? tokens.negative : tokens.ink }}>
              <TrendingDown size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 600 }}>Piso / Valle Proyectado</div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 700, color: statsCurva.min < 0 ? tokens.negative : tokens.ink }}>
                $ {fmt(statsCurva.min)} <span style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 500 }}>({formatDate(statsCurva.minFecha)})</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 6, background: "rgba(184, 134, 42, 0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: tokens.gold }}>
              <Scale size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 600 }}>Saldo Promedio Semanal</div>
              <div style={{ fontFamily: tokens.fontMono, fontSize: 14, fontWeight: 700, color: tokens.ink }}>
                $ {fmt(statsCurva.avg)} <span style={{ fontSize: 11, color: tokens.textMuted, fontWeight: 500 }}>({formatUSD(statsCurva.avg)})</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 4. DOS MÓDULOS ANALÍTICOS: ESTRUCTURA DE EGRESOS & PRÓXIMAS SEMANAS CLAVE */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        
        {/* MÓDULO A: TOP 5 EGRESOS PROYECTADOS */}
        <div style={{
          background: tokens.surface,
          borderRadius: 12,
          border: `1px solid ${colorLineaFuerte}`,
          padding: "22px 24px",
          boxShadow: "0 2px 8px rgba(14,21,36,0.03)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16, fontWeight: 700, color: tokens.ink }}>
                Top 5 Egresos Comprometidos
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: tokens.textMuted }}>
                Principales conceptos de salida en el horizonte proyectado
              </p>
            </div>
            <button
              onClick={onIrAMovimientos}
              style={{ background: "none", border: "none", color: tokens.gold, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
            >
              Ver tabla <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {topEgresos.length === 0 ? (
              <div style={{ padding: "20px 0", textAlign: "center", fontSize: 13, color: tokens.textMuted }}>
                Sin egresos proyectados en el período.
              </div>
            ) : (
              topEgresos.map((cat, idx) => (
                <div key={cat.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5 }}>
                    <span style={{ fontWeight: 600, color: tokens.text }}>
                      {idx + 1}. {cat.label}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: tokens.fontMono, fontWeight: 700, color: tokens.ink }}>
                        $ {fmt(cat.val)}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: tokens.negative, background: tokens.negativeSoft, padding: "1px 6px", borderRadius: 3 }}>
                        {cat.pct}%
                      </span>
                    </div>
                  </div>
                  <div style={{ height: 6, background: colorLineaSuave, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{
                      height: "100%",
                      width: `${cat.pct}%`,
                      background: idx === 0 ? tokens.negative : idx === 1 ? "#C2410C" : tokens.gold,
                      borderRadius: 3
                    }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* MÓDULO B: PRÓXIMAS SEMANAS CLAVE (SEMÁFORO DE VENCIMIENTOS) */}
        <div style={{
          background: tokens.surface,
          borderRadius: 12,
          border: `1px solid ${colorLineaFuerte}`,
          padding: "22px 24px",
          boxShadow: "0 2px 8px rgba(14,21,36,0.03)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 16, fontWeight: 700, color: tokens.ink }}>
                Próximas Semanas Clave
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: tokens.textMuted }}>
                Compromisos inmediatos, resultado neto y saldo proyectado
              </p>
            </div>
            {onIrAPresupuesto && (
              <button
                onClick={onIrAPresupuesto}
                style={{ background: "none", border: "none", color: tokens.gold, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
              >
                Plan Anual <ChevronRight size={14} />
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {proximasSemanas.map((s) => {
              const esHolgado = s.saldo >= 20_000_000;
              const esCritico = s.saldo < 0;
              return (
                <div
                  key={s.week_start}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    background: tokens.paper,
                    borderRadius: 8,
                    border: `1px solid ${colorLineaSuave}`
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: tokens.ink, display: "flex", alignItems: "center", gap: 6 }}>
                      <span>Semana {formatDate(s.week_start)}</span>
                      {s.status === "proyectado" && (
                        <span style={{ fontSize: 10, padding: "1px 5px", background: "rgba(184, 134, 42, 0.15)", color: tokens.gold, borderRadius: 3, fontWeight: 700 }}>
                          PROY.
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: tokens.textMuted, marginTop: 2 }}>
                      Ing: <strong style={{ color: tokens.positive }}>${fmt(s.ing)}</strong> • Egr: <strong style={{ color: tokens.negative }}>${fmt(s.egr)}</strong>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: tokens.fontMono, fontSize: 13.5, fontWeight: 700, color: s.saldo >= 0 ? tokens.ink : tokens.negative }}>
                      $ {fmt(s.saldo)}
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <span style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: "1px 6px",
                        borderRadius: 3,
                        background: esCritico ? tokens.negativeSoft : esHolgado ? tokens.positiveSoft : "rgba(184, 134, 42, 0.15)",
                        color: esCritico ? tokens.negative : esHolgado ? tokens.positive : tokens.gold
                      }}>
                        {esCritico ? "Déficit" : esHolgado ? "Holgado" : "Ajustado"}
                      </span>
                      <span style={{ fontSize: 11, fontFamily: tokens.fontMono, color: s.neto >= 0 ? tokens.positive : tokens.negative }}>
                        ({s.neto >= 0 ? "+" : ""}{fmt(s.neto)})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 4B. RESUMEN CONSOLIDADO 90D: CASH LINK + PROYECTOS (BOULEVARD, NEUQUÉN, #300 T3-T4) */}
      {consolidado90DSummary && (
        <div style={{
          background: tokens.surface,
          borderRadius: 12,
          border: `1px solid ${colorLineaFuerte}`,
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", color: tokens.gold }}>
                Proyección 90 Días · Corte {formatDate(consolidado90DSummary.fechaCorte || "2026-12-03")} (TC ${fmt(consolidado90DSummary.tcRef || 1680)})
              </div>
              <h3 style={{ margin: "2px 0 0", fontFamily: tokens.fontDisplay, fontSize: 18, fontWeight: 600, color: tokens.ink }}>
                Consolidado Grupo (Cash Link + Proyectos)
              </h3>
            </div>
            {onIrACashflowProyectos && (
              <button
                type="button"
                onClick={onIrACashflowProyectos}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  background: tokens.ink,
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Abrir Panel Proyectos & Consolidado <ChevronRight size={14} color={tokens.gold} />
              </button>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
            {[
              { key: "cash_link", name: "Cash Link", data: consolidado90DSummary.cash_link },
              { key: "boulevard", name: "Boulevard", data: consolidado90DSummary.boulevard },
              { key: "neuquen", name: "Neuquén", data: consolidado90DSummary.neuquen },
              { key: "300_t3_t4", name: "#300 T3-T4", data: consolidado90DSummary["300_t3_t4"] },
              { key: "consolidado", name: "Consolidado Grupo", data: consolidado90DSummary.consolidado, isCons: true },
            ].map((item) => {
              const hasQuiebre = Boolean(item.data.primerQuiebre);
              const mutedColor = item.isCons ? "#CBD5E1" : tokens.textMuted;
              const dangerColor = item.isCons ? "#FCA5A5" : tokens.negative;
              const okColor = item.isCons ? "#86EFAC" : tokens.positive;
              return (
                <div
                  key={item.key}
                  onClick={onIrACashflowProyectos}
                  style={{
                    background: item.isCons ? tokens.ink : "#F8F9F6",
                    color: item.isCons ? "#FFFFFF" : tokens.ink,
                    border: `1px solid ${item.isCons ? tokens.ink : colorLineaSuave}`,
                    borderRadius: 8,
                    padding: "13px 14px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6, borderBottom: `1px solid ${item.isCons ? "rgba(255,255,255,0.12)" : colorLineaSuave}`, paddingBottom: 7 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: item.isCons ? tokens.gold : tokens.textMuted, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                      {item.name}
                    </span>
                    <span style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontSize: 12, fontWeight: 700, color: item.data.saldoFinal >= 0 ? okColor : dangerColor }}>
                      {item.data.saldoFinal < 0 ? "-" : ""}$ {fmt(Math.abs(item.data.saldoFinal))}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 11.5 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <span style={{ color: mutedColor }}>Día de quiebre</span>
                      <span style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, color: hasQuiebre ? dangerColor : okColor }}>
                        {hasQuiebre ? formatDate(item.data.primerQuiebre) : "Sin quiebre"}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <span style={{ color: mutedColor }}>Importe de quiebre</span>
                      <span style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, color: hasQuiebre ? dangerColor : okColor }}>
                        {hasQuiebre ? `-$ ${fmt(Math.abs(item.data.importeQuiebre || 0))}` : "$ 0"}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <span style={{ color: mutedColor }}>Necesidad financ.</span>
                      <span style={{ fontFamily: tokens.fontMono, fontVariantNumeric: "tabular-nums", fontWeight: 700, color: item.data.necesidadFinanciamiento > 0 ? dangerColor : okColor }}>
                        {item.data.necesidadFinanciamiento > 0 ? `$ ${fmt(item.data.necesidadFinanciamiento)}` : "$ 0"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. BANNER: MONITOR FINANCIERO LINK */}
      <div style={{
        background: `linear-gradient(135deg, ${tokens.ink} 0%, #1A243B 100%)`,
        borderRadius: 12,
        padding: "22px 26px",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 16,
        boxShadow: "0 4px 14px rgba(14,21,36,0.12)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 46, height: 46, borderRadius: 10, background: tokens.gold, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 2px 8px rgba(184, 134, 42, 0.4)" }}>
            <Activity size={26} color="#fff" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
              <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: tokens.gold }}>
                Monitor Financiero Link
              </span>
              <span style={{ fontSize: 11, color: "#94A3B8" }}>· Matrices & Series Históricas</span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>
              Matrices Económicas · Series Históricas · Variables de Mercado
            </div>
            <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 3 }}>
              Seguimiento histórico de cotizaciones cambiarias, índices de construcción (CAC / IPC / Hormigón) y métricas de mercado.
            </div>
          </div>
        </div>

        {onIrAMonitor && (
          <button
            onClick={onIrAMonitor}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 20px",
              background: tokens.gold,
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
              transition: "transform 0.1s ease"
            }}
          >
            Abrir Monitor Financiero <ChevronRight size={15} />
          </button>
        )}
      </div>

    </div>
  );
}


// =========================================================================
// TABLA DE MOVIMIENTOS CON SISTEMA DE ACORDEÓN MENSUAL E INTERACCIÓN
// =========================================================================
function FlujoTable({ procesadas, weeks, tcList, incomeCats, expenseCats, fmt, onMoverMovimiento, formatDate, onEditClick }) {
  const [verIngresos, setVerIngresos] = useState(true);
  const [verEgresos, setVerEgresos] = useState(true);
  const [collapsedMonths, setCollapsedMonths] = useState(new Set()); 
  const [soloFuturos, setSoloFuturos] = useState(true); // Activo por defecto: Día de la fecha y proyecciones

  const hoy = todayISO();
  const fechaCorteFiltro = hoy;

  const procesadasFiltradas = useMemo(() => {
    if (!soloFuturos) return procesadas;
    const posteriores = procesadas.filter(w => w.week_start >= fechaCorteFiltro);
    return posteriores.length > 0 ? posteriores : procesadas;
  }, [procesadas, soloFuturos, fechaCorteFiltro]);

  const toggleMonth = (mesKey) => {
    setCollapsedMonths(prev => {
        const next = new Set(prev);
        if (next.has(mesKey)) next.delete(mesKey);
        else next.add(mesKey);
        return next;
    });
  };

  const toggleAllMonths = () => {
    if (collapsedMonths.size > 0) {
        setCollapsedMonths(new Set()); 
    } else {
        const allMonths = new Set();
        procesadasFiltradas.forEach(w => allMonths.add(w.week_start.substring(0, 7)));
        setCollapsedMonths(allMonths);
    }
  };

  const getTC = (date) => {
    if (!tcList || tcList.length === 0) return 1;
    const validTCs = tcList
        .filter(t => t.fecha_corte <= date)
        .sort((a,b) => b.fecha_corte.localeCompare(a.fecha_corte));
    return validTCs.length > 0 ? Number(validTCs[0].saldo_efectivo) || 1 : 1;
  };

  const columnasVisibles = useMemo(() => {
    const result = [];
    const mesesMap = {};

    procesadasFiltradas.forEach(w => {
        const mesKey = w.week_start.substring(0, 7);
        if (!mesesMap[mesKey]) {
            mesesMap[mesKey] = {
                isMonth: true,
                week_start: mesKey,
                income: {}, expense: {},
                totalIngresos: 0, totalEgresos: 0, posicion: 0,
                saldoAcumulado: w.saldoAcumulado,
                esArqueo: false, parsedNotes: {}
            };
        }
        const g = mesesMap[mesKey];
        
        const rawWeek = weeks.find(r => r.week_start === w.week_start) || {};
        const tc = getTC(w.week_start);

        Object.entries(rawWeek.income || {}).forEach(([k, v]) => { 
            let valPesos = 0;
            if (typeof v === 'object' && v !== null) valPesos = Number(v.ars||0) + Number(v.usd||0)*tc;
            else valPesos = Number(v||0);
            g.income[k] = (g.income[k] || 0) + valPesos; 
        });

        Object.entries(rawWeek.expense || {}).forEach(([k, v]) => { 
            let valPesos = 0;
            if (typeof v === 'object' && v !== null) valPesos = Number(v.ars||0) + Number(v.usd||0)*tc;
            else valPesos = Number(v||0);
            g.expense[k] = (g.expense[k] || 0) + valPesos; 
        });

        g.totalIngresos += w.totalIngresos;
        g.totalEgresos += w.totalEgresos;
        g.posicion += w.posicion;
        g.saldoAcumulado = w.saldoAcumulado; 
    });

    const uniqueMonths = Object.keys(mesesMap).sort();
    uniqueMonths.forEach(mesKey => {
        if (collapsedMonths.has(mesKey)) {
            result.push(mesesMap[mesKey]); 
        } else {
            procesadasFiltradas.filter(w => w.week_start.startsWith(mesKey)).forEach(d => {
                const rawWeek = weeks.find(r => r.week_start === d.week_start) || {};
                result.push({ ...d, isMonth: false, mesKey, rawIncome: rawWeek.income, rawExpense: rawWeek.expense }); 
            });
        }
    });
    return result;
  }, [procesadasFiltradas, collapsedMonths, weeks, tcList]);

  const monthGroups = useMemo(() => {
    const groups = [];
    let currentMes = null;
    let count = 0;
    columnasVisibles.forEach(col => {
        const mKey = col.isMonth ? col.week_start : col.mesKey;
        if (mKey !== currentMes) {
            if (currentMes !== null) {
                groups.push({ mesKey: currentMes, span: count, isCollapsed: collapsedMonths.has(currentMes) });
            }
            currentMes = mKey;
            count = 1;
        } else {
            count++;
        }
    });
    if (currentMes !== null) {
        groups.push({ mesKey: currentMes, span: count, isCollapsed: collapsedMonths.has(currentMes) });
    }
    return groups;
  }, [columnasVisibles, collapsedMonths]);

  const formatMonthKey = (mesKey) => {
    const [y, m] = mesKey.split("-");
    const mNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    return `${mNames[parseInt(m, 10)-1]} ${y}`;
  };

  const totalesPeriodo = useMemo(() => {
    const inc = {};
    const exp = {};
    let totalIngresos = 0;
    let totalEgresos = 0;
    let posicion = 0;

    procesadasFiltradas.forEach(w => {
      const rawWeek = weeks.find(r => r.week_start === w.week_start) || {};
      const tc = getTC(w.week_start);

      Object.entries(rawWeek.income || {}).forEach(([k, v]) => {
        const val = (typeof v === 'object' && v !== null) ? (Number(v.ars || 0) + Number(v.usd || 0) * tc) : Number(v || 0);
        inc[k] = (inc[k] || 0) + val;
      });
      Object.entries(rawWeek.expense || {}).forEach(([k, v]) => {
        const val = (typeof v === 'object' && v !== null) ? (Number(v.ars || 0) + Number(v.usd || 0) * tc) : Number(v || 0);
        exp[k] = (exp[k] || 0) + val;
      });

      totalIngresos += Number(w.totalIngresos || 0);
      totalEgresos += Number(w.totalEgresos || 0);
      posicion += Number(w.posicion || 0);
    });

    const first = procesadasFiltradas[0];
    const last = procesadasFiltradas[procesadasFiltradas.length - 1];
    const saldoInicial = first ? (first.saldoAcumulado - first.posicion) : 0;
    const saldoFinal = last ? last.saldoAcumulado : 0;

    return { income: inc, expense: exp, totalIngresos, totalEgresos, posicion, saldoInicial, saldoFinal };
  }, [procesadasFiltradas, weeks, tcList]);

  const handleDragStart = (e, origenFecha, tipo, key, ars, usd) => {
    e.dataTransfer.setData("application/json", JSON.stringify({ origenFecha, tipo, key, ars, usd }));
  };

  const handleDrop = (e, destinoFecha, targetTipo, targetKey) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (data.tipo !== targetTipo || data.key !== targetKey) {
        alert("Solo puedes mover el importe a otra fecha del mismo concepto.");
        return;
      }
      onMoverMovimiento(data.origenFecha, destinoFecha, data.tipo, data.key, data.ars, data.usd);
    } catch (err) { console.error("Error al mover:", err); }
  };

  return (
    <div style={{ background: colorTablaBg, borderRadius: 10, border: `1px solid ${colorLineaFuerte}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${colorLineaFuerte}`, background: colorTablaBg }}>
        <div>
          <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 15, fontWeight: 600 }}>Desglose de flujos</h3>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: tokens.textMuted }}>* Haz clic en los valores para editarlos, o en los meses para agruparlos.</p>
        </div>
        
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "flex", background: "#E2E8F0", padding: 3, borderRadius: 8 }}>
            <button 
              type="button"
              onClick={() => setSoloFuturos(true)}
              style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: 6, 
                padding: "6px 14px", 
                background: soloFuturos ? tokens.ink : "transparent", 
                color: soloFuturos ? "#fff" : tokens.ink, 
                border: "none", 
                borderRadius: 6, 
                cursor: "pointer", 
                fontWeight: 600, 
                fontSize: 12.5, 
                transition: "all 0.2s" 
              }}
            >
              <Clock size={14} color={soloFuturos ? tokens.gold : tokens.ink} />
              Día de la fecha ({formatDate(fechaCorteFiltro)}) y proyecciones
            </button>
            <button 
              type="button"
              onClick={() => setSoloFuturos(false)}
              style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: 6, 
                padding: "6px 14px", 
                background: !soloFuturos ? tokens.ink : "transparent", 
                color: !soloFuturos ? "#fff" : tokens.ink, 
                border: "none", 
                borderRadius: 6, 
                cursor: "pointer", 
                fontWeight: 600, 
                fontSize: 12.5, 
                transition: "all 0.2s" 
              }}
            >
              Ver todo el histórico ({procesadas.length} días)
            </button>
          </div>

          <button 
            onClick={toggleAllMonths}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", background: collapsedMonths.size > 0 ? tokens.ink : "#fff", color: collapsedMonths.size > 0 ? "#fff" : tokens.text, border: `1px solid ${collapsedMonths.size > 0 ? tokens.ink : colorLineaFuerte}`, borderRadius: 6, cursor: "pointer", fontWeight: 600, fontSize: 12.5, transition: "all 0.2s" }}
          >
            <CalendarDays size={15} /> {collapsedMonths.size > 0 ? "Expandir Todo" : "Compactar Todo por Mes"}
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="flujo-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, whiteSpace: "nowrap", background: colorTablaBg }}>
          <thead>
            <tr style={{ height: "36px", color: tokens.text, borderBottom: `1px solid ${colorLineaFuerte}` }}>
              <th className="sticky-col" rowSpan={2} style={{ padding: 14, textAlign: "left", minWidth: 200, background: colorTablaBg, borderBottom: `2px solid ${colorLineaFuerte}` }}>Concepto Diario</th>
              {monthGroups.map((g) => (
                <th key={g.mesKey} colSpan={g.span} style={{ padding: "8px 14px", textAlign: "center", background: colorTotalBg, borderRight: `1px solid ${colorLineaFuerte}` }}>
                  <div 
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer", fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px" }} 
                    onClick={() => toggleMonth(g.mesKey)}
                    title={g.isCollapsed ? "Expandir días del mes" : "Compactar mes"}
                  >
                    {formatMonthKey(g.mesKey)}
                    {g.isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                  </div>
                </th>
              ))}
              <th rowSpan={2} style={{ padding: "10px 14px", textAlign: "right", minWidth: 124, background: "#DDE4EC", color: tokens.ink, fontWeight: 800, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `2px solid ${colorLineaFuerte}` }}>
                TOTAL PERÍODO
              </th>
            </tr>
            <tr style={{ color: tokens.textFaint, borderBottom: `2px solid ${colorLineaFuerte}` }}>
              {columnasVisibles.map((w, i) => (
                <th key={i} style={{ padding: "10px 14px", textAlign: "right", minWidth: 104, fontFamily: tokens.fontMono, background: w.isMonth ? colorTotalBg : colorTablaBg }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                    <span style={{ color: w.isMonth ? tokens.text : tokens.textFaint, fontWeight: w.isMonth ? 700 : 500 }}>
                      {w.isMonth ? "Total Mes" : formatDate(w.week_start)}
                    </span>
                    {w.esArqueo && !w.isMonth && <span style={{ fontSize: 10, color: tokens.gold, fontWeight: "normal", marginTop: 2 }}>Arqueo Apertura</span>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* SALDO DE APERTURA / INICIO DEL DÍA */}
            <tr className="flujo-row" style={{ borderBottom: `2px solid ${colorLineaFuerte}`, background: "#F8FAFC" }}>
              <td className="sticky-col" style={{ padding: "12px 14px", fontWeight: 700, color: tokens.ink, background: "#F8FAFC" }}>
                Saldo inicial de apertura
              </td>
              {columnasVisibles.map((w, i) => {
                const saldoIni = w.saldoAcumulado - w.posicion;
                const tieneDesglose = !w.isMonth && (Number(w.saldo_bancos || 0) !== 0 || Number(w.saldo_credimas || 0) !== 0);
                const tipDesglose = tieneDesglose
                  ? `Inicial: $ ${fmt(w.saldo_inicial || 0)}${w.saldo_credimas ? ` + Credimas: $ ${fmt(w.saldo_credimas)}` : ""}${w.saldo_bancos ? ` + Bancos: $ ${fmt(w.saldo_bancos)}` : ""}`
                  : undefined;
                return (
                  <td key={i} title={tipDesglose} style={{ padding: "10px 14px", textAlign: "right", fontWeight: 700, fontFamily: tokens.fontMono, color: saldoIni >= 0 ? tokens.ink : tokens.negative, background: w.isMonth ? colorTotalBg : '#F8FAFC' }}>
                    <div>{fmt(saldoIni)}</div>
                    {tieneDesglose && (
                      <div style={{ fontSize: 9.5, fontWeight: 500, color: tokens.textFaint, marginTop: 2 }}>
                        Bcos: {fmt(w.saldo_bancos)}
                      </div>
                    )}
                  </td>
                );
              })}
              <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 700, fontFamily: tokens.fontMono, color: totalesPeriodo.saldoInicial >= 0 ? tokens.ink : tokens.negative, background: "#EDF1F6" }}>
                {fmt(totalesPeriodo.saldoInicial)}
              </td>
            </tr>
            
            <tr onClick={() => setVerIngresos(!verIngresos)} style={{ cursor: "pointer", background: colorTablaBg }}>
              <td className="sticky-col" style={{ padding: "20px 14px 8px", fontWeight: 800, color: tokens.positive, fontSize: 11, display: "flex", alignItems: "center", gap: 6 }}>
                {verIngresos ? <ChevronDown size={14} /> : <ChevronRight size={14} />} INGRESOS
              </td>
              <td colSpan={columnasVisibles.length + 1}></td>
            </tr>

            {verIngresos && incomeCats.map((c) => {
              const totCat = totalesPeriodo.income[c.key] || 0;
              return (
              <tr key={c.key} className="flujo-row" style={{ borderBottom: `1px solid ${colorLineaSuave}` }}>
                <td className="sticky-col" style={{ padding: "9px 14px 9px 34px", color: tokens.textMuted, background: colorTablaBg }}>{c.label}</td>
                {columnasVisibles.map((w, i) => {
                  
                  let monto = 0, ars = 0, usd = 0;
                  if (w.isMonth) {
                     monto = w.income?.[c.key] || 0;
                  } else {
                     const rawVal = w.rawIncome?.[c.key];
                     if (typeof rawVal === 'object' && rawVal !== null) {
                         ars = Number(rawVal.ars || 0);
                         usd = Number(rawVal.usd || 0);
                         const tc = getTC(w.week_start);
                         monto = ars + (usd * tc);
                     } else {
                         monto = Number(rawVal || 0);
                         ars = monto;
                     }
                  }

                  const nota = w.parsedNotes?.[`ingreso_${c.key}`];
                  const tooltipStr = w.isMonth ? "" : `ARS: $${fmt(ars)} | USD: U$D ${fmt(usd)}${nota ? `\nNota: ${nota}` : ''}\n(Clic para editar)`;

                  return (
                    <td key={i} onDragOver={(e) => !w.isMonth && e.preventDefault()} onDrop={(e) => !w.isMonth && handleDrop(e, w.week_start, "ingreso", c.key)} style={{ padding: "6px 14px", textAlign: "right", minWidth: 104, background: w.isMonth ? colorTotalBg : 'transparent' }}>
                      {monto > 0 ? (
                        w.isMonth ? (
                          <span style={{ color: tokens.positive, fontFamily: tokens.fontMono, fontWeight: 700 }}>{fmt(monto)}</span>
                        ) : (
                          <div 
                            className="draggable-chip" 
                            draggable={true} 
                            onDragStart={(e) => handleDragStart(e, w.week_start, "ingreso", c.key, ars, usd)}
                            onClick={() => onEditClick({ fecha: w.week_start, tipo: "ingreso", key: c.key, ars, usd, nota })}
                            title={tooltipStr}
                            style={{ position: "relative", cursor: "pointer", background: "#F0FDF4", border: "1px dashed #BBF7D0", borderRadius: 4, padding: "4px 8px", display: "inline-block", color: tokens.positive, fontFamily: tokens.fontMono, transition: "all 0.15s" }}
                          >
                            {fmt(monto)}
                            {nota && <span style={{ position: 'absolute', top: -3, right: -3, width: 8, height: 8, background: tokens.gold, borderRadius: '50%', border: '1px solid #fff' }} />}
                          </div>
                        )
                      ) : <span style={{ color: colorLineaFuerte, fontFamily: tokens.fontMono }}>-</span>}
                    </td>
                  );
                })}
                <td style={{ padding: "6px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, color: totCat > 0 ? tokens.positive : colorLineaFuerte, background: "#EDF1F6" }}>
                  {totCat > 0 ? fmt(totCat) : "-"}
                </td>
              </tr>
              );
            })}
            <TotalRow label="Total ingresos" data={columnasVisibles} totalPeriodoVal={totalesPeriodo.totalIngresos} field="totalIngresos" color={tokens.positive} fmt={fmt} />

            <tr onClick={() => setVerEgresos(!verEgresos)} style={{ cursor: "pointer", background: colorTablaBg }}>
              <td className="sticky-col" style={{ padding: "28px 14px 8px", fontWeight: 800, color: tokens.negative, fontSize: 11, display: "flex", alignItems: "center", gap: 6 }}>
                {verEgresos ? <ChevronDown size={14} /> : <ChevronRight size={14} />} EGRESOS
              </td>
              <td colSpan={columnasVisibles.length + 1}></td>
            </tr>

            {verEgresos && expenseCats.map((c) => {
              const totCat = totalesPeriodo.expense[c.key] || 0;
              return (
              <tr key={c.key} className="flujo-row" style={{ borderBottom: `1px solid ${colorLineaSuave}` }}>
                <td className="sticky-col" style={{ padding: "9px 14px 9px 34px", color: tokens.textMuted, background: colorTablaBg }}>{c.label}</td>
                {columnasVisibles.map((w, i) => {
                  
                  let monto = 0, ars = 0, usd = 0;
                  if (w.isMonth) {
                     monto = w.expense?.[c.key] || 0;
                  } else {
                     const rawVal = w.rawExpense?.[c.key];
                     if (typeof rawVal === 'object' && rawVal !== null) {
                         ars = Number(rawVal.ars || 0);
                         usd = Number(rawVal.usd || 0);
                         const tc = getTC(w.week_start);
                         monto = ars + (usd * tc);
                     } else {
                         monto = Number(rawVal || 0);
                         ars = monto;
                     }
                  }

                  const nota = w.parsedNotes?.[`egreso_${c.key}`];
                  const tooltipStr = w.isMonth ? "" : `ARS: $${fmt(ars)} | USD: U$D ${fmt(usd)}${nota ? `\nNota: ${nota}` : ''}\n(Clic para editar)`;

                  return (
                    <td key={i} onDragOver={(e) => !w.isMonth && e.preventDefault()} onDrop={(e) => !w.isMonth && handleDrop(e, w.week_start, "egreso", c.key)} style={{ padding: "6px 14px", textAlign: "right", minWidth: 104, background: w.isMonth ? colorTotalBg : 'transparent' }}>
                      {monto > 0 ? (
                        w.isMonth ? (
                          <span style={{ color: tokens.negative, fontFamily: tokens.fontMono, fontWeight: 700 }}>{fmt(monto)}</span>
                        ) : (
                          <div 
                            className="draggable-chip" 
                            draggable={true} 
                            onDragStart={(e) => handleDragStart(e, w.week_start, "egreso", c.key, ars, usd)}
                            onClick={() => onEditClick({ fecha: w.week_start, tipo: "egreso", key: c.key, ars, usd, nota })}
                            title={tooltipStr}
                            style={{ position: "relative", cursor: "pointer", background: "#FEF2F2", border: "1px dashed #FECACA", borderRadius: 4, padding: "4px 8px", display: "inline-block", color: tokens.negative, fontFamily: tokens.fontMono, transition: "all 0.15s" }}
                          >
                            {fmt(monto)}
                            {nota && <span style={{ position: 'absolute', top: -3, right: -3, width: 8, height: 8, background: tokens.gold, borderRadius: '50%', border: '1px solid #fff' }} />}
                          </div>
                        )
                      ) : <span style={{ color: colorLineaFuerte, fontFamily: tokens.fontMono }}>-</span>}
                    </td>
                  );
                })}
                <td style={{ padding: "6px 14px", textAlign: "right", fontFamily: tokens.fontMono, fontWeight: 700, color: totCat > 0 ? tokens.negative : colorLineaFuerte, background: "#EDF1F6" }}>
                  {totCat > 0 ? fmt(totCat) : "-"}
                </td>
              </tr>
              );
            })}
            <TotalRow label="Total egresos" data={columnasVisibles} totalPeriodoVal={totalesPeriodo.totalEgresos} field="totalEgresos" color={tokens.negative} fmt={fmt} />

            <tr className="flujo-row" style={{ borderBottom: `1px solid ${colorLineaFuerte}` }}>
              <td className="sticky-col" style={{ padding: "16px 14px", fontWeight: 700, color: tokens.text, background: colorTotalBg }}>Flujo neto</td>
              {columnasVisibles.map((w, i) => (
                <td key={i} style={{ padding: "16px 14px", textAlign: "right", fontWeight: 700, fontFamily: tokens.fontMono, background: colorTotalBg, color: w.posicion >= 0 ? tokens.positive : tokens.negative }}>{fmt(w.posicion)}</td>
              ))}
              <td style={{ padding: "16px 14px", textAlign: "right", fontWeight: 800, fontFamily: tokens.fontMono, background: "#DDE4EC", color: totalesPeriodo.posicion >= 0 ? tokens.positive : tokens.negative }}>
                {fmt(totalesPeriodo.posicion)}
              </td>
            </tr>
            <tr className="flujo-row">
              <td className="sticky-col" style={{ padding: "18px 14px", fontWeight: 700, background: tokens.ink, color: "#fff" }}>Saldo final al cierre</td>
              {columnasVisibles.map((w, i) => (
                <td key={i} style={{ padding: "18px 14px", textAlign: "right", fontWeight: 700, background: w.isMonth ? "#0B1120" : tokens.ink, color: w.saldoAcumulado < 0 ? "#FCA5A5" : "#fff", fontFamily: tokens.fontMono }}>
                  {w.esArqueo && !w.isMonth && <span title={`Día con Arqueo de Apertura. Ajuste automático previo a pagos: $ ${fmt(w.ajuste)}`} style={{ color: tokens.gold, marginRight: 6 }}>★</span>}
                  {fmt(w.saldoAcumulado)}
                </td>
              ))}
              <td style={{ padding: "18px 14px", textAlign: "right", fontWeight: 800, background: "#0B1120", color: totalesPeriodo.saldoFinal < 0 ? "#FCA5A5" : "#86EFAC", fontFamily: tokens.fontMono }}>
                {fmt(totalesPeriodo.saldoFinal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TotalRow({ label, data, totalPeriodoVal, field, color, fmt }) {
  return (
    <tr className="flujo-row" style={{ borderBottom: `2px solid ${colorLineaFuerte}` }}>
      <td className="sticky-col" style={{ padding: "12px 14px", fontWeight: 700, color: tokens.text, background: colorTotalBg }}>{label}</td>
      {data.map((w, i) => (
        <td key={i} style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700, color, background: colorTotalBg, fontFamily: tokens.fontMono }}>{fmt(w[field])}</td>
      ))}
      <td style={{ padding: "12px 14px", textAlign: "right", fontWeight: 800, color, background: "#DDE4EC", fontFamily: tokens.fontMono }}>{fmt(totalPeriodoVal)}</td>
    </tr>
  );
}
