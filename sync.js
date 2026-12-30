// ==========================================================================
// Memória 30 — Sincronização em Nuvem (Firebase Auth + Firestore + Offline)
// ==========================================================================

(function () {
  const FIREBASE_SDK_VERSION = "10.14.1";
  const OVERRIDE_CONFIG_KEY = "mnemo30_firebase_config_override";
  const PENDING_SYNC_KEY = "mnemo30_pending_sync";

  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let fbModules = null;
  let currentUser = null;
  let unsubscribeDoc = null;
  let pushTimer = null;
  let isSyncing = false;
  let isApplyingRemote = false;
  let lastSyncAt = null;
  let lastError = null;
  let pendingPush = false;

  let getStateFn = null;
  let onMergedStateFn = null;
  let statusListeners = new Set();

  function loadOverrideConfig() {
    try {
      const raw = memoriaStorage.getItem(OVERRIDE_CONFIG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function getActiveConfig() {
    const fileCfg = window.MEMORIA_FIREBASE_CONFIG || {};
    if (isConfigValid(fileCfg)) return fileCfg;
    const overrideCfg = loadOverrideConfig();
    if (isConfigValid(overrideCfg)) return overrideCfg;
    return null;
  }

  function isConfigValid(cfg) {
    return Boolean(
      cfg &&
      typeof cfg.apiKey === "string" && cfg.apiKey.trim().length > 10 &&
      typeof cfg.authDomain === "string" && cfg.authDomain.trim().length > 3 &&
      typeof cfg.projectId === "string" && cfg.projectId.trim().length > 2
    );
  }

  function markPending(flag) {
    pendingPush = Boolean(flag);
    try {
      if (pendingPush) memoriaStorage.setItem(PENDING_SYNC_KEY, "1");
      else memoriaStorage.removeItem(PENDING_SYNC_KEY);
    } catch (_) {}
  }

  function getStatus() {
    const cfg = getActiveConfig();
    const online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
    let state = "unconfigured";
    if (!cfg) {
      state = "unconfigured";
    } else if (!online) {
      state = "offline";
    } else if (!currentUser) {
      state = "signed_out";
    } else if (isSyncing) {
      state = "syncing";
    } else if (lastError) {
      state = "error";
    } else {
      state = "synced";
    }

    return {
      state,
      online,
      configured: Boolean(cfg),
      usingOverrideConfig: !isConfigValid(window.MEMORIA_FIREBASE_CONFIG) && Boolean(loadOverrideConfig()),
      user: currentUser ? { uid: currentUser.uid, email: currentUser.email || "" } : null,
      lastSyncAt,
      lastError,
      pendingPush,
      deviceId: typeof getDeviceId === "function" ? getDeviceId() : ""
    };
  }

  function emitStatus() {
    const snapshot = getStatus();
    statusListeners.forEach((fn) => {
      try { fn(snapshot); } catch (_) {}
    });
  }

  function translateFirebaseError(err) {
    const code = err?.code || "";
    const msg = String(err?.message || "");
    if (code === "auth/invalid-email") return "E-mail inválido.";
    if (code === "auth/user-disabled") return "Esta conta está desativada.";
    if (code === "auth/user-not-found" || code === "auth/wrong-password" || code === "auth/invalid-credential") {
      return "E-mail ou senha incorretos.";
    }
    if (code === "auth/email-already-in-use") return "Este e-mail já está cadastrado. Use 'Entrar'.";
    if (code === "auth/weak-password") return "A senha precisa ter pelo menos 6 caracteres.";
    if (code === "auth/network-request-failed") return "Sem conexão com a internet no momento.";
    if (code === "auth/too-many-requests") return "Muitas tentativas. Aguarde alguns instantes.";
    if (code === "auth/operation-not-allowed") {
      return "Ative 'E-mail/Senha' em Authentication → Sign-in method no console do Firebase.";
    }
    if (code === "permission-denied" || msg.includes("permission-denied")) {
      return "Permissão negada no Firestore. Confira as regras de segurança no SETUP_SYNC.md.";
    }
    if (code === "unavailable") return "Serviço temporariamente indisponível (offline).";
    return err?.message || "Erro ao sincronizar com a nuvem.";
  }

  async function ensureFirebaseInitialized() {
    const cfg = getActiveConfig();
    if (!cfg) return false;
    if (fbApp && fbAuth && fbDb && fbModules) return true;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return false;

    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);

    fbModules = { appMod, authMod, fsMod };
    const existing = appMod.getApps();
    fbApp = existing.length ? existing[0] : appMod.initializeApp(cfg);
    fbAuth = authMod.getAuth(fbApp);
    fbDb = fsMod.getFirestore(fbApp);

    try {
      await authMod.setPersistence(fbAuth, authMod.browserLocalPersistence);
    } catch (_) {}

    authMod.onAuthStateChanged(fbAuth, async (user) => {
      currentUser = user || null;
      lastError = null;
      detachSnapshot();
      emitStatus();
      if (currentUser) {
        await syncNow({ forcePush: true });
        attachSnapshot();
      }
    });

    return true;
  }

  function getUserDocRef() {
    if (!fbDb || !fbModules || !currentUser) return null;
    return fbModules.fsMod.doc(fbDb, "users", currentUser.uid, "memoria30", "state");
  }

  function detachSnapshot() {
    if (unsubscribeDoc) {
      try { unsubscribeDoc(); } catch (_) {}
      unsubscribeDoc = null;
    }
  }

  function attachSnapshot() {
    detachSnapshot();
    const ref = getUserDocRef();
    if (!ref) return;

    unsubscribeDoc = fbModules.fsMod.onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        if (!data || !data.payload) return;
        // Ignora eco imediato do próprio dispositivo se já estiver atualizado
        if (data.lastWriterDeviceId === getDeviceId() && !pendingPush) {
          lastSyncAt = Date.now();
          lastError = null;
          emitStatus();
          return;
        }
        applyRemotePayload(data.payload);
      },
      (err) => {
        lastError = translateFirebaseError(err);
        emitStatus();
      }
    );
  }

  function applyRemotePayload(remotePayload) {
    if (!getStateFn || !onMergedStateFn || !remotePayload) return;
    try {
      isApplyingRemote = true;
      const localState = getStateFn();
      const merged = mergeStates(localState, remotePayload);
      const localStr = JSON.stringify(localState);
      const mergedStr = JSON.stringify(merged);
      const remoteStr = JSON.stringify(remotePayload);

      if (mergedStr !== localStr) {
        onMergedStateFn(merged);
      }
      lastSyncAt = Date.now();
      lastError = null;

      // Se o merge produziu algo mais novo que a nuvem (ex.: treino offline local), reenvia o resultado mesclado
      if (mergedStr !== remoteStr) {
        schedulePush(600);
      } else {
        markPending(false);
      }
    } finally {
      isApplyingRemote = false;
      emitStatus();
    }
  }

  async function syncNow({ forcePush = false } = {}) {
    const cfg = getActiveConfig();
    if (!cfg) {
      emitStatus();
      return { ok: false, reason: "unconfigured" };
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      markPending(true);
      emitStatus();
      return { ok: false, reason: "offline" };
    }

    try {
      const ready = await ensureFirebaseInitialized();
      if (!ready || !currentUser) {
        emitStatus();
        return { ok: false, reason: "signed_out" };
      }
      const ref = getUserDocRef();
      if (!ref || !getStateFn) return { ok: false, reason: "no_ref" };

      isSyncing = true;
      lastError = null;
      emitStatus();

      const snap = await fbModules.fsMod.getDoc(ref);
      const localState = getStateFn();
      let finalState = localState;
      let needsUpload = forcePush || pendingPush || !snap.exists();

      if (snap.exists() && snap.data()?.payload) {
        const remotePayload = snap.data().payload;
        finalState = mergeStates(localState, remotePayload);
        const localStr = JSON.stringify(localState);
        const remoteStr = JSON.stringify(remotePayload);
        const finalStr = JSON.stringify(finalState);

        if (finalStr !== localStr && onMergedStateFn) {
          isApplyingRemote = true;
          try { onMergedStateFn(finalState); } finally { isApplyingRemote = false; }
        }
        if (finalStr !== remoteStr) {
          needsUpload = true;
        }
      }

      if (needsUpload) {
        // Garante que apenas JSON puro (sem undefined) vai para o Firestore
        const cleanPayload = JSON.parse(JSON.stringify(finalState));
        await fbModules.fsMod.setDoc(ref, {
          schemaVersion: 1,
          updatedAt: Date.now(),
          lastWriterDeviceId: getDeviceId(),
          payload: cleanPayload
        });
      }

      lastSyncAt = Date.now();
      lastError = null;
      markPending(false);
      isSyncing = false;
      emitStatus();
      return { ok: true };
    } catch (err) {
      isSyncing = false;
      lastError = translateFirebaseError(err);
      markPending(true);
      emitStatus();
      return { ok: false, error: lastError };
    }
  }

  function schedulePush(delayMs = 2500) {
    if (isApplyingRemote) return;
    if (!getActiveConfig()) return;
    markPending(true);

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      emitStatus();
      return;
    }
    if (!currentUser) return;

    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      syncNow({ forcePush: true });
    }, delayMs);
  }

  async function signIn(email, password) {
    await ensureFirebaseInitialized();
    if (!fbAuth || !fbModules) throw new Error("Configure o Firebase antes de entrar.");
    try {
      const cred = await fbModules.authMod.signInWithEmailAndPassword(fbAuth, email.trim(), password);
      currentUser = cred.user;
      lastError = null;
      emitStatus();
      await syncNow({ forcePush: true });
      attachSnapshot();
      return cred.user;
    } catch (err) {
      throw new Error(translateFirebaseError(err));
    }
  }

  async function signUp(email, password) {
    await ensureFirebaseInitialized();
    if (!fbAuth || !fbModules) throw new Error("Configure o Firebase antes de criar conta.");
    try {
      const cred = await fbModules.authMod.createUserWithEmailAndPassword(fbAuth, email.trim(), password);
      currentUser = cred.user;
      lastError = null;
      emitStatus();
      await syncNow({ forcePush: true });
      attachSnapshot();
      return cred.user;
    } catch (err) {
      throw new Error(translateFirebaseError(err));
    }
  }

  async function signOut() {
    detachSnapshot();
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
    }
    if (fbAuth && fbModules) {
      await fbModules.authMod.signOut(fbAuth);
    }
    currentUser = null;
    lastError = null;
    emitStatus();
  }

  async function saveCustomConfig(cfgObj) {
    if (!isConfigValid(cfgObj)) {
      throw new Error("Configuração inválida. Inclua apiKey, authDomain e projectId.");
    }
    memoriaStorage.setItem(OVERRIDE_CONFIG_KEY, JSON.stringify(cfgObj));
    // Reinicializa Firebase se ainda não havia inicializado
    if (!fbApp) {
      await ensureFirebaseInitialized();
    }
    emitStatus();
  }

  function clearCustomConfig() {
    memoriaStorage.removeItem(OVERRIDE_CONFIG_KEY);
    emitStatus();
  }

  function init({ getState, onMergedState } = {}) {
    getStateFn = getState;
    onMergedStateFn = onMergedState;
    pendingPush = memoriaStorage.getItem(PENDING_SYNC_KEY) === "1";

    window.addEventListener("online", () => {
      emitStatus();
      if (getActiveConfig()) {
        ensureFirebaseInitialized().then(() => {
          if (currentUser) syncNow({ forcePush: pendingPush });
        }).catch(() => {});
      }
    });

    window.addEventListener("offline", () => {
      emitStatus();
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && currentUser && navigator.onLine !== false) {
        syncNow({ forcePush: pendingPush });
      }
    });

    emitStatus();
    if (getActiveConfig() && navigator.onLine !== false) {
      ensureFirebaseInitialized().catch((err) => {
        lastError = translateFirebaseError(err);
        emitStatus();
      });
    }
  }

  window.MemoriaSync = {
    init,
    getStatus,
    onStatusChange(fn) {
      statusListeners.add(fn);
      try { fn(getStatus()); } catch (_) {}
      return () => statusListeners.delete(fn);
    },
    notifyLocalChange() {
      schedulePush(2500);
    },
    syncNow,
    signIn,
    signUp,
    signOut,
    saveCustomConfig,
    clearCustomConfig
  };
})();
