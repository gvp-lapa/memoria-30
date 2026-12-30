// ==========================================================================
// Memória 30 — Motores de Treino das 5 Técnicas de Memorização
// ==========================================================================

function normalizeAnswer(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandomWords(count, includeAbstract = false) {
  const pool = includeAbstract
    ? [...CONCRETE_WORDS, ...ABSTRACT_WORDS.slice(0, 45)]
    : [...CONCRETE_WORDS];
  return shuffleArray(pool).slice(0, count);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Beep suave via Web Audio API (sem arquivos externos)
function playTone(freq = 520, durationMs = 90, type = "sine", volume = 0.06) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._mnemoAudioCtx) window._mnemoAudioCtx = new AudioCtx();
    const ctx = window._mnemoAudioCtx;
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch (_) {}
}

function speakPt(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "pt-BR";
    u.rate = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const pt = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("pt"));
    if (pt) u.voice = pt;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

// ==========================================================================
// Controlador unificado da Arena de Jogos
// ==========================================================================
class GameArena {
  constructor(containerEl, context) {
    this.container = containerEl;
    this.ctx = context; // { getState, onRoundFinish, onExit, isDailyMode }
    this.activeTimer = null;
    this.activeInterval = null;
    this.keyHandler = null;
    this.roundStartTs = null;
    this.currentGame = null;
  }

  cleanup() {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.activeInterval) {
      clearInterval(this.activeInterval);
      this.activeInterval = null;
    }
    if (this.keyHandler) {
      window.removeEventListener("keydown", this.keyHandler);
      this.keyHandler = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  start(techniqueId, customOptions = {}) {
    this.cleanup();
    this.lastLaunch = { techId: techniqueId, opts: { ...customOptions } };
    const state = this.ctx.getState();
    const stats = state.techniqueStats[techniqueId] || { level: 1 };
    const level = customOptions.level || stats.level || 1;
    this.roundStartTs = Date.now();

    if (techniqueId === "loci") this.runLoci(level, customOptions);
    else if (techniqueId === "numbers") this.runNumbers(level, customOptions);
    else if (techniqueId === "chain") this.runChain(level, customOptions);
    else if (techniqueId === "faces") this.runFaces(level, customOptions);
    else if (techniqueId === "nback") this.runNBack(level, customOptions);
  }

  getElapsedSec() {
    return this.roundStartTs ? Math.max(1, Math.round((Date.now() - this.roundStartTs) / 1000)) : 0;
  }

  renderHeader(techId, level, subtitle, showTipBtn = true) {
    const meta = TECHNIQUES_META[techId];
    return `
      <div class="game-topbar">
        <div class="game-title-wrap">
          <span class="game-badge" style="background:${meta.color}18; color:${meta.color}; border-color:${meta.color}40">
            ${meta.icon} ${meta.name}
          </span>
          <span class="level-pill">Nível ${level}</span>
        </div>
        <div class="game-topbar-actions">
          ${showTipBtn ? `<button type="button" id="gameTipToggle" class="btn btn-ghost btn-sm">💡 Técnica</button>` : ""}
          <button type="button" id="gameQuitBtn" class="btn btn-ghost btn-sm">Sair</button>
        </div>
      </div>
      <p class="game-subtitle">${subtitle}</p>
      <div id="gameTipDrawer" class="tip-drawer hidden">
        <strong>Como aplicar agora:</strong>
        <ul>${meta.howTo.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>
        <p class="tip-highlight">✨ ${escapeHtml(meta.tip)}</p>
      </div>
    `;
  }

  bindCommonHeaderEvents() {
    const tipBtn = this.container.querySelector("#gameTipToggle");
    const tipDrawer = this.container.querySelector("#gameTipDrawer");
    if (tipBtn && tipDrawer) {
      tipBtn.addEventListener("click", () => tipDrawer.classList.toggle("hidden"));
    }
    const quitBtn = this.container.querySelector("#gameQuitBtn");
    if (quitBtn) {
      quitBtn.addEventListener("click", () => {
        this.cleanup();
        this.ctx.onExit();
      });
    }
  }

  startStudyPaceTimer(suggestedSec, fillEl, textEl) {
    let elapsed = 0;
    const update = () => {
      const pct = Math.min(100, Math.round((elapsed / suggestedSec) * 100));
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (textEl) {
        const rem = Math.max(0, suggestedSec - elapsed);
        textEl.textContent = rem > 0
          ? `Tempo sugerido: ${rem}s restantes`
          : `Tempo sugerido concluído (+${elapsed - suggestedSec}s) — avance quando estiver pronto`;
      }
    };
    update();
    this.activeInterval = setInterval(() => {
      elapsed += 1;
      update();
    }, 1000);
  }

  renderResultScreen({ techId, level, span, correct, total, detailsHtml, levelChange, nextActionLabel = "Próxima rodada", promoteAction = null }) {
    this.cleanup();
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const meta = TECHNIQUES_META[techId];
    let verdict = "Bom aquecimento! Continue praticando a técnica visual.";
    let verdictClass = "warn";
    if (accuracy >= 85) {
      verdict = "Excelente consolidação! Suas associações ficaram bem nítidas.";
      verdictClass = "success";
    } else if (accuracy >= 65) {
      verdict = "Bom resultado! Capriche ainda mais no exagero visual da cena.";
      verdictClass = "info";
    }

    const levelBanner = levelChange > 0
      ? `<div class="level-up-banner">🚀 Subiu para o <strong>Nível ${level + 1}</strong> em ${meta.shortName}!</div>`
      : levelChange < 0
        ? `<div class="level-down-banner">🎯 Ajustado para o <strong>Nível ${Math.max(1, level - 1)}</strong> para consolidar a base.</div>`
        : "";

    this.container.innerHTML = `
      <div class="game-card result-card">
        ${this.renderHeader(techId, level, "Resumo da rodada", false)}
        ${levelBanner}
        <div class="result-hero result-${verdictClass}">
          <div class="result-score-ring">
            <strong>${accuracy}%</strong>
            <span>${correct}/${total} acertos</span>
          </div>
          <div class="result-summary-text">
            <h3>${accuracy >= 85 ? "Memória afiada!" : accuracy >= 65 ? "Progresso sólido!" : "Treino registrado!"}</h3>
            <p>${verdict}</p>
            <div class="result-meta-pills">
              <span>📏 Alcance: <strong>${span}</strong></span>
              <span>⏱️ Duração: <strong>${this.getElapsedSec()}s</strong></span>
            </div>
          </div>
        </div>

        ${detailsHtml ? `<div class="result-details">${detailsHtml}</div>` : ""}

        <div class="result-actions">
          <button type="button" id="resultRetryBtn" class="btn btn-primary">${nextActionLabel}</button>
          ${promoteAction ? `<button type="button" id="resultPromoteBtn" class="btn btn-secondary">${escapeHtml(promoteAction.label)}</button>` : ""}
          ${this.ctx.isDailyMode() ? `<button type="button" id="resultNextBlockBtn" class="btn btn-secondary">Ir para próximo bloco do dia →</button>` : ""}
          <button type="button" id="resultBackBtn" class="btn btn-ghost">Voltar ao painel</button>
        </div>
      </div>
    `;

    this.bindCommonHeaderEvents();
    this.container.querySelector("#resultRetryBtn").addEventListener("click", () => {
      const retryOpts = this.lastLaunch && this.lastLaunch.techId === techId ? this.lastLaunch.opts : {};
      this.start(techId, retryOpts);
    });
    const promoteBtn = this.container.querySelector("#resultPromoteBtn");
    if (promoteBtn && promoteAction) {
      promoteBtn.addEventListener("click", () => promoteAction.onClick());
    }
    const nextBlockBtn = this.container.querySelector("#resultNextBlockBtn");
    if (nextBlockBtn) {
      nextBlockBtn.addEventListener("click", () => {
        this.cleanup();
        this.ctx.onNextDailyBlock(techId);
      });
    }
    this.container.querySelector("#resultBackBtn").addEventListener("click", () => {
      this.cleanup();
      this.ctx.onExit();
    });
  }

  // ========================================================================
  // 1. PALÁCIO DA MEMÓRIA (MÉTODO DE LOCI)
  // ========================================================================
  runLoci(level, opts = {}) {
    const state = this.ctx.getState();
    const palace = state.palaces.find((p) => p.id === (opts.palaceId || state.settings.selectedPalaceId)) || state.palaces[0];
    const itemCount = Math.min(palace.stations.length, Math.min(15, 4 + level));
    const includeAbstract = state.settings.includeAbstract || level >= 4;
    const words = pickRandomWords(itemCount, includeAbstract);
    const stations = palace.stations.slice(0, itemCount);
    const suggestedSec = Math.max(25, itemCount * Math.max(5, 10 - Math.floor(level / 2)));

    let focusIndex = 0;
    let viewMode = "list"; // "list" | "focus"

    const renderEncode = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("loci", level, `Palácio ativo: <strong>${escapeHtml(palace.name)}</strong> • Memorize ${itemCount} itens nos cômodos em ordem.`)}
          <div class="pace-bar-wrap">
            <div class="pace-bar"><div id="paceFill" class="pace-fill"></div></div>
            <div class="pace-row">
              <span id="paceText" class="muted small"></span>
              <div class="segmented-mini">
                <button type="button" id="lociListBtn" class="seg-btn ${viewMode === "list" ? "active" : ""}">Lista completa</button>
                <button type="button" id="lociFocusBtn" class="seg-btn ${viewMode === "focus" ? "active" : ""}">1 por vez</button>
              </div>
            </div>
          </div>

          <div id="lociStage"></div>

          <div class="game-footer-actions">
            <button type="button" id="lociReadyBtn" class="btn btn-primary btn-lg">Já memorizei — Iniciar Recordação →</button>
          </div>
        </div>
      `;

      this.bindCommonHeaderEvents();
      const stage = this.container.querySelector("#lociStage");

      const drawStage = () => {
        if (viewMode === "list") {
          stage.innerHTML = `
            <div class="loci-grid">
              ${stations.map((st, idx) => `
                <div class="loci-item-card">
                  <div class="loci-step-num">${idx + 1}</div>
                  <div class="loci-step-body">
                    <div class="loci-station-name">${escapeHtml(st.name)}</div>
                    <div class="loci-station-cue">${escapeHtml(st.cue || "")}</div>
                  </div>
                  <div class="loci-word-chip">${escapeHtml(words[idx])}</div>
                </div>
              `).join("")}
            </div>
          `;
        } else {
          const st = stations[focusIndex];
          stage.innerHTML = `
            <div class="loci-focus-card">
              <div class="focus-counter">Ponto ${focusIndex + 1} de ${itemCount}</div>
              <div class="focus-station">${escapeHtml(st.name)}</div>
              <div class="focus-cue muted">${escapeHtml(st.cue || "Visualize os detalhes deste local")}</div>
              <div class="focus-arrow">⬇️ imagine interagindo com ⬇️</div>
              <div class="focus-word">${escapeHtml(words[focusIndex])}</div>
              <div class="focus-nav">
                <button type="button" id="focusPrev" class="btn btn-ghost" ${focusIndex === 0 ? "disabled" : ""}>← Anterior</button>
                <button type="button" id="focusNext" class="btn btn-secondary" ${focusIndex === itemCount - 1 ? "disabled" : ""}>Próximo →</button>
              </div>
            </div>
          `;
          stage.querySelector("#focusPrev").addEventListener("click", () => {
            if (focusIndex > 0) { focusIndex -= 1; drawStage(); }
          });
          stage.querySelector("#focusNext").addEventListener("click", () => {
            if (focusIndex < itemCount - 1) { focusIndex += 1; drawStage(); }
          });
        }
      };

      drawStage();
      this.startStudyPaceTimer(suggestedSec, this.container.querySelector("#paceFill"), this.container.querySelector("#paceText"));

      this.container.querySelector("#lociListBtn").addEventListener("click", () => {
        viewMode = "list";
        this.container.querySelector("#lociListBtn").classList.add("active");
        this.container.querySelector("#lociFocusBtn").classList.remove("active");
        drawStage();
      });
      this.container.querySelector("#lociFocusBtn").addEventListener("click", () => {
        viewMode = "focus";
        this.container.querySelector("#lociFocusBtn").classList.add("active");
        this.container.querySelector("#lociListBtn").classList.remove("active");
        drawStage();
      });
      this.container.querySelector("#lociReadyBtn").addEventListener("click", renderRecall);
    };

    const renderRecall = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("loci", level, `Caminhe mentalmente por <strong>${escapeHtml(palace.name)}</strong> e digite o que colocou em cada ponto.`, false)}
          <form id="lociRecallForm" class="recall-list">
            ${stations.map((st, idx) => `
              <div class="recall-row">
                <label for="loci-in-${idx}" class="recall-label">
                  <span class="recall-num">${idx + 1}</span>
                  <span>${escapeHtml(st.name)}</span>
                </label>
                <input id="loci-in-${idx}" data-idx="${idx}" type="text" class="recall-input" autocomplete="off" placeholder="Item no ponto ${idx + 1}..." />
              </div>
            `).join("")}
            <div class="game-footer-actions">
              <button type="submit" class="btn btn-primary btn-lg">Conferir Memória ✓</button>
            </div>
          </form>
        </div>
      `;
      this.bindCommonHeaderEvents();
      const firstInput = this.container.querySelector("#loci-in-0");
      if (firstInput) firstInput.focus();

      this.container.querySelector("#lociRecallForm").addEventListener("submit", (e) => {
        e.preventDefault();
        let correct = 0;
        const rowsHtml = stations.map((st, idx) => {
          const val = this.container.querySelector(`#loci-in-${idx}`).value;
          const expected = words[idx];
          const ok = normalizeAnswer(val) === normalizeAnswer(expected);
          if (ok) correct += 1;
          return `
            <div class="diff-row ${ok ? "diff-ok" : "diff-miss"}">
              <span class="diff-pos">${idx + 1}. ${escapeHtml(st.name)}</span>
              <span class="diff-ans">${ok ? `✅ ${escapeHtml(expected)}` : `❌ "${escapeHtml(val || "—")}" → <strong>${escapeHtml(expected)}</strong>`}</span>
            </div>
          `;
        }).join("");

        const { levelChange } = this.ctx.onRoundFinish({
          technique: "loci",
          level,
          span: itemCount,
          correct,
          total: itemCount,
          durationSec: this.getElapsedSec()
        });

        this.renderResultScreen({
          techId: "loci",
          level,
          span: `${itemCount} pontos`,
          correct,
          total: itemCount,
          levelChange,
          detailsHtml: `<div class="diff-list">${rowsHtml}</div>`
        });
      });
    };

    renderEncode();
  }

  // ========================================================================
  // 2. NÚMEROS & SISTEMA MAJOR (Fonemas 0-9, Pinos 00-99 e Sequência)
  // ========================================================================
  renderMajorModeBar(activeSubMode) {
    const modes = [
      { id: "phonemes", label: "🔤 1. Fonemas (0–9)" },
      { id: "pegs2d", label: "🧩 2. 2 Dígitos ↔ Palavra" },
      { id: "sequence", label: "🔢 3. Sequência" }
    ];
    return `
      <div class="major-mode-bar" role="tablist" aria-label="Subcategorias do Sistema Major">
        ${modes.map((m) => `
          <button type="button" class="major-mode-btn ${m.id === activeSubMode ? "active" : ""}" data-major-submode="${m.id}">
            ${m.label}
          </button>
        `).join("")}
        <button type="button" id="inGameOpenPegsBtn" class="major-mode-pegs-btn" title="Ver e editar lista de 00 a 99">
          ⚙️ Pinos (00–99)
        </button>
      </div>
    `;
  }

  bindMajorModeBar(currentSubMode, onPegsUpdated = null, initialCode = "00") {
    this.container.querySelectorAll("[data-major-submode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.majorSubmode;
        if (nextMode === currentSubMode) return;
        this.start("numbers", { subMode: nextMode });
      });
    });
    const pegsBtn = this.container.querySelector("#inGameOpenPegsBtn");
    if (pegsBtn && this.ctx.openPegsModal) {
      pegsBtn.addEventListener("click", () => {
        this.ctx.openPegsModal(initialCode, onPegsUpdated);
      });
    }
  }

  renderMajorReferenceDrawer(drawerId = "majorRefDrawer", hiddenByDefault = true) {
    const state = this.ctx.getState();
    return `
      <div id="${drawerId}" class="major-ref-drawer ${hiddenByDefault ? "hidden" : ""}">
        <div class="major-ref-grid">
          ${MAJOR_DIGITS.map((d) => `
            <div class="major-ref-cell">
              <strong>${d.digit}</strong>
              <span>${escapeHtml(d.sounds.split(",").slice(0, 2).join(", "))}</span>
              <small>${escapeHtml(getPegForCode(state, d.digit))}</small>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  runNumbers(level, opts = {}) {
    const subMode = opts.subMode || "sequence";
    if (subMode === "phonemes") {
      this.runNumbersPhonemes(level, opts);
    } else if (subMode === "pegs2d") {
      this.runNumbersPegs2D(level, opts);
    } else {
      this.runNumbersSequence(level, opts);
    }
  }

  // 2A. Subcategoria: Fonemas ↔ Dígitos (0 a 9)
  runNumbersPhonemes(level, opts = {}) {
    const state = this.ctx.getState();
    let direction = opts.direction || "mixed"; // "mixed" | "p2d" | "d2p"
    const totalQ = 10;

    const buildQuestions = () => {
      const digitsOrder = shuffleArray(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
      return digitsOrder.map((digit, idx) => {
        const kind = direction === "mixed"
          ? (idx % 2 === 0 ? "p2d" : "d2p")
          : direction;
        return { digit, kind };
      });
    };

    let questions = buildQuestions();
    let qIdx = 0;
    let correctCount = 0;
    const results = [];
    let refOpen = false;

    const renderQuestion = () => {
      if (this.activeTimer) {
        clearTimeout(this.activeTimer);
        this.activeTimer = null;
      }
      if (this.keyHandler) {
        window.removeEventListener("keydown", this.keyHandler);
        this.keyHandler = null;
      }

      if (qIdx >= questions.length) {
        const { levelChange } = this.ctx.onRoundFinish({
          technique: "numbers",
          subMode: "phonemes",
          subModeLabel: "Fonemas (0–9)",
          level,
          span: totalQ,
          correct: correctCount,
          total: totalQ,
          durationSec: this.getElapsedSec()
        });

        const sortedResults = [...results].sort((a, b) => Number(a.digit) - Number(b.digit));
        this.renderResultScreen({
          techId: "numbers",
          level,
          span: `${totalQ} fonemas`,
          correct: correctCount,
          total: totalQ,
          levelChange,
          promoteAction: {
            label: "Avançar: 2 Dígitos ↔ Palavra →",
            onClick: () => this.start("numbers", { subMode: "pegs2d" })
          },
          detailsHtml: `
            <p class="small muted">Desempenho por dígito (0 a 9):</p>
            <div class="major-review-grid">
              ${sortedResults.map((r) => `
                <div class="major-review-item ${r.ok ? "ok" : "miss"}">
                  <strong>${r.digit}</strong>
                  <span>${escapeHtml(MAJOR_DIGITS[Number(r.digit)].sounds.split(",").slice(0, 2).join(", "))}</span>
                  <small>${r.ok ? "✓" : "✗ revisar"}</small>
                </div>
              `).join("")}
            </div>
          `
        });
        return;
      }

      const q = questions[qIdx];
      const info = MAJOR_DIGITS[Number(q.digit)];
      const peg = getPegForCode(state, q.digit);
      let answered = false;
      let hintShown = false;

      let choices = [];
      if (q.kind === "d2p") {
        const others = shuffleArray(MAJOR_DIGITS.filter((d) => d.digit !== q.digit)).slice(0, 3);
        choices = shuffleArray([info, ...others]);
      }

      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("numbers", level, `Associe cada <strong>dígito (0–9)</strong> aos seus sons consonantais antes de memorizar sequências.`)}
          ${this.renderMajorModeBar("phonemes")}

          <div class="major-drill-toolbar">
            <div class="major-drill-progress">
              <span>Pergunta <strong>${qIdx + 1} / ${totalQ}</strong></span>
              <span class="muted">• Acertos: <strong>${correctCount}</strong></span>
            </div>
            <div class="major-drill-controls">
              <select id="phonemeDirSelect" class="compact-select" aria-label="Direção do treino">
                <option value="mixed" ${direction === "mixed" ? "selected" : ""}>Direção: Misto (↔)</option>
                <option value="p2d" ${direction === "p2d" ? "selected" : ""}>Fonema → Dígito</option>
                <option value="d2p" ${direction === "d2p" ? "selected" : ""}>Dígito → Fonema</option>
              </select>
              <button type="button" id="toggleRefBtn" class="btn btn-ghost btn-sm">
                ${refOpen ? "🙈 Ocultar tabela" : "📖 Cola 0–9"}
              </button>
            </div>
          </div>

          ${this.renderMajorReferenceDrawer("majorRefDrawer", !refOpen)}

          <div class="major-prompt-box">
            <div class="major-prompt-label">
              ${q.kind === "p2d" ? "Qual dígito representa o som:" : "Quais sons pertencem ao dígito:"}
            </div>
            <div class="major-prompt-main ${q.kind === "p2d" ? "is-text" : ""}">
              ${q.kind === "p2d" ? escapeHtml(info.sounds) : q.digit}
            </div>
            <div class="major-hint-row">
              <button type="button" id="phonemeHintBtn" class="btn btn-ghost btn-sm">💡 Ver dica (pino base)</button>
              <span id="phonemeHintText" class="muted small hidden">Pino base: <strong>${escapeHtml(peg)}</strong></span>
            </div>
          </div>

          ${q.kind === "p2d" ? `
            <div class="digit-keypad" role="group" aria-label="Escolha o dígito de 0 a 9">
              ${MAJOR_DIGITS.map((d) => `
                <button type="button" class="digit-keypad-btn" data-ans="${d.digit}">${d.digit}</button>
              `).join("")}
            </div>
          ` : `
            <div class="major-choice-grid" role="group" aria-label="Escolha o grupo fonético">
              ${choices.map((c, idx) => `
                <button type="button" class="major-choice-btn" data-ans="${c.digit}">
                  <span class="choice-key">${idx + 1}</span>
                  <span class="choice-text">${escapeHtml(c.sounds)}</span>
                </button>
              `).join("")}
            </div>
          `}

          <div id="phonemeFeedback" class="major-feedback-box hidden"></div>
        </div>
      `;

      this.bindCommonHeaderEvents();
      this.bindMajorModeBar("phonemes");

      this.container.querySelector("#phonemeDirSelect").addEventListener("change", (e) => {
        this.start("numbers", { subMode: "phonemes", direction: e.target.value });
      });

      this.container.querySelector("#toggleRefBtn").addEventListener("click", (e) => {
        refOpen = !refOpen;
        this.container.querySelector("#majorRefDrawer").classList.toggle("hidden", !refOpen);
        e.currentTarget.textContent = refOpen ? "🙈 Ocultar tabela" : "📖 Cola 0–9";
      });

      this.container.querySelector("#phonemeHintBtn").addEventListener("click", () => {
        hintShown = true;
        this.container.querySelector("#phonemeHintText").classList.remove("hidden");
      });

      const advance = () => {
        if (this.activeTimer) {
          clearTimeout(this.activeTimer);
          this.activeTimer = null;
        }
        qIdx += 1;
        renderQuestion();
      };

      const submitAnswer = (chosenDigit) => {
        if (answered) return;
        answered = true;
        const ok = chosenDigit === q.digit;
        if (ok) correctCount += 1;
        results.push({ digit: q.digit, kind: q.kind, ok });

        if (state.settings.soundEnabled) {
          playTone(ok ? 640 : 240, ok ? 80 : 140, ok ? "sine" : "triangle", 0.05);
        }

        this.container.querySelectorAll("[data-ans]").forEach((btn) => {
          btn.disabled = true;
          const val = btn.dataset.ans;
          if (val === q.digit) btn.classList.add("correct");
          else if (val === chosenDigit && !ok) btn.classList.add("wrong");
        });

        const fb = this.container.querySelector("#phonemeFeedback");
        fb.classList.remove("hidden");
        fb.classList.add(ok ? "ok" : "err");
        fb.innerHTML = `
          <div class="feedback-main">
            <strong>${ok ? "✓ Correto!" : `✗ Era ${q.digit} → ${escapeHtml(info.sounds)}`}</strong>
            <span>💡 ${escapeHtml(info.mnemonic)} • Pino base: <strong>${q.digit} = ${escapeHtml(peg)}</strong></span>
          </div>
          <button type="button" id="phonemeNextBtn" class="btn ${ok ? "btn-ghost" : "btn-primary"} btn-sm">
            ${qIdx + 1 >= totalQ ? "Ver resultado →" : "Próxima →"}
          </button>
        `;
        fb.querySelector("#phonemeNextBtn").addEventListener("click", advance);

        if (ok && !hintShown) {
          this.activeTimer = setTimeout(advance, 950);
        } else if (ok) {
          this.activeTimer = setTimeout(advance, 1250);
        }
      };

      this.container.querySelectorAll("[data-ans]").forEach((btn) => {
        btn.addEventListener("click", () => submitAnswer(btn.dataset.ans));
      });

      this.keyHandler = (e) => {
        if (document.querySelector(".modal-backdrop:not(.hidden)")) return;
        if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
        if (answered) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            advance();
          }
          return;
        }
        if (q.kind === "p2d" && /^[0-9]$/.test(e.key)) {
          e.preventDefault();
          submitAnswer(e.key);
        } else if (q.kind === "d2p" && ["1", "2", "3", "4"].includes(e.key)) {
          const btn = choices[Number(e.key) - 1];
          if (btn) {
            e.preventDefault();
            submitAnswer(btn.digit);
          }
        }
      };
      window.addEventListener("keydown", this.keyHandler);
    };

    renderQuestion();
  }

  // 2B. Subcategoria: 2 Dígitos (00–99) ↔ Palavra / Objeto (Modo Infinito + Inteligente)
  runNumbersPegs2D(level, opts = {}) {
    const state = this.ctx.getState();
    let direction = opts.direction || "mixed"; // "mixed" | "n2w" | "w2n"
    let range = opts.range || "all"; // "all" | "00-19" | "20-39" | "40-59" | "60-79" | "80-99"
    let smartMode = opts.smartMode || "smart"; // "smart" | "focus" | "random"
    let showAid = Boolean(opts.showAid);

    const getRangeBounds = (r) => {
      if (r === "00-19") return [0, 19];
      if (r === "20-39") return [20, 39];
      if (r === "40-59") return [40, 59];
      if (r === "60-79") return [60, 79];
      if (r === "80-99") return [80, 99];
      return [0, 99];
    };

    const allCodes = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0"));
    const [minC, maxC] = getRangeBounds(range);
    const poolCodes = allCodes.slice(minC, maxC + 1);

    let deck = [];
    const recentCodes = [];
    const reviewQueue = [];
    let lastOutcome = null;

    const nextQuestion = (idx) => {
      if (smartMode === "random") {
        const lastCode = recentCodes.length ? recentCodes[recentCodes.length - 1] : null;
        if (deck.length === 0) {
          deck = shuffleArray(poolCodes);
          if (poolCodes.length > 1 && deck[0] === lastCode) {
            const swapIdx = 1 + Math.floor(Math.random() * (deck.length - 1));
            [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
          }
        }
        const code = deck.shift();
        recentCodes.push(code);
        if (recentCodes.length > 16) recentCodes.shift();
        return {
          code,
          peg: getPegForCode(state, code),
          kind: direction === "mixed" ? (idx % 2 === 0 ? "n2w" : "w2n") : direction,
          reason: "random",
          reasonDetail: "",
          reviewStage: 0,
          fallbackFocus: false
        };
      }

      const picked = pickNextSmartPeg({
        state,
        poolCodes,
        recentCodes,
        reviewQueue,
        currentIdx: idx,
        direction,
        smartMode
      });
      recentCodes.push(picked.code);
      if (recentCodes.length > 16) recentCodes.shift();
      return {
        code: picked.code,
        peg: getPegForCode(state, picked.code),
        kind: picked.kind,
        reason: picked.reason,
        reasonDetail: picked.reasonDetail,
        reviewStage: picked.reviewStage,
        fallbackFocus: picked.fallbackFocus
      };
    };

    const describePairSounds = (code) => code.split("").map((d) => {
      const firstSound = MAJOR_DIGITS[Number(d)].sounds.split(",")[0].trim();
      return `${firstSound} (${d})`;
    }).join(" + ");

    const getPairConsonantsOnly = (code) => code.split("").map((d) =>
      MAJOR_DIGITS[Number(d)].sounds.split(",")[0].trim()
    ).join(" + ");

    const renderReasonBadge = (q) => {
      if (!q.reason || q.reason === "random" || q.reason === "practice" || !q.reasonDetail) return "";
      let cls = "is-info";
      let icon = "✨";
      if (q.reason === "session_error" || q.reason === "history_error") {
        cls = "is-error";
        icon = "🔁";
      } else if (q.reason === "session_slow" || q.reason === "history_slow" || q.reason === "session_hint") {
        cls = "is-slow";
        icon = "🐢";
      } else if (q.reason === "session_confirm") {
        cls = "is-confirm";
        icon = "🎯";
      } else if (q.reason === "mastered") {
        cls = "is-mastered";
        icon = "⚡";
      }
      return `<span class="peg-reason-pill ${cls}">${icon} ${escapeHtml(q.reasonDetail)}</span>`;
    };

    let qIdx = 0;
    let correctCount = 0;
    const results = [];
    let currentQ = nextQuestion(0);

    const finishSession = () => {
      const totalAnswered = results.length;
      const rangeLabel = range === "all" ? "00–99" : range;
      const smartTag = smartMode === "focus" ? " • Só Difíceis" : smartMode === "smart" ? " • Inteligente" : "";
      const slowThresholdMs = getPegSlowThresholdMs(state);
      const totalRespMs = results.reduce((sum, r) => sum + (r.responseMs || 0), 0);
      const avgResponseMs = totalAnswered > 0 ? Math.round(totalRespMs / totalAnswered) : 0;
      const slowCount = results.filter((r) => r.ok && r.isSlow).length;
      const wrongCount = results.filter((r) => !r.ok).length;
      const fastCount = results.filter((r) => r.ok && !r.isSlow).length;
      let levelChange = 0;

      if (totalAnswered > 0) {
        const res = this.ctx.onRoundFinish({
          technique: "numbers",
          subMode: "pegs2d",
          subModeLabel: `2 Dígitos (${rangeLabel})${smartTag}`,
          level,
          span: totalAnswered,
          correct: correctCount,
          total: totalAnswered,
          durationSec: this.getElapsedSec(),
          avgResponseMs,
          slowCount
        });
        levelChange = res.levelChange;
      }

      const buildResultRows = (filterKey = "all", sortKey = "order") => {
        let list = [...results];
        if (filterKey === "wrong") list = list.filter((r) => !r.ok);
        else if (filterKey === "slow") list = list.filter((r) => r.ok && r.isSlow);
        else if (filterKey === "fast") list = list.filter((r) => r.ok && !r.isSlow);

        if (sortKey === "slowest") {
          list.sort((a, b) => (b.responseMs || 0) - (a.responseMs || 0));
        } else if (sortKey === "wrongFirst") {
          list.sort((a, b) => {
            const rank = (x) => (!x.ok ? 0 : x.isSlow ? 1 : 2);
            const diff = rank(a) - rank(b);
            return diff !== 0 ? diff : (b.responseMs || 0) - (a.responseMs || 0);
          });
        } else {
          list.sort((a, b) => a.idx - b.idx);
        }

        if (!list.length) {
          return `<p class="muted small center-text" style="padding:14px 0">Nenhum item corresponde a este filtro.</p>`;
        }

        return `
          <div class="major-review-grid detailed">
            ${list.map((r) => {
              const cardCls = !r.ok ? "miss" : r.isSlow ? "slow" : "ok";
              const dirText = r.kind === "n2w" ? `${r.code} → ${r.peg}` : `${r.peg} → ${r.code}`;
              const ansText = r.ok
                ? (r.kind === "n2w" && !r.isOfficial && r.given ? `✓ ${r.given}` : "✓ Acertou")
                : `✗ ${r.given ? `"${r.given}"` : "errou"}`;
              return `
                <div class="major-review-item ${cardCls}">
                  <div class="review-item-top">
                    <span class="review-idx">#${r.idx}</span>
                    <span class="review-time ${cardCls}">⏱ ${formatResponseSec(r.responseMs)}${r.isSlow && r.ok ? " 🐢" : ""}</span>
                  </div>
                  <strong>${r.code}</strong>
                  <span>${escapeHtml(r.peg)}</span>
                  <small class="review-dir">${escapeHtml(dirText)}</small>
                  <small>${escapeHtml(ansText)}${r.hintUsed ? " • 💡" : ""}</small>
                </div>
              `;
            }).join("")}
          </div>
        `;
      };

      const hasWeakToDrill = wrongCount > 0 || slowCount > 0;
      this.renderResultScreen({
        techId: "numbers",
        level,
        span: `${totalAnswered} ${totalAnswered === 1 ? "par" : "pares"} (${rangeLabel})`,
        correct: correctCount,
        total: totalAnswered,
        levelChange,
        promoteAction: hasWeakToDrill
          ? {
              label: `🎯 Repetir só Erros e Lentas (${wrongCount + slowCount})`,
              onClick: () => this.start("numbers", { subMode: "pegs2d", direction, range, showAid, smartMode: "focus" })
            }
          : {
              label: "Avançar: Sequência de Números →",
              onClick: () => this.start("numbers", { subMode: "sequence" })
            },
        detailsHtml: totalAnswered > 0 ? `
          <div class="peg-session-kpis">
            <div class="peg-session-kpi"><span>Tempo médio</span><strong>${formatResponseSec(avgResponseMs)}</strong></div>
            <div class="peg-session-kpi ok"><span>Rápidas</span><strong>${fastCount}</strong></div>
            <div class="peg-session-kpi slow"><span>Lentas (≥ ${formatResponseSec(slowThresholdMs)})</span><strong>${slowCount}</strong></div>
            <div class="peg-session-kpi miss"><span>Erros</span><strong>${wrongCount}</strong></div>
          </div>
          <div class="peg-result-controls">
            <div class="peg-filter-pills" role="group" aria-label="Filtrar resultados">
              <button type="button" class="peg-filter-pill active" data-res-filter="all">Todas (${totalAnswered})</button>
              <button type="button" class="peg-filter-pill" data-res-filter="wrong">Erros (${wrongCount})</button>
              <button type="button" class="peg-filter-pill" data-res-filter="slow">Lentas (${slowCount})</button>
              <button type="button" class="peg-filter-pill" data-res-filter="fast">Rápidas (${fastCount})</button>
            </div>
            <select id="pegResultSort" class="compact-select" aria-label="Ordenar resultados">
              <option value="order">Ordem da sessão</option>
              <option value="wrongFirst">Erros e lentas primeiro</option>
              <option value="slowest">Mais lentas primeiro</option>
            </select>
          </div>
          <div id="pegResultListWrap">${buildResultRows("all", "order")}</div>
        ` : `<p class="small muted">Nenhum par respondido antes de encerrar.</p>`
      });

      if (totalAnswered > 0) {
        let activeFilter = "all";
        let activeSort = "order";
        const wrap = this.container.querySelector("#pegResultListWrap");
        const sortSel = this.container.querySelector("#pegResultSort");
        const redraw = () => {
          if (wrap) wrap.innerHTML = buildResultRows(activeFilter, activeSort);
        };
        this.container.querySelectorAll("[data-res-filter]").forEach((btn) => {
          btn.addEventListener("click", () => {
            activeFilter = btn.dataset.resFilter;
            this.container.querySelectorAll("[data-res-filter]").forEach((b) => b.classList.toggle("active", b === btn));
            redraw();
          });
        });
        if (sortSel) {
          sortSel.addEventListener("change", () => {
            activeSort = sortSel.value;
            redraw();
          });
        }
      }
    };

    const renderQuestion = () => {
      if (this.activeTimer) {
        clearTimeout(this.activeTimer);
        this.activeTimer = null;
      }
      if (this.activeInterval) {
        clearInterval(this.activeInterval);
        this.activeInterval = null;
      }
      if (this.keyHandler) {
        window.removeEventListener("keydown", this.keyHandler);
        this.keyHandler = null;
      }

      const q = currentQ;
      const soundsOnly = getPairConsonantsOnly(q.code);
      const soundsFull = describePairSounds(q.code);
      const slowThresholdMs = getPegSlowThresholdMs(state);
      let answered = false;
      let hintRevealed = false;

      const d0Sound = MAJOR_DIGITS[Number(q.code[0])].sounds.split(",")[0].trim();
      const hintLabel = q.kind === "n2w"
        ? (showAid ? `Começa com "${q.peg.slice(0, 2)}..."` : `Sons: ${soundsOnly}`)
        : `1º dígito: ${d0Sound} = ${q.code[0]}`;

      const sessionAvgMs = results.length
        ? Math.round(results.reduce((s, r) => s + (r.responseMs || 0), 0) / results.length)
        : 0;
      const sessionSlowCount = results.filter((r) => r.ok && r.isSlow).length;
      const queuedCount = reviewQueue.length;

      let lastStripHtml = "";
      if (lastOutcome) {
        const cls = !lastOutcome.ok ? "miss" : lastOutcome.isSlow ? "slow" : "ok";
        const icon = !lastOutcome.ok ? "✗" : lastOutcome.isSlow ? "🐢" : "✓";
        const schedNote = lastOutcome.scheduledReason === "error"
          ? " • vai repetir em breve"
          : lastOutcome.scheduledReason === "slow" || lastOutcome.scheduledReason === "hint"
            ? " • agendada para acelerar"
            : "";
        lastStripHtml = `
          <div class="peg-last-strip ${cls}">
            <span>Última: <strong>${lastOutcome.code} (${escapeHtml(lastOutcome.peg)})</strong> ${icon} ${formatResponseSec(lastOutcome.responseMs)}${escapeHtml(schedNote)}</span>
            ${queuedCount > 0 && smartMode !== "random" ? `<span class="peg-queue-chip">🔁 ${queuedCount} na fila de revisão</span>` : ""}
          </div>
        `;
      } else if (q.fallbackFocus) {
        lastStripHtml = `
          <div class="peg-last-strip info">
            <span>ℹ️ Ainda não há erros ou palavras lentas nesta faixa — exibindo os pares prioritários para calibrar seu tempo.</span>
          </div>
        `;
      }

      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("numbers", level, `Treine sem limite de rodadas: <strong>Número (00–99) ↔ Palavra/Objeto</strong>. Seus acertos, erros e tempos são salvos automaticamente para repetir o que precisa de reforço.`)}
          ${this.renderMajorModeBar("pegs2d")}

          <div class="major-drill-toolbar">
            <div class="major-drill-progress">
              <span>Par <strong>#${qIdx + 1}</strong> (infinito)</span>
              <span class="muted">• Acertos: <strong>${correctCount}/${results.length}</strong>${results.length ? ` (${Math.round((correctCount / results.length) * 100)}%)` : ""}</span>
              ${results.length ? `<span class="muted">• Média: <strong>${formatResponseSec(sessionAvgMs)}</strong>${sessionSlowCount ? ` • 🐢 ${sessionSlowCount}` : ""}</span>` : ""}
            </div>
            <div class="major-drill-controls">
              <select id="pegsSmartSelect" class="compact-select" aria-label="Sistema de repetição">
                <option value="smart" ${smartMode === "smart" ? "selected" : ""}>🧠 Inteligente</option>
                <option value="focus" ${smartMode === "focus" ? "selected" : ""}>🎯 Só Difíceis</option>
                <option value="random" ${smartMode === "random" ? "selected" : ""}>🔀 Aleatório</option>
              </select>
              <select id="pegsDirSelect" class="compact-select" aria-label="Direção do treino">
                <option value="mixed" ${direction === "mixed" ? "selected" : ""}>Misto (↔)</option>
                <option value="n2w" ${direction === "n2w" ? "selected" : ""}>Número → Palavra</option>
                <option value="w2n" ${direction === "w2n" ? "selected" : ""}>Palavra → Número</option>
              </select>
              <select id="pegsRangeSelect" class="compact-select" aria-label="Faixa de números">
                <option value="all" ${range === "all" ? "selected" : ""}>Todos (00–99)</option>
                <option value="00-19" ${range === "00-19" ? "selected" : ""}>00–19</option>
                <option value="20-39" ${range === "20-39" ? "selected" : ""}>20–39</option>
                <option value="40-59" ${range === "40-59" ? "selected" : ""}>40–59</option>
                <option value="60-79" ${range === "60-79" ? "selected" : ""}>60–79</option>
                <option value="80-99" ${range === "80-99" ? "selected" : ""}>80–99</option>
              </select>
              <label class="inline-switch">
                <input type="checkbox" id="pegsAidCheck" ${showAid ? "checked" : ""} />
                <span>Cola fonética</span>
              </label>
              <button type="button" id="pegsFinishBtn" class="btn btn-secondary btn-sm">🏁 Ver resultados (Esc)</button>
            </div>
          </div>

          ${lastStripHtml}

          <div class="major-prompt-box">
            <div class="peg-prompt-meta-row">
              <div class="peg-prompt-meta-left">${renderReasonBadge(q)}</div>
              <div id="pegLiveTimer" class="peg-live-timer" title="Tempo desta rodada (meta rápida: < ${formatResponseSec(slowThresholdMs)})">
                ⏱ 0,0s
              </div>
            </div>
            <div class="major-prompt-label">
              ${q.kind === "n2w"
                ? "Qual palavra/objeto corresponde ao número:"
                : "Converta o objeto abaixo para o número de 2 dígitos:"}
            </div>
            <div class="major-prompt-main ${q.kind === "w2n" ? "is-text" : ""}">
              ${q.kind === "n2w" ? q.code : escapeHtml(q.peg)}
            </div>
            <div class="muted small">
              ${q.kind === "n2w"
                ? "Escreva qualquer palavra com os 2 primeiros sons consonantais (ou seu pino oficial)"
                : "Use os 2 primeiros sons consonantais (ou seu pino)"}
            </div>
            <div id="pegsAidLine" class="major-aid-pill ${showAid ? "" : "hidden"}">
              Cola fonética: <strong>${escapeHtml(soundsOnly)}</strong>
            </div>
            <div class="major-hint-row">
              <button type="button" id="pegsHintBtn" class="btn btn-ghost btn-sm">💡 Dica</button>
              <span id="pegsHintText" class="muted small hidden">${escapeHtml(hintLabel)}</span>
            </div>
          </div>

          ${q.kind === "n2w" ? `
            <form id="n2wForm" class="w2n-form">
              <div class="w2n-input-row">
                <input id="pegWordInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
                  class="w2n-input is-word" placeholder="Digite a palavra..." aria-label="Digite a palavra correspondente ao número" />
                <button type="submit" id="n2wSubmitBtn" class="btn btn-primary btn-lg">Confirmar ✓</button>
              </div>
              <div id="n2wWarn" class="muted small"></div>
            </form>
          ` : `
            <form id="w2nForm" class="w2n-form">
              <div class="w2n-input-row">
                <input id="pegNumInput" type="text" inputmode="numeric" maxlength="2" autocomplete="off"
                  class="w2n-input" placeholder="__" aria-label="Digite o número de 2 dígitos" />
                <button type="submit" id="w2nSubmitBtn" class="btn btn-primary btn-lg">Confirmar ✓</button>
              </div>
              <div id="w2nWarn" class="muted small"></div>
              <div class="digit-keypad compact" aria-label="Teclado numérico rápido">
                ${["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => `
                  <button type="button" class="digit-keypad-btn" data-tap-digit="${d}">${d}</button>
                `).join("")}
                <button type="button" class="digit-keypad-btn keypad-back" data-tap-back="1" title="Apagar">⌫</button>
              </div>
            </form>
          `}

          <div id="pegsFeedback" class="major-feedback-box hidden"></div>
        </div>
      `;

      // Cronômetro ativo por rodada (pausa se a aba ficar oculta ou modal aberto)
      let elapsedMs = 0;
      let lastTickTs = performance.now();
      const timerEl = this.container.querySelector("#pegLiveTimer");
      const sampleElapsed = () => {
        const now = performance.now();
        const modalOpen = Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
        if (!answered && !document.hidden && !modalOpen) {
          elapsedMs += Math.min(500, Math.max(0, now - lastTickTs));
        }
        lastTickTs = now;
        if (timerEl) {
          timerEl.textContent = `⏱ ${formatResponseSec(elapsedMs)}`;
          timerEl.classList.toggle("is-slow", elapsedMs >= slowThresholdMs);
        }
        return elapsedMs;
      };
      this.activeInterval = setInterval(sampleElapsed, 100);

      this.bindCommonHeaderEvents();
      const quitBtn = this.container.querySelector("#gameQuitBtn");
      if (quitBtn) {
        const clonedQuit = quitBtn.cloneNode(true);
        quitBtn.parentNode.replaceChild(clonedQuit, quitBtn);
        clonedQuit.addEventListener("click", finishSession);
      }
      this.container.querySelector("#pegsFinishBtn").addEventListener("click", finishSession);

      this.bindMajorModeBar("pegs2d", () => {
        if (!answered) {
          currentQ.peg = getPegForCode(state, currentQ.code);
          renderQuestion();
        }
      }, q.code);

      this.container.querySelector("#pegsSmartSelect").addEventListener("change", (e) => {
        this.start("numbers", { subMode: "pegs2d", direction, range, showAid, smartMode: e.target.value });
      });
      this.container.querySelector("#pegsDirSelect").addEventListener("change", (e) => {
        this.start("numbers", { subMode: "pegs2d", direction: e.target.value, range, showAid, smartMode });
      });
      this.container.querySelector("#pegsRangeSelect").addEventListener("change", (e) => {
        this.start("numbers", { subMode: "pegs2d", direction, range: e.target.value, showAid, smartMode });
      });
      this.container.querySelector("#pegsAidCheck").addEventListener("change", (e) => {
        showAid = e.target.checked;
        this.container.querySelector("#pegsAidLine").classList.toggle("hidden", !showAid);
      });
      this.container.querySelector("#pegsHintBtn").addEventListener("click", () => {
        hintRevealed = true;
        this.container.querySelector("#pegsHintText").classList.remove("hidden");
      });

      const advance = () => {
        if (this.activeTimer) {
          clearTimeout(this.activeTimer);
          this.activeTimer = null;
        }
        qIdx += 1;
        currentQ = nextQuestion(qIdx);
        renderQuestion();
      };

      const finishQuestion = (ok, givenLabel = "", meta = {}) => {
        if (answered) return;
        const responseMs = Math.max(150, Math.round(sampleElapsed()));
        answered = true;
        if (this.activeInterval) {
          clearInterval(this.activeInterval);
          this.activeInterval = null;
        }

        const isOfficial = meta.isOfficial !== undefined ? meta.isOfficial : true;
        if (ok) correctCount += 1;

        const recorded = recordPegAttempt(state, {
          code: q.code,
          peg: q.peg,
          kind: q.kind,
          ok,
          given: givenLabel,
          isOfficial,
          responseMs,
          hintUsed: hintRevealed,
          aidShown: showAid
        });

        let sched = { scheduled: false, gap: 0, reason: null };
        if (smartMode !== "random") {
          sched = schedulePegReview(reviewQueue, {
            code: q.code,
            kind: q.kind,
            ok,
            isSlow: recorded.isSlow,
            hintUsed: hintRevealed,
            responseMs,
            currentIdx: qIdx,
            poolSize: poolCodes.length,
            wasReviewStage: q.reviewStage || 0
          });
        }

        lastOutcome = {
          code: q.code,
          peg: q.peg,
          ok,
          isSlow: recorded.isSlow,
          responseMs,
          scheduledReason: sched.reason
        };

        results.push({
          idx: qIdx + 1,
          code: q.code,
          peg: q.peg,
          kind: q.kind,
          ok,
          isOfficial,
          given: givenLabel,
          responseMs,
          isSlow: recorded.isSlow,
          hintUsed: hintRevealed
        });

        if (state.settings.soundEnabled) {
          playTone(ok ? 640 : 240, ok ? 80 : 140, ok ? "sine" : "triangle", 0.05);
        }

        if (ok && (q.kind === "w2n" || (q.kind === "n2w" && isOfficial))) {
          advance();
          return;
        }

        const fb = this.container.querySelector("#pegsFeedback");
        fb.classList.remove("hidden");
        fb.classList.add(ok ? "ok" : "err");

        let headlineHtml = "";
        if (q.kind === "n2w") {
          const typedCode = meta.typedDigits || "sem consoantes";
          if (ok) {
            headlineHtml = `✓ Consoantes corretas (${escapeHtml(givenLabel)} → ${escapeHtml(typedCode)})! Palavra oficial: <u>${escapeHtml(q.peg)}</u>`;
          } else {
            headlineHtml = `✗ "${escapeHtml(givenLabel)}" gera ${escapeHtml(typedCode)} (esperado ${q.code}). Palavra oficial: <u>${escapeHtml(q.peg)}</u>`;
          }
        } else {
          headlineHtml = ok ? "✓ Correto!" : `✗ Era ${q.code} = ${escapeHtml(q.peg)}`;
        }

        const repeatMsg = sched.scheduled
          ? (sched.reason === "error"
            ? ` • 🔁 Vai repetir em ~${sched.gap} rodadas`
            : ` • 🐢 Agendada para revisão em ~${sched.gap} rodadas`)
          : "";

        fb.innerHTML = `
          <div class="feedback-main">
            <strong>${headlineHtml}</strong>
            <span>${escapeHtml(soundsFull)} → <strong>${escapeHtml(q.peg)}</strong> • ⏱ ${formatResponseSec(responseMs)}${escapeHtml(repeatMsg)}</span>
          </div>
          <button type="button" id="pegsNextBtn" class="btn btn-primary btn-sm">
            Próximo →
          </button>
        `;
        fb.querySelector("#pegsNextBtn").addEventListener("click", advance);
      };

      if (q.kind === "n2w") {
        const wordInput = this.container.querySelector("#pegWordInput");
        const warnEl = this.container.querySelector("#n2wWarn");
        const submitBtn = this.container.querySelector("#n2wSubmitBtn");
        wordInput.focus();

        wordInput.addEventListener("input", () => {
          warnEl.textContent = "";
        });

        this.container.querySelector("#n2wForm").addEventListener("submit", (e) => {
          e.preventDefault();
          if (answered) {
            advance();
            return;
          }
          const raw = wordInput.value.trim();
          if (!raw || !/[a-zA-ZÀ-ÿ]/.test(raw)) {
            warnEl.textContent = "Digite uma palavra válida.";
            wordInput.focus();
            return;
          }
          const isOfficial = normalizeAnswer(raw) === normalizeAnswer(q.peg);
          const typedDigits = wordToMajorDigits(raw);
          const ok = isOfficial || typedDigits.startsWith(q.code);
          wordInput.disabled = true;
          submitBtn.disabled = true;
          wordInput.classList.add(ok ? "ok" : "miss");
          finishQuestion(ok, raw, { isOfficial, typedDigits });
        });
      } else {
        const numInput = this.container.querySelector("#pegNumInput");
        const warnEl = this.container.querySelector("#w2nWarn");
        const submitBtn = this.container.querySelector("#w2nSubmitBtn");
        numInput.focus();

        numInput.addEventListener("input", () => {
          numInput.value = numInput.value.replace(/\D/g, "").slice(0, 2);
          warnEl.textContent = "";
        });

        this.container.querySelectorAll("[data-tap-digit]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (answered) return;
            if (numInput.value.length < 2) {
              numInput.value += btn.dataset.tapDigit;
              warnEl.textContent = "";
            }
            numInput.focus();
          });
        });
        const backBtn = this.container.querySelector("[data-tap-back]");
        if (backBtn) {
          backBtn.addEventListener("click", () => {
            if (answered) return;
            numInput.value = numInput.value.slice(0, -1);
            numInput.focus();
          });
        }

        this.container.querySelector("#w2nForm").addEventListener("submit", (e) => {
          e.preventDefault();
          if (answered) {
            advance();
            return;
          }
          const typed = numInput.value.replace(/\D/g, "");
          if (typed.length < 2) {
            warnEl.textContent = "Digite os 2 dígitos (ex: 05 para o dígito 5).";
            numInput.focus();
            return;
          }
          const ok = typed === q.code;
          numInput.disabled = true;
          submitBtn.disabled = true;
          numInput.classList.add(ok ? "ok" : "miss");
          this.container.querySelectorAll(".digit-keypad-btn").forEach((b) => { b.disabled = true; });
          finishQuestion(ok, typed);
        });
      }

      this.keyHandler = (e) => {
        if (document.querySelector(".modal-backdrop:not(.hidden)")) return;
        if (e.key === "Escape") {
          e.preventDefault();
          finishSession();
          return;
        }
        if (answered) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            advance();
          }
          return;
        }
      };
      window.addEventListener("keydown", this.keyHandler);
    };

    renderQuestion();
  }

  // 2C. Subcategoria: Sequência de Números (Memória de Longo Alcance)
  runNumbersSequence(level, opts = {}) {
    const state = this.ctx.getState();
    const digitCount = opts.digitCount || Math.min(24, 4 + level * 2);
    let digits = "";
    for (let i = 0; i < digitCount; i++) {
      digits += String(Math.floor(Math.random() * 10));
    }

    const pairs = [];
    for (let i = 0; i < digits.length; i += 2) {
      pairs.push(digits.slice(i, i + 2));
    }

    let showMajorAid = level <= 4;
    const suggestedSec = Math.max(20, pairs.length * Math.max(5, 9 - Math.floor(level / 2)));

    const renderPairsHtml = () => pairs.map((pair) => {
      const peg = getPegForCode(state, pair);
      const sounds = pair.split("").map((d) => MAJOR_DIGITS[Number(d)].sounds.split(",")[0].trim()).join(" + ");
      return `
        <div class="major-pair-card">
          <div class="major-pair-digits">${pair}</div>
          ${showMajorAid ? `
            <div class="major-pair-sounds">${escapeHtml(sounds)}</div>
            <div class="major-pair-peg">${peg ? escapeHtml(peg) : "crie imagem"}</div>
          ` : `<div class="major-pair-sounds muted">Modo sem cola</div>`}
        </div>
      `;
    }).join("");

    const renderEncode = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("numbers", level, `Memorize esta sequência de <strong>${digitCount} dígitos</strong> agrupados em pares pelo Sistema Major.`)}
          ${this.renderMajorModeBar("sequence")}
          <div class="pace-bar-wrap">
            <div class="pace-bar"><div id="paceFill" class="pace-fill"></div></div>
            <div class="pace-row">
              <span id="paceText" class="muted small"></span>
              <label class="inline-switch">
                <input type="checkbox" id="majorAidCheck" ${showMajorAid ? "checked" : ""} />
                <span>Mostrar guia fonético / pinos</span>
              </label>
            </div>
          </div>

          <div class="number-big-display">${pairs.join(" &nbsp;•&nbsp; ")}</div>
          <div id="majorPairsGrid" class="major-pairs-grid">${renderPairsHtml()}</div>

          <div class="game-footer-actions">
            <button type="button" id="numReadyBtn" class="btn btn-primary btn-lg">Já memorizei — Digitar Sequência →</button>
          </div>
        </div>
      `;

      this.bindCommonHeaderEvents();
      this.bindMajorModeBar("sequence", () => {
        const grid = this.container.querySelector("#majorPairsGrid");
        if (grid) grid.innerHTML = renderPairsHtml();
      }, pairs[0] || "00");
      this.startStudyPaceTimer(suggestedSec, this.container.querySelector("#paceFill"), this.container.querySelector("#paceText"));

      this.container.querySelector("#majorAidCheck").addEventListener("change", (e) => {
        showMajorAid = e.target.checked;
        this.container.querySelector("#majorPairsGrid").innerHTML = renderPairsHtml();
      });
      this.container.querySelector("#numReadyBtn").addEventListener("click", renderRecall);
    };

    const renderRecall = () => {
      this.cleanup();
      let recallRefOpen = false;
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("numbers", level, `Digite os <strong>${digitCount} dígitos</strong> na ordem exata (espaços são ignorados).`, false)}
          <div class="major-recall-helper-bar">
            <button type="button" id="toggleRecallRefBtn" class="btn btn-ghost btn-sm">
              🔤 Mostrar cola fonética (0–9) para converter objetos
            </button>
          </div>
          ${this.renderMajorReferenceDrawer("recallRefDrawer", true)}
          <form id="numRecallForm" class="num-recall-form">
            <input id="numInput" type="text" inputmode="numeric" autocomplete="off"
              class="num-recall-input" placeholder="Ex: ${"0".repeat(Math.min(6, digitCount))}..." />
            <div class="muted small" id="numCharCount">0 / ${digitCount} dígitos digitados</div>
            <div class="muted small" id="numPairPreview" style="margin-top:4px;min-height:1.2em;"></div>
            <div class="game-footer-actions">
              <button type="submit" class="btn btn-primary btn-lg">Conferir Dígitos ✓</button>
            </div>
          </form>
        </div>
      `;
      this.bindCommonHeaderEvents();
      const input = this.container.querySelector("#numInput");
      const counter = this.container.querySelector("#numCharCount");
      const pairPreview = this.container.querySelector("#numPairPreview");
      const toggleRefBtn = this.container.querySelector("#toggleRecallRefBtn");
      const recallDrawer = this.container.querySelector("#recallRefDrawer");

      toggleRefBtn.addEventListener("click", () => {
        recallRefOpen = !recallRefOpen;
        recallDrawer.classList.toggle("hidden", !recallRefOpen);
        toggleRefBtn.textContent = recallRefOpen
          ? "🙈 Ocultar cola fonética (0–9)"
          : "🔤 Mostrar cola fonética (0–9) para converter objetos";
      });

      input.focus();

      input.addEventListener("input", () => {
        const clean = input.value.replace(/\D/g, "");
        counter.textContent = `${clean.length} / ${digitCount} dígitos digitados`;
        const grouped = [];
        for (let i = 0; i < clean.length; i += 2) grouped.push(clean.slice(i, i + 2));
        pairPreview.textContent = grouped.length ? `Pares digitados: ${grouped.join(" • ")}` : "";
      });

      this.container.querySelector("#numRecallForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const typed = input.value.replace(/\D/g, "");
        let correct = 0;
        const cells = [];
        for (let i = 0; i < digitCount; i++) {
          const exp = digits[i];
          const got = typed[i] || "·";
          const ok = exp === got;
          if (ok) correct += 1;
          cells.push(`<span class="digit-cell ${ok ? "ok" : "miss"}" title="Digitado: ${got}">${exp}${ok ? "" : `<sub>${got}</sub>`}</span>`);
        }

        const { levelChange } = this.ctx.onRoundFinish({
          technique: "numbers",
          subMode: "sequence",
          subModeLabel: `Sequência (${digitCount}d)`,
          level,
          span: digitCount,
          correct,
          total: digitCount,
          durationSec: this.getElapsedSec()
        });

        this.renderResultScreen({
          techId: "numbers",
          level,
          span: `${digitCount} dígitos`,
          correct,
          total: digitCount,
          levelChange,
          detailsHtml: `
            <p class="small muted">Comparação dígito a dígito (em vermelho: esperado com o digitado abaixo):</p>
            <div class="digit-diff-strip">${cells.join("")}</div>
          `
        });
      });
    };

    renderEncode();
  }

  // ========================================================================
  // 3. HISTÓRIA & LIGAÇÃO EM CADEIA
  // ========================================================================
  runChain(level) {
    const state = this.ctx.getState();
    const count = Math.min(16, 4 + level * 2);
    const words = pickRandomWords(count, state.settings.includeAbstract || level >= 4);
    const suggestedSec = Math.max(25, count * 6);

    const renderEncode = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("chain", level, `Conecte estas <strong>${count} palavras</strong> em uma história visual contínua, ligando cada palavra à seguinte.`)}
          <div class="pace-bar-wrap">
            <div class="pace-bar"><div id="paceFill" class="pace-fill"></div></div>
            <div class="pace-row"><span id="paceText" class="muted small"></span></div>
          </div>

          <div class="chain-list">
            ${words.map((w, i) => `
              <div class="chain-node">
                <span class="chain-num">${i + 1}</span>
                <span class="chain-word">${escapeHtml(w)}</span>
                ${i < words.length - 1 ? `<span class="chain-arrow" title="Crie uma ação absurda ligando ${escapeHtml(w)} → ${escapeHtml(words[i + 1])}">🔗</span>` : `<span class="chain-end">🏁</span>`}
              </div>
            `).join("")}
          </div>

          <div class="game-footer-actions">
            <button type="button" id="chainReadyBtn" class="btn btn-primary btn-lg">Já criei a história — Testar Cadeia →</button>
          </div>
        </div>
      `;
      this.bindCommonHeaderEvents();
      this.startStudyPaceTimer(suggestedSec, this.container.querySelector("#paceFill"), this.container.querySelector("#paceText"));
      this.container.querySelector("#chainReadyBtn").addEventListener("click", renderRecall);
    };

    const renderRecall = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("chain", level, `A primeira palavra é a âncora da sua história. Reconstrua as demais na sequência.`, false)}
          <form id="chainRecallForm" class="recall-list">
            <div class="recall-row anchor-row">
              <div class="recall-label"><span class="recall-num">1</span><span>Âncora inicial</span></div>
              <div class="anchor-word-box">${escapeHtml(words[0])}</div>
            </div>
            ${words.slice(1).map((_, idx) => {
              const pos = idx + 2;
              return `
                <div class="recall-row">
                  <label for="chain-in-${pos}" class="recall-label">
                    <span class="recall-num">${pos}</span>
                    <span>Elo ${pos}</span>
                  </label>
                  <input id="chain-in-${pos}" type="text" class="recall-input" autocomplete="off" placeholder="O que veio depois?" />
                </div>
              `;
            }).join("")}
            <div class="game-footer-actions">
              <button type="submit" class="btn btn-primary btn-lg">Conferir História ✓</button>
            </div>
          </form>
        </div>
      `;
      this.bindCommonHeaderEvents();
      const firstInput = this.container.querySelector("#chain-in-2");
      if (firstInput) firstInput.focus();

      this.container.querySelector("#chainRecallForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const tested = count - 1;
        let correct = 0;
        const rowsHtml = words.slice(1).map((expected, idx) => {
          const pos = idx + 2;
          const got = this.container.querySelector(`#chain-in-${pos}`).value;
          const ok = normalizeAnswer(got) === normalizeAnswer(expected);
          if (ok) correct += 1;
          return `
            <div class="diff-row ${ok ? "diff-ok" : "diff-miss"}">
              <span class="diff-pos">Elo ${pos}</span>
              <span class="diff-ans">${ok ? `✅ ${escapeHtml(expected)}` : `❌ "${escapeHtml(got || "—")}" → <strong>${escapeHtml(expected)}</strong>`}</span>
            </div>
          `;
        }).join("");

        const { levelChange } = this.ctx.onRoundFinish({
          technique: "chain",
          level,
          span: count,
          correct,
          total: tested,
          durationSec: this.getElapsedSec()
        });

        this.renderResultScreen({
          techId: "chain",
          level,
          span: `${count} palavras`,
          correct,
          total: tested,
          levelChange,
          detailsHtml: `<div class="diff-list">${rowsHtml}</div>`
        });
      });
    };

    renderEncode();
  }

  // ========================================================================
  // 4. ROSTOS & NOMES
  // ========================================================================
  runFaces(level) {
    const faceCount = Math.min(10, 2 + level);
    const names = shuffleArray(FACE_FIRST_NAMES).slice(0, faceCount);
    const traits = shuffleArray(FACE_TRAITS_INFO).slice(0, faceCount);

    const hairStyles = ["short", "curly", "long", "bun", "quiff", "bob", "bald"];
    const glassesOpts = ["none", "none", "round", "square", "colored"];
    const facialHairOpts = ["none", "none", "mustache", "beard", "goatee"];
    const expressions = ["smile", "grin", "calm"];
    const accessories = ["none", "none", "earrings", "scarf", "freckles"];

    const profiles = names.map((name, idx) => ({
      id: idx,
      name,
      job: traits[idx].job,
      detail: traits[idx].detail,
      skin: SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)],
      hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
      hairStyle: hairStyles[(idx + Math.floor(Math.random() * hairStyles.length)) % hairStyles.length],
      glasses: glassesOpts[Math.floor(Math.random() * glassesOpts.length)],
      facialHair: facialHairOpts[Math.floor(Math.random() * facialHairOpts.length)],
      expression: expressions[Math.floor(Math.random() * expressions.length)],
      shirtColor: SHIRT_COLORS[(idx + Math.floor(Math.random() * SHIRT_COLORS.length)) % SHIRT_COLORS.length],
      accessory: accessories[Math.floor(Math.random() * accessories.length)]
    }));

    const suggestedSec = Math.max(25, faceCount * 10);

    const renderEncode = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("faces", level, `Memorize o <strong>Nome</strong> e a <strong>Profissão/Detalhe</strong> destas ${faceCount} pessoas ligando a um traço marcante do rosto.`)}
          <div class="pace-bar-wrap">
            <div class="pace-bar"><div id="paceFill" class="pace-fill"></div></div>
            <div class="pace-row"><span id="paceText" class="muted small"></span></div>
          </div>

          <div class="faces-grid">
            ${profiles.map((p) => `
              <div class="face-card">
                ${renderFaceSVG(p, 110)}
                <div class="face-name">${escapeHtml(p.name)}</div>
                <div class="face-job">${escapeHtml(p.job)}</div>
                <div class="face-detail">${escapeHtml(p.detail)}</div>
              </div>
            `).join("")}
          </div>

          <div class="game-footer-actions">
            <button type="button" id="facesReadyBtn" class="btn btn-primary btn-lg">Já associei — Testar Rostos →</button>
          </div>
        </div>
      `;
      this.bindCommonHeaderEvents();
      this.startStudyPaceTimer(suggestedSec, this.container.querySelector("#paceFill"), this.container.querySelector("#paceText"));
      this.container.querySelector("#facesReadyBtn").addEventListener("click", renderRecall);
    };

    const renderRecall = () => {
      this.cleanup();
      const shuffled = shuffleArray(profiles);
      const allJobs = shuffleArray([...new Set(FACE_TRAITS_INFO.map((t) => t.job))]);

      this.container.innerHTML = `
        <div class="game-card">
          ${this.renderHeader("faces", level, `Os rostos foram embaralhados! Digite o <strong>nome</strong> e selecione a <strong>profissão</strong> de cada pessoa.`, false)}
          <form id="facesRecallForm" class="faces-recall-grid">
            ${shuffled.map((p, idx) => {
              const distractors = allJobs.filter((j) => j !== p.job).slice(0, 3);
              const options = shuffleArray([p.job, ...distractors]);
              return `
                <div class="face-recall-card">
                  ${renderFaceSVG(p, 96)}
                  <div class="face-recall-fields">
                    <label for="face-name-${idx}" class="small muted">Nome</label>
                    <input id="face-name-${idx}" type="text" class="recall-input" autocomplete="off" placeholder="Digite o nome..." />
                    <label for="face-job-${idx}" class="small muted">Profissão</label>
                    <select id="face-job-${idx}" class="recall-select">
                      <option value="">Selecione...</option>
                      ${options.map((o) => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join("")}
                    </select>
                  </div>
                </div>
              `;
            }).join("")}
            <div class="game-footer-actions full-span">
              <button type="submit" class="btn btn-primary btn-lg">Conferir Nomes & Rostos ✓</button>
            </div>
          </form>
        </div>
      `;
      this.bindCommonHeaderEvents();
      const firstInput = this.container.querySelector("#face-name-0");
      if (firstInput) firstInput.focus();

      this.container.querySelector("#facesRecallForm").addEventListener("submit", (e) => {
        e.preventDefault();
        let correct = 0;
        const total = faceCount * 2;
        const rowsHtml = shuffled.map((p, idx) => {
          const gotName = this.container.querySelector(`#face-name-${idx}`).value;
          const gotJob = this.container.querySelector(`#face-job-${idx}`).value;
          const nameOk = normalizeAnswer(gotName) === normalizeAnswer(p.name);
          const jobOk = gotJob === p.job;
          if (nameOk) correct += 1;
          if (jobOk) correct += 1;
          return `
            <div class="diff-row ${nameOk && jobOk ? "diff-ok" : "diff-miss"}">
              <span class="diff-pos">${escapeHtml(p.name)} (${escapeHtml(p.job)})</span>
              <span class="diff-ans">
                Nome: ${nameOk ? "✅" : `❌ "${escapeHtml(gotName || "—")}"`} •
                Profissão: ${jobOk ? "✅" : `❌ "${escapeHtml(gotJob || "—")}"`}
              </span>
            </div>
          `;
        }).join("");

        const { levelChange } = this.ctx.onRoundFinish({
          technique: "faces",
          level,
          span: faceCount,
          correct,
          total,
          durationSec: this.getElapsedSec()
        });

        this.renderResultScreen({
          techId: "faces",
          level,
          span: `${faceCount} rostos`,
          correct,
          total,
          levelChange,
          detailsHtml: `<div class="diff-list">${rowsHtml}</div>`
        });
      });
    };

    renderEncode();
  }

  // ========================================================================
  // 5. DUAL N-BACK (MEMÓRIA DE TRABALHO)
  // ========================================================================
  runNBack(level, opts = {}) {
    const state = this.ctx.getState();
    const nBack = opts.nBack || (level <= 1 ? 1 : level <= 3 ? 2 : level <= 6 ? 3 : 4);
    const totalTrials = opts.trials || (14 + nBack * 4);
    const stepMs = level >= 3 && level % 2 === 1 ? 2500 : 2800;
    const lettersPool = ["B", "C", "D", "G", "H", "K", "L", "M", "P", "R", "S", "T"];

    // Gerar sequência com ~30% de matches intencionais de posição e letra
    const trials = [];
    for (let i = 0; i < totalTrials; i++) {
      let pos = Math.floor(Math.random() * 9);
      let letter = lettersPool[Math.floor(Math.random() * lettersPool.length)];
      if (i >= nBack) {
        if (Math.random() < 0.32) pos = trials[i - nBack].pos;
        if (Math.random() < 0.32) letter = trials[i - nBack].letter;
      }
      trials.push({ pos, letter });
    }

    let stepIdx = -1;
    let pressedPos = false;
    let pressedLetter = false;
    let posHits = 0, posMisses = 0, posFalse = 0;
    let letHits = 0, letMisses = 0, letFalse = 0;
    let isRunning = false;

    const renderSetupAndBoard = () => {
      this.cleanup();
      this.container.innerHTML = `
        <div class="game-card nback-card">
          ${this.renderHeader("nback", level, `Modo ativo: <strong>${nBack}-Back Dual</strong> • Compare posição e letra com <strong>${nBack} passo(s) atrás</strong> (${totalTrials} jogadas).`)}

          <div class="nback-status-strip">
            <span id="nbStepCounter">Pronto para iniciar</span>
            <span id="nbLetterBadge" class="nb-letter-pill">—</span>
          </div>

          <div class="nback-grid" id="nbGrid">
            ${Array.from({ length: 9 }, (_, idx) => `<div class="nb-cell" data-cell="${idx}"></div>`).join("")}
          </div>

          <div class="nback-controls">
            <button type="button" id="nbPosBtn" class="btn nb-action-btn" disabled>
              📍 Mesma Posição <kbd>A</kbd>
            </button>
            <button type="button" id="nbStartBtn" class="btn btn-primary btn-lg">
              ▶ Iniciar ${nBack}-Back
            </button>
            <button type="button" id="nbLetBtn" class="btn nb-action-btn" disabled>
              🔤 Mesma Letra <kbd>L</kbd>
            </button>
          </div>
          <p class="muted small center-text">Dica: use as teclas <strong>A</strong> (Posição) e <strong>L</strong> (Letra) para responder rápido.</p>
        </div>
      `;

      this.bindCommonHeaderEvents();

      const cells = this.container.querySelectorAll(".nb-cell");
      const stepCounter = this.container.querySelector("#nbStepCounter");
      const letterBadge = this.container.querySelector("#nbLetterBadge");
      const posBtn = this.container.querySelector("#nbPosBtn");
      const letBtn = this.container.querySelector("#nbLetBtn");
      const startBtn = this.container.querySelector("#nbStartBtn");

      const evaluateCurrentStep = () => {
        if (stepIdx < nBack || stepIdx >= totalTrials) return;
        const cur = trials[stepIdx];
        const prev = trials[stepIdx - nBack];
        const isPosMatch = cur.pos === prev.pos;
        const isLetMatch = cur.letter === prev.letter;

        if (isPosMatch && pressedPos) posHits += 1;
        else if (isPosMatch && !pressedPos) posMisses += 1;
        else if (!isPosMatch && pressedPos) posFalse += 1;

        if (isLetMatch && pressedLetter) letHits += 1;
        else if (isLetMatch && !pressedLetter) letMisses += 1;
        else if (!isLetMatch && pressedLetter) letFalse += 1;
      };

      const finishNBack = () => {
        evaluateCurrentStep();
        this.cleanup();

        const posDenom = posHits + posMisses + posFalse;
        const letDenom = letHits + letMisses + letFalse;
        const posAcc = posDenom > 0 ? posHits / posDenom : 1;
        const letAcc = letDenom > 0 ? letHits / letDenom : 1;
        const combinedPct = Math.round(((posAcc + letAcc) / 2) * 100);

        const totalEvents = posDenom + letDenom;
        const correctEvents = posHits + letHits;
        const safeCorrect = totalEvents > 0 ? correctEvents : 1;
        const safeTotal = totalEvents > 0 ? totalEvents : 1;

        const { levelChange } = this.ctx.onRoundFinish({
          technique: "nback",
          level,
          span: nBack,
          correct: safeCorrect,
          total: safeTotal,
          durationSec: this.getElapsedSec()
        });

        this.renderResultScreen({
          techId: "nback",
          level,
          span: `${nBack}-Back`,
          correct: safeCorrect,
          total: safeTotal,
          levelChange,
          detailsHtml: `
            <div class="nback-summary-grid">
              <div class="nb-stat-box">
                <strong>📍 Posição</strong>
                <span>Acertos: ${posHits} • Perdidos: ${posMisses} • Falsos: ${posFalse}</span>
              </div>
              <div class="nb-stat-box">
                <strong>🔤 Letra</strong>
                <span>Acertos: ${letHits} • Perdidos: ${letMisses} • Falsos: ${letFalse}</span>
              </div>
            </div>
          `
        });
      };

      const nextStep = () => {
        if (stepIdx >= 0) evaluateCurrentStep();
        stepIdx += 1;
        if (stepIdx >= totalTrials) {
          finishNBack();
          return;
        }

        pressedPos = false;
        pressedLetter = false;
        posBtn.classList.remove("pressed");
        letBtn.classList.remove("pressed");
        posBtn.disabled = stepIdx < nBack;
        letBtn.disabled = stepIdx < nBack;

        const trial = trials[stepIdx];
        cells.forEach((c) => c.classList.remove("active"));
        cells[trial.pos].classList.add("active");
        letterBadge.textContent = trial.letter;
        letterBadge.classList.remove("pop");
        void letterBadge.offsetWidth;
        letterBadge.classList.add("pop");

        stepCounter.textContent = `Passo ${stepIdx + 1} / ${totalTrials}` + (stepIdx < nBack ? " (memorize a fila inicial)" : "");

        if (state.settings.speechEnabled) {
          speakPt(trial.letter);
        } else if (state.settings.soundEnabled) {
          playTone(460, 70, "sine", 0.04);
        }

        // Apagar destaque visual suavemente antes do próximo estímulo
        this.activeTimer = setTimeout(() => {
          cells.forEach((c) => c.classList.remove("active"));
        }, Math.round(stepMs * 0.65));
      };

      const triggerPos = () => {
        if (!isRunning || stepIdx < nBack || pressedPos) return;
        pressedPos = true;
        posBtn.classList.add("pressed");
        if (state.settings.soundEnabled) playTone(660, 60, "triangle", 0.04);
      };

      const triggerLetter = () => {
        if (!isRunning || stepIdx < nBack || pressedLetter) return;
        pressedLetter = true;
        letBtn.classList.add("pressed");
        if (state.settings.soundEnabled) playTone(780, 60, "triangle", 0.04);
      };

      posBtn.addEventListener("click", triggerPos);
      letBtn.addEventListener("click", triggerLetter);

      this.keyHandler = (e) => {
        if (document.querySelector(".modal-backdrop:not(.hidden)")) return;
        if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
        const k = e.key.toLowerCase();
        if (k === "a") triggerPos();
        else if (k === "l") triggerLetter();
      };
      window.addEventListener("keydown", this.keyHandler);

      startBtn.addEventListener("click", () => {
        if (isRunning) return;
        isRunning = true;
        this.roundStartTs = Date.now();
        startBtn.classList.add("hidden");
        nextStep();
        this.activeInterval = setInterval(nextStep, stepMs);
      });
    };

    renderSetupAndBoard();
  }
}
