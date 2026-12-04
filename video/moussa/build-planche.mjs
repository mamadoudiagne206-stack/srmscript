// Génère planche.svg : toutes les expressions, poses et tenues de Moussa.
import { writeFileSync } from 'node:fs';
import { moussa, OUTFIT_NAMES, EXPRESSION_NAMES, POSE_NAMES, LABELS } from './moussa.mjs';

const W = 2000, M = 48, CW = 260, GAP = 14;
const BG = '#23282B', CARD = '#1E4F5A', TXT = '#F3EEE3', MUTED = '#9FB8BD';
let y = 0, body = '';

const title = (t, sub) => { body += `<text x="${M}" y="${y + 34}" font-size="30" font-weight="700" fill="${TXT}">${t}<tspan dx="18" font-size="20" font-weight="400" fill="${MUTED}">${sub}</tspan></text>`; y += 52; };
const card = (i, h, view, vb, fig, label) => {
  const x = M + i * (CW + GAP);
  body += `<rect x="${x}" y="${y}" width="${CW}" height="${h}" rx="18" fill="${CARD}"/>`;
  body += `<svg x="${x}" y="${y + 8}" width="${CW}" height="${h - 50}" viewBox="${vb}">${fig}</svg>`;
  body += `<text x="${x + CW / 2}" y="${y + h - 16}" font-size="20" font-weight="600" text-anchor="middle" fill="${TXT}">${label}</text>`;
};

y = 28;
body += `<text x="${M}" y="${y + 36}" font-size="44" font-weight="800" fill="${TXT}">MOUSSA — planche de personnage</text><text x="${W - M}" y="${y + 36}" font-size="22" text-anchor="end" fill="${MUTED}">chaîne « rm » · v1</text>`;
y += 84;

// Expressions (en buste, tenue employé de bureau)
title('EXPRESSIONS', '7 · visage identique, seuls yeux / sourcils / bouche changent');
EXPRESSION_NAMES.forEach((e, i) => card(i, 300, 'bust', '100 56 200 210', moussa({ outfit: 'office', expression: e, pose: 'debout', shadow: false }), LABELS.expression[e]));
y += 300 + 34;

// Poses
title('POSES', '7 · employé de bureau (le sportif pour la course)');
const poseExpr = { debout: 'neutre', marche: 'content', court: 'fatigue', tete_mains: 'decourage', doigt: 'surpris', menton: 'reflechit', victoire: 'fier' };
POSE_NAMES.forEach((p, i) => card(i, 460, 'full', '-10 10 420 560', moussa({ outfit: p === 'court' ? 'sport' : 'office', expression: poseExpr[p], pose: p }), LABELS.pose[p]));
y += 460 + 34;

// Tenues
title('TENUES', '7 · debout, mêmes proportions');
const outExpr = { office: 'neutre', sport: 'content', base: 'neutre', worker: 'neutre', boss: 'neutre', student: 'content', cook: 'content' };
const order = ['office', 'sport', 'base', 'worker', 'boss', 'student', 'cook'];
order.forEach((o, i) => card(i, 460, 'full', '-10 10 420 560', moussa({ outfit: o, expression: outExpr[o], pose: 'debout' }), LABELS.outfit[o]));
y += 460 + 30;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${y}" width="${W}" height="${y}" font-family="Helvetica, Arial, 'DejaVu Sans', sans-serif"><rect width="${W}" height="${y}" fill="${BG}"/>${body}</svg>`;
writeFileSync(new URL('./planche.svg', import.meta.url), svg);
console.log('planche.svg', W, 'x', y);
