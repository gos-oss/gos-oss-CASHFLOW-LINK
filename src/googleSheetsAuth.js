import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";

export const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => {
  provider.addScope(scope);
});
provider.setCustomParameters({
  prompt: "select_account",
});

// Token OAuth mantenido estrictamente en memoria (nunca en localStorage ni sessionStorage)
let isSigningIn = false;
let cachedAccessToken = null;
let gsiScriptPromise = null;

export const preloadGsiClient = () => {
  if (typeof window === "undefined" || typeof document === "undefined") return Promise.resolve(false);
  if (window.google?.accounts?.oauth2) return Promise.resolve(true);
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.google?.accounts?.oauth2)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.oauth2));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return gsiScriptPromise;
};

export const formatGoogleAuthError = (error) => {
  const code = error?.code || "";
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  if (code === "auth/popup-blocked") {
    return "Tu navegador bloqueó la ventana emergente de Google. Permite las ventanas emergentes para este sitio e intenta nuevamente.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "Cerraste la ventana de inicio de sesión de Google antes de completar el permiso.";
  }
  if (code === "auth/cancelled-popup-request") {
    return "Se canceló la solicitud anterior de inicio de sesión. Haz clic una sola vez e intenta de nuevo.";
  }
  if (code === "auth/unauthorized-domain") {
    return `El dominio (${host}) no está autorizado en Firebase Auth (${code}). Intenta con "Acceso directo Google" o agrega el dominio en Firebase.`;
  }
  if (code === "auth/operation-not-allowed") {
    return `El acceso con Google no está habilitado en Firebase Auth (${code}).`;
  }
  if (code === "auth/operation-not-supported-in-this-environment") {
    return `Este entorno o navegador bloquea la ventana de Firebase Auth (${code}). Prueba abrir la app en una pestaña nueva o usar "Acceso directo Google".`;
  }
  return error?.message || "No se pudo completar la autenticación con Google.";
};

export const initGoogleAuth = (onAuthSuccess, onAuthFailure) => {
  preloadGsiClient();
  return onAuthStateChanged(auth, (user) => {
    if (user && cachedAccessToken) {
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else if (!user) {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure(null);
    } else if (!isSigningIn) {
      // Usuario autenticado en Firebase tras recarga pero sin token OAuth en memoria:
      // se requiere re-autorización interactiva para obtener un accessToken vigente.
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure(user);
    }
  });
};

export const googleSignIn = async () => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token =
      credential?.accessToken ||
      result?._tokenResponse?.oauthAccessToken ||
      null;
    if (!token) {
      const err = new Error("Google no devolvió un token de acceso para Google Sheets. Verifica que aceptaste los permisos de hojas de cálculo.");
      err.code = "auth/missing-access-token";
      throw err;
    }
    cachedAccessToken = token;
    return {
      user: result.user,
      accessToken: cachedAccessToken,
    };
  } catch (error) {
    const wrapped = new Error(formatGoogleAuthError(error));
    wrapped.code = error?.code || "auth/unknown";
    wrapped.canTryDirectGsi = [
      "auth/unauthorized-domain",
      "auth/operation-not-allowed",
      "auth/operation-not-supported-in-this-environment",
      "auth/internal-error",
    ].includes(error?.code);
    throw wrapped;
  } finally {
    isSigningIn = false;
  }
};

export const googleDirectTokenSignIn = () => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.google?.accounts?.oauth2) {
      reject(new Error("El cliente directo de Google aún no está listo. Recarga la página e intenta nuevamente."));
      return;
    }
    if (!firebaseConfig?.oAuthClientId) {
      reject(new Error("No se encontró oAuthClientId en la configuración."));
      return;
    }

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: firebaseConfig.oAuthClientId,
        scope: SCOPES.join(" "),
        callback: (response) => {
          if (response?.error) {
            reject(new Error(`Error de autorización Google: ${response.error_description || response.error}`));
            return;
          }
          if (!response?.access_token) {
            reject(new Error("No se recibió token de acceso de Google."));
            return;
          }
          cachedAccessToken = response.access_token;
          resolve({
            user: auth.currentUser || {
              displayName: "Cuenta Google autorizada",
              email: "Sesión directa Google Sheets",
            },
            accessToken: cachedAccessToken,
          });
        },
        error_callback: (err) => {
          reject(new Error(err?.message || "Se cerró o bloqueó la ventana de autorización de Google."));
        },
      });
      tokenClient.requestAccessToken({ prompt: "consent" });
    } catch (err) {
      reject(err);
    }
  });
};

export const getAccessToken = async () => cachedAccessToken;

export const clearCachedAccessToken = () => {
  cachedAccessToken = null;
};

export const googleLogout = async () => {
  cachedAccessToken = null;
  try {
    await signOut(auth);
  } catch {
    // ignore signout error if using direct GIS token only
  }
};

export const getCurrentGoogleUser = () => auth.currentUser;
