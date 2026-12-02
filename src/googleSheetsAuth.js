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

export const initGoogleAuth = (onAuthSuccess, onAuthFailure) => {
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
    if (!credential?.accessToken) {
      throw new Error("No se pudo obtener el token de acceso de Google.");
    }
    cachedAccessToken = credential.accessToken;
    return {
      user: result.user,
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async () => cachedAccessToken;

export const clearCachedAccessToken = () => {
  cachedAccessToken = null;
};

export const googleLogout = async () => {
  cachedAccessToken = null;
  await signOut(auth);
};

export const getCurrentGoogleUser = () => auth.currentUser;
