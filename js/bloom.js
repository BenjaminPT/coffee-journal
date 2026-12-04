// Hand-drawn style SVG pieces for the "bloom" look: stamp, engraved mountains, coffee cherries, topo rings.
// All colours come from CSS variables so the pieces follow the light / dark / black themes.

export const stamp = () => `
<svg class="stamp" viewBox="0 0 140 140" role="img" aria-label="Coffee journal, beans, brews, est. 2026">
  <defs><path id="st-ring" d="M70 70 m-50 0 a50 50 0 1 1 100 0 a50 50 0 1 1 -100 0"/></defs>
  <circle cx="70" cy="70" r="66" fill="none" stroke="currentColor" stroke-width="2.2"/>
  <circle cx="70" cy="70" r="34" fill="none" stroke="currentColor" stroke-width="1.4"/>
  <text font-size="11.5" fill="currentColor" font-family="IBM Plex Mono, ui-monospace, monospace" font-weight="600">
    <textPath href="#st-ring" startOffset="0" textLength="306" lengthAdjust="spacing">COFFEE JOURNAL · BEANS · BREWS · EST. 2026 ·</textPath>
  </text>
  <g transform="rotate(-32 70 70)"><ellipse cx="70" cy="70" rx="13.5" ry="20" fill="currentColor"/>
  <path d="M70 51.5c-7 6 7 12 0 19s7 11 0 17.5" fill="none" stroke="var(--paper, #f6efe2)" stroke-width="3" stroke-linecap="round"/></g>
</svg>`;

export const mountains = () => `
<svg class="mtn-svg" viewBox="0 0 360 200" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
  <defs>
    <pattern id="mt-h1" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(58)"><line x1="0" y1="0" x2="0" y2="4.2" stroke="var(--green)" stroke-width="1.05" opacity=".75"/></pattern>
    <pattern id="mt-h2" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(58)"><line x1="0" y1="0" x2="0" y2="3.2" stroke="var(--green)" stroke-width="1.35"/></pattern>
    <linearGradient id="mt-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="var(--bg)" stop-opacity="0"/><stop offset="1" stop-color="var(--bg)" stop-opacity=".85"/></linearGradient>
  </defs>
  <circle class="sun" cx="132" cy="38" r="18" fill="var(--pink)"/>
  <g stroke="var(--green)" stroke-width="1.3" stroke-linejoin="round">
    <path d="M120 200 L218 64 L246 98 L282 200Z" fill="var(--sage)" opacity=".92"/>
    <path d="M218 64 L246 98 L282 200 L226 200 L232 132Z" fill="url(#mt-h2)"/>
    <path d="M10 200 L92 92 L118 128 L152 200Z" fill="var(--sage)" opacity=".92"/>
    <path d="M92 92 L118 128 L152 200 L100 200 L104 150Z" fill="url(#mt-h2)"/>
    <path d="M196 200 L286 28 L318 76 L360 132 L360 200Z" fill="var(--sage)"/>
    <path d="M286 28 L318 76 L360 132 L360 200 L292 200 L296 138 L282 96Z" fill="url(#mt-h2)"/>
    <path d="M286 28 L262 74 L248 78 L232 112 L214 134 L196 200 L226 200 L246 150 L262 124 L270 92Z" fill="url(#mt-h1)" stroke="none"/>
  </g>
  <g fill="none" stroke="var(--green)" stroke-width="1" stroke-linecap="round" opacity=".7">
    <path d="M286 28 L276 52 M286 28 L296 56 M218 64 L210 84 M92 92 L84 110"/>
  </g>
  <rect width="360" height="200" fill="url(#mt-fade)"/>
</svg>`;

export const cherries = () => `
<svg class="cherry-svg" viewBox="0 0 230 230" aria-hidden="true">
  <defs>
    <pattern id="ch-dot" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#fff" opacity=".35"/></pattern>
    <pattern id="lf-h" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(70)"><line x1="0" y1="0" x2="0" y2="3.2" stroke="var(--green)" stroke-width="1" opacity=".8"/></pattern>
  </defs>
  <path d="M232 6 C190 30 160 56 122 96 C102 116 92 128 84 146" fill="none" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M122 96 C112 74 112 58 120 44" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>
  <path d="M150 70 C168 60 180 62 196 72" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>
  <g stroke="var(--green)" stroke-width="1.4" stroke-linejoin="round">
    <path d="M118 44 C82 42 54 22 44 4 C84 0 112 16 118 44Z" fill="var(--sage)" transform="rotate(8 80 24)"/>
    <path d="M118 44 C82 42 54 22 44 4 C84 0 112 16 118 44Z" fill="url(#lf-h)" transform="rotate(8 80 24)" stroke="none"/>
    <path d="M196 72 C220 90 224 128 214 152 C190 132 186 96 196 72Z" fill="var(--sage)"/>
    <path d="M196 72 C220 90 224 128 214 152 C206 130 200 100 196 72Z" fill="url(#lf-h)" stroke="none"/>
    <path d="M60 196 C30 190 12 214 8 228 C46 230 70 216 60 196Z" fill="var(--sage)"/>
    <path d="M60 196 C30 190 12 214 8 228 C30 218 50 208 60 196Z" fill="url(#lf-h)" stroke="none"/>
    <path d="M118 166 C146 176 160 200 158 224 C128 212 112 190 118 166Z" fill="var(--sage)"/>
  </g>
  <g>
    <g fill="var(--cherry)" stroke="var(--cherry-d)" stroke-width="1.2">
      <circle cx="58" cy="150" r="25"/><circle cx="100" cy="112" r="26"/><circle cx="150" cy="116" r="26"/><circle cx="104" cy="160" r="26"/><circle cx="56" cy="196" r="1" opacity="0"/>
    </g>
    <g fill="url(#ch-dot)"><circle cx="58" cy="150" r="25"/><circle cx="100" cy="112" r="26"/><circle cx="150" cy="116" r="26"/><circle cx="104" cy="160" r="26"/></g>
    <g fill="#fff" opacity=".85"><ellipse cx="49" cy="141" rx="5" ry="3.2" transform="rotate(-40 49 141)"/><ellipse cx="91" cy="102" rx="5" ry="3.2" transform="rotate(-40 91 102)"/><ellipse cx="141" cy="106" rx="5" ry="3.2" transform="rotate(-40 141 106)"/><ellipse cx="95" cy="150" rx="5" ry="3.2" transform="rotate(-40 95 150)"/></g>
    <g fill="var(--ink)"><circle cx="60" cy="174" r="1.8"/><circle cx="102" cy="137" r="1.8"/><circle cx="152" cy="141" r="1.8"/><circle cx="106" cy="185" r="1.8"/></g>
  </g>
</svg>`;

export const topo = () => `
<svg class="topo-svg" viewBox="0 0 120 100" aria-hidden="true">
  <g fill="none" stroke="var(--pink)" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke">
    ${[1, 0.82, 0.64, 0.46].map((s) => `<path vector-effect="non-scaling-stroke" transform="translate(60 52) scale(${s}) translate(-60 -52)" d="M60 8 C88 6 114 22 112 54 C110 82 86 94 60 92 C30 94 6 80 8 50 C10 22 34 10 60 8Z"/>`).join('')}
  </g>
  <path d="M60 41 L69 59 H51Z" fill="var(--ink)"/>
</svg>`;

/** Wordmark-friendly nav glyphs (same 24px grid as icons.js). */
export const NAV = {
  kettle: '<path d="M6.5 10.5h9.5l1.2 8.5H5.3z"/><path d="M9 10.5V8.6a2.4 2.4 0 0 1 4.8 0v1.9M9.4 6.2h3.6"/><path d="M16 12.5c3-.6 4.6-3.4 3.6-6.2-.4-1.2-1.4-2.1-2.6-2.4"/><path d="M5.5 22h11"/>',
  notes: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M8.5 3.2v3.4M12 3.2v3.4M15.5 3.2v3.4M8.5 11h7M8.5 14.5h7M8.5 18h4.5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4 3.6-6.2 7.5-6.2s6.9 2.2 7.5 6.2z"/>',
};

export const navIc = (name, size = 26) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV[name]}</svg>`;
