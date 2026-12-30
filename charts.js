// ==========================================================================
// Memória 30 — Gráficos SVG puros (sem dependências externas)
// ==========================================================================

function renderDailyMinutesChart(containerEl, state) {
  if (!containerEl) return;
  const goalMin = state.settings.dailyGoalMinutes || 30;
  const days = [];
  const today = new Date();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const mins = Math.round(((state.dailyLogs[key]?.seconds || 0) / 60) * 10) / 10;
    const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    days.push({ key, label, mins, hit: mins >= goalMin });
  }

  const maxMin = Math.max(goalMin + 10, ...days.map((d) => d.mins), 35);
  const w = 640;
  const h = 220;
  const padL = 38;
  const padR = 14;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const barSlot = plotW / days.length;
  const barW = Math.min(28, barSlot * 0.62);

  const goalY = padT + plotH - (goalMin / maxMin) * plotH;

  const barsSvg = days.map((d, idx) => {
    const barH = Math.max(2, (d.mins / maxMin) * plotH);
    const x = padL + idx * barSlot + (barSlot - barW) / 2;
    const y = padT + plotH - barH;
    const fill = d.mins === 0 ? "var(--border)" : d.hit ? "var(--success)" : "var(--primary)";
    const labelShow = idx % 2 === 0 || idx === days.length - 1;
    return `
      <g>
        <title>${d.label}: ${d.mins} min</title>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="5" fill="${fill}" opacity="${d.mins === 0 ? 0.5 : 0.9}" />
        ${d.mins >= 1 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(11, y - 5).toFixed(1)}" text-anchor="middle" class="svg-val-label">${Math.round(d.mins)}</text>` : ""}
        ${labelShow ? `<text x="${(x + barW / 2).toFixed(1)}" y="${h - 10}" text-anchor="middle" class="svg-axis-label">${d.label}</text>` : ""}
      </g>
    `;
  }).join("");

  containerEl.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="Minutos treinados nos últimos 14 dias">
      <!-- Eixos de referência -->
      <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="var(--border)" stroke-width="1" />
      <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${w - padR}" y2="${goalY.toFixed(1)}" stroke="var(--warn)" stroke-width="1.6" stroke-dasharray="5 4" />
      <text x="${padL - 6}" y="${(goalY + 4).toFixed(1)}" text-anchor="end" class="svg-goal-label">${goalMin}m</text>
      <text x="${padL - 6}" y="${padT + plotH}" text-anchor="end" class="svg-axis-label">0</text>
      ${barsSvg}
    </svg>
  `;
}

function renderAccuracyTrendChart(containerEl, state, techniqueFilter = "all") {
  if (!containerEl) return;
  const filtered = state.history
    .filter((h) => techniqueFilter === "all" || h.technique === techniqueFilter)
    .slice(0, 24)
    .reverse();

  if (filtered.length < 2) {
    containerEl.innerHTML = `<div class="chart-empty muted">Complete pelo menos 2 rodadas${techniqueFilter !== "all" ? " desta técnica" : ""} para visualizar a curva de evolução.</div>`;
    return;
  }

  const w = 640;
  const h = 220;
  const padL = 38;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const points = filtered.map((item, idx) => {
    const x = padL + (idx / (filtered.length - 1)) * plotW;
    const y = padT + plotH - (Math.max(0, Math.min(100, item.accuracy)) / 100) * plotH;
    return { x, y, item, idx };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `M ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
    points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
    ` L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const gridLines = [0, 50, 85, 100].map((val) => {
    const y = padT + plotH - (val / 100) * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="${val === 85 ? "4 4" : "0"}" stroke-width="1" />
      <text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="svg-axis-label">${val}%</text>
    `;
  }).join("");

  const dots = points.map((p) => {
    const meta = TECHNIQUES_META[p.item.technique];
    const color = meta ? meta.color : "var(--primary)";
    return `
      <g>
        <title>${meta?.shortName || p.item.technique} (Nível ${p.item.level}): ${p.item.accuracy}%</title>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="${color}" stroke="var(--surface)" stroke-width="1.5" />
      </g>
    `;
  }).join("");

  containerEl.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="Evolução da taxa de acerto por rodada">
      ${gridLines}
      <path d="${areaPath}" fill="var(--primary)" opacity="0.10" />
      <polyline points="${polyline}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
      <text x="${padL}" y="${h - 10}" class="svg-axis-label">Mais antiga</text>
      <text x="${w - padR}" y="${h - 10}" text-anchor="end" class="svg-axis-label">Mais recente</text>
    </svg>
  `;
}
