// Moussa — personnage SVG réutilisable (chaîne « rm »)
// moussa({ outfit, expression, pose, uid }) -> <g> SVG (repère 400 x 600, sol à y = 548)
// Rendu 2,5D : dégradé clair en haut à gauche -> foncé à droite, reflet, membres de derrière plus foncés, ombre au sol.

// ───────────── utilitaires couleur / géométrie ─────────────
const hex = (c) => { c = c.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); };
const toHex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const rad = (d) => (d * Math.PI) / 180;
const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))]; // 0° = vers le bas, 90° = vers la droite, 180° = vers le haut
const n1 = (n) => Math.round(n * 10) / 10;
const pl = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${n1(p[0])},${n1(p[1])}`).join(' ');

function truncate(pts, f) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); total += l; }
  let left = total * f;
  const out = [pts[0]];
  for (let i = 0; i < segs.length; i++) {
    if (left >= segs[i]) { out.push(pts[i + 1]); left -= segs[i]; }
    else { const t = left / segs[i]; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]); break; }
  }
  return out;
}
const bbox = (pts, pad = 0) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
};

// ───────────── constantes du corps ─────────────
const SKIN = '#F3EEE3';
const INK = '#2E2A28';
const L1 = 62, L2 = 58;          // bras : haut / avant-bras
const T1 = 78, T2 = 82;          // jambe : cuisse / mollet (courte, comme la référence)
const SH_L = [150, 228], SH_R = [250, 228];
const HIP_L = [179, 338], HIP_R = [221, 338];
const TORSO = 'M142,232 Q142,198 184,198 L216,198 Q258,198 258,232 L252,332 Q251,352 226,352 L174,352 Q149,352 148,332 Z';
const TB = [142, 198, 258, 352];       // boîte du torse (dégradé)
const HB = [138, 88, 262, 212];        // boîte de la tête (dégradé)
const HEAD = [200, 150, 62];

// ───────────── contexte : dégradés ─────────────
function makeCtx(uid) {
  let n = 0;
  const defs = [];
  const cache = new Map();
  const f = (color, box, o = {}) => {
    const { back = false, skin = false, dark = 0.28 } = o;
    const key = [color, box.join(','), back, skin, dark].join('|');
    if (cache.has(key)) return cache.get(key);
    const id = `${uid}-g${n++}`;
    const [x1, y1, x2, y2] = box;
    let c0, c1, c2;
    if (skin) { c0 = mix(color, '#FFFFFF', 0.55); c1 = color; c2 = mix(color, '#9C8A68', 0.42); }
    else { c0 = mix(color, '#FFFFFF', 0.18); c1 = color; c2 = mix(color, '#10131f', dark); }
    if (back) { const k = '#2a2418'; c0 = mix(c0, k, 0.22); c1 = mix(c1, k, 0.26); c2 = mix(c2, k, 0.32); }
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y1 + (y2 - y1) * 0.45)}"><stop offset="0" stop-color="${c0}"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`);
    const ref = `url(#${id})`;
    cache.set(key, ref);
    return ref;
  };
  return { uid, defs, f };
}

// ───────────── tenues ─────────────
const NAVY = '#1B2A4A';
const OUTFITS = {
  base: {
    label: 'Personnage de base',
    shoes: { kind: 'bare' },
  },
  office: {
    label: 'Employé de bureau',
    sleeves: { color: '#C4DAE9', frac: 0.62 },
    legs: { color: '#7C838D', frac: 0.95 },
    shoes: { kind: 'shoe', color: '#2A2D35', sole: '#15161B' },
    torso: (c) => `
      <rect x="140" y="190" width="120" height="170" fill="${c.f('#C4DAE9', TB)}"/>
      <rect x="140" y="336" width="120" height="16" fill="#2B2E35"/>
      <rect x="191" y="338" width="18" height="12" rx="2.5" fill="#CDB46B"/>
      <path d="M196,226 L204,226 L210,312 L200,324 L190,312 Z" fill="${c.f(NAVY, TB)}"/>
      <path d="M192,214 L208,214 L205,230 L195,230 Z" fill="${c.f(mix(NAVY, '#ffffff', 0.12), TB)}"/>
      <rect x="213" y="254" width="24" height="17" rx="2.5" fill="#FBF8F1" stroke="#D2CCBB" stroke-width="1.2"/>
      <rect x="217" y="259" width="16" height="4.5" rx="1" fill="#D9473A"/>
      <rect x="217" y="265" width="10" height="2.2" rx="1" fill="#9AA0A6"/>`,
    over: (c) => `
      <path d="M174,202 L200,214 L192,240 L168,222 Z" fill="${c.f('#FFFFFF', TB)}"/>
      <path d="M226,202 L200,214 L208,240 L232,222 Z" fill="${c.f('#F1F6FA', TB)}"/>`,
  },
  sport: {
    label: 'Sportif',
    sleeves: { color: '#EBA03E', frac: 0.34 },
    legs: { color: '#1E5B3D', frac: 0.52, width: 44 },
    shoes: { kind: 'shoe', color: '#FFFFFF', sole: '#F2705E' },
    torso: (c) => `
      <rect x="140" y="190" width="120" height="150" fill="${c.f('#EBA03E', TB)}"/>
      <text x="200" y="304" font-size="64" font-weight="800" text-anchor="middle" fill="#FFFFFF" opacity=".92" font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif">7</text>
      <rect x="140" y="322" width="120" height="5" fill="#FFFFFF" opacity=".75"/>
      <rect x="140" y="336" width="120" height="20" fill="${c.f('#1E5B3D', TB)}"/>
      <path d="M200,344 L200,356" stroke="#F2F0E4" stroke-width="3"/>`,
    over: (c) => `<ellipse cx="200" cy="207" rx="27" ry="10" fill="${c.f('#C4821F', TB)}"/>`,
    head: (c) => `<g clip-path="url(#${c.uid}-hc)"><path d="M130,122 Q200,146 270,122" fill="none" stroke="${c.f('#F2705E', HB)}" stroke-width="21"/><path d="M130,116 Q200,140 270,116" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity=".35"/></g>`,
  },
  worker: {
    label: 'Ouvrier',
    sleeves: { color: '#2D6A78', frac: 0.97 },
    legs: { color: '#3C4349', frac: 0.95 },
    shoes: { kind: 'boot', color: '#5A4636', sole: '#2A211A' },
    torso: (c) => `
      <rect x="140" y="190" width="120" height="150" fill="${c.f('#FF8C1A', TB)}"/>
      <path d="M176,198 L224,198 L200,238 Z" fill="${c.f('#2D6A78', TB)}"/>
      <rect x="140" y="266" width="120" height="10" fill="#F4EFC4" opacity=".92"/>
      <rect x="140" y="298" width="120" height="10" fill="#F4EFC4" opacity=".92"/>
      <path d="M200,238 L200,338" stroke="#B85F08" stroke-width="3"/>
      <rect x="140" y="336" width="120" height="20" fill="${c.f('#3C4349', TB)}"/>`,
    head: (c) => `
      <path d="M126,134 C124,66 276,66 274,134 Z" fill="${c.f('#F4C21F', HB)}"/>
      <path d="M194,74 Q200,70 206,74 L206,128 L194,128 Z" fill="${c.f('#D9A60F', HB)}"/>
      <rect x="114" y="126" width="172" height="15" rx="7.5" fill="${c.f('#E8B418', HB)}"/>`,
  },
  boss: {
    label: 'Patron',
    sleeves: { color: NAVY, frac: 1 },
    legs: { color: NAVY, frac: 0.95 },
    shoes: { kind: 'shoe', color: '#16171C', sole: '#0A0A0D' },
    torso: (c) => `
      <rect x="140" y="190" width="120" height="170" fill="${c.f(NAVY, TB)}"/>
      <path d="M174,198 L226,198 L200,270 Z" fill="#F6F4EE"/>
      <path d="M197,222 L203,222 L207,284 L200,298 L193,284 Z" fill="#D9A233"/>
      <path d="M195,212 L205,212 L204,224 L196,224 Z" fill="#E8B64A"/>
      <path d="M176,200 L192,200 L201,264 L182,246 Z" fill="${c.f(mix(NAVY, '#7C8FB8', 0.3), TB)}"/>
      <path d="M224,200 L208,200 L199,264 L218,246 Z" fill="${c.f(mix(NAVY, '#7C8FB8', 0.18), TB)}"/>
      <path d="M200,264 L200,352" stroke="#0E1730" stroke-width="2.5"/>
      <circle cx="205" cy="300" r="3.2" fill="#0E1730"/><circle cx="205" cy="326" r="3.2" fill="#0E1730"/>
      <path d="M220,266 L236,262 L236,270 L222,272 Z" fill="#F6F4EE"/>`,
  },
  student: {
    label: 'Étudiant',
    sleeves: { color: '#76803F', frac: 1 },
    legs: { color: '#3F6180', frac: 1 },
    shoes: { kind: 'shoe', color: '#F4F1E8', sole: '#C8C3B3' },
    torso: (c) => `
      <rect x="140" y="190" width="120" height="170" fill="${c.f('#76803F', TB)}"/>
      <path d="M168,296 Q200,288 232,296 L240,336 L160,336 Z" fill="${c.f('#656E35', TB)}"/>
      <path d="M200,292 L200,336" stroke="#4C5427" stroke-width="2.5"/>
      <rect x="140" y="336" width="120" height="16" fill="${c.f('#5F6830', TB)}"/>`,
    over: (c) => `
      <ellipse cx="200" cy="212" rx="55" ry="22" fill="${c.f('#656E35', TB)}"/>
      <ellipse cx="200" cy="206" rx="38" ry="13" fill="${c.f('#4C5427', TB)}"/>
      <path d="M190,226 Q187,246 189,264" stroke="#F4F1E8" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M210,226 Q213,248 211,268" stroke="#F4F1E8" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <circle cx="189" cy="266" r="3" fill="#F4F1E8"/><circle cx="211" cy="270" r="3" fill="#F4F1E8"/>`,
  },
  cook: {
    label: 'Cuisinier',
    sleeves: { color: '#FBF8F1', frac: 0.72 },
    legs: { color: '#FBF8F1', frac: 0.95, pattern: 'check' },
    shoes: { kind: 'shoe', color: '#F4F1E8', sole: '#8E959C' },
    torso: (c) => `
      <rect x="140" y="190" width="120" height="170" fill="${c.f('#FBF8F1', TB, { dark: 0.14 })}"/>
      <path d="M198,198 L238,204 L240,336 L192,336 Z" fill="${c.f('#FFFFFF', TB, { dark: 0.1 })}" stroke="#D8D2C2" stroke-width="2"/>
      <circle cx="182" cy="244" r="3.6" fill="#8E959C"/><circle cx="182" cy="272" r="3.6" fill="#8E959C"/><circle cx="182" cy="300" r="3.6" fill="#8E959C"/>
      <circle cx="224" cy="244" r="3.6" fill="#8E959C"/><circle cx="224" cy="272" r="3.6" fill="#8E959C"/><circle cx="224" cy="300" r="3.6" fill="#8E959C"/>
      <rect x="140" y="336" width="120" height="16" fill="url(#${c.uid}-chk)"/>`,
    over: () => `<path d="M178,203 L222,203 L200,238 Z" fill="#E1604B"/><path d="M192,205 L208,205 L200,222 Z" fill="#F08A78"/>`,
    head: (c) => `
      <path d="M142,96 L258,96 L252,122 Q200,132 148,122 Z" fill="${c.f('#FBF8F1', HB, { dark: 0.12 })}"/>
      <circle cx="158" cy="72" r="30" fill="${c.f('#FFFFFF', HB, { dark: 0.12 })}"/>
      <circle cx="242" cy="72" r="30" fill="${c.f('#FDFBF6', HB, { dark: 0.14 })}"/>
      <circle cx="200" cy="54" r="38" fill="${c.f('#FFFFFF', HB, { dark: 0.12 })}"/>
      <rect x="146" y="76" width="108" height="36" fill="${c.f('#FDFBF6', HB, { dark: 0.12 })}"/>
      <path d="M176,86 L176,114 M200,88 L200,116 M224,86 L224,114" stroke="#D8D2C2" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="142" y="106" width="116" height="15" rx="7" fill="${c.f('#F4F0E4', HB, { dark: 0.16 })}"/>`,
  },
};

// ───────────── expressions ─────────────
const brow = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`;
const mouth = (d, extra = '') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dots = (dx = 0, dy = 0, r = 6.5) => `<circle cx="${178 + dx}" cy="${146 + dy}" r="${r}" fill="${INK}"/><circle cx="${222 + dx}" cy="${146 + dy}" r="${r}" fill="${INK}"/>`;
const blush = `<circle cx="158" cy="168" r="9.5" fill="#F2705E" opacity=".28"/><circle cx="242" cy="168" r="9.5" fill="#F2705E" opacity=".28"/>`;

const EXPRESSIONS = {
  neutre: { label: 'Neutre', tilt: 0, dy: 0, face: () => dots() + mouth('M188,178 L212,178') },
  content: { label: 'Content', tilt: 0, dy: 0, face: () => blush + dots() + mouth('M183,171 Q200,191 217,171') },
  fier: {
    label: 'Fier', tilt: 4, dy: -4,
    face: () =>
      blush +
      `<path d="M169,148 Q178,136 187,148 M213,148 Q222,136 231,148" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>` +
      brow('M166,126 Q178,119 190,124 M210,124 Q222,119 234,126') +
      mouth('M186,173 Q203,188 219,168'),
  },
  decourage: {
    label: 'Découragé', tilt: 3, dy: 6,
    face: () => dots(0, 5, 6) + brow('M163,138 L190,127 M210,127 L237,138') + mouth('M186,184 Q200,171 214,184'),
  },
  fatigue: {
    label: 'Fatigué', tilt: 4, dy: 4,
    face: () =>
      `<path d="M170,148 A8,8 0 0 0 186,148 Z M214,148 A8,8 0 0 0 230,148 Z" fill="${INK}"/>` +
      `<path d="M168,148 L188,148 M212,148 L232,148" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M169,161 Q178,167 187,161 M213,161 Q222,167 231,161" fill="none" stroke="#B9AC90" stroke-width="3" stroke-linecap="round"/>` +
      mouth('M187,180 Q193.5,175 200,180 T213,180'),
    extra: () =>
      `<path d="M262,96 C256,110 247,119 247,130 A15,15 0 0 0 277,130 C277,119 268,110 262,96 Z" fill="#8FD3F2" stroke="#5DB4DB" stroke-width="2"/><ellipse cx="256" cy="131" rx="3" ry="5.5" fill="#fff" opacity=".85"/>`,
  },
  surpris: {
    label: 'Surpris', tilt: 0, dy: -3,
    face: () =>
      dots(0, -1, 8.5) +
      brow('M164,122 Q178,110 192,121 M208,121 Q222,110 236,122') +
      `<ellipse cx="200" cy="180" rx="8.5" ry="10" fill="#6B3B35" stroke="${INK}" stroke-width="4"/>`,
  },
  reflechit: {
    label: 'Réfléchit', tilt: -6, dy: 0,
    face: () => dots(6, -5) + brow('M164,133 L192,131 M208,119 Q222,110 238,118') + mouth('M189,181 Q201,178 213,172'),
  },
};

// ───────────── poses ─────────────
// a:[angle haut, angle avant-bras] (0° = bas, 90° = droite, 180° = haut)  |  t:[x,y] cible de la main (IK) + bend
const POSES = {
  debout: {
    label: 'Debout', facing: 0,
    armL: { a: [-9, -4] }, armR: { a: [9, 4] },
    legL: { a: [-5, -2] }, legR: { a: [5, 2] },
  },
  marche: {
    label: 'Marche', facing: 1, lean: 3,
    hips: [[190, 338], [210, 338]],
    armL: { a: [-18, -30] }, armR: { a: [22, 40] },
    legL: { a: [17, 5] }, legR: { a: [-15, -26] },
  },
  court: {
    label: 'Court', facing: 1, lean: 12, lift: -8,
    hips: [[188, 338], [212, 338]],
    armL: { a: [-50, -150] }, armR: { a: [48, 150] },
    legL: { a: [62, 8] }, legR: { a: [-18, -34] },
  },
  tete_mains: {
    label: 'Tête dans les mains', facing: 0, dy: 10,
    armL: { t: [146, 192], bend: -1, s1: 0.36, front: true }, armR: { t: [254, 192], bend: 1, s1: 0.36, front: true },
    legL: { a: [-6, -3] }, legR: { a: [6, 3] },
  },
  doigt: {
    label: 'Montre du doigt', facing: 1, nearArm: 'R', lean: 2, tilt: -3,
    armR: { a: [58, 92], point: true }, armL: { a: [-9, -4] },
    legL: { a: [-5, -2] }, legR: { a: [7, 3] },
  },
  menton: {
    label: 'Main au menton', facing: 0, nearArm: 'R', tilt: -4,
    armR: { t: [213, 212], bend: -1 }, armL: { t: [236, 292], bend: 1, front: true },
    legL: { a: [-5, -2] }, legR: { a: [6, 2] },
  },
  victoire: {
    label: 'Bras levés', facing: 0, dy: -4,
    armL: { t: [106, 112], bend: -1 }, armR: { t: [294, 112], bend: 1 },
    legL: { a: [-15, -10] }, legR: { a: [15, 10] },
  },
};

// ───────────── membres ─────────────
function solveArm(S, spec) {
  const l1 = L1 * (spec.s1 ?? 1), l2 = L2;          // s1 < 1 : haut du bras raccourci (coude ramené vers le spectateur)
  if (spec.a) {
    const [a1, a2] = spec.a;
    const d1 = dir(a1), E = [S[0] + d1[0] * l1, S[1] + d1[1] * l1];
    const d2 = dir(a2);
    return { pts: [S, E, [E[0] + d2[0] * l2, E[1] + d2[1] * l2]], ang: a2 };
  }
  const dx = spec.t[0] - S[0], dy = spec.t[1] - S[1];
  const raw = Math.hypot(dx, dy);
  const d = Math.min(Math.max(raw, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.5);
  const ux = dx / raw, uy = dy / raw;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const px = S[0] + ux * a, py = S[1] + uy * a;
  const sign = spec.bend ?? 1;
  const E = [px + sign * -uy * h, py + sign * ux * h];
  const H = [S[0] + ux * d, S[1] + uy * d];
  const ang = (Math.atan2(H[0] - E[0], H[1] - E[1]) * 180) / Math.PI;
  return { pts: [S, E, H], ang };
}

function drawArm(c, S, spec, near, outfit) {
  const { pts, ang } = solveArm(S, spec);
  const box = bbox(pts, 26);
  const back = !near;
  let s = `<path d="${pl(pts)}" fill="none" stroke="${c.f(SKIN, box, { skin: true, back })}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (outfit.sleeves) {
    const cut = truncate(pts, outfit.sleeves.frac);
    const col = c.f(outfit.sleeves.color, box, { back, dark: outfit.sleeves.color === '#FBF8F1' ? 0.14 : 0.28 });
    s += `<path d="${pl(cut)}" fill="none" stroke="${col}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<circle cx="${S[0]}" cy="${S[1]}" r="17.5" fill="${col}"/>`;
  }
  const H = pts[2];
  const hand = c.f('#FFFFFF', box, { back, dark: 0.1 });
  if (spec.point) {
    const d = dir(ang);
    const tip = [H[0] + d[0] * 36, H[1] + d[1] * 36];
    s += `<path d="${pl([H, tip])}" stroke="${hand}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
  }
  s += `<circle cx="${n1(H[0])}" cy="${n1(H[1])}" r="19.5" fill="${hand}"/>`;
  return s;
}

function drawLeg(c, hip, spec, near, outfit, side, facing) {
  const [a1, a2] = spec.a;
  const d1 = dir(a1), K = [hip[0] + d1[0] * T1, hip[1] + d1[1] * T1];
  const d2 = dir(a2), E = [K[0] + d2[0] * T2, K[1] + d2[1] * T2];
  const pts = [hip, K, E];
  const box = bbox(pts, 30);
  const back = !near;
  let s = `<path d="${pl(pts)}" fill="none" stroke="${c.f(SKIN, box, { skin: true, back })}" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/>`;
  const lg = outfit.legs;
  if (lg) {
    const cut = truncate(pts, lg.frac);
    let stroke;
    if (lg.pattern) stroke = `url(#${c.uid}-chk)`;
    else stroke = c.f(lg.color, box, { back });
    s += `<path d="${pl(cut)}" fill="none" stroke="${stroke}" stroke-width="${lg.width ?? 40}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (lg.pattern) {
      const g = `${c.uid}-sh${side}`;
      c.defs.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${box[0]}" y1="${box[1]}" x2="${box[2]}" y2="${box[1] + (box[3] - box[1]) * 0.45}"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="${back ? 0.42 : 0.24}"/></linearGradient>`);
      s += `<path d="${pl(cut)}" fill="none" stroke="url(#${g})" stroke-width="${lg.width ?? 40}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }
  // chaussure
  const sh = outfit.shoes;
  if (sh) {
    const sgn = facing !== 0 ? facing : side === 'L' ? -1 : 1;
    const footAng = a2 + 90 * sgn;
    const fd = dir(footAng), sd = dir(a2);
    const cx = E[0] + fd[0] * 10 + sd[0] * 6, cy = E[1] + fd[1] * 10 + sd[1] * 6;
    const rot = footAng - 90;
    const sbox = [cx - 30, cy - 16, cx + 30, cy + 16];
    if (sh.kind === 'bare') {
      s += `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="26" ry="13" fill="${c.f(SKIN, sbox, { skin: true, back })}" transform="rotate(${n1(rot)} ${n1(cx)} ${n1(cy)})"/>`;
    } else {
      if (sh.kind === 'boot') {
        const up = dir(a2 + 180);
        const top = [E[0] + up[0] * 24, E[1] + up[1] * 24];
        s += `<path d="${pl([top, E])}" stroke="${c.f(sh.color, box, { back })}" stroke-width="38" stroke-linecap="butt" fill="none"/>`;
      }
      s += `<g transform="rotate(${n1(rot)} ${n1(cx)} ${n1(cy)})"><ellipse cx="${n1(cx)}" cy="${n1(cy + 4)}" rx="28" ry="14" fill="${c.f(sh.sole, sbox, { back })}"/><ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="27" ry="12.5" fill="${c.f(sh.color, sbox, { back, dark: sh.color === '#FFFFFF' || sh.color === '#F4F1E8' ? 0.14 : 0.28 })}"/></g>`;
    }
  }
  return s;
}

// ───────────── assemblage ─────────────
let COUNTER = 0;
export function moussa({ outfit = 'office', expression = 'neutre', pose = 'debout', uid, shadow = true, x = 0, y = 0, scale = 1 } = {}) {
  const O = OUTFITS[outfit], E = EXPRESSIONS[expression], P = POSES[pose];
  if (!O || !E || !P) throw new Error(`moussa: inconnu ${outfit}/${expression}/${pose}`);
  uid = uid || `m${COUNTER++}`;
  const c = makeCtx(uid);
  const facing = P.facing ?? 0;
  const lean = P.lean ?? 0, lift = P.lift ?? 0;
  const nearArm = P.nearArm ?? 'L', nearLeg = P.nearLeg ?? 'L';
  const hips = P.hips ?? [HIP_L, HIP_R];

  // défs communes
  c.defs.push(`<clipPath id="${uid}-tc"><path d="${TORSO}"/></clipPath>`);
  c.defs.push(`<clipPath id="${uid}-hc"><circle cx="${HEAD[0]}" cy="${HEAD[1]}" r="${HEAD[2]}"/></clipPath>`);
  c.defs.push(`<radialGradient id="${uid}-sd"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".6" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`);
  if (outfit === 'cook') {
    c.defs.push(`<pattern id="${uid}-chk" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#E2E4E5"/><rect width="7" height="7" fill="#4B5158"/><rect x="7" y="7" width="7" height="7" fill="#4B5158"/></pattern>`);
  }

  const armSpec = { L: P.armL, R: P.armR };
  const armShoulder = { L: SH_L, R: SH_R };
  const isNear = (side) => side === nearArm;
  const legSpec = { L: P.legL, R: P.legR };

  // ombre au sol
  const sRx = lift ? 112 : 142, sRy = lift ? 11 : 14;
  let out = '';
  if (shadow) out += `<ellipse cx="${236 + (facing > 0 ? -6 : 0)}" cy="550" rx="${sRx}" ry="${sRy}" fill="url(#${uid}-sd)"${lift ? ' opacity=".75"' : ''}/>`;

  out += `<g transform="translate(0 ${lift + 31})">`;
  // jambes : celle de derrière d'abord
  const legOrder = nearLeg === 'L' ? ['R', 'L'] : ['L', 'R'];
  for (const side of legOrder) out += drawLeg(c, side === 'L' ? hips[0] : hips[1], legSpec[side], side === nearLeg, O, side, facing);

  // haut du corps
  out += `<g transform="rotate(${lean} 200 340)">`;
  for (const side of ['L', 'R']) {
    const spec = armSpec[side];
    if (!isNear(side) && !spec.front) out += drawArm(c, armShoulder[side], spec, false, O);
  }
  // torse
  if (O.torso) out += `<g clip-path="url(#${uid}-tc)">${O.torso(c)}</g>`;
  else out += `<path d="${TORSO}" fill="${c.f(SKIN, TB, { skin: true })}"/>`;
  if (O.over) out += O.over(c);
  out += `<ellipse cx="200" cy="216" rx="42" ry="13" fill="#000" opacity=".13"/>`; // ombre sous le menton

  // tête
  const tilt = (P.tilt ?? 0) + E.tilt, dy = (P.dy ?? 0) + E.dy;
  out += `<g transform="translate(0 ${dy}) translate(200 205) scale(.92) translate(-200 -205) rotate(${tilt} 200 150)">`;
  out += `<circle cx="200" cy="150" r="62" fill="${c.f(SKIN, HB, { skin: true })}"/>`;
  out += `<ellipse cx="168" cy="106" rx="14" ry="7.5" fill="#fff" opacity=".8" transform="rotate(-38 168 106)"/><circle cx="187" cy="94" r="3.4" fill="#fff" opacity=".7"/>`;
  out += `<g transform="translate(${facing * 6} 0)">${E.face()}</g>`;
  if (O.head) out += O.head(c);
  if (E.extra) out += E.extra();
  out += `</g>`;

  // bras de devant
  for (const side of ['L', 'R']) {
    const spec = armSpec[side];
    if (isNear(side) || spec.front) out += drawArm(c, armShoulder[side], spec, true, O);
  }
  out += `</g></g>`;

  return `<g id="${uid}" transform="translate(${x} ${y}) scale(${scale})"><defs>${c.defs.join('')}</defs>${out}</g>`;
}

export function moussaSvg(opts = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">${moussa(opts)}</svg>`;
}

export const OUTFIT_NAMES = Object.keys(OUTFITS);
export const EXPRESSION_NAMES = Object.keys(EXPRESSIONS);
export const POSE_NAMES = Object.keys(POSES);
export const LABELS = {
  outfit: Object.fromEntries(Object.entries(OUTFITS).map(([k, v]) => [k, v.label])),
  expression: Object.fromEntries(Object.entries(EXPRESSIONS).map(([k, v]) => [k, v.label])),
  pose: Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, v.label])),
};
