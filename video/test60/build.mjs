// Génère index.html : test de 60 s (Partie 1) — voix + Moussa animé (HyperFrames / GSAP).
// Usage : node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { moussa } from '../moussa/moussa.mjs';

const TR = JSON.parse(readFileSync(new URL('../../montage/extrait_60s/transcription.json', import.meta.url), 'utf-8'));
const words = TR.mots;
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
// instant (voix avec pauses) du premier mot « w » situé après l'instant « from »
const wt = (w, from = 0) => {
  const m = words.find((x) => x.debut >= from - 0.001 && norm(x.mot) === norm(w));
  if (!m) throw new Error(`mot introuvable : ${w} après ${from}`);
  return m.debut;
};

const DUR = 59.72;
const C = { olive: '#6F7B43', oliveD: '#4F5A2D', canard: '#1F5F6B', canardD: '#123E48', mout: '#FFD27A', cream: '#FFF6EA', anth: '#2B3033', red: '#D9473A', grey: '#9AA0A4' };
const FONT = "'Archivo Black', 'DejaVu Sans', Arial, sans-serif";
// scènes (instants de début des phrases de la voix)
const S = { A: [0, 2.74], B: [2.74, 12.98], C: [12.98, 18.54], D: [18.54, 26.74], E: [26.74, 39.4], F: [39.4, 57.48], G: [57.48, DUR] };

let html = '';
let js = '';
const A = (s) => { js += s + '\n'; };
const f2 = (n) => Math.round(n * 100) / 100;

const scene = (id, [a, b], inner) => { html += `<div id="${id}" class="clip scene" data-start="${a}" data-duration="${f2(b - a)}" data-track-index="1">${inner}</div>\n`; };
const box = (id, style, inner = '') => `<div id="${id}" class="abs" style="${style}">${inner}</div>`;
const txt = (id, t, x, y, size, color, extra = '') => `<div id="${id}" class="abs t" style="left:${x}px;top:${y}px;font-size:${size}px;color:${color};${extra}">${t}</div>`;
const FIGS = [];
const fig = (id, o, cx, ground, h, extra = '') => {
  const w = (h * 400) / 600, top = ground - (548 * h) / 600;
  FIGS.push(`<div id="${id}" class="abs" style="left:${f2(cx - w / 2)}px;top:${f2(top)}px;width:${f2(w)}px;height:${h}px;opacity:0;${extra}"><svg viewBox="0 0 400 600" width="${f2(w)}" height="${h}" overflow="visible">${moussa({ ...o, uid: id + 'm' })}</svg></div>`);
  return `@@FIG${FIGS.length - 1}@@`;
};
const show = (id, t0, t1) => { A(`tl.set('#${id}',{opacity:1},${f2(t0)});`); if (t1 != null) A(`tl.set('#${id}',{opacity:0},${f2(t1)});`); };
const pop = (id, t, from = 0.6, d = 0.35) => A(`tl.set('#${id}',{opacity:1,scale:${from}},${f2(t)}); tl.to('#${id}',{scale:1,duration:${d},ease:'back.out(2)'},${f2(t)});`);
const full = 'left:0;top:0;width:1920px;height:1080px;';

// ─────────── SCÈNE A : la rue au lever du jour ───────────
{
  let bg = `<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0B0B"/><stop offset=".55" stop-color="#120D22"/><stop offset="1" stop-color="#1D1638"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#skyA)"/><circle cx="1500" cy="600" r="190" fill="#F8E3A3"/>`;
  [[0, 300, 460, '#C9B88E'], [260, 240, 560, '#B8A77C'], [1180, 280, 500, '#C9B88E'], [1420, 260, 620, '#B3A27A'], [1660, 300, 430, '#C9B88E']].forEach(([x, w, h, c]) => { bg += `<rect x="${x}" y="${820 - h}" width="${w}" height="${h}" fill="${c}"/>`; for (let r = 0; r < Math.floor(h / 90) - 1; r++) for (let q = 0; q < Math.floor(w / 80) - 0; q++) bg += `<rect x="${x + 22 + q * 70}" y="${820 - h + 30 + r * 90}" width="38" height="52" rx="4" fill="#F3EEE3" opacity=".55"/>`; });
  bg += `<rect y="800" width="1920" height="40" fill="#8C9296"/><rect y="840" width="1920" height="240" fill="#3A4044"/>`;
  for (let i = 0; i < 10; i++) bg += `<rect x="${60 + i * 200}" y="960" width="110" height="12" rx="6" fill="#F3EEE3" opacity=".7"/>`;
  bg += '</svg>';
  const tMoussa = wt('Moussa'), tAge = wt('vingtneuf');
  scene('sA', S.A, bg +
    fig('a_walk', { outfit: 'office', expression: 'content', pose: 'marche' }, 640, 905, 720) +
    fig('a_stand', { outfit: 'office', expression: 'content', pose: 'debout' }, 640, 905, 720) +
    box('a_tag', 'left:960px;top:330px;width:560px;height:210px;background:#D9A233;border-radius:30px;opacity:0;box-shadow:0 10px 0 #9A6F13;', txt('a_tag1', 'MOUSSA', 36, 18, 92, C.anth) + txt('a_tag2', '29 ANS', 36, 118, 70, C.canardD, 'opacity:0')) +
    box('a_ban', 'left:300px;top:36px;width:1320px;height:170px;background:#1F5F6B;border:8px solid #F3EEE3;border-radius:28px;opacity:0;', txt('a_ban1', 'ERREUR N°1', 60, 8, 96, C.cream) + txt('a_ban2', 'Confondre être occupé et avancer', 60, 112, 38, C.cream, 'font-family:Montserrat;font-weight:800;')));
  A(`tl.set('#a_walk',{opacity:1,x:-1000},0); tl.to('#a_walk',{x:0,duration:1.25,ease:'power1.out'},0); show('a_walk');`.replace("show('a_walk');", ''));
  A(`tl.set('#a_walk',{opacity:0},1.25);`); show('a_stand', 1.25, S.A[1]);
  A(`tl.set('#a_tag',{opacity:1,scale:.5,transformOrigin:'0% 50%'},${f2(tMoussa)}); tl.to('#a_tag',{scale:1,duration:.35,ease:'back.out(2)'},${f2(tMoussa)});`);
  A(`tl.set('#a_tag2',{opacity:1},${f2(tAge)});`);
  A(`tl.set('#a_ban',{opacity:1,y:-240},0.05); tl.to('#a_ban',{y:0,duration:.45,ease:'power2.out'},0.05); tl.to('#a_ban',{y:-240,duration:.35,ease:'power2.in'},2.2);`);
}

// ─────────── SCÈNE B : la journée en panorama (7 plans) ───────────
{
  const P = (k, inner, bgc) => `<div class="abs" style="left:${k * 1920}px;top:0;width:1920px;height:1080px;background:${bgc};overflow:hidden">${inner}</div>`;
  const ground = (c, y = 880) => `<div class="abs" style="left:0;top:${y}px;width:1920px;height:${1080 - y}px;background:${c}"></div>`;
  const tPart = { 0: S.B[0], 1: wt('part', 3), 2: wt('rentre', 4), 3: wt('Le', 5.9), 4: wt('aide', 7), 5: wt('regle', 8.5), 6: wt('Quand', 10) };
  let panels = '';
  // 0 réveil
  panels += P(0, ground('#BFAE8A', 860) +
    box('b0_win', 'left:1300px;top:120px;width:420px;height:400px;background:linear-gradient(#F2B24D,#F8E3A3);border:16px solid #F3EEE3;border-radius:16px;') +
    box('b0_sun', 'left:1440px;top:340px;width:140px;height:140px;border-radius:50%;background:#FFF3C9;') +
    box('b0_clock', 'left:430px;top:430px;width:260px;height:300px;',
      `<svg viewBox="0 0 260 300" width="260" height="300"><circle cx="60" cy="44" r="38" fill="#D9473A"/><circle cx="200" cy="44" r="38" fill="#D9473A"/><circle cx="130" cy="170" r="112" fill="#D9A233" stroke="#2B3033" stroke-width="10"/><circle cx="130" cy="170" r="90" fill="#F3EEE3"/><path d="M130 170 L130 104 M130 170 L176 190" stroke="#2B3033" stroke-width="10" stroke-linecap="round"/><circle cx="130" cy="170" r="9" fill="#D9473A"/><rect x="70" y="280" width="30" height="20" fill="#2B3033"/><rect x="160" y="280" width="30" height="20" fill="#2B3033"/></svg>`) +
    txt('b0_ring', 'DRING !', 400, 330, 76, C.red, 'opacity:0;') +
    fig('b0_m', { outfit: 'base', expression: 'neutre', pose: 'debout' }, 1000, 880, 700), '#E8DFC8');
  // 1 bus
  panels += P(1, ground('#3A4044', 760) + box('b1_road', 'left:0;top:780px;width:1920px;height:14px;background:#F3EEE3;opacity:.6') +
    box('b1_bus', 'left:300px;top:380px;width:900px;height:400px;',
      `<svg viewBox="0 0 900 400" width="900" height="400"><rect x="0" y="20" width="880" height="320" rx="40" fill="#1F5F6B"/><rect x="0" y="250" width="880" height="40" fill="#D9A233"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${50 + i * 160}" y="60" width="130" height="120" rx="14" fill="#F3EEE3"/>`).join('')}<circle cx="190" cy="350" r="48" fill="#2B3033"/><circle cx="190" cy="350" r="20" fill="#9AA0A4"/><circle cx="700" cy="350" r="48" fill="#2B3033"/><circle cx="700" cy="350" r="20" fill="#9AA0A4"/></svg>`) +
    fig('b1_m', { outfit: 'office', expression: 'neutre', pose: 'marche' }, 1500, 900, 720), '#BFE0E6');
  // 2 dossiers (il rentre tard)
  let files = '';
  for (let i = 0; i < 7; i++) files += box(`b2_f${i}`, `left:${820 + (i % 2) * 14}px;top:${700 - i * 48}px;width:380px;height:44px;background:${i % 2 ? '#F3EEE3' : '#D9A233'};border-radius:8px;border:4px solid #2B3033;opacity:0;`);
  panels += P(2, box('b2_win', 'left:1380px;top:110px;width:380px;height:360px;background:#0E2A31;border:16px solid #9AA0A4;') +
    [0, 1, 2, 3, 4, 5].map((i) => box(`b2_s${i}`, `left:${1420 + ((i * 97) % 300)}px;top:${150 + ((i * 61) % 260)}px;width:12px;height:12px;border-radius:50%;background:#F3EEE3;`)).join('') +
    txt('b2_time', '21:47', 150, 150, 130, C.mout) + ground('#3A4044', 880) + box('b2_desk', 'left:700px;top:748px;width:600px;height:40px;background:#8A6A3B;border-radius:10px;') + files +
    fig('b2_m', { outfit: 'office', expression: 'fatigue', pose: 'debout' }, 460, 900, 720), '#1B2226');
  // 3 messages
  let msgs = '';
  for (let i = 0; i < 6; i++) msgs += box(`b3_b${i}`, `left:${1180 + (i % 2) * 40}px;top:${230 + i * 112}px;width:${300 - (i % 2) * 0}px;height:78px;border-radius:30px;background:${i % 2 ? '#D9A233' : '#6F7B43'};opacity:0;`);
  panels += P(3, box('b3_ph', 'left:1100px;top:100px;width:480px;height:880px;border-radius:70px;background:#F3EEE3;border:14px solid #9AA0A4;') + msgs +
    box('b3_badge', 'left:1520px;top:70px;width:140px;height:140px;border-radius:50%;background:#D9473A;opacity:0;', txt('b3_bn', '47', 22, 30, 72, C.cream)) +
    fig('b3_m', { outfit: 'office', expression: 'neutre', pose: 'debout' }, 560, 900, 720), '#14434D');
  // 4 vaisselle
  let plates = '';
  for (let i = 0; i < 8; i++) plates += box(`b4_p${i}`, `left:${1090 + (i % 2) * 16}px;top:${690 - i * 42}px;width:380px;height:64px;border-radius:50%;background:#F3EEE3;border:6px solid #8C8F6B;opacity:0;`);
  panels += P(4, ground('#8C8F6B', 780) + plates + box('b4_sink', 'left:1000px;top:730px;width:560px;height:60px;background:#6A6D4E;border-radius:10px') + fig('b4_m', { outfit: 'office', expression: 'content', pose: 'debout' }, 620, 900, 720), '#CBD3A8');
  // 5 petits problèmes (robinet qui fuit)
  let drops = '';
  for (let i = 0; i < 12; i++) drops += box(`b5_d${i}`, 'left:1488px;top:430px;width:30px;height:44px;border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:#7FC8E8;opacity:0;');
  panels += P(5, ground('#BFAE8A', 880) + box('b5_pipe', 'left:1440px;top:110px;width:110px;height:330px;background:#9AA0A4;border-radius:20px;') + box('b5_spout', 'left:1440px;top:380px;width:200px;height:90px;background:#9AA0A4;border-radius:20px;') +
    drops + box('b5_pud', 'left:1380px;top:850px;width:240px;height:40px;border-radius:50%;background:#7FC8E8;opacity:.8;') +
    box('b5_wr', 'left:1000px;top:560px;width:300px;height:120px;',
      `<svg viewBox="0 0 300 120" width="300" height="120"><rect x="40" y="50" width="220" height="26" rx="13" fill="#9AA0A4" stroke="#2B3033" stroke-width="6"/><circle cx="50" cy="63" r="42" fill="none" stroke="#2B3033" stroke-width="22"/><circle cx="50" cy="63" r="42" fill="none" stroke="#9AA0A4" stroke-width="12"/></svg>`) +
    fig('b5_m', { outfit: 'office', expression: 'reflechit', pose: 'menton' }, 620, 900, 720), '#E8DFC8');
  // 6 vidé (batterie)
  panels += P(6, box('b6_batt', 'left:940px;top:350px;width:700px;height:340px;border:16px solid #F3EEE3;border-radius:50px;') + box('b6_nub', 'left:1640px;top:440px;width:60px;height:160px;background:#F3EEE3;border-radius:0 20px 20px 0;') +
    box('b6_fill', 'left:968px;top:378px;width:640px;height:284px;background:#D9473A;border-radius:32px;transform-origin:0 50%;') +
    fig('b6_m', { outfit: 'base', expression: 'fatigue', pose: 'debout' }, 560, 900, 720), '#14434D');
  scene('sB', S.B, `<div id="b_pan" class="abs" style="left:0;top:0;width:${7 * 1920}px;height:1080px">${panels}</div>`);
  A(`tl.set('#b_pan',{x:0},0);`);
  for (let k = 1; k <= 6; k++) A(`tl.to('#b_pan',{x:${-k * 1920},duration:.45,ease:'power2.inOut'},${f2(tPart[k] - 0.3)});`);
  ['b0_m', 'b1_m', 'b2_m', 'b3_m', 'b4_m', 'b5_m', 'b6_m'].forEach((id, k) => show(id, S.B[0], null));
  // panel 0 : réveil qui sonne
  A(`tl.set('#b0_ring',{opacity:1},3.0); tl.set('#b0_ring',{opacity:0},3.75);`);
  for (let i = 0; i < 14; i++) A(`tl.set('#b0_clock',{rotation:${i % 2 ? -7 : 7}},${f2(2.8 + i * 0.07)});`);
  A(`tl.set('#b0_clock',{rotation:0},3.8);`);
  // panel 1 : le bus arrive
  A(`tl.set('#b1_bus',{x:-1300},0); tl.to('#b1_bus',{x:0,duration:1.0,ease:'power2.out'},${f2(tPart[1] - 0.2)});`);
  // panel 2 : les dossiers s'empilent
  for (let i = 0; i < 7; i++) A(`tl.set('#b2_f${i}',{opacity:1,y:-600},${f2(tPart[2] - 0.2 + i * 0.13)}); tl.to('#b2_f${i}',{y:0,duration:.28,ease:'bounce.out'},${f2(tPart[2] - 0.2 + i * 0.13)});`);
  // panel 3 : les messages arrivent
  for (let i = 0; i < 6; i++) A(`tl.set('#b3_b${i}',{opacity:1,scale:.4},${f2(tPart[3] + 0.25 + i * 0.2)}); tl.to('#b3_b${i}',{scale:1,duration:.25,ease:'back.out(2)'},${f2(tPart[3] + 0.25 + i * 0.2)});`);
  pop('b3_badge', tPart[3] + 0.1);
  // panel 4 : la vaisselle monte
  for (let i = 0; i < 8; i++) A(`tl.set('#b4_p${i}',{opacity:1,y:-300},${f2(tPart[4] + i * 0.11)}); tl.to('#b4_p${i}',{y:0,duration:.25,ease:'bounce.out'},${f2(tPart[4] + i * 0.11)});`);
  // panel 5 : la fuite
  for (let i = 0; i < 12; i++) { const t = tPart[5] + 0.05 + i * 0.13; A(`tl.set('#b5_d${i}',{opacity:1,y:0},${f2(t)}); tl.to('#b5_d${i}',{y:400,duration:.42,ease:'power2.in'},${f2(t)}); tl.set('#b5_d${i}',{opacity:0},${f2(t + 0.42)});`); }
  A(`tl.set('#b5_wr',{rotation:-18},${f2(tPart[5])}); tl.to('#b5_wr',{rotation:18,duration:.6,ease:'sine.inOut'},${f2(tPart[5])}); tl.to('#b5_wr',{rotation:-18,duration:.6,ease:'sine.inOut'},${f2(tPart[5] + 0.6)});`);
  // panel 6 : la batterie se vide
  A(`tl.set('#b6_fill',{scaleX:1},0); tl.to('#b6_fill',{scaleX:.08,duration:1.4,ease:'power1.in'},${f2(tPart[6])});`);
}

// ─────────── SCÈNE C : la nuit, la question ───────────
{
  let bg = `<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0B0B"/><stop offset="1" stop-color="#1D1638"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#skyC)"/><circle cx="1640" cy="190" r="86" fill="#F3EEE3"/><circle cx="1680" cy="170" r="76" fill="#12414B"/>`;
  for (let i = 0; i < 34; i++) bg += `<circle id="c_st${i}" cx="${(i * 397 + 80) % 1900}" cy="${(i * 211 + 50) % 520}" r="${3 + (i % 3)}" fill="#F3EEE3" opacity=".85"/>`;
  bg += `<rect y="860" width="1920" height="220" fill="#0E2A31"/><rect x="250" y="720" width="1400" height="60" rx="14" fill="#6B4E2E"/><rect x="250" y="780" width="1400" height="160" fill="#4A361F"/><rect x="250" y="560" width="40" height="380" rx="10" fill="#6B4E2E"/></svg>`;
  const q = ['Qu\'est-ce', 'que', 'j\'ai', 'construit', 'cette', 'année ?'];
  const tq = [wt('questce', 13.5), wt('que', 14), wt('jai', 14), wt('construit', 14), wt('cette', 14), wt('annee', 14)];
  const bubble = box('c_bub', 'left:300px;top:70px;width:1050px;height:300px;background:#F3EEE3;border-radius:150px;opacity:0;',
    txt('c_q1', '« ' + q.slice(0, 4).map((w, i) => `<span id="c_w${i}" style="opacity:0">${w}</span>`).join(' '), 80, 72, 42, C.anth) +
    txt('c_q2', q.slice(4).map((w, i) => `<span id="c_w${i + 4}" style="opacity:0">${w}</span>`).join(' ') + ' »', 80, 150, 42, C.anth));
  scene('sC', S.C, bg +
    box('c_dot1', 'left:560px;top:420px;width:60px;height:60px;border-radius:50%;background:#F3EEE3;opacity:0') +
    box('c_dot2', 'left:520px;top:500px;width:38px;height:38px;border-radius:50%;background:#F3EEE3;opacity:0') +
    bubble +
    box('c_pill', 'left:330px;top:590px;width:240px;height:150px;border-radius:70px;background:#F3EEE3;') +
    fig('c_m', { outfit: 'base', expression: 'neutre', pose: 'debout' }, 631, 908, 600, 'transform-origin:50% 50%;') +
    box('c_blank', 'left:700px;top:560px;width:1000px;height:300px;border-radius:30px;background:#6F7B43;border-top:10px solid #8C9A55;'));
  A(`tl.set('#c_m',{opacity:1,rotation:-90,x:0,y:0},${f2(S.C[0])});`);
  pop('c_dot2', 14.0, 0.2, 0.3); pop('c_dot1', 14.2, 0.2, 0.3); pop('c_bub', 14.4, 0.5, 0.4);
  tq.forEach((t, i) => A(`tl.set('#c_w${i}',{opacity:1},${f2(t)});`));
  for (let i = 0; i < 34; i += 2) A(`tl.to('#c_st${i}',{opacity:.25,duration:.9,ease:'sine.inOut'},${f2(13 + (i % 7) * 0.4)}); tl.to('#c_st${i}',{opacity:.9,duration:.9,ease:'sine.inOut'},${f2(14 + (i % 7) * 0.4)});`);
}

// ─────────── SCÈNE D : la réponse : « rien » ───────────
{
  let dust = '';
  for (let i = 0; i < 22; i++) dust += box(`d_du${i}`, `left:${(i * 173) % 700 + 120}px;top:${(i * 131) % 640 + 220}px;width:${6 + (i % 4) * 3}px;height:${6 + (i % 4) * 3}px;border-radius:50%;background:#D9CFB8;opacity:.7;`);
  const icon = (id, x, svg, label) => box(id, `left:${x}px;top:620px;width:240px;height:330px;opacity:0;`, svg + txt(id + 't', label, 0, 250, 46, C.grey, 'width:240px;text-align:center;'));
  scene('sD', S.D, box('d_bg', full + 'background:#120D22;') +
    box('d_nb', 'left:180px;top:200px;width:620px;height:760px;background:#F3EEE3;border-radius:24px;transform:rotate(-5deg);box-shadow:0 18px 0 #1B1F21;border-left:46px solid #D9A233;',
      txt('d_nbt', 'MON PROJET', 50, 90, 60, C.anth, 'transform:rotate(-2deg);') + [0, 1, 2, 3, 4, 5].map((i) => `<div class="abs" style="left:60px;top:${230 + i * 80}px;width:440px;height:6px;background:#C9C2B0"></div>`).join('')) +
    dust +
    box('d_bub', 'left:900px;top:90px;width:900px;height:230px;background:#F3EEE3;border-radius:100px;opacity:0;', txt('d_bq', '« Qu\'est-ce que j\'ai<br>construit cette année ? »', 70, 30, 42, C.anth, 'opacity:1;')) +
    txt('d_rien', 'RIEN', 930, 300, 240, C.mout, 'opacity:0;text-shadow:0 12px 0 #8A6410;') +
    icon('d_i1', 930, `<svg viewBox="0 0 240 240" width="240" height="240"><circle cx="120" cy="120" r="96" fill="#9AA0A4" stroke="#6E7377" stroke-width="12"/><text x="120" y="152" font-size="100" font-weight="800" text-anchor="middle" fill="#6E7377" font-family="DejaVu Sans">€</text></svg>`, 'SALAIRE') +
    icon('d_i2', 1230, `<svg viewBox="0 0 240 240" width="240" height="240"><rect x="46" y="18" width="150" height="200" rx="14" fill="#9AA0A4" stroke="#6E7377" stroke-width="12"/><path d="M80 70H162M80 104H162M80 138H140" stroke="#6E7377" stroke-width="12" stroke-linecap="round"/></svg>`, 'PROJET') +
    icon('d_i3', 1530, `<svg viewBox="0 0 240 240" width="240" height="240"><rect x="26" y="40" width="188" height="176" rx="16" fill="#9AA0A4" stroke="#6E7377" stroke-width="12"/><rect x="26" y="40" width="188" height="50" fill="#6E7377"/>${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${48 + c * 40}" y="${110 + r * 34}" width="24" height="20" fill="#6E7377"/>`).join('')).join('')}</svg>`, 'RÊVES'));
  const tRien = wt('Rien', 19.5), tSal = wt('salaire', 20), tProj = wt('projet', 22), tReves = wt('reves', 24);
  pop('d_bub', S.D[0] + 0.05, 0.9, 0.2); A(`tl.to('#d_bq',{opacity:0,duration:.5},${f2(S.D[0] + 0.6)}); tl.to('#d_bub',{opacity:0,duration:.4},${f2(S.D[0] + 1.3)});`);
  pop('d_rien', tRien, 0.4, 0.4); A(`tl.to('#d_rien',{x:10,duration:.06,yoyo:true,repeat:5},${f2(tRien + 0.4)});`);
  pop('d_i1', tSal, 0.4, 0.4); pop('d_i2', tProj, 0.4, 0.4); pop('d_i3', tReves, 0.4, 0.4);
  for (let i = 0; i < 22; i++) A(`tl.to('#d_du${i}',{y:${-40 - (i % 5) * 20},x:${(i % 2 ? 1 : -1) * 30},duration:7,ease:'none'},${f2(S.D[0])});`);
}

// ─────────── SCÈNE E : l'équation fatigue = progrès, puis « FAUX » ───────────
{
  const tEq = wt('fatigue', 29), tLine1 = 31.88, tLine2 = 33.88, tLine3 = 35.04, tFaux = wt('faux', 35);
  scene('sE', S.E, box('e_bg', full + 'background:#0B0B0B;') +
    box('e_band', 'left:0;top:0;width:1920px;height:12px;background:#D9A233;') +
    fig('e_m1', { outfit: 'office', expression: 'content', pose: 'debout' }, 380, 960, 760) +
    fig('e_m2', { outfit: 'office', expression: 'decourage', pose: 'debout' }, 380, 960, 760) +
    txt('e_lead', 'L\'ERREUR QUE FAIT<br>PRESQUE TOUT LE MONDE', 700, 300, 56, C.cream, 'line-height:1.2;opacity:0;') +
    box('e_eqw', 'left:660px;top:170px;width:0px;height:150px;overflow:hidden;opacity:0;', txt('e_eq', 'FATIGUE = PROGRÈS', 0, 0, 84, C.cream)) +
    box('e_strike', 'left:650px;top:206px;width:1100px;height:18px;background:#D9473A;border-radius:10px;opacity:0;transform-origin:0 50%;') +
    box('e_faux', 'left:1230px;top:760px;width:520px;height:210px;border:16px solid #D9473A;border-radius:24px;background:rgba(243,238,227,.92);opacity:0;', txt('e_fx', 'FAUX', 40, 6, 170, C.red)) +
    txt('e_l1', '« Je suis épuisé,', 760, 400, 70, C.cream, 'opacity:0;') +
    txt('e_l2', 'donc je travaille dur,', 760, 500, 70, C.cream, 'opacity:0;') +
    txt('e_l3', 'donc j\'avance. »', 760, 600, 70, C.cream, 'opacity:0;'));
  show('e_m1', S.E[0] + 0.1, tFaux); show('e_m2', tFaux, null);
  A(`tl.set('#e_m1',{opacity:1,x:-700},${f2(S.E[0])}); tl.to('#e_m1',{x:0,duration:.6,ease:'power2.out'},${f2(S.E[0])});`);
  A(`tl.set('#e_lead',{opacity:1,y:40},${f2(S.E[0] + 0.3)}); tl.to('#e_lead',{y:0,duration:.4,ease:'power2.out'},${f2(S.E[0] + 0.3)}); tl.set('#e_lead',{opacity:0},${f2(tEq - 0.05)});`);
  A(`tl.set('#e_eqw',{opacity:1,width:0},${f2(tEq)}); tl.to('#e_eqw',{width:1200,duration:1.5,ease:'none'},${f2(tEq)});`);
  [[tLine1, 'e_l1'], [tLine2, 'e_l2'], [tLine3, 'e_l3']].forEach(([t, id]) => A(`tl.set('#${id}',{opacity:1,x:60},${f2(t)}); tl.to('#${id}',{x:0,duration:.3,ease:'power2.out'},${f2(t)});`));
  A(`tl.set('#e_strike',{opacity:1,scaleX:0},${f2(tFaux)}); tl.to('#e_strike',{scaleX:1,duration:.3,ease:'power2.out'},${f2(tFaux)});`);
  A(`tl.set('#e_faux',{opacity:1,scale:2.2,rotation:-10},${f2(tFaux + 0.15)}); tl.to('#e_faux',{scale:1,rotation:-7,duration:.25,ease:'back.out(1.6)'},${f2(tFaux + 0.15)});`);
}

// ─────────── tapis de course (scènes F et G) ───────────
function treadmill(p, x0, ground, s) {
  const X = (v) => f2(x0 + v * s), Y = (v) => f2(ground - v * s), L = (v) => f2(v * s);
  let stripes = '';
  for (let i = 0; i < 14; i++) stripes += box(`${p}_st${i}`, `left:${X(380 + i * 60)}px;top:${Y(34)}px;width:${L(14)}px;height:${L(34)}px;background:#5A6166;`);
  return box(`${p}_belt`, `left:${X(340)}px;top:${Y(40)}px;width:${L(880)}px;height:${L(40)}px;background:#3F464B;border-radius:${L(20)}px;overflow:hidden;`) +
    box(`${p}_belt2`, `left:${X(300)}px;top:${Y(0)}px;width:${L(960)}px;height:${L(46)}px;background:#1B1F21;border-radius:${L(14)}px;`) +
    box(`${p}_stw`, `left:${X(340)}px;top:${Y(40)}px;width:${L(880)}px;height:${L(40)}px;overflow:hidden;`, [...Array(14).keys()].map((i) => `<div id="${p}_s${i}" class="abs" style="left:${L(40 + i * 60)}px;top:0;width:${L(14)}px;height:${L(40)}px;background:#5A6166"></div>`).join('')) +
    box(`${p}_post`, `left:${X(1170)}px;top:${Y(560)}px;width:${L(40)}px;height:${L(520)}px;background:#9AA0A4;border-radius:${L(10)}px;transform:rotate(-8deg);`) +
    box(`${p}_con`, `left:${X(1090)}px;top:${Y(680)}px;width:${L(360)}px;height:${L(210)}px;background:#1B1F21;border:${L(10)}px solid #9AA0A4;border-radius:${L(26)}px;`,
      txt(`${p}_km`, '0 KM', L(40), L(50), L(100), C.mout, 'letter-spacing:2px;'));
}
const runLoop = (ids, t0, t1, split, step = 0.25) => {
  // ids = {a1,a2 (avant « split »), b1,b2 (après)}
  let k = 0;
  for (let t = t0; t < t1 - 1e-6; t += step, k++) {
    const phaseA = t < split;
    const on = phaseA ? (k % 2 ? ids.a2 : ids.a1) : (k % 2 ? ids.b2 : ids.b1);
    ['a1', 'a2', 'b1', 'b2'].forEach((key) => A(`tl.set('#${ids[key]}',{opacity:${ids[key] === on ? 1 : 0}},${f2(t)});`));
  }
  ['a1', 'a2', 'b1', 'b2'].forEach((key) => A(`tl.set('#${ids[key]}',{opacity:0},${f2(t1)});`));
};
const beltLoop = (p, t0, t1, s) => { for (let t = t0; t < t1 - 1e-6; t += 0.4) A(`tl.set('#${p}_stw',{opacity:1},${f2(t)}); for(let i=0;i<14;i++){tl.set('#${p}_s'+i,{x:0},${f2(t)}); tl.to('#${p}_s'+i,{x:${-60 * s},duration:.4,ease:'none'},${f2(t)});}`); };

// ─────────── SCÈNE F : la salle de sport, le tapis ───────────
{
  const tRun = wt('court', 41), tSweat = wt('transpire', 42), tLook = wt('regarde', 49), tLife = wt('vie', 53);
  let win = box('f_win', 'left:120px;top:120px;width:460px;height:340px;background:linear-gradient(#1F5F6B,#5FA3AE);border:14px solid #9AA0A4;');
  scene('sF', S.F, box('f_bg', full + 'background:linear-gradient(#14101F,#0B0B0B);') + win + box('f_floor', 'left:0;top:900px;width:1920px;height:180px;background:#4A3F35;') +
    box('f_clk', 'left:1560px;top:120px;width:200px;height:200px;border-radius:50%;background:#F3EEE3;border:12px solid #9AA0A4;', `<div class="abs" style="left:90px;top:30px;width:10px;height:80px;background:#2B3033;border-radius:5px"></div><div class="abs" style="left:90px;top:96px;width:60px;height:10px;background:#2B3033;border-radius:5px"></div>`) +
    treadmill('f', 380, 900, 1) +
    fig('f_stand', { outfit: 'sport', expression: 'neutre', pose: 'debout' }, 1450, 905, 720) +
    fig('f_ra1', { outfit: 'sport', expression: 'neutre', pose: 'court' }, 860, 880, 720) +
    fig('f_ra2', { outfit: 'sport', expression: 'neutre', pose: 'marche' }, 860, 880, 720) +
    fig('f_rb1', { outfit: 'sport', expression: 'fatigue', pose: 'court' }, 860, 880, 720) +
    fig('f_rb2', { outfit: 'sport', expression: 'fatigue', pose: 'marche' }, 860, 880, 720) +
    [0, 1, 2, 3].map((i) => box(`f_dr${i}`, 'left:830px;top:380px;width:26px;height:40px;border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:#7FC8E8;opacity:0;')).join('') +
    txt('f_txt', 'Un tapis de course…', 520, 130, 80, C.cream, 'opacity:0;'));
  A(`tl.set('#f_txt',{opacity:1,y:30},${f2(S.F[0] + 0.1)}); tl.to('#f_txt',{y:0,duration:.35,ease:'power2.out'},${f2(S.F[0] + 0.1)}); tl.set('#f_txt',{opacity:0},${f2(tRun - 0.2)});`);
  // Moussa arrive à gauche, monte sur le tapis, puis court
  A(`tl.set('#f_stand',{opacity:1,x:-1300},${f2(S.F[0] + 0.3)}); tl.to('#f_stand',{x:-590,duration:.8,ease:'power2.out'},${f2(S.F[0] + 0.3)}); tl.set('#f_stand',{opacity:0},${f2(tRun)});`);
  runLoop({ a1: 'f_ra1', a2: 'f_ra2', b1: 'f_rb1', b2: 'f_rb2' }, tRun, S.F[1], tSweat);
  beltLoop('f', tRun, S.F[1], 1);
  for (let i = 0; i < 4; i++) for (let t = tSweat + 0.2 + i * 0.18; t < S.F[1] - 0.5; t += 0.72) A(`tl.set('#f_dr${i}',{opacity:1,y:0,x:${(i - 1.5) * 26}},${f2(t)}); tl.to('#f_dr${i}',{y:${90 + i * 25},opacity:0,duration:.6,ease:'power1.in'},${f2(t)});`);
  // « Mais regarde où il est » : le compteur reste à 0
  A(`tl.to('#f_con',{scale:1.22,transformOrigin:'50% 100%',duration:.35,ease:'back.out(2)'},${f2(tLook)}); tl.to('#f_con',{scale:1,duration:.3},${f2(tLook + 1.6)}); tl.to('#f_km',{color:'#D9473A',duration:.2},${f2(tLook)});`);
  A(`tl.set('#f_km',{color:'#D9A233'},${f2(tLook + 3.5)});`);
}

// ─────────── SCÈNE G : écran coupé en deux ───────────
{
  const t0 = S.G[0], tFrame = t0 + 0.3;
  let road = `<svg class="abs" style="left:960px;top:0" width="960" height="1080" viewBox="0 0 960 1080"><defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7A24A"/><stop offset=".7" stop-color="#F6D9A0"/></linearGradient></defs><rect width="960" height="1080" fill="url(#skyG)"/><rect y="780" width="960" height="300" fill="#6F7B43"/><path d="M0 1080 L330 860 L630 860 L960 1080Z" fill="#3A4044"/><path d="M480 1060 L480 880" stroke="#F3EEE3" stroke-width="12" stroke-dasharray="40 30"/><rect x="640" y="520" width="240" height="190" fill="#F3EEE3"/><path d="M620 520 L760 410 L900 520Z" fill="#D9473A"/><rect x="720" y="600" width="70" height="110" fill="#1F5F6B"/><rect x="660" y="560" width="46" height="46" fill="#9EC9E6"/></svg>`;
  scene('sG', S.G, box('g_l', 'left:0;top:0;width:960px;height:1080px;background:linear-gradient(#14101F,#0B0B0B);') +
    box('g_lf', 'left:0;top:900px;width:960px;height:180px;background:#4A3F35;') + treadmill('g', 60, 900, 0.62) +
    fig('g_ra1', { outfit: 'sport', expression: 'fatigue', pose: 'court' }, 380, 880, 520) +
    fig('g_ra2', { outfit: 'sport', expression: 'fatigue', pose: 'marche' }, 380, 880, 520) +
    road + fig('g_w', { outfit: 'office', expression: 'content', pose: 'marche' }, 1180, 960, 560) +
    box('g_cut', 'left:950px;top:0;width:20px;height:1080px;background:#D9A233;') +
    box('g_fr', 'left:360px;top:60px;width:1200px;height:150px;background:#1F5F6B;border:8px solid #F3EEE3;border-radius:28px;opacity:0;', txt('g_frt', 'OCCUPÉ ≠ AVANCER', 80, 18, 92, C.cream)) +
    box('g_arr', 'left:1200px;top:260px;width:420px;height:120px;opacity:0;', `<svg viewBox="0 0 420 120" width="420" height="120"><path d="M10 60 H320 M270 18 L340 60 L270 102" stroke="#D9A233" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text x="360" y="60" font-size="1" fill="none">.</text></svg>`) + txt('g_av', 'AVANCE', 1300, 400, 70, C.mout, 'opacity:0;'));
  runLoop({ a1: 'g_ra1', a2: 'g_ra2', b1: 'g_ra1', b2: 'g_ra2' }, t0, S.G[1], 999);
  beltLoop('g', t0, S.G[1], 0.62);
  A(`tl.set('#g_w',{opacity:1,x:-200},${f2(t0)}); tl.to('#g_w',{x:180,duration:${f2(S.G[1] - t0)},ease:'none'},${f2(t0)});`);
  A(`tl.set('#g_fr',{opacity:1,y:-240},${f2(tFrame)}); tl.to('#g_fr',{y:0,duration:.4,ease:'power2.out'},${f2(tFrame)});`);
  A(`tl.set('#g_arr',{opacity:1,x:-80},${f2(t0 + 0.9)}); tl.to('#g_arr',{x:0,duration:.35,ease:'power2.out'},${f2(t0 + 0.9)}); tl.set('#g_av',{opacity:1},${f2(t0 + 1.1)});`);
}


// ─────────── identité visuelle (skill motion-design-faceless) ───────────
const THEME = [
  ['#E7A24A', '#120D22'], ['#F6D9A0', '#1B1530'], ['#F8E3A3', '#3A2F5A'],
  ['#C9B88E', '#1E1A2E'], ['#B8A77C', '#181426'], ['#B3A27A', '#221C34'],
  ['#E8DFC8', '#120D22'], ['#BFE0E6', '#0B0B0B'], ['#1B2226', '#0B0B0B'], ['#14434D', '#120D22'], ['#CBD3A8', '#0B0B0B'],
  ['#BFAE8A', '#1E1A2E'], ['#6F7B43', '#3A2F5A'], ['#8C9A55', '#5A4A8A'], ['#4A3F35', '#1A1520'],
  ['background:#1F5F6B;border:8px', 'background:#1B1530;border:8px'], ['#0E2A31', '#0B0B0B'], ['#12414B', '#1D1638'],
  ['#D9A233', '#FFD27A'], ['#9A6F13', '#B8954F'], ['#8A6410', '#B8954F'],
  ['DejaVu Sans', 'Archivo Black'],
];
const themed = (h) => THEME.reduce((a, [x, y]) => a.split(x).join(y), h);
html = themed(html);
html = html.replace(/@@FIG(\d+)@@/g, (_, n) => FIGS[+n]);

// fenêtres de la fenêtre « fenêtre » de fenêtre : zoom lent 1.00 → 1.05 sur chaque scène
for (const [k, [a, b]] of Object.entries(S)) A(`tl.fromTo('#s${k}',{scale:1,transformOrigin:'50% 50%'},{scale:1.05,duration:${f2(b - a)},ease:'none'},${f2(a)});`);

// particules d'or qui dérivent en permanence
let parts = '';
for (let i = 0; i < 18; i++) {
  parts += `<div id="pt${i}" class="abs" style="left:${(i * 241 + 90) % 1860}px;top:${(i * 157 + 60) % 1000}px;width:${6 + (i % 3) * 3}px;height:${6 + (i % 3) * 3}px;border-radius:50%;background:#FFD27A;opacity:.28"></div>`;
  A(`tl.to('#pt${i}',{y:${-120 - (i % 4) * 40},x:${(i % 2 ? 1 : -1) * 40},duration:${DUR},ease:'none'},0);`);
}
html += `<div id="particles" class="clip" data-start="0" data-duration="${DUR}" data-track-index="4" style="pointer-events:none">${parts}</div>\n`;

// sous-titres : 2 à 4 mots, centrés, contour noir épais, mot-clé en or
const chunks = [];
{
  let cur = [];
  const flush = () => { if (cur.length) { chunks.push(cur); cur = []; } };
  for (const w of words) {
    if (w.debut > DUR - 0.05) break;
    if (cur.length && (w.debut - cur[cur.length - 1].fin > 0.45)) flush();
    cur.push(w);
    const endPunct = /[.?!…»]$/.test(w.mot);
    if (cur.length >= 4 || (endPunct && cur.length >= 2) || (cur.length === 3 && /[,;:]$/.test(w.mot))) flush();
  }
  flush();
}
const clean = (m) => m.replace(/[«»]/g, '').trim().toUpperCase();
let subs = '';
chunks.forEach((c, i) => {
  const t0 = c[0].debut, tEnd = i + 1 < chunks.length ? Math.min(chunks[i + 1][0].debut, c[c.length - 1].fin + 0.35) : Math.min(DUR, c[c.length - 1].fin + 0.2);
  const lens = c.map((w) => norm(w.mot).length), key = lens.indexOf(Math.max(...lens));
  const inner = c.map((w, k) => `<span style="color:${k === key ? '#FFD27A' : '#FFF6EA'}">${clean(w.mot)}</span>`).join(' ');
  subs += `<div id="sub${i}" class="abs sub" style="opacity:0">${inner}</div>`;
  A(`tl.set('#sub${i}',{opacity:1},${f2(t0)}); tl.set('#sub${i}',{opacity:0},${f2(Math.min(tEnd, DUR))});`);
});
html += `<div id="subs" class="clip" data-start="0" data-duration="${DUR}" data-track-index="6" style="pointer-events:none">${subs}</div>\n`;

// ─────────── page ───────────
const page = `<!doctype html>
<html lang="fr" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #000; }
      body { font-family: ${FONT}; }
      .scene { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; overflow: hidden; }
      .abs { position: absolute; }
      @font-face { font-family: 'Archivo Black'; src: url(assets/fonts/archivo-black.woff2) format('woff2'); font-weight: 400; }
      @font-face { font-family: 'Montserrat'; src: url(assets/fonts/montserrat-800.woff2) format('woff2'); font-weight: 800; }
      .t { font-family: ${FONT}; font-weight: 400; white-space: nowrap; line-height: 1.05; }
      .sub { left: 0; top: 940px; width: 1920px; text-align: center; white-space: nowrap; font-family: 'Montserrat', sans-serif; font-weight: 800; font-size: 66px; letter-spacing: 1px; -webkit-text-stroke: 14px #000; paint-order: stroke fill; line-height: 1; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1920" data-height="1080">
      <audio id="a-roll-audio" src="test60_voix.wav" data-start="0" data-duration="${DUR}" data-track-index="2" data-volume="1"></audio>
${html}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${js}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
writeFileSync(new URL('./index.html', import.meta.url), page);
console.log('index.html', Math.round(page.length / 1024) + ' Ko');
