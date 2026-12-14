// Лінійні іконки 24×24, stroke = currentColor
const p = {
  diag: '<path d="M3 12h3l2-5 4 10 2-5h7"/><circle cx="12" cy="12" r="10" opacity=".35"/>',
  suspension: '<path d="M12 2v3M12 19v3"/><path d="M8 5h8M8 19h8"/><path d="M9 7l6 2-6 2 6 2-6 2 6 2"/>',
  align: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
  tire: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.5 3.5M15.6 15.6l3.5 3.5M4.9 19.1l3.5-3.5M15.6 8.4l3.5-3.5" opacity=".55"/>',
  engine: '<path d="M4 9h3l2-2h5v2h3l2 2v6h-2l-2 2H9l-2-2H4z"/><path d="M2 11v4M22 11v4M10 4h4M12 4v3"/>',
  electric: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  ac: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
  body: '<path d="M3 15l2-5c.5-1.3 1.5-2 3-2h8c1.5 0 2.5.7 3 2l2 5v3H3z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="M6 11h12"/>',
  paint: '<path d="M4 4h12v5H4z"/><path d="M16 6h3v5h-8v3"/><path d="M10 14h2v7h-2z"/>',
  service: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.8-.8-.8-2.8z"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17L17 7M8 7h9v9"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
  parts: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
};

export const icon = (name, cls = 'i') =>
  `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p[name] || ''}</svg>`;

// Логотип-словесний знак. Замініть на оригінальний файл логотипу при наявності.
export const logo = (variant = '') => `
<span class="logo ${variant}">
  <svg class="logo__mark" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
    <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="3.2"/>
    <circle cx="20" cy="20" r="7.5" fill="none" stroke="var(--accent)" stroke-width="3.2"/>
    <path d="M20 3v6M20 31v6M3 20h6M31 20h6" stroke="currentColor" stroke-width="3.2"/>
  </svg>
  <span class="logo__text"><b>TIRE&nbsp;LAND</b><small>Станція техобслуговування</small></span>
</span>`;

// Технічна ілюстрація: колесо з мішенню 3D-стенду
export function wheelArt() {
  let ticks = '';
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const long = i % 10 === 0;
    const r1 = 262, r2 = long ? 246 : 254;
    const x1 = (300 + r1 * Math.cos(a)).toFixed(1), y1 = (300 + r1 * Math.sin(a)).toFixed(1);
    const x2 = (300 + r2 * Math.cos(a)).toFixed(1), y2 = (300 + r2 * Math.sin(a)).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${long ? ' class="t-long"' : ''}/>`;
  }
  let tread = '';
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x1 = (300 + 222 * Math.cos(a)).toFixed(1), y1 = (300 + 222 * Math.sin(a)).toFixed(1);
    const x2 = (300 + 206 * Math.cos(a + 0.05)).toFixed(1), y2 = (300 + 206 * Math.sin(a + 0.05)).toFixed(1);
    tread += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }
  let spokes = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const b = a + 0.32, c = a - 0.32;
    const pt = (r, ang) => `${(300 + r * Math.cos(ang)).toFixed(1)} ${(300 + r * Math.sin(ang)).toFixed(1)}`;
    spokes += `<path d="M${pt(58, a - 0.5)} L${pt(140, c)} A140 140 0 0 1 ${pt(140, b)} L${pt(58, a + 0.5)}"/>`;
  }
  // мішень 3D-стенда: шахові сегменти
  let target = '';
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    const pt = (r, ang) => `${(300 + r * Math.cos(ang)).toFixed(1)} ${(300 + r * Math.sin(ang)).toFixed(1)}`;
    if (i % 2 === 0) target += `<path class="seg" d="M300 300 L${pt(44, a0)} A44 44 0 0 1 ${pt(44, a1)} Z"/>`;
  }
  return `
<svg class="wheel-art" viewBox="0 0 600 600" role="img" aria-label="Технічне креслення колеса з мішенню 3D-стенду розвалу-сходження">
  <g class="wa-rot">${ticks}</g>
  <circle class="wa-line" cx="300" cy="300" r="232"/>
  <circle class="wa-line wa-strong" cx="300" cy="300" r="222"/>
  <g class="wa-tread">${tread}</g>
  <circle class="wa-line" cx="300" cy="300" r="200"/>
  <circle class="wa-line wa-strong" cx="300" cy="300" r="152"/>
  <circle class="wa-line" cx="300" cy="300" r="146"/>
  <g class="wa-spokes">${spokes}</g>
  <circle class="wa-line" cx="300" cy="300" r="58"/>
  <g class="wa-target">${target}<circle cx="300" cy="300" r="44" fill="none"/></g>
  <circle class="wa-hub" cx="300" cy="300" r="5"/>
  <g class="wa-axis">
    <line x1="300" y1="10" x2="300" y2="590"/><line x1="10" y1="300" x2="590" y2="300"/>
    <line class="wa-camber" x1="270" y1="20" x2="330" y2="580"/>
  </g>
  <g class="wa-dim">
    <line x1="78" y1="560" x2="522" y2="560"/><line x1="78" y1="550" x2="78" y2="570"/><line x1="522" y1="550" x2="522" y2="570"/>
  </g>
</svg>`;
}
