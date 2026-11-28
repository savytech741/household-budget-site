// Charts: plain SVG, drawn from the household's own figures. No library, no network.

// A donut of spending by category. Returns an SVG string.
export function donutChart(slices, size = 200) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r * 0.62;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eee7d8" stroke-width="26"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#6b7a72">No spending</text>
    </svg>`;
  }
  let angle = -Math.PI / 2;
  const paths = slices.map((s) => {
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: $${s.value.toFixed(2)}</title></path>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">
    ${paths}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#6b7a72">Spent</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="17" font-weight="700" fill="#22302a">$${Math.round(total).toLocaleString('en-US')}</text>
  </svg>`;
}

// Grouped bars: income vs spending per month. Returns an SVG string.
export function trendChart(months, width = 640, height = 260) {
  const padL = 52;
  const padB = 28;
  const padT = 14;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending)), 1);
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const slot = plotW / months.length;
  const barW = Math.min(26, (slot - 18) / 2);
  const y = (v) => padT + plotH - (v / max) * plotH;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + plotH - f * plotH;
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${width - 12}" y2="${gy.toFixed(1)}" stroke="#eee7d8" stroke-width="1"/>
      <text x="${padL - 6}" y="${(gy + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6b7a72">$${Math.round(max * f).toLocaleString('en-US')}</text>`;
  }).join('');
  const bars = months.map((m, i) => {
    const x = padL + i * slot + (slot - barW * 2 - 6) / 2;
    return `<rect x="${x.toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${(padT + plotH - y(m.income)).toFixed(1)}" rx="3" fill="#1d4d3b"><title>${m.label} income $${m.income.toLocaleString('en-US')}</title></rect>
      <rect x="${(x + barW + 6).toFixed(1)}" y="${y(m.spending).toFixed(1)}" width="${barW}" height="${(padT + plotH - y(m.spending)).toFixed(1)}" rx="3" fill="#c98a2b"><title>${m.label} spending $${m.spending.toLocaleString('en-US')}</title></rect>
      <text x="${(padL + i * slot + slot / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#22302a">${m.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Income and spending by month">
    ${grid}
    <line x1="${padL}" y1="${padT + plotH}" x2="${width - 12}" y2="${padT + plotH}" stroke="#cfc6b4" stroke-width="1"/>
    ${bars}
  </svg>
  <p class="small muted"><span style="color:#1d4d3b">■</span> Income &nbsp; <span style="color:#c98a2b">■</span> Spending</p>`;
}
