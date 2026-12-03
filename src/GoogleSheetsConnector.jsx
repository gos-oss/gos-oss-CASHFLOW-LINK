import React, { useState, useEffect, useMemo, useRef } from "react";
import { tokens } from "./tokens";
import {
  DEFAULT_SHEET_CONFIG,
  extractSpreadsheetLinkInfo,
  hasValidAmountMapping,
  fetchSpreadsheetMeta,
  fetchSheetRawRows,
  fetchSingleCellValue,
  detectSheetStructure,
  detectColumnMapping,
  parseSheetAuto,
  aggregateSheetMovementsToWeeks,
  columnIndexToLetter,
} from "./googleSheetsSync";
import {
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Link2,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowUpDown,
  Search,
  Eye,
  Save,
  Loader2,
  ShieldCheck,
  Clock,
} from "lucide-react";

const cardStyle = {
  background: tokens.surface,
  borderRadius: 10,
  border: "1px solid #C2CAD4",
  padding: 22,
};

const inputStyle = {
  width: "100%",
  padding: "8px 11px",
  border: "1px solid #C2CAD4",
  borderRadius: 6,
  fontSize: 13,
  fontFamily: tokens.fontBody,
  background: "#FFFFFF",
  color: tokens.ink,
  outline: "none",
  boxSizing: "border-box",
};

function fmtNum(n) {
  return Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 });
}

function fmtDate(iso) {
  if (!iso || !String(iso).includes("-")) return iso || "";
  const [y, m, d] = String(iso).split("-");
  return `${d}/${m}/${y}`;
}

export function SignInWithGoogleButton({ onClick, disabled = false, label = "Sign in with Google" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="gsi-material-button"
      style={{
        userSelect: "none",
        appearance: "none",
        backgroundColor: "#FFFFFF",
        border: "1px solid #747775",
        borderRadius: 20,
        boxSizing: "border-box",
        color: "#1F1F1F",
        cursor: disabled ? "wait" : "pointer",
        fontFamily: "'Roboto', 'Inter', arial, sans-serif",
        fontSize: 14,
        fontWeight: 500,
        height: 40,
        letterSpacing: "0.25px",
        outline: "none",
        overflow: "hidden",
        padding: "0 16px 0 12px",
        position: "relative",
        textAlign: "center",
        transition: "background-color .218s, border-color .218s, box-shadow .218s",
        verticalAlign: "middle",
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.65 : 1,
        boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
      }}
    >
      <span
        className="gsi-material-button-content-wrapper"
        style={{
          display: "flex",
          alignItems: "center",
          flexDirection: "row",
          flexWrap: "nowrap",
          height: "100%",
          justifyContent: "center",
          position: "relative",
          width: "100%",
          gap: 10,
        }}
      >
        <span
          className="gsi-material-button-icon"
          style={{ height: 20, width: 20, minWidth: 20, display: "inline-flex" }}
        >
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            style={{ display: "block", width: "100%", height: "100%" }}
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
            <path fill="none" d="M0 0h48v48H0z" />
          </svg>
        </span>
        <span className="gsi-material-button-contents">{label}</span>
      </span>
    </button>
  );
}

// ============================================================================
// MODAL DE CONFIRMACIÓN OBLIGATORIA PARA MUTACIONES EN GOOGLE SHEETS / CASHFLOW
// ============================================================================
export function SheetConfirmModal({ dialog, onConfirm, onCancel, busy = false }) {
  if (!dialog) return null;

  const isDelete = dialog.variant === "danger";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2500,
        background: "rgba(14, 21, 36, 0.62)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 12,
          border: `1px solid ${isDelete ? "#FECACA" : "#C2CAD4"}`,
          maxWidth: 560,
          width: "100%",
          boxShadow: "0 20px 50px rgba(14, 21, 36, 0.28)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            background: isDelete ? "#FEF2F2" : tokens.ink,
            color: isDelete ? "#991B1B" : "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {isDelete ? (
              <AlertTriangle size={20} color="#DC2626" />
            ) : (
              <ShieldCheck size={20} color={tokens.gold} />
            )}
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px", opacity: 0.8 }}>
                Confirmación Requerida
              </div>
              <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 17, fontWeight: 600 }}>
                {dialog.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            style={{
              background: "transparent",
              border: "none",
              color: isDelete ? "#991B1B" : "#CBD5E1",
              cursor: busy ? "not-allowed" : "pointer",
              padding: 4,
              display: "flex",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          <p style={{ margin: 0, fontSize: 13.5, color: tokens.text, lineHeight: 1.5 }}>
            {dialog.description}
          </p>

          {Array.isArray(dialog.items) && dialog.items.length > 0 && (
            <div
              style={{
                background: tokens.paper,
                border: "1px solid #DCE1E8",
                borderRadius: 8,
                padding: "10px 12px",
                maxHeight: 220,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              {dialog.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 12.5,
                    paddingBottom: idx < dialog.items.length - 1 ? 6 : 0,
                    borderBottom: idx < dialog.items.length - 1 ? "1px solid #E2E8F0" : "none",
                  }}
                >
                  <span style={{ color: tokens.textMuted, fontWeight: 600 }}>{item.label}</span>
                  <span style={{ color: tokens.ink, fontFamily: tokens.fontMono, fontWeight: 600, textAlign: "right" }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {dialog.warning && (
            <div
              style={{
                background: "#FFFBEB",
                border: "1px solid #FDE68A",
                color: "#92400E",
                borderRadius: 6,
                padding: "9px 12px",
                fontSize: 12,
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
              }}
            >
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{dialog.warning}</span>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              style={{
                padding: "9px 16px",
                background: "#FFFFFF",
                color: tokens.ink,
                border: "1px solid #C2CAD4",
                borderRadius: 6,
                fontWeight: 600,
                fontSize: 13,
                cursor: busy ? "not-allowed" : "pointer",
              }}
            >
              {dialog.cancelLabel || "Cancelar"}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 18px",
                background: isDelete ? "#DC2626" : tokens.ink,
                color: "#FFFFFF",
                border: "none",
                borderRadius: 6,
                fontWeight: 700,
                fontSize: 13,
                cursor: busy ? "wait" : "pointer",
              }}
            >
              {busy && <Loader2 size={14} />}
              {dialog.confirmLabel || "Confirmar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PANEL CONFIGURADOR EN PESTAÑA CONFIGURACIÓN
// ============================================================================
export function GoogleSheetsConnector({
  googleUser,
  hasAccessToken,
  isLoggingIn,
  onGoogleSignIn,
  onGoogleDirectSignIn,
  onGoogleLogout,
  accessToken,
  sheetConfig,
  onSaveSheetConfig,
  onRequestPullSync,
  syncStatus,
  incomeCats,
  expenseCats,
}) {
  const [urlInput, setUrlInput] = useState(sheetConfig?.spreadsheetId || "");
  const [draftConfig, setDraftConfig] = useState(() => ({
    ...DEFAULT_SHEET_CONFIG,
    ...(sheetConfig || {}),
    mapping: { ...DEFAULT_SHEET_CONFIG.mapping, ...(sheetConfig?.mapping || {}) },
  }));
  const [tabsList, setTabsList] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [loadingRows, setLoadingRows] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [detectedSaldo, setDetectedSaldo] = useState(null);
  const lastSyncedConfigSigRef = useRef("");

  useEffect(() => {
    if (!sheetConfig) return;
    const sig = JSON.stringify({
      spreadsheetId: sheetConfig.spreadsheetId || "",
      sheetName: sheetConfig.sheetName || "",
      sheetFormat: sheetConfig.sheetFormat || "auto",
      dateRow: sheetConfig.dateRow || 1,
      conceptCol: sheetConfig.conceptCol ?? 0,
      sectionFilter: sheetConfig.sectionFilter || "CASH LINK",
      headerRow: sheetConfig.headerRow || 1,
      saldoInicialCell: sheetConfig.saldoInicialCell || "",
      mapping: sheetConfig.mapping || {},
    });
    if (sig === lastSyncedConfigSigRef.current) return;
    lastSyncedConfigSigRef.current = sig;
    setDraftConfig({
      ...DEFAULT_SHEET_CONFIG,
      ...sheetConfig,
      mapping: { ...DEFAULT_SHEET_CONFIG.mapping, ...(sheetConfig.mapping || {}) },
    });
    if (sheetConfig.spreadsheetId) {
      setUrlInput((prev) => prev || sheetConfig.spreadsheetId);
    }
  }, [sheetConfig]);

  const loadTabPreview = async (
    spreadsheetId,
    sheetName,
    headerRow = 1,
    baseCfg = draftConfig,
    tokenOverride = null,
    gridPropsOverride = null
  ) => {
    const activeToken = tokenOverride || accessToken;
    if (!activeToken || !spreadsheetId || !sheetName) return;
    setLoadingRows(true);
    setErrorMsg("");
    try {
      const tabMeta =
        gridPropsOverride || tabsList.find((t) => t.title === sheetName) || null;
      const gridProps =
        tabMeta && tabMeta.columnCount && tabMeta.rowCount
          ? { columnCount: tabMeta.columnCount, rowCount: tabMeta.rowCount }
          : null;
      const rows = await fetchSheetRawRows(activeToken, spreadsheetId, sheetName, gridProps);
      setRawRows(rows);
      const struct = detectSheetStructure(rows);
      const chosenFormat =
        baseCfg?.sheetFormat && baseCfg.sheetFormat !== "auto"
          ? baseCfg.sheetFormat
          : struct.format;

      const resolvedHeaderRow =
        struct.format === "tabular" && baseCfg?.headerRow > 1
          ? Number(baseCfg.headerRow)
          : struct.headerRow || Number(headerRow || 1);

      const resolvedDateRow =
        baseCfg?.dateRow > 1 && baseCfg?.sheetFormat === "matriz"
          ? Number(baseCfg.dateRow)
          : struct.dateRow || 1;

      const headersRow = (rows[Math.max(0, resolvedHeaderRow - 1)] || []).map((v) =>
        String(v ?? "").trim()
      );
      const currentMapping = baseCfg?.mapping || {};
      const hasMapped = Object.values(currentMapping).some((idx) => typeof idx === "number" && idx >= 0);
      const nextMapping = hasMapped ? currentMapping : detectColumnMapping(headersRow);

      let nextSectionFilter = baseCfg?.sectionFilter || "CASH LINK";
      if (chosenFormat === "matriz") {
        const probe = parseSheetAuto(
          rows,
          {
            ...baseCfg,
            sheetFormat: "matriz",
            dateRow: resolvedDateRow,
            conceptCol: baseCfg?.conceptCol ?? struct.conceptCol ?? 0,
            sectionFilter: "ALL",
          },
          incomeCats,
          expenseCats
        );
        const secNames = (probe.sections || []).map((s) => s.name);
        if (secNames.length > 0 && nextSectionFilter !== "ALL") {
          const exists = secNames.some(
            (n) => n.toUpperCase() === String(nextSectionFilter).toUpperCase()
          );
          if (!exists) {
            nextSectionFilter =
              secNames.find((n) => n.toUpperCase().includes("LINK")) || secNames[0];
          }
        }
      }

      setDraftConfig((prev) => ({
        ...prev,
        sheetName,
        sheetFormat: baseCfg?.sheetFormat || "auto",
        dateRow: resolvedDateRow,
        conceptCol: baseCfg?.conceptCol ?? struct.conceptCol ?? 0,
        sectionFilter: nextSectionFilter,
        headerRow: resolvedHeaderRow,
        mapping: nextMapping,
      }));

      if (baseCfg?.saldoInicialCell) {
        try {
          const val = await fetchSingleCellValue(
            activeToken,
            spreadsheetId,
            sheetName,
            baseCfg.saldoInicialCell
          );
          setDetectedSaldo(val);
        } catch {
          setDetectedSaldo(null);
        }
      } else {
        setDetectedSaldo(null);
      }
    } catch (err) {
      setErrorMsg(err.message || "Error al leer filas de la pestaña.");
    } finally {
      setLoadingRows(false);
    }
  };

  const loadSpreadsheet = async (explicitId) => {
    const linkInfo = extractSpreadsheetLinkInfo(explicitId ?? urlInput);
    if (!linkInfo.id) {
      setErrorMsg(linkInfo.error || "Pega un enlace válido de Google Sheets o su ID.");
      return;
    }

    let activeToken = accessToken;
    if (!activeToken) {
      try {
        const authRes = await onGoogleSignIn();
        activeToken = authRes?.accessToken || null;
      } catch {
        activeToken = null;
      }
      if (!activeToken) {
        setErrorMsg("Inicia sesión con tu cuenta de Google en la ventana emergente para leer esta planilla privada.");
        return;
      }
    }

    setErrorMsg("");
    setLoadingMeta(true);
    try {
      const meta = await fetchSpreadsheetMeta(activeToken, linkInfo.id);
      setTabsList(meta.sheets || []);
      const firstSheet = meta.sheets?.[0];
      const byGid =
        linkInfo.gid !== null && linkInfo.gid !== undefined
          ? meta.sheets.find((s) => Number(s.sheetId) === Number(linkInfo.gid))
          : null;
      const chosenSheet =
        byGid ||
        meta.sheets.find((s) => s.title === draftConfig.sheetName) ||
        firstSheet;

      const updated = {
        ...draftConfig,
        spreadsheetId: linkInfo.id,
        spreadsheetTitle: meta.title,
        sheetName: chosenSheet?.title || "",
        sheetId: chosenSheet?.sheetId ?? null,
      };
      setDraftConfig(updated);

      if (chosenSheet?.title) {
        await loadTabPreview(
          linkInfo.id,
          chosenSheet.title,
          updated.headerRow,
          updated,
          activeToken,
          chosenSheet
        );
      }
    } catch (err) {
      setErrorMsg(err.message || "No se pudo leer la planilla.");
    } finally {
      setLoadingMeta(false);
    }
  };

  const detectedStructure = useMemo(() => detectSheetStructure(rawRows), [rawRows]);
  const effectiveFormat =
    draftConfig.sheetFormat && draftConfig.sheetFormat !== "auto"
      ? draftConfig.sheetFormat
      : detectedStructure.format;

  const headers = useMemo(() => {
    const idx = Math.max(0, Number(draftConfig.headerRow || 1) - 1);
    return (rawRows[idx] || []).map((v) => String(v ?? "").trim());
  }, [rawRows, draftConfig.headerRow]);

  const previewParsed = useMemo(() => {
    if (!rawRows.length) {
      return {
        format: effectiveFormat,
        movements: [],
        skipped: [],
        sections: [],
        dateColumns: [],
        saldoInicialVal: null,
        detectedTC: null,
        fechaCorte: null,
      };
    }
    return parseSheetAuto(
      rawRows,
      {
        ...draftConfig,
        sheetFormat: effectiveFormat,
      },
      incomeCats,
      expenseCats
    );
  }, [rawRows, draftConfig, effectiveFormat, incomeCats, expenseCats]);

  const previewAgg = useMemo(
    () => aggregateSheetMovementsToWeeks(previewParsed.movements, previewParsed.dateColumns || []),
    [previewParsed.movements, previewParsed.dateColumns]
  );

  const handleAutoDetect = () => {
    const detected = detectColumnMapping(headers);
    setDraftConfig((prev) => ({ ...prev, mapping: detected }));
  };

  const handleSaveAndSync = async (andSync = false) => {
    const linkInfo = extractSpreadsheetLinkInfo(urlInput || draftConfig.spreadsheetId);
    if (!linkInfo.id || !draftConfig.sheetName) {
      setErrorMsg(linkInfo.error || "Selecciona una planilla y una pestaña antes de guardar.");
      return;
    }

    if (effectiveFormat === "matriz") {
      if (rawRows.length > 0 && (!previewParsed.dateColumns || previewParsed.dateColumns.length === 0)) {
        setErrorMsg("No se detectaron columnas con fechas en la fila indicada. Ajusta 'Fila de Fechas'.");
        return;
      }
    } else if (draftConfig.mapping.fecha < 0 || !hasValidAmountMapping(draftConfig.mapping)) {
      setErrorMsg("Debes mapear al menos la columna de Fecha y una columna de importe (ARS, USD, Ingresos o Egresos).");
      return;
    }

    const toSave = {
      ...draftConfig,
      spreadsheetId: linkInfo.id,
      dateRow: draftConfig.dateRow || detectedStructure.dateRow || 1,
      conceptCol: draftConfig.conceptCol ?? detectedStructure.conceptCol ?? 0,
    };
    await onSaveSheetConfig(toSave);
    if (andSync) {
      onRequestPullSync(toSave);
    }
  };

  const mappingFields = [
    { key: "fecha", label: "Fecha *", required: true },
    { key: "tipo", label: "Tipo (Ingreso/Egreso)" },
    { key: "concepto", label: "Concepto / Rubro" },
    { key: "montoArs", label: "Monto ARS / Único" },
    { key: "montoUsd", label: "Monto USD (Opcional)" },
    { key: "montoIngreso", label: "Col. Ingresos (Opcional)" },
    { key: "montoEgreso", label: "Col. Egresos (Opcional)" },
    { key: "moneda", label: "Col. Moneda (Opcional)" },
    { key: "estado", label: "Estado (Real / Proy.)" },
    { key: "nota", label: "Nota / Comprobante" },
  ];

  return (
    <div style={{ ...cardStyle, maxWidth: 1200 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: "#E4F3EF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FileSpreadsheet size={18} color={tokens.positive} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontFamily: tokens.fontDisplay, fontSize: 17, fontWeight: 600 }}>
              Conexión Bidireccional con Google Sheets
            </h3>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: tokens.textMuted }}>
              Enlaza tu hoja privada de movimientos diarios por fecha para leer y escribir en tiempo real.
            </p>
          </div>
        </div>

        {/* Estado de Autenticación Google */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {hasAccessToken && googleUser ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "#ECFDF5",
                border: "1px solid #A7F3D0",
                borderRadius: 8,
                padding: "6px 12px",
              }}
            >
              <CheckCircle2 size={15} color="#059669" />
              <div style={{ fontSize: 12 }}>
                <div style={{ fontWeight: 700, color: "#065F46" }}>
                  {googleUser.displayName || "Cuenta Google conectada"}
                </div>
                <div style={{ fontSize: 11, color: "#047857" }}>{googleUser.email}</div>
              </div>
              <button
                type="button"
                onClick={onGoogleLogout}
                title="Cerrar sesión de Google"
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #A7F3D0",
                  borderRadius: 5,
                  padding: "4px 8px",
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#065F46",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <LogOut size={12} /> Salir
              </button>
            </div>
          ) : (
            <SignInWithGoogleButton
              onClick={onGoogleSignIn}
              disabled={isLoggingIn}
              label={isLoggingIn ? "Conectando..." : "Sign in with Google"}
            />
          )}
        </div>
      </div>

      {!hasAccessToken && (
        <div
          style={{
            background: tokens.paper,
            border: "1px dashed #C2CAD4",
            borderRadius: 8,
            padding: "14px 16px",
            fontSize: 12.5,
            color: tokens.textMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            {sheetConfig?.spreadsheetId ? (
              <>
                Planilla guardada: <strong>{sheetConfig.spreadsheetTitle || sheetConfig.spreadsheetId}</strong>{" "}
                ({sheetConfig.sheetName}). Inicia sesión con Google para habilitar la lectura y escritura privada.
              </>
            ) : (
              <>
                Inicia sesión con tu cuenta de Google para buscar las pestañas de tu Google Sheet privado y mapear las columnas de Cash.
              </>
            )}
          </div>
        </div>
      )}

      {(errorMsg || syncStatus?.message) && (
        <div
          style={{
            marginTop: 12,
            background: errorMsg || syncStatus?.error ? "#FEF2F2" : "#ECFDF5",
            border: `1px solid ${errorMsg || syncStatus?.error ? "#FECACA" : "#A7F3D0"}`,
            color: errorMsg || syncStatus?.error ? "#991B1B" : "#065F46",
            borderRadius: 7,
            padding: "10px 14px",
            fontSize: 12.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {errorMsg || syncStatus?.error ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
            <span>{errorMsg || syncStatus?.message}</span>
          </div>
          {syncStatus?.canTryDirectGsi && onGoogleDirectSignIn && !hasAccessToken && (
            <button
              type="button"
              onClick={onGoogleDirectSignIn}
              style={{
                background: tokens.ink,
                color: "#FFFFFF",
                border: "none",
                borderRadius: 6,
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Acceso directo Google
            </button>
          )}
        </div>
      )}

      {/* Paso 1: Enlace o ID de Planilla */}
      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 10,
          alignItems: "end",
        }}
      >
        <div>
          <label
            style={{
              display: "block",
              fontSize: 10.5,
              color: tokens.textFaint,
              fontWeight: 700,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            URL o ID de Google Sheets
          </label>
          <input
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                loadSpreadsheet();
              }
            }}
            placeholder="https://docs.google.com/spreadsheets/d/1ABC.../edit"
            style={inputStyle}
          />
        </div>
        <button
          type="button"
          onClick={() => loadSpreadsheet()}
          disabled={loadingMeta || isLoggingIn}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "9px 16px",
            background: tokens.ink,
            color: "#FFFFFF",
            border: "none",
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 13,
            cursor: loadingMeta || isLoggingIn ? "wait" : "pointer",
            height: 36,
          }}
        >
          {loadingMeta || isLoggingIn ? <Loader2 size={15} /> : <Link2 size={15} color={tokens.gold} />}
          {isLoggingIn ? "Conectando..." : loadingMeta ? "Leyendo..." : hasAccessToken ? "Cargar Planilla" : "Conectar y Cargar Planilla"}
        </button>
      </div>

      {/* Paso 2: Selección de Pestaña, Fila de Encabezado y Opciones */}
      {(tabsList.length > 0 || draftConfig.sheetName) && (
        <div
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTop: "1px solid #DCE1E8",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.8fr 0.6fr 0.9fr", gap: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 10.5, color: tokens.textFaint, fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>
                Pestaña del Cash {draftConfig.spreadsheetTitle ? `(${draftConfig.spreadsheetTitle})` : ""}
              </label>
              {tabsList.length > 0 ? (
                <select
                  value={draftConfig.sheetName}
                  onChange={(e) => {
                    const selected = tabsList.find((t) => t.title === e.target.value);
                    const next = {
                      ...draftConfig,
                      sheetName: e.target.value,
                      sheetId: selected?.sheetId ?? null,
                      sheetFormat: "auto",
                      mapping: DEFAULT_SHEET_CONFIG.mapping,
                    };
                    setDraftConfig(next);
                    loadTabPreview(draftConfig.spreadsheetId, e.target.value, 1, next, null, selected || null);
                  }}
                  style={inputStyle}
                >
                  {tabsList.map((t) => (
                    <option key={t.sheetId} value={t.title}>
                      {t.title}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={draftConfig.sheetName}
                  onChange={(e) => setDraftConfig((prev) => ({ ...prev, sheetName: e.target.value }))}
                  style={inputStyle}
                />
              )}
            </div>

            <div>
              <label style={{ display: "block", fontSize: 10.5, color: tokens.textFaint, fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>
                Formato de Hoja
              </label>
              <select
                value={draftConfig.sheetFormat || "auto"}
                onChange={(e) =>
                  setDraftConfig((prev) => ({
                    ...prev,
                    sheetFormat: e.target.value,
                    dateRow: prev.dateRow > 1 ? prev.dateRow : detectedStructure.dateRow || 1,
                  }))
                }
                style={inputStyle}
              >
                <option value="auto">
                  Auto ({detectedStructure.format === "matriz" ? "Matriz Horizontal" : "Tabla de Mov."})
                </option>
                <option value="matriz">Matriz Horizontal (Fechas en cols)</option>
                <option value="tabular">Tabla de Movimientos (1 fila = 1 mov.)</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 10.5, color: tokens.textFaint, fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>
                {effectiveFormat === "matriz" ? "Fila de Fechas" : "Fila Encabezados"}
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={effectiveFormat === "matriz" ? draftConfig.dateRow || detectedStructure.dateRow || 1 : draftConfig.headerRow || 1}
                onChange={(e) => {
                  const rowNum = Math.max(1, Number(e.target.value) || 1);
                  if (effectiveFormat === "matriz") {
                    setDraftConfig((prev) => ({ ...prev, dateRow: rowNum }));
                  } else {
                    const hdrs = (rawRows[rowNum - 1] || []).map((v) => String(v ?? "").trim());
                    setDraftConfig((prev) => ({
                      ...prev,
                      headerRow: rowNum,
                      mapping: detectColumnMapping(hdrs),
                    }));
                  }
                }}
                style={{ ...inputStyle, fontFamily: tokens.fontMono }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 10.5, color: tokens.textFaint, fontWeight: 700, textTransform: "uppercase", marginBottom: 5 }}>
                Celda Saldo Inicial (Opcional)
              </label>
              <input
                type="text"
                value={draftConfig.saldoInicialCell}
                onChange={(e) => setDraftConfig((prev) => ({ ...prev, saldoInicialCell: e.target.value }))}
                placeholder={effectiveFormat === "matriz" ? "Auto desde matriz" : "Ej: B2 o Arqueo!C2"}
                style={{ ...inputStyle, fontFamily: tokens.fontMono }}
              />
              {(detectedSaldo !== null || previewParsed.saldoInicialVal !== null) && (
                <span style={{ fontSize: 11, color: tokens.positive, fontWeight: 600 }}>
                  Detectado: $ {fmtNum(detectedSaldo !== null ? detectedSaldo : previewParsed.saldoInicialVal)}
                </span>
              )}
            </div>
          </div>

          {/* Configuración de Matriz Horizontal (cuando la hoja tiene fechas por columna) */}
          {rawRows.length > 0 && effectiveFormat === "matriz" && (
            <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 8, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle2 size={16} color="#059669" />
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "#065F46" }}>
                    Matriz Horizontal Diaria detectada ({previewParsed.dateColumns?.length || 0} días en fila {draftConfig.dateRow || detectedStructure.dateRow})
                  </span>
                </div>
                <div style={{ display: "flex", gap: 12, fontSize: 11.5, fontFamily: tokens.fontMono, color: "#065F46" }}>
                  {previewParsed.fechaCorte && (
                    <span>Corte: <strong>{fmtDate(previewParsed.fechaCorte)}</strong></span>
                  )}
                  {previewParsed.detectedTC && (
                    <span>TC USD Sheet: <strong>$ {fmtNum(previewParsed.detectedTC)}</strong></span>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.8fr 1fr", gap: 12, alignItems: "end" }}>
                <div>
                  <label style={{ display: "block", fontSize: 10.5, color: "#065F46", fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>
                    Bloque / Caja del Sheet a sincronizar
                  </label>
                  <select
                    value={draftConfig.sectionFilter || "CASH LINK"}
                    onChange={(e) => setDraftConfig((prev) => ({ ...prev, sectionFilter: e.target.value }))}
                    style={inputStyle}
                  >
                    {(previewParsed.sections || []).map((sec) => (
                      <option key={sec.name} value={sec.name}>
                        {sec.name}
                        {sec.saldoInicial !== null ? ` (Saldo Inicial: $ ${fmtNum(sec.saldoInicial)})` : ""}
                      </option>
                    ))}
                    <option value="ALL">
                      CONSOLIDADO (Suma de todos los bloques sin duplicar totales)
                    </option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 10.5, color: "#065F46", fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>
                    Columna de Conceptos
                  </label>
                  <select
                    value={draftConfig.conceptCol ?? 0}
                    onChange={(e) => setDraftConfig((prev) => ({ ...prev, conceptCol: Number(e.target.value) }))}
                    style={inputStyle}
                  >
                    {[0, 1, 2, 3, 4].map((ci) => (
                      <option key={ci} value={ci}>
                        Columna {columnIndexToLetter(ci)}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ background: "#FFFFFF", border: "1px solid #A7F3D0", borderRadius: 6, padding: "7px 11px", fontSize: 11.5, color: "#065F46" }}>
                  Lectura directa de celdas diarias y saldo inicial del bloque elegido. Las columnas de totales mensuales y el bloque Consolidado del pie se omiten para no duplicar.
                </div>
              </div>
            </div>
          )}

          {/* Mapeo de Columnas (solo en modo Tabla tradicional) */}
          {headers.length > 0 && effectiveFormat === "tabular" && (
            <div style={{ background: tokens.paper, border: "1px solid #DCE1E8", borderRadius: 8, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: tokens.ink }}>
                  Mapeo de Columnas ({headers.length} columnas detectadas en fila {draftConfig.headerRow})
                </span>
                <button
                  type="button"
                  onClick={handleAutoDetect}
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #C2CAD4",
                    borderRadius: 5,
                    padding: "4px 10px",
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Auto-detectar columnas
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(150px, 1fr))", gap: 10 }}>
                {mappingFields.map((mf) => (
                  <div key={mf.key}>
                    <label
                      style={{
                        display: "block",
                        fontSize: 10.5,
                        color: mf.required ? tokens.ink : tokens.textMuted,
                        fontWeight: 700,
                        marginBottom: 4,
                      }}
                    >
                      {mf.label}
                    </label>
                    <select
                      value={draftConfig.mapping[mf.key] ?? -1}
                      onChange={(e) =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          mapping: { ...prev.mapping, [mf.key]: Number(e.target.value) },
                        }))
                      }
                      style={{ ...inputStyle, fontSize: 12, padding: "6px 8px" }}
                    >
                      <option value={-1}>— No usar —</option>
                      {headers.map((h, idx) => (
                        <option key={idx} value={idx}>
                          Col {columnIndexToLetter(idx)}: {h || "(Sin título)"}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vista Previa de Movimientos Parseados */}
          {rawRows.length > 0 && (
            <div style={{ border: "1px solid #DCE1E8", borderRadius: 8, overflow: "hidden" }}>
              <div
                style={{
                  background: "#F8FAFC",
                  padding: "10px 14px",
                  borderBottom: "1px solid #DCE1E8",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 700, color: tokens.ink }}>
                  Vista previa: {previewParsed.movements.length} movimientos válidos en {previewAgg.fechasUnicas} días
                  {effectiveFormat === "matriz" && draftConfig.sectionFilter
                    ? ` · ${draftConfig.sectionFilter === "ALL" ? "Consolidado" : draftConfig.sectionFilter}`
                    : ""}
                </div>
                <div style={{ display: "flex", gap: 14, fontSize: 12, fontFamily: tokens.fontMono }}>
                  <span style={{ color: tokens.positive, fontWeight: 700 }}>
                    Ing: $ {fmtNum(previewAgg.totalIngresosArs)}
                  </span>
                  <span style={{ color: tokens.negative, fontWeight: 700 }}>
                    Egr: $ {fmtNum(previewAgg.totalEgresosArs)}
                  </span>
                  {(previewParsed.skipped || []).length > 0 && (
                    <span style={{ color: tokens.gold }}>
                      ({previewParsed.skipped.length} filas omitidas)
                    </span>
                  )}
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: "#F1F5F9", color: tokens.textMuted, textAlign: "left" }}>
                      <th style={{ padding: "7px 10px" }}>{effectiveFormat === "matriz" ? "Celda" : "Fila"}</th>
                      {effectiveFormat === "matriz" && <th style={{ padding: "7px 10px" }}>Bloque</th>}
                      <th style={{ padding: "7px 10px" }}>Fecha</th>
                      <th style={{ padding: "7px 10px" }}>Tipo</th>
                      <th style={{ padding: "7px 10px" }}>Concepto Sheet</th>
                      <th style={{ padding: "7px 10px" }}>Rubro Cashflow</th>
                      <th style={{ padding: "7px 10px", textAlign: "right" }}>ARS</th>
                      <th style={{ padding: "7px 10px", textAlign: "right" }}>USD</th>
                      <th style={{ padding: "7px 10px" }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewParsed.movements.slice(0, 8).map((m) => (
                      <tr key={m.id} style={{ borderTop: "1px solid #E2E8F0" }}>
                        <td style={{ padding: "6px 10px", fontFamily: tokens.fontMono, color: tokens.textFaint }}>
                          {m.cellA1 || `#${m.rowNumber}`}
                        </td>
                        {effectiveFormat === "matriz" && (
                          <td style={{ padding: "6px 10px", fontSize: 11, fontWeight: 600, color: tokens.textMuted }}>
                            {m.sectionName}
                          </td>
                        )}
                        <td style={{ padding: "6px 10px", fontFamily: tokens.fontMono }}>{fmtDate(m.fecha)}</td>
                        <td
                          style={{
                            padding: "6px 10px",
                            fontWeight: 700,
                            color: m.tipo === "ingreso" ? tokens.positive : tokens.negative,
                          }}
                        >
                          {m.tipo === "ingreso" ? "Ingreso" : "Egreso"}
                        </td>
                        <td style={{ padding: "6px 10px" }}>{m.conceptoRaw}</td>
                        <td style={{ padding: "6px 10px", fontFamily: tokens.fontMono, fontSize: 11 }}>
                          {m.conceptoKey}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: tokens.fontMono }}>
                          {m.montoArs ? `$ ${fmtNum(m.montoArs)}` : "-"}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "right", fontFamily: tokens.fontMono }}>
                          {m.montoUsd ? `U$D ${fmtNum(m.montoUsd)}` : "-"}
                        </td>
                        <td style={{ padding: "6px 10px", textTransform: "capitalize" }}>{m.estado}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Controles finales de guardado y sincronización */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 12.5 }}>
              <input
                type="checkbox"
                checked={Boolean(draftConfig.autoSyncOnLoad)}
                onChange={(e) => setDraftConfig((prev) => ({ ...prev, autoSyncOnLoad: e.target.checked }))}
                style={{ width: 16, height: 16, accentColor: tokens.gold }}
              />
              <span>
                <strong>Sincronizar automáticamente al abrir</strong> (verifica novedades del Sheet cuando tu sesión Google está activa)
              </span>
            </label>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {loadingRows && (
                <span style={{ fontSize: 12, color: tokens.textMuted, display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <Loader2 size={14} /> Cargando vista previa...
                </span>
              )}
              <button
                type="button"
                onClick={() => handleSaveAndSync(false)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "9px 14px",
                  background: "#FFFFFF",
                  color: tokens.ink,
                  border: "1px solid #C2CAD4",
                  borderRadius: 6,
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <Save size={14} /> Guardar Enlace
              </button>
              <button
                type="button"
                onClick={() => handleSaveAndSync(true)}
                disabled={!hasAccessToken}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "9px 16px",
                  background: hasAccessToken ? tokens.ink : "#94A3B8",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: 6,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: hasAccessToken ? "pointer" : "not-allowed",
                }}
              >
                <RefreshCw size={14} color={tokens.gold} /> Guardar y Sincronizar Cash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// BARRA DE ESTADO Y AUDITORÍA DE FILAS EN PESTAÑA MOVIMIENTOS
// ============================================================================
export function GoogleSheetsMovimientosBar({
  sheetConfig,
  hasAccessToken,
  isLoggingIn,
  onGoogleSignIn,
  onManualSync,
  syncing,
  lastSyncAt,
  sheetMovementsCount,
  showAudit,
  onToggleAudit,
  onIrAConfig,
  onAddSheetRow,
}) {
  const isLinked = Boolean(sheetConfig?.spreadsheetId && sheetConfig?.sheetName);

  if (!isLinked) {
    return (
      <div
        style={{
          background: "#FFFFFF",
          border: "1px dashed #C2CAD4",
          borderRadius: 8,
          padding: "10px 14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: tokens.textMuted }}>
          <FileSpreadsheet size={16} color={tokens.positive} />
          <span>¿Tu caja diaria se actualiza en Google Sheets? Conéctalo para mantener el Cash sincronizado en ambos sentidos.</span>
        </div>
        <button
          type="button"
          onClick={onIrAConfig}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            background: tokens.ink,
            color: "#FFFFFF",
            border: "none",
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Link2 size={13} color={tokens.gold} /> Configurar Google Sheets
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #C2CAD4",
        borderRadius: 9,
        padding: "10px 14px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 9px",
            borderRadius: 6,
            background: hasAccessToken ? "#ECFDF5" : "#FEF3C7",
            color: hasAccessToken ? "#065F46" : "#92400E",
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          <FileSpreadsheet size={14} />
          <span>
            {sheetConfig.spreadsheetTitle || "Google Sheet"} · {sheetConfig.sheetName}
            {sheetConfig.sectionFilter && sheetConfig.sheetFormat !== "tabular"
              ? ` · ${sheetConfig.sectionFilter === "ALL" ? "Consolidado" : sheetConfig.sectionFilter}`
              : ""}
          </span>
        </div>

        {lastSyncAt && (
          <span style={{ fontSize: 11.5, color: tokens.textMuted, display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Clock size={12} /> Última sync: {new Date(lastSyncAt).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}

        {sheetMovementsCount > 0 && (
          <span style={{ fontSize: 11.5, fontFamily: tokens.fontMono, color: tokens.ink, fontWeight: 600 }}>
            {sheetMovementsCount} celdas/movimientos leídos
          </span>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {!hasAccessToken ? (
          <SignInWithGoogleButton
            onClick={onGoogleSignIn}
            disabled={isLoggingIn}
            label={isLoggingIn ? "Conectando..." : "Sign in with Google"}
          />
        ) : (
          <>
            <button
              type="button"
              onClick={onManualSync}
              disabled={syncing}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 12px",
                background: tokens.ink,
                color: "#FFFFFF",
                border: "none",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                cursor: syncing ? "wait" : "pointer",
              }}
            >
              {syncing ? <Loader2 size={13} /> : <RefreshCw size={13} color={tokens.gold} />}
              {syncing ? "Sincronizando..." : "Actualizar desde Sheet"}
            </button>

            <button
              type="button"
              onClick={onToggleAudit}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 12px",
                background: showAudit ? tokens.goldSoft : "#FFFFFF",
                color: tokens.ink,
                border: `1px solid ${showAudit ? tokens.gold : "#C2CAD4"}`,
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Eye size={13} />
              {showAudit ? "Ocultar Detalle del Sheet" : `Ver Detalle del Sheet (${sheetMovementsCount})`}
            </button>

            <button
              type="button"
              onClick={onAddSheetRow}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "7px 11px",
                background: "#ECFDF5",
                color: "#065F46",
                border: "1px solid #A7F3D0",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Plus size={13} /> Cargar / Editar en Sheet
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// TABLA INDIVIDUAL DE MOVIMIENTOS DEL SHEET (AUDITORÍA Y EDICIÓN BIDIRECCIONAL)
// ============================================================================
export function SheetMovementsAuditPanel({
  movements = [],
  sheetFormat = "tabular",
  conceptRows = [],
  incomeCats = [],
  expenseCats = [],
  onSaveRowToSheet,
  onDeleteRowFromSheet,
  externalEditorOpen,
  onCloseExternalEditor,
}) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [editingRow, setEditingRow] = useState(null); // null | { mode: 'add'|'edit', ...fields }

  useEffect(() => {
    if (externalEditorOpen) {
      setEditingRow({
        mode: "add",
        sheetFormat,
        fecha: new Date().toISOString().slice(0, 10),
        tipo: "ingreso",
        conceptoRaw:
          conceptRows.find((c) => c.tipo === "ingreso")?.conceptoRaw ||
          incomeCats[0]?.label ||
          "Cobranzas cuotas",
        montoArs: "",
        montoUsd: "",
        estado: "proyectado",
        nota: "",
      });
    }
  }, [externalEditorOpen, incomeCats, sheetFormat, conceptRows]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return movements.filter((m) => {
      if (filtroTipo !== "todos" && m.tipo !== filtroTipo) return false;
      if (!q) return true;
      return (
        String(m.conceptoRaw || "").toLowerCase().includes(q) ||
        String(m.sectionName || "").toLowerCase().includes(q) ||
        String(m.cellA1 || "").toLowerCase().includes(q) ||
        String(m.nota || "").toLowerCase().includes(q) ||
        String(m.fecha || "").includes(q)
      );
    });
  }, [movements, busqueda, filtroTipo]);

  const resolveLabel = (m) => {
    const list = m.tipo === "ingreso" ? incomeCats : expenseCats;
    return list.find((c) => c.key === m.conceptoKey)?.label || m.conceptoRaw;
  };

  const openEdit = (m) => {
    setEditingRow({
      mode: "edit",
      sheetFormat: m.sheetFormat || sheetFormat,
      rowNumber: m.rowNumber,
      cellA1: m.cellA1 || null,
      colIndex: m.colIndex,
      colLetter: m.colLetter,
      sectionName: m.sectionName || "",
      fecha: m.fecha,
      tipo: m.tipo,
      conceptoRaw: m.conceptoRaw,
      conceptoKey: m.conceptoKey,
      montoArs: m.montoArs || "",
      montoUsd: m.montoUsd || "",
      estado: m.estado || "proyectado",
      nota: m.nota || "",
    });
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!editingRow?.fecha || (!Number(editingRow.montoArs) && !Number(editingRow.montoUsd))) {
      return;
    }
    onSaveRowToSheet({
      ...editingRow,
      montoArs: Number(editingRow.montoArs) || 0,
      montoUsd: Number(editingRow.montoUsd) || 0,
    });
    setEditingRow(null);
    if (onCloseExternalEditor) onCloseExternalEditor();
  };

  const cancelEditor = () => {
    setEditingRow(null);
    if (onCloseExternalEditor) onCloseExternalEditor();
  };

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #C2CAD4",
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "12px 16px",
          background: "#F8FAFC",
          borderBottom: "1px solid #DCE1E8",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ArrowUpDown size={15} color={tokens.gold} />
          <span style={{ fontFamily: tokens.fontDisplay, fontWeight: 600, fontSize: 15, color: tokens.ink }}>
            Auditoría de Movimientos Individuales del Google Sheet ({filtrados.length})
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ position: "relative" }}>
            <Search size={13} color={tokens.textFaint} style={{ position: "absolute", left: 9, top: 9 }} />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar concepto, nota o fecha..."
              style={{ ...inputStyle, paddingLeft: 28, width: 220, fontSize: 12, height: 32 }}
            />
          </div>
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            style={{ ...inputStyle, width: 130, fontSize: 12, height: 32, padding: "4px 8px" }}
          >
            <option value="todos">Todos los tipos</option>
            <option value="ingreso">Solo Ingresos</option>
            <option value="egreso">Solo Egresos</option>
          </select>
        </div>
      </div>

      {/* Editor inline de fila del Sheet */}
      {editingRow && (
        <form
          onSubmit={handleSubmitForm}
          style={{
            padding: "14px 16px",
            background: "#FFFBEB",
            borderBottom: "1px solid #FDE68A",
            display: "grid",
            gridTemplateColumns: "135px 115px 1.2fr 125px 110px 115px 1fr auto",
            gap: 8,
            alignItems: "end",
          }}
        >
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>FECHA</label>
            <input
              type="date"
              required
              value={editingRow.fecha}
              onChange={(e) => setEditingRow((p) => ({ ...p, fecha: e.target.value }))}
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px" }}
            />
          </div>
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>TIPO</label>
            <select
              value={editingRow.tipo}
              onChange={(e) => setEditingRow((p) => ({ ...p, tipo: e.target.value }))}
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px" }}
            >
              <option value="ingreso">Ingreso</option>
              <option value="egreso">Egreso</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>CONCEPTO EN SHEET</label>
            <input
              type="text"
              required
              value={editingRow.conceptoRaw}
              list="gsheets-concepts-datalist"
              onChange={(e) => setEditingRow((p) => ({ ...p, conceptoRaw: e.target.value }))}
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px" }}
            />
            <datalist id="gsheets-concepts-datalist">
              {sheetFormat === "matriz" && conceptRows.length > 0
                ? conceptRows
                    .filter((c) => c.tipo === editingRow.tipo)
                    .map((c, idx) => <option key={`${c.rowNumber}_${idx}`} value={c.conceptoRaw} />)
                : (editingRow.tipo === "ingreso" ? incomeCats : expenseCats).map((c) => (
                    <option key={c.key} value={c.label} />
                  ))}
            </datalist>
          </div>
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>MONTO ARS</label>
            <input
              type="number"
              value={editingRow.montoArs}
              onChange={(e) => setEditingRow((p) => ({ ...p, montoArs: e.target.value }))}
              placeholder="0"
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px", fontFamily: tokens.fontMono }}
            />
          </div>
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>MONTO USD</label>
            <input
              type="number"
              value={editingRow.montoUsd}
              onChange={(e) => setEditingRow((p) => ({ ...p, montoUsd: e.target.value }))}
              placeholder="0"
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px", fontFamily: tokens.fontMono }}
            />
          </div>
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>ESTADO</label>
            <select
              value={editingRow.estado}
              onChange={(e) => setEditingRow((p) => ({ ...p, estado: e.target.value }))}
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px" }}
            >
              <option value="proyectado">Proyectado</option>
              <option value="real">Ejecutado</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 10, fontWeight: 700, color: tokens.textMuted }}>NOTA</label>
            <input
              type="text"
              value={editingRow.nota}
              onChange={(e) => setEditingRow((p) => ({ ...p, nota: e.target.value }))}
              placeholder="Opcional"
              style={{ ...inputStyle, fontSize: 12, padding: "6px 8px" }}
            />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="submit"
              style={{
                padding: "7px 12px",
                background: tokens.ink,
                color: "#FFFFFF",
                border: "none",
                borderRadius: 6,
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {editingRow.mode === "edit"
                ? editingRow.cellA1
                  ? `Actualizar ${editingRow.cellA1}`
                  : "Actualizar Fila"
                : "Escribir en Sheet"}
            </button>
            <button
              type="button"
              onClick={cancelEditor}
              style={{
                padding: "7px 9px",
                background: "#FFFFFF",
                border: "1px solid #C2CAD4",
                borderRadius: 6,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              <X size={14} />
            </button>
          </div>
        </form>
      )}

      <div style={{ overflowX: "auto", maxHeight: 340, overflowY: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ background: "#F1F5F9", color: tokens.textMuted, textAlign: "left", position: "sticky", top: 0 }}>
              <th style={{ padding: "8px 12px" }}>{sheetFormat === "matriz" ? "Celda" : "Fila"}</th>
              <th style={{ padding: "8px 12px" }}>Fecha</th>
              <th style={{ padding: "8px 12px" }}>Tipo</th>
              <th style={{ padding: "8px 12px" }}>Concepto (Sheet → App)</th>
              <th style={{ padding: "8px 12px", textAlign: "right" }}>ARS ($)</th>
              <th style={{ padding: "8px 12px", textAlign: "right" }}>USD (U$D)</th>
              <th style={{ padding: "8px 12px" }}>Estado</th>
              <th style={{ padding: "8px 12px" }}>Bloque / Nota</th>
              <th style={{ padding: "8px 12px", textAlign: "center" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: 20, textAlign: "center", color: tokens.textMuted }}>
                  No hay movimientos del Sheet para mostrar con el filtro actual.
                </td>
              </tr>
            ) : (
              filtrados.map((m) => (
                <tr key={m.id} style={{ borderTop: "1px solid #E2E8F0" }}>
                  <td style={{ padding: "7px 12px", fontFamily: tokens.fontMono, color: tokens.textFaint }}>
                    {m.cellA1 || `#${m.rowNumber}`}
                  </td>
                  <td style={{ padding: "7px 12px", fontFamily: tokens.fontMono }}>{fmtDate(m.fecha)}</td>
                  <td
                    style={{
                      padding: "7px 12px",
                      fontWeight: 700,
                      color: m.tipo === "ingreso" ? tokens.positive : tokens.negative,
                    }}
                  >
                    {m.tipo === "ingreso" ? "Ingreso" : "Egreso"}
                  </td>
                  <td style={{ padding: "7px 12px" }}>
                    <span style={{ fontWeight: 600, color: tokens.ink }}>{m.conceptoRaw}</span>
                    <span style={{ fontSize: 11, color: tokens.textMuted, marginLeft: 6 }}>
                      → {resolveLabel(m)}
                    </span>
                  </td>
                  <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: tokens.fontMono }}>
                    {m.montoArs ? `$ ${fmtNum(m.montoArs)}` : "-"}
                  </td>
                  <td style={{ padding: "7px 12px", textAlign: "right", fontFamily: tokens.fontMono }}>
                    {m.montoUsd ? `U$D ${fmtNum(m.montoUsd)}` : "-"}
                  </td>
                  <td style={{ padding: "7px 12px" }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "2px 7px",
                        borderRadius: 4,
                        background: m.estado === "real" ? "#ECFDF5" : "#F5EBD7",
                        color: m.estado === "real" ? "#065F46" : "#92400E",
                      }}
                    >
                      {m.estado === "real" ? "Ejecutado" : "Proyectado"}
                    </span>
                  </td>
                  <td style={{ padding: "7px 12px", color: tokens.textMuted, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.sectionName || m.nota || "—"}
                  </td>
                  <td style={{ padding: "7px 12px", textAlign: "center", whiteSpace: "nowrap" }}>
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      title={m.cellA1 ? `Editar celda ${m.cellA1} en Google Sheets` : "Editar esta fila en Google Sheets"}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: tokens.ink,
                        cursor: "pointer",
                        padding: "3px 6px",
                      }}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRowFromSheet(m)}
                      title={m.cellA1 ? `Poner en $0 la celda ${m.cellA1} en Google Sheets` : "Eliminar esta fila en Google Sheets"}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: tokens.negative,
                        cursor: "pointer",
                        padding: "3px 6px",
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
