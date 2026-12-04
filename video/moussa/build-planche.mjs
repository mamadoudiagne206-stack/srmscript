// Génère planche.svg : expressions, poses et tenues de Moussa (mise en page calée sur la référence 2,5D).
import { writeFileSync } from 'node:fs';
import { moussa, EXPRESSION_NAMES, POSE_NAMES, LABELS } from './moussa.mjs';

const W = 1920, H = 1640;
const BG = '#112A2E', FLOOR = '#183437', GRID = '#21474B', ORANGE = '#F0A030', TXT = '#EFEADB';
const FONT = "font-family=\"'DejaVu Sans', Helvetica, Arial, sans-serif\"";
const COL = (i) => 170 + 263 * i;
let body = '';

const label = (x, y, t) => { const fs = Math.min(23, Math.floor(236 / (t.length * 0.72))); body += `<text x="${x}" y="${y}" font-size="${fs}" font-weight="700" letter-spacing="1" text-anchor="middle" fill="${ORANGE}">${t.toUpperCase()}</text>`; };
const section = (y, t) => { body += `<text x="48" y="${y}" font-size="20" font-weight="700" letter-spacing="3" fill="${TXT}" opacity=".55">${t}</text>`; };

// sol en perspective : trapèze + lignes de fuite
function floor(top, bottom) {
  const h = bottom - top;
  let s = `<polygon points="230,${top} 1690,${top} ${W},${bottom} 0,${bottom}" fill="${FLOOR}"/>`;
  for (let k = 0; k <= 8; k++) { const t = k / 8, y = top + h * t * t; const xl = 230 - 230 * t * t, xr = 1690 + 230 * t * t; s += `<line x1="${xl}" y1="${y}" x2="${xr}" y2="${y}" stroke="${GRID}" stroke-width="2"/>`; }
  for (let k = 0; k <= 14; k++) { const t = k / 14; s += `<line x1="${230 + 1460 * t}" y1="${top}" x2="${-300 + 2520 * t}" y2="${bottom}" stroke="${GRID}" stroke-width="2"/>`; }
  body += s;
}

// titre
body += `<text x="${W / 2}" y="76" font-size="42" font-weight="800" letter-spacing="2" text-anchor="middle" fill="${TXT}">MOUSSA 2,5D — EXPRESSIONS, POSES ET TENUES</text>`;

// 1) expressions : personnage entier, employé de bureau
section(128, 'EXPRESSIONS');
{
  const s = 0.5;
  EXPRESSION_NAMES.forEach((e, i) => {
    body += moussa({ outfit: 'office', expression: e, pose: 'debout', x: COL(i) - 200 * s, y: 138, scale: s, shadow: true });
    label(COL(i), 458, LABELS.expression[e]);
  });
  body += `<line x1="40" y1="500" x2="${W - 40}" y2="500" stroke="${GRID}" stroke-width="3"/>`;
}

// 2) poses
const poseExpr = { debout: 'neutre', marche: 'content', court: 'fatigue', tete_mains: 'decourage', doigt: 'content', menton: 'reflechit', victoire: 'fier' };
const poseOutfit = { court: 'sport', tete_mains: 'base' };
floor(560, 1130);
section(548, 'POSES');
{
  const s = 0.68;
  POSE_NAMES.forEach((p, i) => {
    body += moussa({ outfit: poseOutfit[p] || 'office', expression: poseExpr[p], pose: p, x: COL(i) - 200 * s, y: 1010 - 548 * s, scale: s });
    label(COL(i), 1100, LABELS.pose[p]);
  });
}

// 3) tenues
const outs = ['office', 'sport', 'base', 'worker', 'boss', 'student', 'cook'];
const outExpr = { office: 'neutre', sport: 'content', base: 'neutre', worker: 'neutre', boss: 'neutre', student: 'content', cook: 'content' };
floor(1160, H - 10);
section(1150, 'TENUES');
{
  const s = 0.68;
  outs.forEach((o, i) => {
    body += moussa({ outfit: o, expression: outExpr[o], pose: 'debout', x: COL(i) - 200 * s, y: 1560 - 548 * s, scale: s });
    label(COL(i), 1626, LABELS.outfit[o]);
  });
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT}><rect width="${W}" height="${H}" fill="${BG}"/>${body}</svg>`;
writeFileSync(new URL('./planche.svg', import.meta.url), svg);
console.log('planche.svg', W, 'x', H);
