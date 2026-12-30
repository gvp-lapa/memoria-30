// ==========================================================================
// Memória 30 — Controlador Principal, Cronômetro 30min e Navegação
// ==========================================================================

(function () {
  let state = loadState();
  let currentView = "daily";
  let timerRunning = false;
  let manualPaused = false;
  let autoPausedByIdle = false;
  let activeTechnique = null;
  let activeMode = "daily"; // "daily" | "free"
  let freeNumbersSubMode = "phonemes"; // "phonemes" | "pegs2d" | "sequence"
  let tickInterval = null;
  let tickSaveCounter = 0;
  let goalCelebratedToday = false;

  const INACTIVITY_SECONDS = 60;
  const INACTIVITY_MS = INACTIVITY_SECONDS * 1000;
  let lastActivityTs = 0;
  let idleTicks = [];
  let idleTimeout = null;
  let lastMousePos = null;

  const dailyArenaEl = document.getElementById("dailyArena");
  const freeArenaEl = document.getElementById("freeArena");
  const dailyDashboardEl = document.getElementById("dailyDashboard");
  const freeSelectorEl = document.getElementById("freeSelector");

  let activeArena = null;

  function formatMMSS(totalSec) {
    const sec = Math.max(0, Math.floor(totalSec));
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  // ========================================================================
  // Cronômetro Diário de 30 minutos (Automático por atividade + 60s inativo)
  // ========================================================================
  function clearInactivityTimer() {
    if (idleTimeout) {
      clearTimeout(idleTimeout);
      idleTimeout = null;
    }
  }

  function handleInactivityTimeout() {
    clearInactivityTimer();
    if (!timerRunning) return;

    const ticksToRevert = idleTicks.splice(0, idleTicks.length);
    if (ticksToRevert.length > 0) {
      revertActiveSeconds(state, ticksToRevert);
      const goalSec = (state.settings.dailyGoalMinutes || 30) * 60;
      if (ensureTodayLog(state).seconds < goalSec) {
        goalCelebratedToday = false;
      }
    }

    timerRunning = false;
    autoPausedByIdle = true;
    saveState(state);
    renderTimerUI();
    if (currentView === "daily" && !activeTechnique) {
      renderDailyDashboard();
    }
  }

  function scheduleInactivityCheck() {
    if (idleTimeout || !timerRunning || document.hidden) return;
    const remaining = Math.max(50, INACTIVITY_MS - (Date.now() - lastActivityTs));
    idleTimeout = setTimeout(() => {
      idleTimeout = null;
      if (!timerRunning || document.hidden) return;
      if (Date.now() - lastActivityTs < INACTIVITY_MS - 50) {
        scheduleInactivityCheck();
      } else {
        handleInactivityTimeout();
      }
    }, remaining);
  }

  function markUserActive(e = null) {
    if (document.hidden) return;
    if (e && e.target && e.target.closest && e.target.closest("#topTimerToggleBtn, #pauseDailyBtn")) {
      return;
    }
    if (e && e.type === "mousemove") {
      if (lastMousePos && e.clientX === lastMousePos.x && e.clientY === lastMousePos.y) {
        return;
      }
      lastMousePos = { x: e.clientX, y: e.clientY };
    }
    if (manualPaused) return;

    lastActivityTs = Date.now();
    idleTicks = [];

    if (!timerRunning) {
      autoPausedByIdle = false;
      startTimer(activeTechnique);
    } else {
      scheduleInactivityCheck();
    }
  }

  function startTimer(techId = null) {
    if (techId) activeTechnique = techId;
    manualPaused = false;
    autoPausedByIdle = false;
    if (!lastActivityTs) lastActivityTs = Date.now();
    if (timerRunning) {
      scheduleInactivityCheck();
      return;
    }
    timerRunning = true;
    scheduleInactivityCheck();
    if (!tickInterval) {
      tickInterval = setInterval(() => {
        if (!timerRunning || document.hidden) return;
        if (Date.now() - lastActivityTs >= INACTIVITY_MS) {
          handleInactivityTimeout();
          return;
        }
        const goalSec = (state.settings.dailyGoalMinutes || 30) * 60;
        const todayKey = getLocalDateKey();
        const prevSec = ensureTodayLog(state, todayKey).seconds;
        addActiveSecond(state, activeTechnique, todayKey);
        idleTicks.push({ dateKey: todayKey, techId: activeTechnique });
        if (idleTicks.length > INACTIVITY_SECONDS) {
          idleTicks.shift();
        }
        const nowSec = ensureTodayLog(state, todayKey).seconds;

        if (prevSec < goalSec && nowSec >= goalSec && !goalCelebratedToday) {
          goalCelebratedToday = true;
          if (state.settings.soundEnabled) {
            playTone(523.25, 110, "sine", 0.06);
            setTimeout(() => playTone(659.25, 110, "sine", 0.06), 120);
            setTimeout(() => playTone(783.99, 200, "sine", 0.07), 240);
          }
        }

        tickSaveCounter += 1;
        if (tickSaveCounter >= 5) {
          tickSaveCounter = 0;
          saveState(state);
        }
        renderTimerUI();
      }, 1000);
    }
    renderTimerUI();
  }

  function pauseTimer(isManual = true) {
    clearInactivityTimer();
    timerRunning = false;
    manualPaused = Boolean(isManual);
    autoPausedByIdle = false;
    idleTicks = [];
    saveState(state);
    renderTimerUI();
  }

  function toggleTimer() {
    if (timerRunning) {
      pauseTimer(true);
    } else {
      manualPaused = false;
      autoPausedByIdle = false;
      lastActivityTs = Date.now();
      idleTicks = [];
      startTimer(activeTechnique);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInactivityTimer();
      if (timerRunning) saveState(state);
    } else if (timerRunning) {
      if (Date.now() - lastActivityTs >= INACTIVITY_MS) {
        handleInactivityTimeout();
      } else {
        scheduleInactivityCheck();
      }
    }
  });

  window.addEventListener("beforeunload", () => {
    saveState(state);
  });

  function renderTimerUI() {
    const todayLog = ensureTodayLog(state);
    const goalSec = (state.settings.dailyGoalMinutes || 30) * 60;
    const spent = todayLog.seconds || 0;
    const left = Math.max(0, goalSec - spent);
    const pct = Math.min(100, Math.round((spent / goalSec) * 100));

    const pill = document.getElementById("dailyTimerPill");
    const topText = document.getElementById("topTimerText");
    const toggleBtn = document.getElementById("topTimerToggleBtn");
    const pauseDailyBtn = document.getElementById("pauseDailyBtn");

    if (topText) topText.textContent = `${formatMMSS(spent)} / ${formatMMSS(goalSec)}`;
    if (toggleBtn) toggleBtn.textContent = timerRunning ? "⏸" : "▶";
    if (pill) {
      pill.classList.toggle("running", timerRunning);
      pill.classList.toggle("goal-done", spent >= goalSec);
      if (timerRunning) {
        pill.title = `Cronômetro ativo — pausa e volta ${INACTIVITY_SECONDS}s após ${INACTIVITY_SECONDS}s de inatividade`;
      } else if (autoPausedByIdle) {
        pill.title = `Pausado após ${INACTIVITY_SECONDS}s de inatividade (${INACTIVITY_SECONDS}s estornados) — interaja para retomar`;
      } else if (manualPaused) {
        pill.title = "Cronômetro pausado manualmente — clique em ▶ para retomar";
      } else {
        pill.title = "O cronômetro inicia automaticamente quando você interagir";
      }
    }
    if (pauseDailyBtn) {
      pauseDailyBtn.classList.toggle("hidden", !timerRunning);
    }

    const ring = document.getElementById("dailyGoalRing");
    const pctText = document.getElementById("dailyPctText");
    if (ring) {
      const deg = Math.round((pct / 100) * 360);
      const color = spent >= goalSec ? "var(--success)" : "var(--primary)";
      ring.style.background = `conic-gradient(${color} ${deg}deg, var(--surface-2) ${deg}deg)`;
    }
    if (pctText) pctText.textContent = `${pct}%`;

    const spentEl = document.getElementById("dailyTimeSpent");
    const leftEl = document.getElementById("dailyTimeLeft");
    const goalBadge = document.getElementById("goalCompleteBadge");
    if (spentEl) spentEl.textContent = formatMMSS(spent);
    if (leftEl) leftEl.textContent = left > 0 ? formatMMSS(left) : "00:00 ✓";
    if (goalBadge) goalBadge.classList.toggle("hidden", spent < goalSec);

    const streaks = getGoalStreaks(state);
    const streakEl = document.getElementById("streakCount");
    if (streakEl) streakEl.textContent = String(streaks.goalStreak);
  }

  // ========================================================================
  // Navegação por Abas
  // ========================================================================
  function switchView(viewName) {
    if (activeArena) activeArena.cleanup();
    activeTechnique = null;
    dailyArenaEl.classList.add("hidden");
    dailyDashboardEl.classList.remove("hidden");
    freeArenaEl.classList.add("hidden");
    freeSelectorEl.classList.remove("hidden");

    currentView = viewName;
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${viewName}`);
    });

    if (viewName === "daily") renderDailyDashboard();
    else if (viewName === "free") renderFreeGrid();
    else if (viewName === "techniques") renderTechniquesView();
    else if (viewName === "stats") renderStatsView();
  }

  // ========================================================================
  // Arena Launcher
  // ========================================================================
  function launchTraining(techId, mode = "daily", customOpts = {}) {
    activeMode = mode;
    activeTechnique = techId;
    manualPaused = false;
    autoPausedByIdle = false;
    lastActivityTs = Date.now();
    idleTicks = [];
    startTimer(techId);

    const targetArenaEl = mode === "daily" ? dailyArenaEl : freeArenaEl;
    if (mode === "daily") {
      dailyDashboardEl.classList.add("hidden");
      dailyArenaEl.classList.remove("hidden");
    } else {
      freeSelectorEl.classList.add("hidden");
      freeArenaEl.classList.remove("hidden");
    }

    if (activeArena) activeArena.cleanup();
    activeArena = new GameArena(targetArenaEl, {
      getState: () => state,
      isDailyMode: () => activeMode === "daily",
      openPegsModal: (initialCode = "00", onUpdate = null) => openPegsModal(initialCode, onUpdate),
      onRoundFinish: (payload) => {
        const res = recordRoundResult(state, { ...payload, mode: activeMode });
        renderTimerUI();
        return res;
      },
      onNextDailyBlock: (finishedTechId) => {
        const todayLog = ensureTodayLog(state);
        const idx = TECHNIQUE_ORDER.indexOf(finishedTechId);
        let nextTech = TECHNIQUE_ORDER.find((id) => !todayLog.blocksDone[id]);
        if (!nextTech) {
          nextTech = TECHNIQUE_ORDER[(idx + 1) % TECHNIQUE_ORDER.length];
        }
        launchTraining(nextTech, "daily");
      },
      onExit: () => {
        activeTechnique = null;
        if (activeMode === "daily") {
          dailyArenaEl.classList.add("hidden");
          dailyDashboardEl.classList.remove("hidden");
          renderDailyDashboard();
        } else {
          freeArenaEl.classList.add("hidden");
          freeSelectorEl.classList.remove("hidden");
          renderFreeGrid();
        }
      }
    });

    activeArena.start(techId, customOpts);
  }

  // ========================================================================
  // VIEW 1: HOJE (30 MIN)
  // ========================================================================
  function renderDailyDashboard() {
    renderTimerUI();
    const todayLog = ensureTodayLog(state);
    const blockTargetSec = Math.max(60, (state.settings.blockMinutes || 6) * 60);
    const doneCount = TECHNIQUE_ORDER.filter((id) => todayLog.blocksDone[id]).length;

    document.getElementById("dailyBlocksDone").textContent = `${doneCount} / ${TECHNIQUE_ORDER.length}`;
    document.getElementById("dailyHeroSubtitle").textContent =
      `5 blocos de ${state.settings.blockMinutes} minutos (meta total: ${state.settings.dailyGoalMinutes} min/dia) combinando espaço, números, histórias, rostos e atenção.`;

    const nextPending = TECHNIQUE_ORDER.find((id) => !todayLog.blocksDone[id]) || TECHNIQUE_ORDER[0];
    const startBtn = document.getElementById("startDailyBtn");
    startBtn.textContent = doneCount === TECHNIQUE_ORDER.length
      ? `▶ Continuar Treinando (${TECHNIQUES_META[nextPending].shortName})`
      : `▶ Iniciar Bloco: ${TECHNIQUES_META[nextPending].shortName}`;
    startBtn.onclick = () => launchTraining(nextPending, "daily");

    const grid = document.getElementById("dailyBlocksGrid");
    grid.innerHTML = TECHNIQUE_ORDER.map((id, idx) => {
      const meta = TECHNIQUES_META[id];
      const tStat = state.techniqueStats[id];
      const sec = todayLog.blockSeconds[id] || 0;
      const isDone = Boolean(todayLog.blocksDone[id]);
      const pct = Math.min(100, Math.round((sec / blockTargetSec) * 100));
      return `
        <article class="block-card ${isDone ? "done" : ""}">
          <div class="block-top">
            <div class="block-title">
              <span class="block-icon" style="background:${meta.color}18; color:${meta.color}">${meta.icon}</span>
              <div>
                <div>${idx + 1}. ${meta.shortName}</div>
                <div class="muted small">Nível ${tStat.level}</div>
              </div>
            </div>
            <span class="block-status ${isDone ? "done" : ""}">${isDone ? "✓ Feito" : `${formatMMSS(sec)} / ${state.settings.blockMinutes}m`}</span>
          </div>
          <p class="muted small" style="margin:0">${meta.summary}</p>
          <div class="block-progress-bar">
            <div class="block-progress-fill" style="width:${isDone ? 100 : pct}%; background:${isDone ? "var(--success)" : meta.color}"></div>
          </div>
          <div class="block-meta-row">
            <span>Recorde: <strong>${tStat.bestSpan || "—"}</strong></span>
            <button type="button" class="btn btn-secondary btn-sm daily-block-play" data-tech="${id}">
              ${isDone ? "Reforçar" : "Treinar agora"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll(".daily-block-play").forEach((btn) => {
      btn.addEventListener("click", () => launchTraining(btn.dataset.tech, "daily"));
    });
  }

  // ========================================================================
  // VIEW 2: TREINO LIVRE
  // ========================================================================
  function renderFreeGrid() {
    const grid = document.getElementById("freeCardsGrid");
    grid.innerHTML = TECHNIQUE_ORDER.map((id) => {
      const meta = TECHNIQUES_META[id];
      const st = state.techniqueStats[id];
      const acc = st.totalItems > 0 ? `${Math.round((st.totalCorrect / st.totalItems) * 100)}%` : "—";

      let customControlHtml = "";
      if (id === "loci") {
        customControlHtml = `
          <select class="compact-select free-opt" data-opt="palaceId">
            ${state.palaces.map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === state.settings.selectedPalaceId ? "selected" : ""}>${escapeHtml(p.name)}</option>`).join("")}
          </select>
        `;
      } else if (id === "numbers") {
        const subModesHtml = `
          <div class="free-submodes" role="group" aria-label="Subcategorias do Sistema Major">
            <button type="button" class="free-submode-pill ${freeNumbersSubMode === "phonemes" ? "active" : ""}" data-num-submode="phonemes">🔤 Fonemas (0–9)</button>
            <button type="button" class="free-submode-pill ${freeNumbersSubMode === "pegs2d" ? "active" : ""}" data-num-submode="pegs2d">🧩 2 Dígitos ↔ Palavra</button>
            <button type="button" class="free-submode-pill ${freeNumbersSubMode === "sequence" ? "active" : ""}" data-num-submode="sequence">🔢 Sequência</button>
          </div>
        `;
        if (freeNumbersSubMode === "phonemes") {
          customControlHtml = `
            ${subModesHtml}
            <select class="compact-select free-opt" data-opt="direction">
              <option value="mixed">Misto (Fonema ↔ Dígito)</option>
              <option value="p2d">Fonema → Dígito</option>
              <option value="d2p">Dígito → Fonema</option>
            </select>
          `;
        } else if (freeNumbersSubMode === "pegs2d") {
          customControlHtml = `
            ${subModesHtml}
            <select class="compact-select free-opt" data-opt="smartMode">
              <option value="smart">🧠 Inteligente (Erros + Lentas)</option>
              <option value="focus">🎯 Só Difíceis</option>
              <option value="random">🔀 Aleatório</option>
            </select>
            <select class="compact-select free-opt" data-opt="direction">
              <option value="mixed">Misto (Número ↔ Palavra)</option>
              <option value="n2w">Número → Palavra</option>
              <option value="w2n">Palavra → Número</option>
            </select>
            <select class="compact-select free-opt" data-opt="range">
              <option value="all">Todos (00–99)</option>
              <option value="00-19">00–19</option>
              <option value="20-39">20–39</option>
              <option value="40-59">40–59</option>
              <option value="60-79">60–79</option>
              <option value="80-99">80–99</option>
            </select>
          `;
        } else {
          customControlHtml = `
            ${subModesHtml}
            <select class="compact-select free-opt" data-opt="digitCount">
              <option value="">Automático (Nível ${st.level})</option>
              <option value="4">4 dígitos (2 pares)</option>
              <option value="6">6 dígitos (3 pares)</option>
              <option value="10">10 dígitos (5 pares)</option>
              <option value="14">14 dígitos (7 pares)</option>
              <option value="20">20 dígitos (10 pares)</option>
            </select>
          `;
        }
      } else if (id === "nback") {
        customControlHtml = `
          <select class="compact-select free-opt" data-opt="nBack">
            <option value="">Automático (Nível ${st.level})</option>
            <option value="1">1-Back</option>
            <option value="2">2-Back</option>
            <option value="3">3-Back</option>
            <option value="4">4-Back</option>
          </select>
        `;
      }

      return `
        <article class="free-card" data-card-tech="${id}">
          <div class="block-top">
            <div class="block-title">
              <span class="block-icon" style="background:${meta.color}18; color:${meta.color}">${meta.icon}</span>
              <span>${meta.name}</span>
            </div>
            <span class="level-pill">Nível ${st.level}</span>
          </div>
          <p class="muted small" style="margin:0">${meta.summary}</p>
          <div class="block-meta-row">
            <span>Precisão média: <strong>${acc}</strong></span>
            <span>Melhor marca: <strong>${st.bestSpan || "—"}</strong></span>
          </div>
          <div class="free-controls">
            ${customControlHtml}
            <button type="button" class="btn btn-primary free-start-btn" data-tech="${id}">Treinar</button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-num-submode]").forEach((pill) => {
      pill.addEventListener("click", () => {
        freeNumbersSubMode = pill.dataset.numSubmode;
        renderFreeGrid();
      });
    });

    grid.querySelectorAll(".free-start-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tech = btn.dataset.tech;
        const card = btn.closest(".free-card");
        const opts = {};
        if (tech === "numbers") {
          opts.subMode = freeNumbersSubMode;
        }
        const numericOpts = new Set(["digitCount", "nBack"]);
        card.querySelectorAll(".free-opt").forEach((sel) => {
          if (sel.value) {
            opts[sel.dataset.opt] = numericOpts.has(sel.dataset.opt) ? Number(sel.value) : sel.value;
          }
        });
        launchTraining(tech, "free", opts);
      });
    });
  }

  // ========================================================================
  // VIEW 3: TÉCNICAS, CONVERSOR MAJOR E EDITOR DE PALÁCIOS
  // ========================================================================
  function renderTechniquesView() {
    renderGuides();
    renderMajorLab();
    renderPalaceEditor();
  }

  function renderGuides() {
    const el = document.getElementById("guidesList");
    el.innerHTML = TECHNIQUE_ORDER.map((id) => {
      const m = TECHNIQUES_META[id];
      return `
        <article class="guide-card">
          <h3><span>${m.icon}</span><span>${m.name}</span></h3>
          <p class="muted small">${m.summary}</p>
          <ol>${m.howTo.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
          <p class="tip-highlight small">💡 ${escapeHtml(m.tip)}</p>
        </article>
      `;
    }).join("");
  }

  function renderMajorLab() {
    const digitTable = document.getElementById("majorDigitTable");
    digitTable.innerHTML = MAJOR_DIGITS.map((d) => `
      <div class="major-digit-cell">
        <div><strong>${d.digit}</strong> → ${escapeHtml(d.sounds)}</div>
        <div class="muted small">${escapeHtml(d.mnemonic)}</div>
        <div class="small" style="margin-top:4px">Pino base: <strong>${escapeHtml(getPegForCode(state, d.digit))}</strong></div>
      </div>
    `).join("");

    const input = document.getElementById("majorTestInput");
    const out = document.getElementById("majorConverterResult");
    const updateConverter = () => {
      const digits = (input.value || "").replace(/\D/g, "");
      if (!digits) {
        out.innerHTML = `<p class="muted small">Digite ao menos 1 dígito para converter.</p>`;
        return;
      }
      const pairs = [];
      for (let i = 0; i < digits.length; i += 2) pairs.push(digits.slice(i, i + 2));
      out.innerHTML = pairs.map((p) => {
        const sounds = p.split("").map((d) => MAJOR_DIGITS[Number(d)].sounds.split(",")[0].trim()).join(" + ");
        const peg = getPegForCode(state, p);
        const candidates = (MAJOR_INDEX[p] || []).slice(0, 3);
        return `
          <div class="major-pair-card">
            <div class="major-pair-digits">${p}</div>
            <div class="major-pair-sounds">${escapeHtml(sounds)}</div>
            <div class="major-pair-peg">${escapeHtml(peg || "—")}</div>
            ${candidates.length ? `<div class="muted" style="font-size:0.72rem;margin-top:3px">Ex: ${escapeHtml(candidates.join(", "))}</div>` : ""}
          </div>
        `;
      }).join("");
    };
    input.oninput = updateConverter;
    updateConverter();

    const searchInput = document.getElementById("pegSearchInput");
    const pegsGrid = document.getElementById("pegsGrid");
    const allCodes = [
      ...Array.from({ length: 10 }, (_, i) => String(i)),
      ...Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0"))
    ];

    const drawPegs = () => {
      const q = normalizeAnswer(searchInput.value);
      const filtered = allCodes.filter((c) => {
        if (!q) return true;
        const peg = normalizeAnswer(getPegForCode(state, c));
        return c.includes(q) || peg.includes(q);
      });
      pegsGrid.innerHTML = filtered.map((c) => {
        const isCustom = Boolean(state.customPegs && state.customPegs[c]);
        const word = getPegForCode(state, c);
        return `
          <button type="button" class="peg-chip ${isCustom ? "custom" : ""}" data-code="${c}" title="Clique para personalizar o pino ${c}">
            <strong>${c}</strong><span>${escapeHtml(word || "definir")}</span>
          </button>
        `;
      }).join("");

      pegsGrid.querySelectorAll(".peg-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          const code = chip.dataset.code;
          if (code.length === 2) {
            openPegsModal(code, () => {
              drawPegs();
              updateConverter();
            });
            return;
          }
          const current = getPegForCode(state, code);
          const next = window.prompt(`Personalizar pino "${code}" (Sistema Major):`, current);
          if (next === null) return;
          const trimmed = next.trim();
          setCustomPegValue(state, code, trimmed);
          saveState(state);
          drawPegs();
          updateConverter();
        });
      });
    };

    searchInput.oninput = drawPegs;
    drawPegs();

    const trainPhonemesBtn = document.getElementById("trainMajorPhonemesBtn");
    if (trainPhonemesBtn) {
      trainPhonemesBtn.onclick = () => {
        freeNumbersSubMode = "phonemes";
        switchView("free");
        launchTraining("numbers", "free", { subMode: "phonemes" });
      };
    }
    const trainPegsBtn = document.getElementById("trainMajorPegsBtn");
    if (trainPegsBtn) {
      trainPegsBtn.onclick = () => {
        freeNumbersSubMode = "pegs2d";
        switchView("free");
        launchTraining("numbers", "free", { subMode: "pegs2d" });
      };
    }
  }

  function renderPalaceEditor() {
    const sel = document.getElementById("editorPalaceSelect");
    const list = document.getElementById("palaceStationsEditor");
    if (!sel.value || !state.palaces.some((p) => p.id === sel.value)) {
      sel.value = state.settings.selectedPalaceId || state.palaces[0].id;
    }

    const fillSelect = () => {
      const cur = sel.value || state.settings.selectedPalaceId;
      sel.innerHTML = state.palaces.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${p.stations.length})</option>`).join("");
      sel.value = state.palaces.some((p) => p.id === cur) ? cur : state.palaces[0].id;
    };

    const drawStations = () => {
      const palace = state.palaces.find((p) => p.id === sel.value) || state.palaces[0];
      list.innerHTML = palace.stations.map((st, idx) => `
        <div class="station-edit-row" data-idx="${idx}">
          <span class="recall-num">${idx + 1}</span>
          <input type="text" class="st-name-in" value="${escapeHtml(st.name)}" placeholder="Nome do ponto" />
          <input type="text" class="st-cue-in" value="${escapeHtml(st.cue || "")}" placeholder="Detalhe sensorial" />
          <button type="button" class="btn btn-ghost btn-sm st-del-btn" ${palace.stations.length <= 5 ? "disabled title='Mínimo de 5 pontos'" : "title='Remover ponto'"}>✕</button>
        </div>
      `).join("");

      list.querySelectorAll(".station-edit-row").forEach((row) => {
        const idx = Number(row.dataset.idx);
        row.querySelector(".st-name-in").addEventListener("change", (e) => {
          palace.stations[idx].name = e.target.value.trim() || `Ponto ${idx + 1}`;
          saveState(state);
        });
        row.querySelector(".st-cue-in").addEventListener("change", (e) => {
          palace.stations[idx].cue = e.target.value.trim();
          saveState(state);
        });
        row.querySelector(".st-del-btn").addEventListener("click", () => {
          if (palace.stations.length <= 5) return;
          palace.stations.splice(idx, 1);
          saveState(state);
          fillSelect();
          drawStations();
        });
      });
    };

    fillSelect();
    drawStations();

    sel.onchange = drawStations;

    document.getElementById("setDefaultPalaceBtn").onclick = () => {
      state.settings.selectedPalaceId = sel.value;
      state.settingsUpdatedAt = Date.now();
      saveState(state);
      alert("Palácio definido como padrão para seus treinos!");
    };

    document.getElementById("newPalaceBtn").onclick = () => {
      const name = window.prompt("Nome do novo Palácio da Memória (ex: Casa dos Pais, Escritório):");
      if (!name || !name.trim()) return;
      const id = `pal_${Date.now()}`;
      state.palaces.push({
        id,
        name: name.trim(),
        description: "Palácio personalizado",
        stations: [
          { name: "Entrada", cue: "Porta principal" },
          { name: "Ponto 2", cue: "Detalhe visual" },
          { name: "Ponto 3", cue: "Objeto marcante" },
          { name: "Ponto 4", cue: "Textura ou som" },
          { name: "Ponto 5", cue: "Final do trajeto" }
        ]
      });
      state.palacesUpdatedAt = Date.now();
      saveState(state);
      fillSelect();
      sel.value = id;
      drawStations();
    };

    document.getElementById("addStationForm").onsubmit = (e) => {
      e.preventDefault();
      const palace = state.palaces.find((p) => p.id === sel.value);
      const nameEl = document.getElementById("newStationName");
      const cueEl = document.getElementById("newStationCue");
      if (!palace || !nameEl.value.trim()) return;
      palace.stations.push({ name: nameEl.value.trim(), cue: cueEl.value.trim() });
      state.palacesUpdatedAt = Date.now();
      nameEl.value = "";
      cueEl.value = "";
      saveState(state);
      fillSelect();
      drawStations();
    };
  }

  // ========================================================================
  // VIEW 4: RENDIMENTO & ESTATÍSTICAS
  // ========================================================================
  function renderStatsView() {
    const todayLog = ensureTodayLog(state);
    const todayMin = Math.round(((todayLog.seconds || 0) / 60) * 10) / 10;
    const goalMin = state.settings.dailyGoalMinutes || 30;
    const streaks = getGoalStreaks(state);
    const score = getMemoryScore(state);

    let sumCorrect = 0;
    let sumItems = 0;
    let sumRounds = 0;
    TECHNIQUE_ORDER.forEach((id) => {
      const s = state.techniqueStats[id];
      sumCorrect += s.totalCorrect || 0;
      sumItems += s.totalItems || 0;
      sumRounds += s.totalRounds || 0;
    });
    const avgAcc = sumItems > 0 ? `${Math.round((sumCorrect / sumItems) * 100)}%` : "—";

    document.getElementById("statMemoryScore").textContent = String(score);
    document.getElementById("statTodayMin").textContent = `${todayMin} min`;
    document.getElementById("statTodaySub").textContent = `meta: ${goalMin} min`;
    document.getElementById("statDaysGoal").textContent = String(streaks.daysHitGoal);
    document.getElementById("statStreakSub").textContent = `ofensiva: ${streaks.goalStreak} dia(s)`;
    document.getElementById("statAvgAcc").textContent = avgAcc;
    document.getElementById("statTotalRounds").textContent = `${sumRounds} rodadas`;
    document.getElementById("chartGoalLabel").textContent = String(goalMin);

    renderDailyMinutesChart(document.getElementById("dailyMinutesChart"), state);

    const trendSel = document.getElementById("trendTechFilter");
    const drawTrend = () => {
      renderAccuracyTrendChart(document.getElementById("accuracyTrendChart"), state, trendSel.value);
    };
    trendSel.onchange = drawTrend;
    drawTrend();

    // Mastery Grid
    const masteryEl = document.getElementById("techMasteryList");
    masteryEl.innerHTML = TECHNIQUE_ORDER.map((id) => {
      const m = TECHNIQUES_META[id];
      const s = state.techniqueStats[id];
      const acc = s.totalItems > 0 ? Math.round((s.totalCorrect / s.totalItems) * 100) : 0;
      const mins = Math.round(((s.totalSeconds || 0) / 60) * 10) / 10;
      return `
        <div class="mastery-card">
          <div class="mastery-head">
            <span>${m.icon} ${m.shortName}</span>
            <span class="level-pill">Nível ${s.level}/10</span>
          </div>
          <div class="block-progress-bar">
            <div class="block-progress-fill" style="width:${s.level * 10}%; background:${m.color}"></div>
          </div>
          <div class="mastery-metrics">
            <span>Precisão: <strong>${s.totalItems > 0 ? `${acc}%` : "—"}</strong></span>
            <span>Recorde: <strong>${s.bestSpan || "—"}</strong></span>
            <span>Rodadas: <strong>${s.totalRounds}</strong></span>
            <span>Tempo: <strong>${mins} min</strong></span>
          </div>
        </div>
      `;
    }).join("");

    // Registro detalhado do Sistema Major (00-99)
    renderPegAnalyticsSection();

    // History Table
    const histWrap = document.getElementById("historyTableWrap");
    if (!state.history.length) {
      histWrap.innerHTML = `<p class="muted small">Nenhuma rodada concluída ainda. Inicie o bloco de hoje para registrar seu rendimento!</p>`;
    } else {
      histWrap.innerHTML = `
        <table class="history-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Técnica</th>
              <th>Nível</th>
              <th>Alcance</th>
              <th>Acerto</th>
              <th>Duração</th>
            </tr>
          </thead>
          <tbody>
            ${state.history.slice(0, 25).map((h) => {
              const m = TECHNIQUES_META[h.technique];
              const techLabel = m
                ? `${m.icon} ${escapeHtml(m.shortName)}${h.subModeLabel ? ` • ${escapeHtml(h.subModeLabel)}` : ""}`
                : escapeHtml(h.technique);
              const avgNote = h.avgResponseMs ? ` <span class="muted small">(${formatResponseSec(h.avgResponseMs)}/par)</span>` : "";
              return `
                <tr>
                  <td>${escapeHtml(h.date)}</td>
                  <td>${techLabel}</td>
                  <td>Nível ${h.level}</td>
                  <td>${h.span}</td>
                  <td><strong>${h.accuracy}%</strong> (${h.correct}/${h.total})</td>
                  <td>${h.durationSec}s${avgNote}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;
    }
  }

  let pegAnalyticsTab = "words"; // "words" | "log"
  function renderPegAnalyticsSection() {
    const kpisEl = document.getElementById("pegAnalyticsKpis");
    const bodyEl = document.getElementById("pegAnalyticsBody");
    const searchEl = document.getElementById("pegAnalyticsSearch");
    const filterEl = document.getElementById("pegAnalyticsFilter");
    const sortEl = document.getElementById("pegAnalyticsSort");
    const trainWeakBtn = document.getElementById("trainWeakPegsBtn");
    if (!kpisEl || !bodyEl) return;

    const summary = getPegGlobalSummary(state);
    kpisEl.innerHTML = `
      <div class="peg-kpi-chip"><span>Rodadas salvas</span><strong>${summary.totalAttempts}</strong></div>
      <div class="peg-kpi-chip"><span>Pares treinados</span><strong>${summary.practiced}/100</strong></div>
      <div class="peg-kpi-chip"><span>Precisão</span><strong>${summary.accuracy !== null ? `${summary.accuracy}%` : "—"}</strong></div>
      <div class="peg-kpi-chip"><span>Tempo médio</span><strong>${summary.avgMs ? formatResponseSec(summary.avgMs) : "—"}</strong></div>
      <div class="peg-kpi-chip is-error"><span>Com erros</span><strong>${summary.errorCount}</strong></div>
      <div class="peg-kpi-chip is-slow"><span>Lentas (≥ ${formatResponseSec(summary.slowThresholdMs)})</span><strong>${summary.slowCount}</strong></div>
      <div class="peg-kpi-chip is-mastered"><span>Dominadas</span><strong>${summary.masteredCount}</strong></div>
    `;

    if (trainWeakBtn) {
      trainWeakBtn.textContent = summary.weakCount > 0
        ? `🎯 Revisar Erradas e Lentas (${summary.weakCount})`
        : "🎯 Treinar 2 Dígitos (Inteligente)";
      trainWeakBtn.onclick = () => {
        freeNumbersSubMode = "pegs2d";
        switchView("free");
        launchTraining("numbers", "free", {
          subMode: "pegs2d",
          smartMode: summary.weakCount > 0 ? "focus" : "smart"
        });
      };
    }

    const syncFilterOptions = () => {
      if (!filterEl || !sortEl) return;
      if (pegAnalyticsTab === "log") {
        const cur = filterEl.value;
        filterEl.innerHTML = `
          <option value="all">Todas as rodadas</option>
          <option value="wrong">Somente erros</option>
          <option value="slow">Somente lentas</option>
          <option value="fast">Somente rápidas</option>
        `;
        if (["all", "wrong", "slow", "fast"].includes(cur)) filterEl.value = cur;
        else filterEl.value = "all";
        sortEl.classList.add("hidden");
      } else {
        const cur = filterEl.value;
        filterEl.innerHTML = `
          <option value="practiced">Praticadas</option>
          <option value="weak">Erradas e Lentas</option>
          <option value="error">Somente com erros</option>
          <option value="slow">Somente lentas</option>
          <option value="mastered">Dominadas</option>
          <option value="unseen">Não treinadas</option>
          <option value="all">Todas (00–99)</option>
        `;
        if (["practiced", "weak", "error", "slow", "mastered", "unseen", "all"].includes(cur)) filterEl.value = cur;
        else filterEl.value = "practiced";
        sortEl.classList.remove("hidden");
      }
    };

    const drawBody = () => {
      const q = normalizeAnswer(searchEl ? searchEl.value : "");
      const filterVal = filterEl ? filterEl.value : "practiced";
      const sortVal = sortEl ? sortEl.value : "priority";

      if (pegAnalyticsTab === "words") {
        const allCodes = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0"));
        let rows = allCodes.map((code) => {
          const st = state.pegStats?.[code] || null;
          const peg = getPegForCode(state, code);
          const info = getPegStatusInfo(st, summary.slowThresholdMs);
          return { code, peg, st, info };
        });

        rows = rows.filter((r) => {
          if (filterVal === "practiced" && (!r.st || !r.st.attempts)) return false;
          if (filterVal === "weak" && !r.info.isWeak) return false;
          if (filterVal === "error" && r.info.status !== "error") return false;
          if (filterVal === "slow" && r.info.status !== "slow") return false;
          if (filterVal === "mastered" && r.info.status !== "mastered") return false;
          if (filterVal === "unseen" && r.st && r.st.attempts > 0) return false;
          if (q) {
            return r.code.includes(q) || normalizeAnswer(r.peg).includes(q);
          }
          return true;
        });

        if (sortVal === "slowest") {
          rows.sort((a, b) => (b.info.avgMs || 0) - (a.info.avgMs || 0));
        } else if (sortVal === "mostWrong") {
          rows.sort((a, b) => ((b.st?.wrong || 0) - (a.st?.wrong || 0)) || ((b.info.errorRate || 0) - (a.info.errorRate || 0)));
        } else if (sortVal === "code") {
          rows.sort((a, b) => Number(a.code) - Number(b.code));
        } else {
          rows.sort((a, b) => b.info.priority - a.info.priority);
        }

        if (!rows.length) {
          bodyEl.innerHTML = `<p class="muted small" style="padding:12px 0">Nenhum par encontrado para este filtro. Pratique em <strong>2 Dígitos ↔ Palavra</strong> para registrar seus acertos, erros e tempos!</p>`;
          return;
        }

        bodyEl.innerHTML = `
          <table class="history-table peg-analytics-table">
            <thead>
              <tr>
                <th>Par</th>
                <th>Palavra</th>
                <th>Acertos / Erros</th>
                <th>Tempo médio</th>
                <th>Último</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => {
                const st = r.st;
                const attempts = st?.attempts || 0;
                const accText = attempts > 0
                  ? `<strong>${r.info.accuracy}%</strong> <span class="muted small">(${st.correct}✓ / ${st.wrong}✗)</span>`
                  : `<span class="muted small">—</span>`;
                const avgText = attempts > 0 ? `<strong>${formatResponseSec(r.info.avgMs)}</strong>` : "—";
                const lastText = attempts > 0
                  ? `${formatResponseSec(st.lastMs)} ${st.lastOk ? (st.lastSlow ? "🐢" : "✓") : "✗"}`
                  : "—";
                return `
                  <tr class="peg-row-clickable" data-open-peg="${r.code}" title="Clique para editar o pino ${r.code}">
                    <td><strong>${r.code}</strong></td>
                    <td>${escapeHtml(r.peg)}</td>
                    <td>${accText}</td>
                    <td>${avgText}</td>
                    <td>${lastText}</td>
                    <td><span class="peg-status-badge status-${r.info.status}">${escapeHtml(r.info.label)}</span></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        `;

        bodyEl.querySelectorAll("[data-open-peg]").forEach((row) => {
          row.addEventListener("click", () => {
            openPegsModal(row.dataset.openPeg, () => renderPegAnalyticsSection());
          });
        });
      } else {
        const attempts = Array.isArray(state.pegAttempts) ? state.pegAttempts : [];
        const filtered = attempts.filter((a) => {
          if (filterVal === "wrong" && a.ok) return false;
          if (filterVal === "slow" && !(a.ok && a.slow)) return false;
          if (filterVal === "fast" && !(a.ok && !a.slow)) return false;
          if (q) {
            return String(a.code || "").includes(q)
              || normalizeAnswer(a.peg).includes(q)
              || normalizeAnswer(a.given).includes(q);
          }
          return true;
        });

        if (!filtered.length) {
          bodyEl.innerHTML = `<p class="muted small" style="padding:12px 0">Nenhuma rodada registrada para este filtro ainda.</p>`;
          return;
        }

        const formatTimeStamp = (ts, dateStr) => {
          try {
            const d = new Date(ts);
            const hh = String(d.getHours()).padStart(2, "0");
            const mm = String(d.getMinutes()).padStart(2, "0");
            return `${dateStr} ${hh}:${mm}`;
          } catch (_) {
            return dateStr || "—";
          }
        };

        bodyEl.innerHTML = `
          <table class="history-table peg-analytics-table">
            <thead>
              <tr>
                <th>Quando</th>
                <th>Par</th>
                <th>Direção</th>
                <th>Resposta</th>
                <th>Resultado</th>
                <th>Tempo</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.slice(0, 120).map((a) => {
                const dirLabel = a.kind === "w2n" ? `${escapeHtml(a.peg)} → ${a.code}` : `${a.code} → ${escapeHtml(a.peg)}`;
                const statusCls = !a.ok ? "error" : a.slow ? "slow" : "mastered";
                const statusText = !a.ok ? "✗ Erro" : a.slow ? "🐢 Lenta" : "✓ Rápida";
                const givenText = a.given ? escapeHtml(a.given) : "—";
                return `
                  <tr>
                    <td class="small muted">${escapeHtml(formatTimeStamp(a.ts, a.date))}</td>
                    <td><strong>${escapeHtml(a.code)}</strong> • ${escapeHtml(a.peg)}</td>
                    <td class="small">${dirLabel}</td>
                    <td class="small">${givenText}${a.hintUsed ? " 💡" : ""}</td>
                    <td><span class="peg-status-badge status-${statusCls}">${statusText}</span></td>
                    <td><strong>${formatResponseSec(a.responseMs)}</strong></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
          ${filtered.length > 120 ? `<p class="muted small" style="margin-top:8px">Exibindo as 120 rodadas mais recentes de ${filtered.length} registradas.</p>` : ""}
        `;
      }
    };

    document.querySelectorAll("[data-peg-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.pegTab === pegAnalyticsTab);
      btn.onclick = () => {
        pegAnalyticsTab = btn.dataset.pegTab;
        document.querySelectorAll("[data-peg-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        syncFilterOptions();
        drawBody();
      };
    });

    syncFilterOptions();
    if (searchEl) searchEl.oninput = drawBody;
    if (filterEl) filterEl.onchange = drawBody;
    if (sortEl) sortEl.onchange = drawBody;
    drawBody();
  }

  // ========================================================================
  // Configurações & Backup
  // ========================================================================
  function openSettings() {
    const modal = document.getElementById("settingsModal");
    document.getElementById("goalMinutesInput").value = state.settings.dailyGoalMinutes || 30;
    document.getElementById("blockMinutesInput").value = state.settings.blockMinutes || 6;
    document.getElementById("includeAbstractCheck").checked = Boolean(state.settings.includeAbstract);
    document.getElementById("soundEnabledCheck").checked = Boolean(state.settings.soundEnabled);
    document.getElementById("speechEnabledCheck").checked = Boolean(state.settings.speechEnabled);

    const palSel = document.getElementById("defaultPalaceSelect");
    palSel.innerHTML = state.palaces.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join("");
    palSel.value = state.settings.selectedPalaceId || state.palaces[0].id;

    modal.classList.remove("hidden");
  }

  function closeSettings() {
    document.getElementById("settingsModal").classList.add("hidden");
  }

  // ========================================================================
  // Modal Editor de Pinos Major (00 a 99) + Lista de Coisas Relacionadas
  // ========================================================================
  let pegsModalSelectedCode = "00";
  let pegsModalOnUpdate = null;
  let pegsToastTimer = null;

  function openPegsModal(initialCode = "00", onUpdateCallback = null) {
    pegsModalSelectedCode = /^\d{2}$/.test(initialCode) ? initialCode : "00";
    pegsModalOnUpdate = typeof onUpdateCallback === "function" ? onUpdateCallback : null;

    const modal = document.getElementById("pegsManagerModal");
    const searchEl = document.getElementById("pegsModalSearch");
    const rangeEl = document.getElementById("pegsModalRange");
    if (searchEl) searchEl.value = "";
    if (rangeEl) rangeEl.value = "all";

    modal.classList.remove("hidden");
    renderPegsModal();
  }

  function closePegsModal() {
    document.getElementById("pegsManagerModal").classList.add("hidden");
    pegsModalOnUpdate = null;
  }

  function renderPegsModal() {
    const gridEl = document.getElementById("pegsModalGrid");
    const searchEl = document.getElementById("pegsModalSearch");
    const rangeEl = document.getElementById("pegsModalRange");
    const codeEl = document.getElementById("pegInspCode");
    const soundsEl = document.getElementById("pegInspSounds");
    const inputEl = document.getElementById("pegCustomInput");
    const hintEl = document.getElementById("pegWordCheckHint");
    const relatedEl = document.getElementById("pegRelatedList");
    const resetBtn = document.getElementById("pegResetDefaultBtn");

    const allCodes = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0"));
    const q = normalizeAnswer(searchEl.value);
    const rangeVal = rangeEl.value;

    const filtered = allCodes.filter((c) => {
      const n = Number(c);
      if (rangeVal === "00-19" && (n < 0 || n > 19)) return false;
      if (rangeVal === "20-39" && (n < 20 || n > 39)) return false;
      if (rangeVal === "40-59" && (n < 40 || n > 59)) return false;
      if (rangeVal === "60-79" && (n < 60 || n > 79)) return false;
      if (rangeVal === "80-99" && (n < 80 || n > 99)) return false;
      if (rangeVal === "custom" && !(state.customPegs && state.customPegs[c])) return false;

      if (!q) return true;
      const peg = normalizeAnswer(getPegForCode(state, c));
      const related = getRelatedMajorWords(c).some((w) => normalizeAnswer(w).includes(q));
      return c.includes(q) || peg.includes(q) || related;
    });

    gridEl.innerHTML = filtered.length
      ? filtered.map((c) => {
          const isCustom = Boolean(state.customPegs && state.customPegs[c]);
          const isSelected = c === pegsModalSelectedCode;
          const word = getPegForCode(state, c);
          return `
            <button type="button" class="peg-modal-item ${isCustom ? "custom" : ""} ${isSelected ? "selected" : ""}" data-modal-code="${c}">
              <strong>${c}</strong>
              <span>${escapeHtml(word)}</span>
            </button>
          `;
        }).join("")
      : `<div class="muted small" style="grid-column:1/-1;padding:16px;text-align:center;">Nenhum pino encontrado para esse filtro.</div>`;

    gridEl.querySelectorAll("[data-modal-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pegsModalSelectedCode = btn.dataset.modalCode;
        renderPegsModal();
      });
    });

    const sel = pegsModalSelectedCode;
    const currentPeg = getPegForCode(state, sel);
    const defaultPeg = MAJOR_DEFAULT_PEGS[sel] || "";
    const sounds = sel.split("").map((d) => MAJOR_DIGITS[Number(d)].sounds.split(",")[0].trim()).join(" + ");

    codeEl.textContent = sel;
    soundsEl.textContent = sounds;
    inputEl.value = currentPeg;
    resetBtn.disabled = !(state.customPegs && state.customPegs[sel]);

    const inspStatsEl = document.getElementById("pegInspStats");
    if (inspStatsEl) {
      const st = state.pegStats?.[sel];
      if (st && st.attempts > 0) {
        const info = getPegStatusInfo(st, getPegSlowThresholdMs(state));
        inspStatsEl.classList.remove("hidden");
        inspStatsEl.innerHTML = `
          <span>Acertos: <strong>${st.correct}/${st.attempts} (${info.accuracy}%)</strong></span>
          <span>Média: <strong>${formatResponseSec(info.avgMs)}</strong></span>
          <span class="peg-status-badge status-${info.status}">${escapeHtml(info.label)}</span>
        `;
      } else {
        inspStatsEl.classList.add("hidden");
        inspStatsEl.innerHTML = "";
      }
    }

    const updatePhoneticHint = (val) => {
      const clean = (val || "").trim();
      if (!clean) {
        hintEl.textContent = "";
        return;
      }
      const digits = wordToMajorDigits(clean);
      if (digits === sel) {
        hintEl.textContent = `✓ Conversão fonética exata: ${digits}`;
      } else if (digits.startsWith(sel)) {
        hintEl.textContent = `✓ Primeiros 2 sons formam ${sel} (palavra completa: ${digits})`;
      } else {
        hintEl.textContent = `ℹ️ Conversão fonética: ${digits || "sem consoantes"} (você pode usar qualquer palavra favorita)`;
      }
    };
    updatePhoneticHint(currentPeg);
    inputEl.oninput = () => updatePhoneticHint(inputEl.value);

    const relatedWords = getRelatedMajorWords(sel);
    relatedEl.innerHTML = relatedWords.map((w) => {
      const isCurrent = normalizeAnswer(w) === normalizeAnswer(currentPeg);
      return `
        <button type="button" class="peg-related-chip ${isCurrent ? "active" : ""}" data-related-word="${escapeHtml(w)}">
          ${escapeHtml(w)}
        </button>
      `;
    }).join("");

    relatedEl.querySelectorAll("[data-related-word]").forEach((chip) => {
      chip.addEventListener("click", () => {
        savePegChoice(sel, chip.dataset.relatedWord);
      });
    });
  }

  function savePegChoice(code, rawWord) {
    const trimmed = String(rawWord || "").trim();
    if (!trimmed) return;
    setCustomPegValue(state, code, trimmed);
    saveState(state);
    renderPegsModal();

    const toast = document.getElementById("pegSavedToast");
    if (toast) {
      toast.classList.remove("hidden");
      if (pegsToastTimer) clearTimeout(pegsToastTimer);
      pegsToastTimer = setTimeout(() => toast.classList.add("hidden"), 1500);
    }

    if (currentView === "techniques") renderMajorLab();
    if (pegsModalOnUpdate) pegsModalOnUpdate(code, getPegForCode(state, code));
  }

  function saveSettings() {
    state.settings.dailyGoalMinutes = Math.max(10, Math.min(120, Number(document.getElementById("goalMinutesInput").value) || 30));
    state.settings.blockMinutes = Math.max(2, Math.min(30, Number(document.getElementById("blockMinutesInput").value) || 6));
    state.settings.selectedPalaceId = document.getElementById("defaultPalaceSelect").value;
    state.settings.includeAbstract = document.getElementById("includeAbstractCheck").checked;
    state.settings.soundEnabled = document.getElementById("soundEnabledCheck").checked;
    state.settings.speechEnabled = document.getElementById("speechEnabledCheck").checked;
    state.settingsUpdatedAt = Date.now();
    saveState(state);
    closeSettings();
    renderTimerUI();
    if (currentView === "daily") renderDailyDashboard();
    else if (currentView === "stats") renderStatsView();
  }

  // ========================================================================
  // PWA (Service Worker + Instalação) e Modal de Sincronização em Nuvem
  // ========================================================================
  let deferredInstallPrompt = null;

  function registerPwaSupport() {
    if ("serviceWorker" in navigator) {
      const isSecureContext =
        window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
      if (isSecureContext) {
        navigator.serviceWorker.register("./sw.js").catch((err) => {
          console.warn("Service Worker não registrado:", err);
        });
      }
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById("pwaInstallBox")?.classList.remove("hidden");
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      document.getElementById("pwaInstallBox")?.classList.add("hidden");
    });
  }

  function setSyncFeedback(msg = "", type = "") {
    const el = document.getElementById("syncFeedbackMsg");
    if (!el) return;
    if (!msg) {
      el.classList.add("hidden");
      el.className = "sync-feedback hidden";
      el.textContent = "";
      return;
    }
    el.textContent = msg;
    el.className = `sync-feedback ${type ? `is-${type}` : ""}`;
  }

  function formatSyncTimestamp(ts) {
    if (!ts) return "Ainda não sincronizado";
    try {
      return new Date(ts).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    } catch (_) {
      return "Agora";
    }
  }

  function renderSyncUI(status) {
    if (!status) return;
    const pill = document.getElementById("syncPillBtn");
    const pillIcon = document.getElementById("syncPillIcon");
    const pillLabel = document.getElementById("syncPillLabel");

    const map = {
      unconfigured: { icon: "☁️", label: "Nuvem", cls: "", badge: "Não configurado", title: "Sincronização ainda não configurada", sub: "Siga o SETUP_SYNC.md para conectar o Firebase gratuito." },
      signed_out: { icon: "☁️", label: "Entrar", cls: "", badge: "Desconectado", title: "Entre para sincronizar", sub: "Faça login com o mesmo e-mail no tablet e no computador." },
      syncing: { icon: "🔄", label: "Sync...", cls: "is-syncing", badge: "Sincronizando", title: "Sincronizando com a nuvem...", sub: "Mesclando seu progresso entre dispositivos." },
      synced: { icon: "✅", label: "Nuvem", cls: "is-synced", badge: "Sincronizado", title: "Tudo sincronizado", sub: `Última atualização: ${formatSyncTimestamp(status.lastSyncAt)}` },
      offline: { icon: "📡", label: "Offline", cls: "is-offline", badge: "Offline", title: "Sem internet (modo offline)", sub: status.pendingPush ? "Alterações salvas localmente — sincronizarão assim que voltar online." : "Você pode treinar normalmente offline." },
      error: { icon: "⚠️", label: "Sync", cls: "is-error", badge: "Atenção", title: "Falha na sincronização", sub: status.lastError || "Toque em 'Sincronizar agora' para tentar novamente." }
    };

    const meta = map[status.state] || map.unconfigured;
    if (pill) {
      pill.className = `sync-pill ${meta.cls}`;
      pill.title = `${meta.title} — ${meta.sub}`;
    }
    if (pillIcon) pillIcon.textContent = meta.icon;
    if (pillLabel) pillLabel.textContent = meta.label;

    const titleEl = document.getElementById("syncStatusTitle");
    const badgeEl = document.getElementById("syncStatusBadge");
    const subEl = document.getElementById("syncStatusSub");
    if (titleEl) titleEl.textContent = meta.title;
    if (badgeEl) {
      badgeEl.textContent = meta.badge;
      badgeEl.className = `sync-badge ${meta.cls}`;
    }
    if (subEl) subEl.textContent = meta.sub;

    const uncfgBox = document.getElementById("syncUnconfiguredBox");
    const authBox = document.getElementById("syncAuthBox");
    const accBox = document.getElementById("syncAccountBox");

    if (uncfgBox) uncfgBox.classList.toggle("hidden", status.configured);
    if (authBox) authBox.classList.toggle("hidden", !status.configured || Boolean(status.user));
    if (accBox) accBox.classList.toggle("hidden", !status.configured || !status.user);

    const emailEl = document.getElementById("syncUserEmail");
    const lastEl = document.getElementById("syncLastTime");
    const devEl = document.getElementById("syncDeviceId");
    if (emailEl) emailEl.textContent = status.user?.email || "—";
    if (lastEl) lastEl.textContent = formatSyncTimestamp(status.lastSyncAt);
    if (devEl) devEl.textContent = status.deviceId || "—";
  }

  function openSyncModal() {
    setSyncFeedback("");
    if (window.MemoriaSync) renderSyncUI(window.MemoriaSync.getStatus());
    document.getElementById("syncModal")?.classList.remove("hidden");
  }

  function closeSyncModal() {
    document.getElementById("syncModal")?.classList.add("hidden");
  }

  function applyMergedCloudState(merged) {
    state = merged;
    saveState(state, { skipSync: true });
    goalCelebratedToday = ensureTodayLog(state).seconds >= (state.settings.dailyGoalMinutes || 30) * 60;
    applyTheme(state.settings.theme || "light");
    renderTimerUI();
    if (!activeTechnique) {
      if (currentView === "daily") renderDailyDashboard();
      else if (currentView === "free") renderFreeSelector();
      else if (currentView === "techniques") renderTechniquesView();
      else if (currentView === "stats") renderStatsView();
    }
    const pegsModal = document.getElementById("pegsManagerModal");
    if (pegsModal && !pegsModal.classList.contains("hidden")) {
      renderPegsModal();
    }
  }

  function parseFirebaseConfigInput(rawText) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) throw new Error("Cole o JSON ou o objeto firebaseConfig.");
    try {
      return JSON.parse(trimmed);
    } catch (_) {
      // Aceita também o snippet JS copiado direto do console do Firebase
      const fields = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
      const out = {};
      fields.forEach((k) => {
        const m = trimmed.match(new RegExp(`${k}\\s*:\\s*["']([^"']+)["']`));
        if (m) out[k] = m[1];
      });
      return out;
    }
  }

  // ========================================================================
  // Inicialização de Eventos
  // ========================================================================
  function init() {
    registerPwaSupport();
    applyTheme(state.settings.theme || "light");

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll("[data-tech-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.techTab;
        document.querySelectorAll("[data-tech-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tech-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `techTab-${target}`));
      });
    });

    document.getElementById("topTimerToggleBtn").addEventListener("click", toggleTimer);
    document.getElementById("pauseDailyBtn").addEventListener("click", () => pauseTimer(true));

    ["pointerdown", "keydown", "input", "wheel", "touchstart", "mousemove", "scroll"].forEach((evt) => {
      window.addEventListener(evt, markUserActive, { passive: true, capture: true });
    });

    document.getElementById("themeToggleBtn").addEventListener("click", () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      state.settingsUpdatedAt = Date.now();
      applyTheme(state.settings.theme);
      saveState(state);
    });

    document.getElementById("settingsBtn").addEventListener("click", openSettings);
    document.getElementById("closeSettingsBtn").addEventListener("click", closeSettings);
    document.getElementById("saveSettingsBtn").addEventListener("click", saveSettings);

    // Eventos de Sincronização em Nuvem + PWA
    document.getElementById("syncPillBtn")?.addEventListener("click", openSyncModal);
    document.getElementById("openSyncFromBackupBtn")?.addEventListener("click", openSyncModal);
    document.getElementById("closeSyncModalBtn")?.addEventListener("click", closeSyncModal);
    document.getElementById("syncModal")?.addEventListener("click", (e) => {
      if (e.target.id === "syncModal") closeSyncModal();
    });

    document.getElementById("installPwaBtn")?.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch (_) {}
      deferredInstallPrompt = null;
      document.getElementById("pwaInstallBox")?.classList.add("hidden");
    });

    document.getElementById("saveFirebaseConfigBtn")?.addEventListener("click", async () => {
      try {
        const raw = document.getElementById("firebaseConfigPaste")?.value || "";
        const cfg = parseFirebaseConfigInput(raw);
        await window.MemoriaSync.saveCustomConfig(cfg);
        setSyncFeedback("Configuração salva! Agora entre ou crie sua conta abaixo.", "ok");
      } catch (err) {
        setSyncFeedback(err.message || "Configuração inválida.", "error");
      }
    });

    document.getElementById("syncAuthBox")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("syncEmailInput").value;
      const pass = document.getElementById("syncPasswordInput").value;
      setSyncFeedback("Entrando e sincronizando...", "");
      try {
        await window.MemoriaSync.signIn(email, pass);
        setSyncFeedback("Conectado e sincronizado com sucesso!", "ok");
      } catch (err) {
        setSyncFeedback(err.message || "Não foi possível entrar.", "error");
      }
    });

    document.getElementById("syncSignupBtn")?.addEventListener("click", async () => {
      const email = document.getElementById("syncEmailInput").value;
      const pass = document.getElementById("syncPasswordInput").value;
      if (!email || pass.length < 6) {
        setSyncFeedback("Informe um e-mail válido e uma senha com pelo menos 6 caracteres.", "error");
        return;
      }
      setSyncFeedback("Criando conta e enviando seu progresso...", "");
      try {
        await window.MemoriaSync.signUp(email, pass);
        setSyncFeedback("Conta criada! Seu progresso já está salvo na nuvem.", "ok");
      } catch (err) {
        setSyncFeedback(err.message || "Não foi possível criar a conta.", "error");
      }
    });

    document.getElementById("syncNowBtn")?.addEventListener("click", async () => {
      setSyncFeedback("Sincronizando...", "");
      const res = await window.MemoriaSync.syncNow({ forcePush: true });
      if (res.ok) setSyncFeedback("Sincronizado com sucesso!", "ok");
      else setSyncFeedback(res.error || "Não foi possível sincronizar agora.", "error");
    });

    document.getElementById("syncLogoutBtn")?.addEventListener("click", async () => {
      await window.MemoriaSync.signOut();
      setSyncFeedback("Você saiu da conta. Seus dados continuam salvos localmente.", "");
    });

    if (window.MemoriaSync) {
      window.MemoriaSync.onStatusChange(renderSyncUI);
      window.MemoriaSync.init({
        getState: () => state,
        onMergedState: applyMergedCloudState
      });
    }

    document.getElementById("openPegsFromSettingsBtn").addEventListener("click", () => {
      openPegsModal("00");
    });
    document.getElementById("closePegsModalBtn").addEventListener("click", closePegsModal);
    document.getElementById("pegsManagerModal").addEventListener("click", (e) => {
      if (e.target.id === "pegsManagerModal") closePegsModal();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const syncModal = document.getElementById("syncModal");
      const pegsModal = document.getElementById("pegsManagerModal");
      const settingsModal = document.getElementById("settingsModal");
      if (syncModal && !syncModal.classList.contains("hidden")) {
        e.preventDefault();
        closeSyncModal();
      } else if (pegsModal && !pegsModal.classList.contains("hidden")) {
        e.preventDefault();
        closePegsModal();
      } else if (settingsModal && !settingsModal.classList.contains("hidden")) {
        e.preventDefault();
        closeSettings();
      }
    });
    document.getElementById("pegsModalSearch").addEventListener("input", renderPegsModal);
    document.getElementById("pegsModalRange").addEventListener("change", renderPegsModal);
    document.getElementById("pegInspPrevBtn").addEventListener("click", () => {
      const prev = (Number(pegsModalSelectedCode) + 99) % 100;
      pegsModalSelectedCode = String(prev).padStart(2, "0");
      renderPegsModal();
    });
    document.getElementById("pegInspNextBtn").addEventListener("click", () => {
      const next = (Number(pegsModalSelectedCode) + 1) % 100;
      pegsModalSelectedCode = String(next).padStart(2, "0");
      renderPegsModal();
    });
    document.getElementById("pegEditForm").addEventListener("submit", (e) => {
      e.preventDefault();
      savePegChoice(pegsModalSelectedCode, document.getElementById("pegCustomInput").value);
    });
    document.getElementById("pegResetDefaultBtn").addEventListener("click", () => {
      setCustomPegValue(state, pegsModalSelectedCode, "");
      saveState(state);
      renderPegsModal();
      if (currentView === "techniques") renderMajorLab();
      if (pegsModalOnUpdate) pegsModalOnUpdate(pegsModalSelectedCode, getPegForCode(state, pegsModalSelectedCode));
    });

    document.getElementById("exportBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `memoria30-backup-${getLocalDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    document.getElementById("importInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !parsed.techniqueStats) throw new Error("Formato inválido");
          parsed.embeddedSeedVersion = EMBEDDED_SEED_VERSION;
          memoriaStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          state = loadState();
          saveState(state);
          idleTicks = [];
          goalCelebratedToday = ensureTodayLog(state).seconds >= (state.settings.dailyGoalMinutes || 30) * 60;
          applyTheme(state.settings.theme || "light");
          renderTimerUI();
          renderStatsView();
          alert("Backup importado com sucesso!");
        } catch (err) {
          alert("Não foi possível importar este arquivo JSON.");
        } finally {
          e.target.value = "";
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("resetProgressBtn").addEventListener("click", () => {
      if (!window.confirm("Tem certeza que deseja zerar todo o histórico, níveis e tempo acumulado?")) return;
      memoriaStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      state.embeddedSeedVersion = EMBEDDED_SEED_VERSION;
      state.resetAt = Date.now();
      idleTicks = [];
      goalCelebratedToday = false;
      if (timerRunning) lastActivityTs = Date.now();
      saveState(state);
      applyTheme(state.settings.theme);
      renderTimerUI();
      renderStatsView();
    });

    renderDailyDashboard();
  }

  init();
})();
