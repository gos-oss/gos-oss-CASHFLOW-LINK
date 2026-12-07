import { BASE_INCOME, BASE_EXPENSE, slugify } from "./categories";
import { parsearNumeroExcel } from "./ImportadorMatrizExcel";
import { clearCachedAccessToken } from "./googleSheetsAuth";
import {
  CASHFLOW_90D_DEFAULT_TC,
  DIAS_90D,
  buildDefault90DData,
  buildDias90DFromDates,
} from "./cashflow90dData";

const SHEETS_API_BASE = "https://sheets.googleapis.com/v4/spreadsheets";

export const DEFAULT_SHEET_CONFIG = {
  spreadsheetId: "",
  spreadsheetTitle: "",
  sheetName: "",
  sheetId: null,
  sheetFormat: "auto", // "auto" | "matriz" | "tabular"
  dateRow: 1,
  conceptCol: 0,
  sectionFilter: "CASH LINK", // "ALL" | section name
  headerRow: 1,
  saldoInicialCell: "",
  autoSyncOnLoad: true,
  lastSyncAt: null,
  mapping: {
    fecha: -1,
    tipo: -1,
    concepto: -1,
    montoArs: -1,
    montoUsd: -1,
    montoIngreso: -1,
    montoEgreso: -1,
    moneda: -1,
    estado: -1,
    nota: -1,
  },
};

export function extractSpreadsheetLinkInfo(input) {
  const raw = String(input || "").trim();
  if (!raw) return { id: "", gid: null, error: "" };

  const gidMatch = raw.match(/[?&#]gid=(\d+)/i);
  const gid = gidMatch && gidMatch[1] !== undefined ? Number(gidMatch[1]) : null;

  if (/\/spreadsheets\/(?:u\/\d+\/)?d\/e\/2PACX-/i.test(raw)) {
    return {
      id: "",
      gid: null,
      error:
        "Ese enlace es de 'Publicar en la web' (/d/e/2PACX-...). Copia la URL normal del navegador mientras editas la planilla (/spreadsheets/d/ID/edit).",
    };
  }

  const sheetMatch = raw.match(/\/spreadsheets\/(?:u\/\d+\/)?d\/([a-zA-Z0-9-_]+)/);
  if (sheetMatch && sheetMatch[1]) return { id: sheetMatch[1], gid, error: "" };

  const driveMatch = raw.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
  if (driveMatch && driveMatch[1]) return { id: driveMatch[1], gid, error: "" };

  const queryMatch = raw.match(/[?&]id=([a-zA-Z0-9-_]{15,})/);
  if (queryMatch && queryMatch[1]) return { id: queryMatch[1], gid, error: "" };

  const idMatch = raw.match(/^[a-zA-Z0-9-_]{15,}$/);
  if (idMatch) return { id: raw, gid, error: "" };

  return {
    id: "",
    gid: null,
    error: "Pega la URL completa de Google Sheets (https://docs.google.com/spreadsheets/d/...) o su ID.",
  };
}

export function extractSpreadsheetId(input) {
  return extractSpreadsheetLinkInfo(input).id;
}

export function columnIndexToLetter(index) {
  let idx = Number(index);
  if (isNaN(idx) || idx < 0) return "A";
  let letter = "";
  while (idx >= 0) {
    letter = String.fromCharCode((idx % 26) + 65) + letter;
    idx = Math.floor(idx / 26) - 1;
  }
  return letter;
}

export function quoteSheetName(name) {
  const safe = String(name || "Hoja 1").replace(/'/g, "''");
  return `'${safe}'`;
}

async function sheetsFetch(accessToken, url, options = {}) {
  if (!accessToken) {
    const err = new Error("Se requiere iniciar sesión con Google para acceder a Google Sheets.");
    err.code = "NO_TOKEN";
    throw err;
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    clearCachedAccessToken();
    const err = new Error("Tu sesión de Google expiró. Vuelve a iniciar sesión para continuar.");
    err.code = "AUTH_EXPIRED";
    throw err;
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg = json?.error?.message || `Error HTTP ${res.status} en Google Sheets API`;
    let msg = rawMsg;
    if (res.status === 403) {
      msg = `Permiso denegado en Google Sheets (${rawMsg}). Verifica que estés conectado con la cuenta de Google que tiene acceso a esa planilla.`;
    } else if (res.status === 404) {
      msg = "No se encontró la planilla o pestaña. Verifica que la URL o el ID del Google Sheet sean correctos.";
    } else if (res.status === 400 && /not supported for this document/i.test(rawMsg)) {
      msg = "Este archivo está guardado como .xlsx en Drive y no es un Google Sheet nativo. Ábrelo en Google Sheets y elige 'Archivo → Guardar como hoja de cálculo de Google'.";
    }
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  return json;
}

export async function fetchSpreadsheetMeta(accessToken, spreadsheetId) {
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}?fields=properties.title,sheets.properties(sheetId,title,index,gridProperties)`;
  const data = await sheetsFetch(accessToken, url);
  return {
    spreadsheetId,
    title: data?.properties?.title || "Planilla Google Sheets",
    sheets: (data?.sheets || []).map((s) => ({
      sheetId: s.properties?.sheetId,
      title: s.properties?.title || "Hoja",
      index: s.properties?.index ?? 0,
      rowCount: s.properties?.gridProperties?.rowCount ?? 1000,
      columnCount: s.properties?.gridProperties?.columnCount ?? 26,
    })),
  };
}

export async function fetchSheetRawRows(accessToken, spreadsheetId, sheetName, gridProps = null) {
  const buildBoundedRange = (colCount, rowCount) => {
    const safeCols = Math.min(Math.max(1, Number(colCount) || 26), 702);
    const safeRows = Math.min(Math.max(1, Number(rowCount) || 2000), 10000);
    return `${quoteSheetName(sheetName)}!A1:${columnIndexToLetter(safeCols - 1)}${safeRows}`;
  };

  const fetchRange = async (range) => {
    const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(
      range
    )}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`;
    const data = await sheetsFetch(accessToken, url);
    return Array.isArray(data?.values) ? data.values : [];
  };

  if (gridProps && typeof gridProps === "object" && gridProps.columnCount && gridProps.rowCount) {
    return fetchRange(buildBoundedRange(gridProps.columnCount, gridProps.rowCount));
  }

  // Sin límites conocidos, consultar la pestaña completa o ajustar según metadata real si falla el rango
  try {
    return await fetchRange(quoteSheetName(sheetName));
  } catch (err) {
    if (err?.status === 400 || /unable to parse range/i.test(err?.message || "")) {
      const meta = await fetchSpreadsheetMeta(accessToken, spreadsheetId);
      const tab = meta.sheets.find((s) => s.title === sheetName);
      if (tab) {
        return fetchRange(buildBoundedRange(tab.columnCount, tab.rowCount));
      }
    }
    throw err;
  }
}

export async function fetchSingleCellValue(accessToken, spreadsheetId, sheetName, cellRef) {
  const cleanRef = String(cellRef || "").trim();
  if (!cleanRef) return null;
  const fullRange = cleanRef.includes("!") ? cleanRef : `${quoteSheetName(sheetName)}!${cleanRef}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(
    fullRange
  )}?valueRenderOption=UNFORMATTED_VALUE`;
  const data = await sheetsFetch(accessToken, url);
  const val = data?.values?.[0]?.[0];
  if (val === undefined || val === null || val === "") return null;
  return parsearNumeroExcel(val);
}

const MESES_LARGO = {
  ene: "01", feb: "02", mar: "03", abr: "04", may: "05", jun: "06",
  jul: "07", ago: "08", sep: "09", set: "09", oct: "10", nov: "11", dic: "12",
  enero: "01", febrero: "02", marzo: "03", abril: "04", mayo: "05", junio: "06",
  julio: "07", agosto: "08", septiembre: "09", setiembre: "09", octubre: "10", noviembre: "11", diciembre: "12",
  jan: "01", apr: "04", aug: "08", dec: "12",
};

export function parseSheetDate(rawVal) {
  if (rawVal === null || rawVal === undefined || rawVal === "") return null;

  // Número serial de Google Sheets / Excel (base 1899-12-30)
  if (typeof rawVal === "number" && rawVal > 20000 && rawVal < 80000) {
    const baseMs = Date.UTC(1899, 11, 30);
    const dt = new Date(baseMs + Math.round(rawVal) * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const s = String(rawVal).trim();
  if (!s) return null;

  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }
  }

  const dmyMatch = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (dmyMatch) {
    const d = Number(dmyMatch[1]);
    const m = Number(dmyMatch[2]);
    let y = Number(dmyMatch[3]);
    if (y < 100) y += 2000;
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }
  }

  const txtMatch = s.toLowerCase().match(/^(\d{1,2})[-/\s]+([a-záéíóú]+)(?:[-/\s]+(\d{2,4}))?$/i);
  if (txtMatch) {
    const d = Number(txtMatch[1]);
    const mon = MESES_LARGO[txtMatch[2].normalize("NFD").replace(/[\u0300-\u036f]/g, "")];
    let y = txtMatch[3] ? Number(txtMatch[3]) : new Date().getFullYear();
    if (y < 100) y += 2000;
    if (mon && d >= 1 && d <= 31) {
      return `${y}-${mon}-${String(d).padStart(2, "0")}`;
    }
  }

  return null;
}

export function formatIsoToSheetDate(isoStr) {
  if (!isoStr || !String(isoStr).includes("-")) return isoStr || "";
  const [y, m, d] = String(isoStr).split("-");
  return `${d}/${m}/${y}`;
}

function normalizeHeader(h) {
  return String(h || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function normalizeCompact(h) {
  return normalizeHeader(h).replace(/[^a-z0-9]/g, "");
}

// ============================================================================
// DETECCIÓN AUTOMÁTICA DE ESTRUCTURA (MATRIZ HORIZONTAL VS TABLA DE MOVIMIENTOS)
// ============================================================================
export function detectSheetStructure(rows = []) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { format: "tabular", dateRow: 1, conceptCol: 0, headerRow: 1, dateCount: 0 };
  }

  let bestDateRow = -1;
  let bestDates = [];

  for (let r = 0; r < Math.min(rows.length, 25); r++) {
    const row = rows[r] || [];
    const datesInRow = [];
    for (let c = 0; c < row.length; c++) {
      const f = parseSheetDate(row[c]);
      if (f) {
        datesInRow.push({ colIndex: c, colLetter: columnIndexToLetter(c), fecha: f });
      }
    }
    if (datesInRow.length > bestDates.length && datesInRow.length >= 2) {
      bestDateRow = r + 1; // 1-based
      bestDates = datesInRow;
    }
  }

  if (bestDateRow !== -1 && bestDates.length >= 2) {
    return {
      format: "matriz",
      dateRow: bestDateRow,
      conceptCol: 0,
      headerRow: bestDateRow,
      dateCount: bestDates.length,
    };
  }

  // Si no es matriz horizontal, buscar fila de cabecera tabular con más columnas de texto
  let bestHeaderRow = 1;
  let bestCols = 0;
  for (let r = 0; r < Math.min(rows.length, 20); r++) {
    const row = rows[r] || [];
    const nonEmpty = row.filter((v) => v !== null && v !== undefined && String(v).trim() !== "").length;
    if (nonEmpty > bestCols) {
      bestCols = nonEmpty;
      bestHeaderRow = r + 1;
    }
  }

  return {
    format: "tabular",
    dateRow: 1,
    conceptCol: 0,
    headerRow: bestHeaderRow,
    dateCount: 0,
  };
}

export function detectColumnMapping(headers = []) {
  const norm = headers.map(normalizeHeader);
  const findCol = (patterns, exclude = []) =>
    norm.findIndex(
      (h) => h && patterns.some((p) => h.includes(p)) && !exclude.some((ex) => h.includes(ex))
    );

  const fecha = findCol(["fecha", "date", "dia", "vencimiento", "f.mov"]);
  const tipo = findCol(["tipo", "flujo", "naturaleza", "ing/eg", "i/e", "clase", "operacion"]);
  const concepto = findCol(["concepto", "rubro", "categoria", "detalle", "descripcion", "item", "cuenta"]);
  const montoUsd = findCol(["usd", "u$d", "u$s", "dolar", "dolares"]);
  const moneda = findCol(["moneda", "divisa", "currency"]);
  const montoIngreso = findCol(["ingreso", "ingresos", "entrada", "credito", "haber", "cobro"], ["tipo"]);
  const montoEgreso = findCol(["egreso", "egresos", "salida", "debito", "debe", "pago", "gasto"], ["tipo"]);
  const montoArs = findCol(
    ["ars", "pesos", "monto", "importe", "valor", "$", "total"],
    ["usd", "u$d", "u$s", "dolar", "acum", "saldo", "ingreso", "egreso"]
  );
  const estado = findCol(["estado", "status", "situacion", "pagado", "confirmado"]);
  const nota = findCol(["nota", "obs", "observacion", "comentario", "comprobante", "referencia", "banco"]);

  return {
    fecha,
    tipo,
    concepto,
    montoArs,
    montoUsd,
    montoIngreso,
    montoEgreso,
    moneda,
    estado,
    nota,
  };
}

const CONCEPT_SYNONYMS = [
  { key: "cuposNeuquen", tipo: "ingreso", tokens: ["cupo neuquen", "cupos neuquen", "neuquen"] },
  { key: "cuposBoulevard", tipo: "ingreso", tokens: ["cupo boulevard", "cupos boulevard", "boulevard"] },
  { key: "cupoDuo", tipo: "ingreso", tokens: ["cupo duo", "cupo + duo", "mas duo"] },
  { key: "cupos300", tipo: "ingreso", tokens: ["cupo 300", "cupos #300", "300"] },
  { key: "cobranzasCuotas", tipo: "ingreso", tokens: ["cobranza", "cuotas", "clientes", "cc clientes"] },
  { key: "posiblesVentas", tipo: "ingreso", tokens: ["posibles ventas", "venta", "ventas"] },
  { key: "otrosIngresos", tipo: "ingreso", tokens: ["otros ingresos", "ingreso vario"] },
  { key: "socios", tipo: "egreso", tokens: ["socios", "socio"] },
  { key: "chequesEmitidos", tipo: "egreso", tokens: ["cheque", "cheques", "echeq"] },
  { key: "prestamos", tipo: "egreso", tokens: ["prestamo", "prestamos", "banco"] },
  { key: "sueldosOficina", tipo: "egreso", tokens: ["sueldos oficina", "sueldos", "azlepi"] },
  { key: "cargasSociales", tipo: "egreso", tokens: ["cargas sociales", "f931", "afip sueldos"] },
  { key: "quincenaObra", tipo: "egreso", tokens: ["quincena", "obra", "jornal"] },
  { key: "planesImpuestos", tipo: "egreso", tokens: ["impuesto", "impuestos", "planes de pago", "afip", "arca", "iibb"] },
  { key: "tarjetas", tipo: "egreso", tokens: ["tarjeta", "tarjetas", "visa", "amex", "master"] },
  { key: "externos", tipo: "egreso", tokens: ["externo", "externos", "honorario"] },
  { key: "seguros", tipo: "egreso", tokens: ["seguro", "seguros", "poliza"] },
  { key: "mensuales", tipo: "egreso", tokens: ["mensual", "mensuales", "alquiler", "servicio"] },
  { key: "rentaAnticipada", tipo: "egreso", tokens: ["renta anticipada", "renta"] },
  { key: "bajaClientes", tipo: "egreso", tokens: ["baja cliente", "baja"] },
  { key: "terrenoNeuquen", tipo: "egreso", tokens: ["terreno neuquen", "terreno"] },
  { key: "colonia", tipo: "egreso", tokens: ["colonia"] },
  { key: "pagosDia", tipo: "egreso", tokens: ["pagos del dia", "pago del dia", "caja chica"] },
  { key: "rrhh", tipo: "egreso", tokens: ["rrhh", "recursos humanos"] },
  { key: "mkt", tipo: "egreso", tokens: ["mkt", "marketing", "publicidad"] },
  { key: "tdys", tipo: "egreso", tokens: ["tdys", "et"] },
  { key: "cx", tipo: "egreso", tokens: ["cx", "experiencia"] },
  { key: "postVenta", tipo: "egreso", tokens: ["post venta", "postventa"] },
  { key: "contratistas", tipo: "egreso", tokens: ["contratista", "contratistas", "certificado"] },
  { key: "proveedores", tipo: "egreso", tokens: ["proveedor", "proveedores", "material"] },
  { key: "otros", tipo: "egreso", tokens: ["otros egresos", "otros", "varios"] },
];

export function matchConceptKey(rawConcept, tipo, extraIncomeCats = [], extraExpenseCats = []) {
  const clean = normalizeHeader(rawConcept);
  if (!clean) {
    return tipo === "ingreso" ? "otrosIngresos" : "otros";
  }

  const catalog =
    tipo === "ingreso"
      ? [...BASE_INCOME, ...extraIncomeCats]
      : [...BASE_EXPENSE, ...extraExpenseCats];

  const exact = catalog.find(
    (c) => normalizeHeader(c.label) === clean || normalizeHeader(c.key) === clean
  );
  if (exact) return exact.key;

  const syn = CONCEPT_SYNONYMS.find(
    (s) => s.tipo === tipo && s.tokens.some((tok) => clean.includes(tok))
  );
  if (syn) return syn.key;

  const partial = catalog.find(
    (c) =>
      normalizeHeader(c.label).includes(clean) ||
      (clean.length >= 4 && clean.includes(normalizeHeader(c.label)))
  );
  if (partial) return partial.key;

  return "custom_" + slugify(rawConcept);
}

export function normalizeTipo(rawTipo, fallbackSignedAmount = 0) {
  const t = normalizeHeader(rawTipo);
  if (t) {
    if (
      t.includes("ing") ||
      t.includes("cobr") ||
      t.includes("entra") ||
      t.includes("venta") ||
      t.includes("credit") ||
      t === "+" ||
      t === "i"
    ) {
      return "ingreso";
    }
    if (
      t.includes("egr") ||
      t.includes("pag") ||
      t.includes("gast") ||
      t.includes("salid") ||
      t.includes("debit") ||
      t === "-" ||
      t === "e"
    ) {
      return "egreso";
    }
  }
  if (fallbackSignedAmount < 0) return "egreso";
  if (fallbackSignedAmount > 0) return "ingreso";
  return "egreso";
}

export function normalizeEstado(rawEstado, fechaIso, todayIso) {
  const e = normalizeHeader(rawEstado);
  if (e) {
    if (
      e.includes("ejec") ||
      e.includes("real") ||
      e.includes("pag") ||
      e.includes("cobr") ||
      e.includes("conf") ||
      e === "ok" ||
      e === "si"
    ) {
      return "real";
    }
    if (e.includes("proy") || e.includes("pend") || e.includes("est")) {
      return "proyectado";
    }
  }
  return fechaIso && todayIso && fechaIso <= todayIso ? "real" : "proyectado";
}

export function hasValidAmountMapping(mapping = {}) {
  return (
    mapping.montoArs >= 0 ||
    mapping.montoUsd >= 0 ||
    mapping.montoIngreso >= 0 ||
    mapping.montoEgreso >= 0
  );
}

// ============================================================================
// PARSER MATRICIAL HORIZONTAL (FECHAS EN COLUMNAS, CONCEPTOS EN FILAS, MULTI-BLOQUE)
// ============================================================================
export function parseMatrixSheetMovements(
  rows,
  options = {},
  extraIncomeCats = [],
  extraExpenseCats = []
) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      format: "matriz",
      dateColumns: [],
      sections: [],
      conceptRows: [],
      movements: [],
      skipped: [],
      saldoInicialVal: null,
      detectedTC: null,
      fechaCorte: null,
    };
  }

  const autoStruct = detectSheetStructure(rows);
  const dateRowIdx = Math.max(0, Number(options.dateRow || autoStruct.dateRow || 1) - 1);
  const conceptColIdx = Math.max(0, Number(options.conceptCol || 0));
  const sectionFilter = options.sectionFilter || "ALL";

  const todayIso = (() => {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Argentina/Buenos_Aires",
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  })();

  // Extraer metadata superior: Tipo de Cambio y Fecha de Corte
  let detectedTC = null;
  let fechaCorte = null;
  for (let r = 0; r < Math.min(dateRowIdx, 10); r++) {
    const row = rows[r] || [];
    for (let c = 0; c < row.length; c++) {
      const cellTxt = normalizeHeader(row[c]);
      if (cellTxt.includes("tipo de cambio") || cellTxt === "tc") {
        const nextNum = parsearNumeroExcel(row[c + 1]);
        if (nextNum > 100 && nextNum < 100000) detectedTC = nextNum;
      }
      if (cellTxt.includes("fecha de corte")) {
        const fc = parseSheetDate(row[c + 1]);
        if (fc) fechaCorte = fc;
      }
    }
  }

  // Extraer columnas con fechas válidas de la fila dateRowIdx (ignora columnas "Total Mes" / "TOTAL 90D" / "Fecha Corte")
  const headerDateRow = rows[dateRowIdx] || [];
  const dateColumns = [];
  for (let c = conceptColIdx + 1; c < headerDateRow.length; c++) {
    const fecha = parseSheetDate(headerDateRow[c]);
    if (fecha) {
      dateColumns.push({
        colIndex: c,
        colLetter: columnIndexToLetter(c),
        fecha,
      });
    }
  }

  if (dateColumns.length === 0) {
    return {
      format: "matriz",
      dateColumns: [],
      sections: [],
      conceptRows: [],
      movements: [],
      skipped: [{ rowNumber: dateRowIdx + 1, reason: "No se encontraron columnas con fechas en la fila indicada." }],
      saldoInicialVal: null,
      detectedTC,
      fechaCorte,
    };
  }

  const firstDateColIdx = dateColumns[0].colIndex;
  const sectionsMap = new Map();
  const conceptRows = [];
  const movements = [];

  let currentSection = "PRINCIPAL";
  let currentTipo = "ingreso";
  let inConsolidado = false;

  const ensureSection = (secName) => {
    if (!sectionsMap.has(secName)) {
      sectionsMap.set(secName, {
        name: secName,
        saldoInicial: null,
        saldoInicialByDate: {},
        conceptCount: 0,
      });
    }
    return sectionsMap.get(secName);
  };

  const KNOWN_CONCEPT_COMPACT = new Set([
    "mkt", "rrhh", "cx", "tdyset", "tdys", "otros", "socios", "prestamos",
    "tarjetas", "externos", "seguros", "mensuales", "colonia", "ventas",
    "contratistas", "proveedores", "postventa", "bajaclientes", "chequesemitidos",
    "sueldosoficina", "cargassociales", "quincenaobra", "planesdepagoimpuestos",
    "rentaanticipada", "pagosdeldia", "ingresossigma", "posiblesventas",
    "cobranzascuotas", "pagoscupos", "cuposlink",
  ]);

  for (let r = dateRowIdx + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    const rowNumber = r + 1;
    const rawLabel = String(row[conceptColIdx] ?? "").trim();
    if (!rawLabel) continue;

    const compact = normalizeCompact(rawLabel);
    const norm = normalizeHeader(rawLabel);

    // Ignorar fila de cabecera "CONCEPTO" si está debajo de la fila de fechas
    if (compact === "concepto" || compact === "fechas") continue;

    // Detectar bloque CONSOLIDADO al pie para NO duplicar sumas de secciones anteriores
    if (norm.startsWith("consolidado")) {
      inConsolidado = true;
      continue;
    }
    if (inConsolidado) continue;

    // Detectar cambio de bloque/empresa (ej: "CASH LINK", "CASH SOCIOS", "CASH BOULEVARD", "CASH NEUQUEN", "#300 T3-T4")
    const hasNumericValues = dateColumns.some((dc) => {
      const val = row[dc.colIndex];
      return val !== null && val !== undefined && String(val).trim() !== "";
    });
    const isSubheaderEgreso = compact === "egresos" || compact === "egreso";
    const isSubheaderIngreso = compact === "ingresos" || compact === "ingreso";
    const isKnownSectionLabel =
      !KNOWN_CONCEPT_COMPACT.has(compact) &&
      (norm.startsWith("cash ") ||
        norm === "boulevard" ||
        norm === "neuquen" ||
        norm.startsWith("#300") ||
        norm.startsWith("300 t3") ||
        norm.startsWith("grupo link") ||
        norm.startsWith("proyecto "));

    if (
      !hasNumericValues &&
      !isSubheaderEgreso &&
      !isSubheaderIngreso &&
      isKnownSectionLabel
    ) {
      currentSection = rawLabel.trim();
      currentTipo = "ingreso";
      ensureSection(currentSection);
      continue;
    }

    if (isSubheaderIngreso) {
      currentTipo = "ingreso";
      continue;
    }
    if (isSubheaderEgreso) {
      currentTipo = "egreso";
      continue;
    }

    // Filas calculadas / subtotales a omitir
    if (compact.includes("totalingreso")) {
      currentTipo = "egreso";
      continue;
    }
    if (
      compact.includes("totalegreso") ||
      compact.includes("posiciondiaria") ||
      compact.includes("posiciondeldia") ||
      compact.includes("saldoacumulado") ||
      compact === "total"
    ) {
      continue;
    }

    // Saldo Inicial del bloque (primera columna y por fecha para detectar arqueos intermedios)
    if (compact.includes("saldoinicial")) {
      const secObj = ensureSection(currentSection);
      const firstDaySaldo = parsearNumeroExcel(row[firstDateColIdx]);
      const cutoffColSaldo = firstDateColIdx > 1 ? parsearNumeroExcel(row[1]) : 0;
      secObj.saldoInicial = firstDaySaldo !== 0 ? firstDaySaldo : cutoffColSaldo;
      dateColumns.forEach((dc) => {
        const rawCell = row[dc.colIndex];
        if (rawCell !== null && rawCell !== undefined && String(rawCell).trim() !== "") {
          const parsedNum = parsearNumeroExcel(rawCell);
          if (!isNaN(parsedNum)) {
            secObj.saldoInicialByDate[dc.fecha] = parsedNum;
          }
        }
      });
      continue;
    }

    const secObj = ensureSection(currentSection);
    secObj.conceptCount++;

    const filterMatches =
      sectionFilter === "ALL" ||
      normalizeCompact(sectionFilter) === normalizeCompact(currentSection);

    if (!filterMatches) continue;

    const conceptoKey = matchConceptKey(rawLabel, currentTipo, extraIncomeCats, extraExpenseCats);
    conceptRows.push({
      rowNumber,
      sectionName: currentSection,
      tipo: currentTipo,
      conceptoRaw: rawLabel,
      conceptoKey,
    });

    for (const dc of dateColumns) {
      const rawCell = row[dc.colIndex];
      if (rawCell === null || rawCell === undefined || rawCell === "") continue;
      const num = parsearNumeroExcel(rawCell);
      if (isNaN(num) || num === 0) continue;

      const estado = dc.fecha <= todayIso ? "real" : "proyectado";
      movements.push({
        id: `gs_cell_${rowNumber}_${dc.colIndex}`,
        sheetFormat: "matriz",
        rowNumber,
        colIndex: dc.colIndex,
        colLetter: dc.colLetter,
        cellA1: `${dc.colLetter}${rowNumber}`,
        sectionName: currentSection,
        fecha: dc.fecha,
        tipo: currentTipo,
        conceptoRaw: rawLabel,
        conceptoKey,
        montoArs: Math.abs(num),
        montoUsd: 0,
        estado,
        nota: currentSection !== "PRINCIPAL" ? currentSection : "",
      });
    }
  }

  const sections = Array.from(sectionsMap.values()).filter((s) => s.conceptCount > 0 || s.saldoInicial !== null);

  // Calcular Saldo Inicial del filtro activo
  let saldoInicialVal = null;
  const matchingSections = sections.filter(
    (s) => sectionFilter === "ALL" || normalizeCompact(s.name) === normalizeCompact(sectionFilter)
  );
  if (matchingSections.some((s) => s.saldoInicial !== null)) {
    saldoInicialVal = matchingSections.reduce((acc, s) => acc + Number(s.saldoInicial || 0), 0);
  }

  return {
    format: "matriz",
    dateColumns,
    sections,
    conceptRows,
    movements,
    skipped: [],
    saldoInicialVal,
    detectedTC,
    fechaCorte,
  };
}

// ============================================================================
// PARSER TABULAR (1 FILA = 1 MOVIMIENTO)
// ============================================================================
export function parseSheetMovements(
  rows,
  mapping,
  headerRow = 1,
  extraIncomeCats = [],
  extraExpenseCats = []
) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { format: "tabular", headers: [], movements: [], skipped: [] };
  }

  const hdrIdx = Math.max(0, Number(headerRow || 1) - 1);
  const headers = (rows[hdrIdx] || []).map((v) => String(v ?? "").trim());
  const movements = [];
  const skipped = [];

  const todayIso = (() => {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Argentina/Buenos_Aires",
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  })();

  for (let i = hdrIdx + 1; i < rows.length; i++) {
    const row = rows[i] || [];
    const rowNumber = i + 1;

    const hasAnyValue = row.some((c) => c !== null && c !== undefined && String(c).trim() !== "");
    if (!hasAnyValue) continue;

    const rawFecha = mapping.fecha >= 0 ? row[mapping.fecha] : null;
    const fecha = parseSheetDate(rawFecha);
    if (!fecha) {
      skipped.push({ rowNumber, reason: `Fecha inválida o vacía ("${rawFecha ?? ""}")` });
      continue;
    }

    const rawIngCol = mapping.montoIngreso >= 0 ? parsearNumeroExcel(row[mapping.montoIngreso]) : 0;
    const rawEgrCol = mapping.montoEgreso >= 0 ? parsearNumeroExcel(row[mapping.montoEgreso]) : 0;
    const rawArs = mapping.montoArs >= 0 ? parsearNumeroExcel(row[mapping.montoArs]) : 0;
    const rawUsd = mapping.montoUsd >= 0 ? parsearNumeroExcel(row[mapping.montoUsd]) : 0;
    const rawMoneda = mapping.moneda >= 0 ? normalizeHeader(row[mapping.moneda]) : "";

    let montoArs = rawArs;
    let montoUsd = rawUsd;
    let tipoFromSplitCols = null;

    if (mapping.montoIngreso >= 0 || mapping.montoEgreso >= 0) {
      if (Math.abs(rawIngCol) > 0) {
        tipoFromSplitCols = "ingreso";
        if (montoArs === 0 && montoUsd === 0) montoArs = Math.abs(rawIngCol);
      } else if (Math.abs(rawEgrCol) > 0) {
        tipoFromSplitCols = "egreso";
        if (montoArs === 0 && montoUsd === 0) montoArs = Math.abs(rawEgrCol);
      }
    }

    if (mapping.moneda >= 0 && mapping.montoUsd < 0 && rawMoneda) {
      if (rawMoneda.includes("usd") || rawMoneda.includes("u$d") || rawMoneda.includes("dolar")) {
        montoUsd = montoArs;
        montoArs = 0;
      }
    }

    if (montoArs === 0 && montoUsd === 0) {
      skipped.push({ rowNumber, reason: "Importe en $0 y U$D 0" });
      continue;
    }

    const rawTipo = mapping.tipo >= 0 ? row[mapping.tipo] : "";
    const signedHint = montoArs !== 0 ? montoArs : montoUsd;
    const tipo = tipoFromSplitCols || normalizeTipo(rawTipo, signedHint);

    montoArs = Math.abs(montoArs);
    montoUsd = Math.abs(montoUsd);

    const conceptoRaw =
      mapping.concepto >= 0 ? String(row[mapping.concepto] ?? "").trim() : "";
    const conceptoKey = matchConceptKey(conceptoRaw, tipo, extraIncomeCats, extraExpenseCats);
    const rawEstado = mapping.estado >= 0 ? row[mapping.estado] : "";
    const estado = normalizeEstado(rawEstado, fecha, todayIso);
    const nota = mapping.nota >= 0 ? String(row[mapping.nota] ?? "").trim() : "";

    movements.push({
      id: `gs_row_${rowNumber}`,
      sheetFormat: "tabular",
      rowNumber,
      fecha,
      tipo,
      conceptoRaw: conceptoRaw || conceptoKey.replace(/^custom_/, ""),
      conceptoKey,
      montoArs,
      montoUsd,
      estado,
      nota,
    });
  }

  return { format: "tabular", headers, movements, skipped };
}

// ============================================================================
// PARSER UNIFICADO SEGÚN CONFIGURACIÓN O AUTO-DETECCIÓN
// ============================================================================
export function parseSheetAuto(rows, config = {}, extraIncomeCats = [], extraExpenseCats = []) {
  const auto = detectSheetStructure(rows);
  const chosenFormat =
    config.sheetFormat && config.sheetFormat !== "auto" ? config.sheetFormat : auto.format;

  if (chosenFormat === "matriz") {
    return parseMatrixSheetMovements(
      rows,
      {
        dateRow: config.dateRow || auto.dateRow,
        conceptCol: config.conceptCol ?? 0,
        sectionFilter: config.sectionFilter || "ALL",
      },
      extraIncomeCats,
      extraExpenseCats
    );
  }

  return parseSheetMovements(
    rows,
    config.mapping || DEFAULT_SHEET_CONFIG.mapping,
    config.headerRow || auto.headerRow,
    extraIncomeCats,
    extraExpenseCats
  );
}

export function aggregateSheetMovementsToWeeks(movements = [], dateColumns = []) {
  const byDate = {};
  let totalIngresosArs = 0;
  let totalEgresosArs = 0;
  let totalIngresosUsd = 0;
  let totalEgresosUsd = 0;

  // En modo matriz, preservar también los días sin movimientos (ej: días futuros con $0)
  (dateColumns || []).forEach((dc) => {
    if (dc?.fecha && !byDate[dc.fecha]) {
      byDate[dc.fecha] = {
        id: dc.fecha,
        week_start: dc.fecha,
        status: "proyectado",
        income: {},
        expense: {},
        notesObj: {},
      };
    }
  });

  movements.forEach((mov) => {
    const f = mov.fecha;
    if (!f) return;
    if (!byDate[f]) {
      byDate[f] = {
        id: f,
        week_start: f,
        status: mov.estado === "real" ? "real" : "proyectado",
        income: {},
        expense: {},
        notesObj: {},
      };
    }

    const day = byDate[f];
    if (mov.estado === "real") {
      day.status = "real";
    }

    const field = mov.tipo === "ingreso" ? "income" : "expense";
    const key = mov.conceptoKey;
    const prev = day[field][key] || { ars: 0, usd: 0 };
    day[field][key] = {
      ars: Number(prev.ars || 0) + Number(mov.montoArs || 0),
      usd: Number(prev.usd || 0) + Number(mov.montoUsd || 0),
    };

    if (mov.nota && mov.nota !== "CASH LINK" && mov.nota !== "CASH SOCIOS") {
      const noteKey = `${mov.tipo}_${key}`;
      day.notesObj[noteKey] = day.notesObj[noteKey]
        ? `${day.notesObj[noteKey]} | ${mov.nota}`
        : mov.nota;
    }

    if (mov.tipo === "ingreso") {
      totalIngresosArs += Number(mov.montoArs || 0);
      totalIngresosUsd += Number(mov.montoUsd || 0);
    } else {
      totalEgresosArs += Number(mov.montoArs || 0);
      totalEgresosUsd += Number(mov.montoUsd || 0);
    }
  });

  const semanasAgregadas = Object.values(byDate)
    .sort((a, b) => a.week_start.localeCompare(b.week_start))
    .map((d) => ({
      id: d.id,
      week_start: d.week_start,
      status: d.status,
      income: d.income,
      expense: d.expense,
      notes: JSON.stringify(d.notesObj || {}),
    }));

  return {
    semanasAgregadas,
    totalIngresosArs,
    totalEgresosArs,
    totalIngresosUsd,
    totalEgresosUsd,
    fechasUnicas: semanasAgregadas.length,
  };
}

export function computeSyncDiff(existingWeeks = [], incomingWeeks = [], modo = "reemplazar") {
  const existingMap = new Map(existingWeeks.map((w) => [w.week_start, w]));
  const incomingMap = new Map(incomingWeeks.map((w) => [w.week_start, w]));

  let agregadas = 0;
  let actualizadas = 0;
  let sinCambios = 0;
  let eliminadas = 0;

  incomingWeeks.forEach((inc) => {
    const prev = existingMap.get(inc.week_start);
    if (!prev) {
      agregadas++;
    } else {
      const changed =
        JSON.stringify(prev.income || {}) !== JSON.stringify(inc.income || {}) ||
        JSON.stringify(prev.expense || {}) !== JSON.stringify(inc.expense || {});
      if (changed) actualizadas++;
      else sinCambios++;
    }
  });

  if (modo === "reemplazar") {
    existingWeeks.forEach((ex) => {
      if (!incomingMap.has(ex.week_start)) eliminadas++;
    });
  }

  return { agregadas, actualizadas, sinCambios, eliminadas };
}

// ============================================================================
// ESCRITURA BIDIRECCIONAL EN GOOGLE SHEETS (CELDA DE MATRIZ O FILA TABULAR)
// ============================================================================
export async function updateMatrixCellInSheet(
  accessToken,
  spreadsheetId,
  sheetName,
  cellA1,
  numericValue
) {
  const range = `${quoteSheetName(sheetName)}!${cellA1}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(
    range
  )}?valueInputOption=USER_ENTERED`;

  return sheetsFetch(accessToken, url, {
    method: "PUT",
    body: JSON.stringify({
      range,
      values: [[Number(numericValue) || 0]],
    }),
  });
}

export function buildSheetRowValues(movement, mapping, minLength = 8) {
  const indices = Object.values(mapping || {}).filter((v) => typeof v === "number" && v >= 0);
  const maxCol = Math.max(minLength - 1, ...(indices.length ? indices : [6]));
  const row = new Array(maxCol + 1).fill("");

  if (mapping.fecha >= 0) row[mapping.fecha] = formatIsoToSheetDate(movement.fecha);
  if (mapping.tipo >= 0) row[mapping.tipo] = movement.tipo === "ingreso" ? "Ingreso" : "Egreso";
  if (mapping.concepto >= 0) row[mapping.concepto] = movement.conceptoRaw || movement.conceptoKey || "";

  if (mapping.montoIngreso >= 0 || mapping.montoEgreso >= 0) {
    const val = Number(movement.montoArs || 0) || Number(movement.montoUsd || 0);
    if (movement.tipo === "ingreso" && mapping.montoIngreso >= 0) {
      row[mapping.montoIngreso] = val;
    } else if (movement.tipo === "egreso" && mapping.montoEgreso >= 0) {
      row[mapping.montoEgreso] = val;
    }
  }

  if (mapping.moneda >= 0 && mapping.montoUsd < 0 && mapping.montoArs >= 0) {
    const usaUsd = Number(movement.montoUsd || 0) > 0 && Number(movement.montoArs || 0) === 0;
    row[mapping.moneda] = usaUsd ? "USD" : "ARS";
    row[mapping.montoArs] = usaUsd ? Number(movement.montoUsd || 0) : Number(movement.montoArs || 0);
  } else {
    if (mapping.montoArs >= 0) row[mapping.montoArs] = Number(movement.montoArs || 0);
    if (mapping.montoUsd >= 0) row[mapping.montoUsd] = Number(movement.montoUsd || 0);
  }

  if (mapping.estado >= 0) {
    row[mapping.estado] = movement.estado === "real" || movement.estado === "ejecutado"
      ? "Ejecutado"
      : "Proyectado";
  }
  if (mapping.nota >= 0) row[mapping.nota] = movement.nota || "";

  return row;
}

export async function appendMovementRowToSheet(
  accessToken,
  spreadsheetId,
  sheetName,
  mapping,
  movement
) {
  const values = [buildSheetRowValues(movement, mapping)];
  const endCol = columnIndexToLetter(values[0].length - 1);
  const range = `${quoteSheetName(sheetName)}!A:${endCol}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(
    range
  )}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  return sheetsFetch(accessToken, url, {
    method: "POST",
    body: JSON.stringify({ values }),
  });
}

export async function updateMovementRowInSheet(
  accessToken,
  spreadsheetId,
  sheetName,
  mapping,
  rowNumber,
  movement
) {
  const values = [buildSheetRowValues(movement, mapping)];
  const endCol = columnIndexToLetter(values[0].length - 1);
  const range = `${quoteSheetName(sheetName)}!A${rowNumber}:${endCol}${rowNumber}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(
    range
  )}?valueInputOption=USER_ENTERED`;

  return sheetsFetch(accessToken, url, {
    method: "PUT",
    body: JSON.stringify({ range, values }),
  });
}

export async function deleteMovementRowInSheet(
  accessToken,
  spreadsheetId,
  sheetId,
  rowNumber
) {
  if (sheetId === null || sheetId === undefined) {
    throw new Error("Falta el sheetId de la pestaña para eliminar la fila en Google Sheets.");
  }
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`;
  return sheetsFetch(accessToken, url, {
    method: "POST",
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: Number(sheetId),
              dimension: "ROWS",
              startIndex: Number(rowNumber) - 1,
              endIndex: Number(rowNumber),
            },
          },
        },
      ],
    }),
  });
}

// ============================================================================
// SINCRONIZACIÓN COMPLETA PANEL 90D (CASH LINK + BOULEVARD + NEUQUÉN + #300 T3-T4)
// ============================================================================
function scoreTabForEntity(entityId, title) {
  const c = normalizeCompact(title);
  if (entityId === "boulevard") {
    if (c.includes("boulevard")) return c.includes("resumen") ? 60 : 100;
    return 0;
  }
  if (entityId === "neuquen") {
    if (c.includes("neuquen")) return c.includes("resumen") ? 60 : 100;
    return 0;
  }
  if (entityId === "300_t3_t4") {
    if (c.includes("300")) return c.includes("resumen") ? 60 : 100;
    if (c.includes("t3t4") || c.includes("t3")) return 80;
    return 0;
  }
  if (entityId === "cash_link") {
    if (c.includes("cashlink") || c.includes("grupolink")) return 100;
    if (c === "link") return 90;
    if (c.includes("link") && !c.includes("proyectos")) return 75;
    return 0;
  }
  return 0;
}

function sectionMatchesEntity(entityId, sectionName, configuredFilter = "") {
  const c = normalizeCompact(sectionName);
  if (entityId === "boulevard") return c.includes("boulevard");
  if (entityId === "neuquen") return c.includes("neuquen");
  if (entityId === "300_t3_t4") return c.includes("300") || c.includes("t3t4");
  if (entityId === "cash_link") {
    if (configuredFilter && configuredFilter !== "ALL" && normalizeCompact(configuredFilter) === c) {
      return true;
    }
    return c.includes("cashlink") || c.includes("grupolink") || c === "link";
  }
  return false;
}

function extractEntitySliceFromParsed(parsed, entityId, { isDedicatedTab = false, configuredFilter = "" } = {}) {
  if (!parsed) return null;

  if (parsed.format !== "matriz") {
    // En formato tabular (1 fila = 1 movimiento), solo aplica a la entidad configurada (por defecto cash_link)
    if (entityId !== "cash_link" && !isDedicatedTab) return null;
    return {
      matched: (parsed.movements || []).length > 0,
      movements: parsed.movements || [],
      saldoInicial: parsed.saldoInicialVal ?? null,
      saldoInicialByDate: {},
      dateColumns: [],
    };
  }

  const sections = parsed.sections || [];
  const matchingSec = sections.find((s) => sectionMatchesEntity(entityId, s.name, configuredFilter));

  if (matchingSec) {
    const secKey = normalizeCompact(matchingSec.name);
    return {
      matched: true,
      movements: (parsed.movements || []).filter((m) => normalizeCompact(m.sectionName) === secKey),
      saldoInicial: matchingSec.saldoInicial,
      saldoInicialByDate: matchingSec.saldoInicialByDate || {},
      dateColumns: parsed.dateColumns || [],
    };
  }

  // Si es una pestaña dedicada al proyecto o tiene una sola sección ("PRINCIPAL"), tomar todos sus movimientos
  if (isDedicatedTab || (entityId === "cash_link" && sections.length <= 1)) {
    const primarySec = sections[0];
    return {
      matched: (parsed.movements || []).length > 0 || (primarySec && primarySec.saldoInicial !== null),
      movements: parsed.movements || [],
      saldoInicial: primarySec?.saldoInicial ?? parsed.saldoInicialVal ?? null,
      saldoInicialByDate: primarySec?.saldoInicialByDate || {},
      dateColumns: parsed.dateColumns || [],
    };
  }

  return null;
}

function findMatchingRowIndex(rows, conceptRaw, conceptKey) {
  const normRaw = normalizeCompact(conceptRaw);
  const normKey = normalizeCompact(conceptKey);
  if (!normRaw && !normKey) return -1;

  // Coincidencia exacta por id o label normalizado
  let idx = rows.findIndex(
    (r) =>
      normalizeCompact(r.id) === normRaw ||
      normalizeCompact(r.label) === normRaw ||
      (normKey && (normalizeCompact(r.id) === normKey || normalizeCompact(r.label) === normKey))
  );
  if (idx !== -1) return idx;

  // Equivalencias conocidas entre 90D y nomenclatura de categorías
  const aliasMap = {
    tdys: "tdyset",
    tdyset: "tdys",
    otrosingresos: "otros",
    otrosegresos: "otros",
    otros: "otros",
    ingresossigma: "ingresossigma",
    cobranzascuotas: "cobranzascuotas",
    posiblesventas: "posiblesventas",
    chequesemitidos: "chequesemitidos",
    planesdepagoimpuestos: "planesimpuestos",
    planesimpuestos: "planesdepagoimpuestos",
    sueldosoficina: "sueldosoficina",
    cargassocialesazlepiysigma: "cargassociales",
    cargassociales: "cargassociales",
    quincenaobra: "quincenaobra",
    rentaanticipada: "rentaanticipada",
    bajaclientes: "bajaclientes",
    pagosdeldia: "pagosdeldia",
    pagosdia: "pagosdeldia",
    postventa: "postventa",
    cuposlink: "cuposlink",
    pagoscupos: "pagoscupos",
  };
  const altRaw = aliasMap[normRaw];
  const altKey = aliasMap[normKey];
  idx = rows.findIndex((r) => {
    const rId = normalizeCompact(r.id);
    const rLbl = normalizeCompact(r.label);
    return (
      (altRaw && (rId === altRaw || rLbl === altRaw)) ||
      (altKey && (rId === altKey || rLbl === altKey))
    );
  });
  return idx;
}

function build90DEntityFromSlice(baseEntity, slice, diasList, tcUsed) {
  const ingresos = (baseEntity?.ingresos || []).map((r) => ({ id: r.id, label: r.label, valores: {} }));
  const egresos = (baseEntity?.egresos || []).map((r) => ({ id: r.id, label: r.label, valores: {} }));

  const appendOrAccumulate = (list, mov) => {
    const rawLabel = String(mov.conceptoRaw || mov.conceptoKey || "Otros").trim();
    const matchIdx = findMatchingRowIndex(list, rawLabel, mov.conceptoKey);
    const amount = Number(mov.montoArs || 0) + Number(mov.montoUsd || 0) * Number(tcUsed || CASHFLOW_90D_DEFAULT_TC);
    if (amount === 0) return;

    let targetRow;
    if (matchIdx !== -1) {
      targetRow = list[matchIdx];
    } else {
      const cleanId = slugify(rawLabel) || slugify(mov.conceptoKey) || `rubro_${list.length + 1}`;
      targetRow = { id: cleanId, label: rawLabel, valores: {} };
      list.push(targetRow);
    }
    targetRow.valores[mov.fecha] = (targetRow.valores[mov.fecha] || 0) + amount;
  };

  (slice.movements || []).forEach((mov) => {
    if (!mov.fecha) return;
    if (mov.tipo === "ingreso") appendOrAccumulate(ingresos, mov);
    else appendOrAccumulate(egresos, mov);
  });

  const saldoInicial =
    slice.saldoInicial !== null && slice.saldoInicial !== undefined && !isNaN(slice.saldoInicial)
      ? Number(slice.saldoInicial)
      : Number(baseEntity?.saldoInicial || 0);

  // Detectar ajustes explícitos de Saldo Inicial en fechas intermedias (arqueos)
  const ajustesSaldo = {};
  const byDate = slice.saldoInicialByDate || {};
  if (Object.keys(byDate).length > 1) {
    let running = saldoInicial;
    for (let i = 0; i < diasList.length; i += 1) {
      const f = diasList[i].fecha;
      if (i > 0 && Object.prototype.hasOwnProperty.call(byDate, f)) {
        const sheetOpening = Number(byDate[f]);
        if (Math.abs(sheetOpening - running) > 5) {
          ajustesSaldo[f] = sheetOpening;
          running = sheetOpening;
        }
      }
      let ingDia = 0;
      let egDia = 0;
      ingresos.forEach((r) => { ingDia += Number(r.valores?.[f] || 0); });
      egresos.forEach((r) => { egDia += Number(r.valores?.[f] || 0); });
      running = running + ingDia - egDia;
    }
  } else if (baseEntity?.ajustesSaldo && diasList.length > 0 && diasList[0].fecha === DIAS_90D[0].fecha) {
    // Si la pestaña no expone fila de Saldo Inicial día a día (ej. tabular), conservar ajustes compatibles si corresponden al mismo horizonte
    Object.entries(baseEntity.ajustesSaldo).forEach(([k, v]) => {
      if (diasList.some((d) => d.fecha === k)) ajustesSaldo[k] = v;
    });
  }

  return {
    id: baseEntity.id,
    nombre: baseEntity.nombre,
    saldoInicial,
    ajustesSaldo,
    ingresos,
    egresos,
  };
}

export async function sync90DDataFromGoogleSheet({
  accessToken,
  sheetConfig,
  current90DData,
  extraIncomeCats = [],
  extraExpenseCats = [],
}) {
  if (!sheetConfig?.spreadsheetId) {
    throw new Error("Configurá primero una planilla de Google Sheets vinculada.");
  }

  const base90D =
    current90DData && current90DData.cash_link && current90DData.boulevard && current90DData.neuquen && current90DData["300_t3_t4"]
      ? current90DData
      : buildDefault90DData();

  const meta = await fetchSpreadsheetMeta(accessToken, sheetConfig.spreadsheetId);
  const sheets = meta.sheets || [];
  if (sheets.length === 0) {
    throw new Error("La planilla de Google Sheets no contiene pestañas legibles.");
  }

  const pickBestTab = (entityId) => {
    let best = null;
    let bestScore = 0;
    sheets.forEach((t) => {
      const sc = scoreTabForEntity(entityId, t.title);
      if (sc > bestScore) {
        bestScore = sc;
        best = t;
      }
    });
    return best;
  };

  const configuredTab = sheets.find((s) => s.title === sheetConfig.sheetName) || null;
  const tabMap = {
    cash_link: pickBestTab("cash_link") || configuredTab || sheets[0],
    boulevard: pickBestTab("boulevard"),
    neuquen: pickBestTab("neuquen"),
    "300_t3_t4": pickBestTab("300_t3_t4"),
  };

  // Cargar pestañas adicionales de consolidado/resumen por si traen varios bloques en una sola hoja
  const resumenTab =
    sheets.find((t) => {
      const c = normalizeCompact(t.title);
      return c.includes("resumen") || c.includes("consolidado") || c.includes("proyeccion90d");
    }) || null;

  const tabsToFetch = new Map();
  if (configuredTab) tabsToFetch.set(configuredTab.title, configuredTab);
  if (resumenTab) tabsToFetch.set(resumenTab.title, resumenTab);
  Object.values(tabMap).forEach((t) => {
    if (t) tabsToFetch.set(t.title, t);
  });

  const parsedByTitle = new Map();
  let detectedTC = null;
  let fechaCorte = null;

  for (const [title, tabInfo] of tabsToFetch.entries()) {
    const rawRows = await fetchSheetRawRows(accessToken, sheetConfig.spreadsheetId, title, tabInfo);
    const parseOpts =
      configuredTab && title === configuredTab.title && sheetConfig.sheetFormat && sheetConfig.sheetFormat !== "auto"
        ? { ...sheetConfig, sectionFilter: "ALL" }
        : { sheetFormat: "auto", sectionFilter: "ALL" };
    const parsed = parseSheetAuto(rawRows, parseOpts, extraIncomeCats, extraExpenseCats);
    parsedByTitle.set(title, parsed);
    if (!detectedTC && parsed.detectedTC) detectedTC = Number(parsed.detectedTC);
    if (!fechaCorte && parsed.fechaCorte) fechaCorte = parsed.fechaCorte;
  }

  // Si hay celda de Saldo Inicial configurada para el sheet principal, leerla explícitamente
  let explicitLinkSaldo = null;
  if (sheetConfig.saldoInicialCell && configuredTab) {
    try {
      explicitLinkSaldo = await fetchSingleCellValue(
        accessToken,
        sheetConfig.spreadsheetId,
        configuredTab.title,
        sheetConfig.saldoInicialCell
      );
    } catch {
      explicitLinkSaldo = null;
    }
  }

  const slices = {};
  const entityIds = ["cash_link", "boulevard", "neuquen", "300_t3_t4"];
  entityIds.forEach((entityId) => {
    const dedicatedTab = tabMap[entityId];
    if (dedicatedTab && parsedByTitle.has(dedicatedTab.title)) {
      const s = extractEntitySliceFromParsed(parsedByTitle.get(dedicatedTab.title), entityId, {
        isDedicatedTab: Boolean(scoreTabForEntity(entityId, dedicatedTab.title) > 0),
        configuredFilter: entityId === "cash_link" ? sheetConfig.sectionFilter : "",
      });
      if (s && s.matched) {
        slices[entityId] = { ...s, sourceTab: dedicatedTab.title };
        return;
      }
    }
    // Buscar sección dentro de la pestaña configurada o pestaña de resumen consolidado
    const fallbackTabs = [configuredTab, resumenTab].filter(Boolean);
    for (const fb of fallbackTabs) {
      const parsed = parsedByTitle.get(fb.title);
      const s = extractEntitySliceFromParsed(parsed, entityId, {
        isDedicatedTab: false,
        configuredFilter: entityId === "cash_link" ? sheetConfig.sectionFilter : "",
      });
      if (s && s.matched) {
        slices[entityId] = { ...s, sourceTab: fb.title };
        break;
      }
    }
  });

  if (slices.cash_link && explicitLinkSaldo !== null && !isNaN(explicitLinkSaldo)) {
    slices.cash_link.saldoInicial = Number(explicitLinkSaldo);
  }

  // Construir horizonte de fechas según las columnas matriciales leídas (o preservar horizonte actual si es tabular)
  const matrixDates = new Set();
  Object.values(slices).forEach((sl) => {
    (sl.dateColumns || []).forEach((dc) => {
      if (dc?.fecha) matrixDates.add(dc.fecha);
    });
  });

  let nextDias = Array.isArray(base90D.dias) && base90D.dias.length > 0 ? base90D.dias : DIAS_90D;
  if (matrixDates.size >= 5) {
    nextDias = buildDias90DFromDates(Array.from(matrixDates));
  } else {
    const tabDates = new Set();
    Object.values(slices).forEach((sl) => {
      (sl.movements || []).forEach((m) => {
        if (m.fecha) tabDates.add(m.fecha);
      });
    });
    if (tabDates.size > 0) {
      const allInsideCurrent = Array.from(tabDates).every((f) => nextDias.some((d) => d.fecha === f));
      if (!allInsideCurrent) {
        nextDias = buildDias90DFromDates([
          ...nextDias.map((d) => d.fecha),
          ...Array.from(tabDates),
        ]);
      }
    }
  }

  const tcUsed = detectedTC || Number(base90D.tcRef || CASHFLOW_90D_DEFAULT_TC);
  const updatedEntities = [];

  const nextEntities = {};
  entityIds.forEach((entityId) => {
    if (slices[entityId]) {
      nextEntities[entityId] = build90DEntityFromSlice(base90D[entityId], slices[entityId], nextDias, tcUsed);
      updatedEntities.push(entityId);
    } else {
      nextEntities[entityId] = base90D[entityId];
    }
  });

  if (updatedEntities.length === 0) {
    throw new Error(
      `No se encontraron datos de Cash Link ni de Proyectos en las pestañas leídas (${Array.from(tabsToFetch.keys()).join(", ")}). Verificá la pestaña vinculada en Configuración.`
    );
  }

  const next90DData = {
    ...base90D,
    tcRef: tcUsed,
    fechaCorte: fechaCorte || nextDias[0]?.fecha || base90D.fechaCorte,
    dias: nextDias,
    cash_link: nextEntities.cash_link,
    boulevard: nextEntities.boulevard,
    neuquen: nextEntities.neuquen,
    "300_t3_t4": nextEntities["300_t3_t4"],
  };

  const labelMap = {
    cash_link: "Cash Link",
    boulevard: "Boulevard",
    neuquen: "Neuquén",
    "300_t3_t4": "#300 T3-T4",
  };

  return {
    next90DData,
    updatedEntities,
    detectedTC: tcUsed,
    fechaCorte: next90DData.fechaCorte,
    sourceSummary: updatedEntities.map((id) => labelMap[id] || id).join(", "),
  };
}

