#!/usr/bin/env node
// Renders the SVG artwork used by the profile README into assets/.
// Usage: node scripts/build-assets.mjs
//
// GitHub serves README images through <img>, so every file has to be
// self-contained: no external fonts, images or scripts, motion in CSS only.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const REDUCED = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}';
const RISE =
  '.in{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}.i1{animation-delay:.1s}.i2{animation-delay:.2s}.i3{animation-delay:.32s}' +
  '@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}';

// Shared surface of the project cards.
const CARD = { bg: '#090c11', border: '#1b222c', ink: '#f2f5f8', soft: '#aab4c0', muted: '#6b7785' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n2 = (v) => Number(v.toFixed(2));
const pct = (t, total) => `${n2((Math.max(0, Math.min(t, total)) / total) * 100)}%`;

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Monospace text with a fixed advance, so covers and cursors line up in any font.
function monoText({ x, y, size, parts, weight = 400, spacing = 0 }) {
  const cw = size * 0.6 + spacing;
  const chars = parts.reduce((sum, p) => sum + p.text.length, 0);
  const spans = parts.map((p) => `<tspan fill="${p.fill}">${esc(p.text)}</tspan>`).join('');
  return {
    width: chars * cw,
    chars,
    svg: `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" textLength="${n2(chars * cw)}" lengthAdjust="spacing" xml:space="preserve">${spans}</text>`,
  };
}

/* ---------------------------------------------------------------- hero */

const HERO_THEME = {
  dark: {
    bg: '#07090d', border: '#1b222c', ink: '#f4f6f9', soft: '#b4bdc9', muted: '#75818f',
    aurora: ['#22d3ee', '#7c5cff', '#e25ad8'], auroraOpacity: [0.6, 0.66, 0.42],
    arc: ['#67e8f9', '#a78bfa', '#f0abfc'], spark: '#ffffff',
    accent: '#67e8f9', pill: '#0c1016', pillBorder: '#222b37',
    grid: '#ffffff', gridOpacity: 0.05, stars: true,
  },
  light: {
    bg: '#fbfcfe', border: '#d8dee6', ink: '#0b1220', soft: '#334155', muted: '#64748b',
    aurora: ['#38bdf8', '#8b5cf6', '#ec4899'], auroraOpacity: [0.3, 0.26, 0.18],
    arc: ['#0891b2', '#7c3aed', '#c026d3'], spark: '#1d4ed8',
    accent: '#0e7490', pill: '#ffffff', pillBorder: '#d5dce5',
    grid: '#0b1220', gridOpacity: 0.05, stars: false,
  },
};

const HERO_LAYOUT = {
  lg: {
    w: 1200, h: 420, x: 72,
    eyebrow: { y: 94, size: 14 }, name: { y: 200, size: 108 },
    tagline: { y: 252, size: 26, lead: 35 }, typed: { y: 356, size: 18 },
    arcs: { cx: 1030, cy: 700, r: [500, 540, 590] },
    blobs: [
      { cx: 900, cy: 40, rx: 430, ry: 250 },
      { cx: 1140, cy: 300, rx: 380, ry: 270 },
      { cx: 740, cy: 440, rx: 330, ry: 170 },
    ],
    shade: { x1: 0, y1: 0, x2: 1, y2: 0, stops: [[0, 1], [0.34, 0.92], [0.7, 0]] },
  },
  sm: {
    w: 720, h: 560, x: 48,
    eyebrow: { y: 86, size: 16 }, name: { y: 196, size: 104 },
    tagline: { y: 258, size: 31, lead: 42 }, typed: { y: 384, size: 22 },
    arcs: { cx: 520, cy: 900, r: [400, 435, 480] },
    blobs: [
      { cx: 600, cy: 500, rx: 380, ry: 220 },
      { cx: 720, cy: 330, rx: 300, ry: 240 },
      { cx: 220, cy: 600, rx: 320, ry: 150 },
    ],
    shade: { x1: 0, y1: 0, x2: 0, y2: 1, stops: [[0, 1], [0.5, 0.9], [0.9, 0]] },
  },
};

const PHRASES = [
  ['webssh', 'ssh and sftp in the browser'],
  ['varde', 'advisories that matter'],
  ['homegrid', 'your homelab start page'],
  ['dhcpulse', 'dhcp changes, planned'],
];

function hero(themeName, sizeName) {
  const c = HERO_THEME[themeName];
  const l = HERO_LAYOUT[sizeName];
  const { w, h, x } = l;
  const css = [];

  // Aurora: soft gradient blobs that drift slowly behind everything.
  const blobs = l.blobs
    .map((b, i) => {
      const dx = [46, -38, 30][i];
      const dy = [26, -30, -18][i];
      css.push(`.a${i}{animation:drift${i} ${18 + i * 5}s ease-in-out -${i * 4}s infinite alternate}`);
      css.push(
        `@keyframes drift${i}{from{transform:translate(0,0) scale(1)}to{transform:translate(${dx}px,${dy}px) scale(${[1.12, 0.9, 1.15][i]})}}`,
      );
      return `<ellipse class="blob a${i}" cx="${b.cx}" cy="${b.cy}" rx="${b.rx}" ry="${b.ry}" fill="url(#au${i})" opacity="${c.auroraOpacity[i]}"/>`;
    })
    .join('');
  const blobDefs = c.aurora
    .map(
      (color, i) =>
        `<radialGradient id="au${i}"><stop offset="0" stop-color="${color}"/><stop offset=".55" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    )
    .join('');
  const shade = l.shade.stops
    .map(([offset, opacity]) => `<stop offset="${offset}" stop-color="${c.bg}" stop-opacity="${opacity}"/>`)
    .join('');

  // Bridge: thin concentric arcs with a light travelling along the first one.
  const arcPath = (r) => `M${l.arcs.cx - r} ${l.arcs.cy}A${r} ${r} 0 0 1 ${l.arcs.cx + r} ${l.arcs.cy}`;
  const [r0, r1, r2] = l.arcs.r;
  const arcs =
    `<path class="arc" d="${arcPath(r0)}" pathLength="100" stroke="url(#arc)" stroke-width="7" filter="url(#soft)" opacity=".7"/>` +
    `<path class="arc" d="${arcPath(r0)}" pathLength="100" stroke="url(#arc)" stroke-width="2.2"/>` +
    `<path class="arc d1" d="${arcPath(r1)}" pathLength="100" stroke="url(#arc)" stroke-width="1.3" opacity=".55"/>` +
    `<path class="arc d2" d="${arcPath(r2)}" pathLength="100" stroke="url(#arc)" stroke-width="1" opacity=".3"/>` +
    `<path class="spark" d="${arcPath(r0)}" pathLength="100" stroke="${c.spark}" stroke-width="7" filter="url(#soft)" opacity=".9"/>` +
    `<path class="spark" d="${arcPath(r0)}" pathLength="100" stroke="${c.spark}" stroke-width="2.6"/>` +
    `<path class="spark late" d="${arcPath(r1)}" pathLength="100" stroke="${c.spark}" stroke-width="1.8" opacity=".8"/>`;

  // Typed line inside a pill. The cover needs the pill's flat fill behind it.
  const t = l.typed;
  const cw = t.size * 0.6;
  const pad = t.size;
  const pillY = t.y - t.size * 1.55;
  const pillH = t.size * 2.5;
  const tx = x + pad + cw * 2;
  const slot = 4.2;
  const total = slot * PHRASES.length;
  const lines = PHRASES.map(([name, text]) =>
    monoText({
      x: tx, y: t.y, size: t.size,
      parts: [{ text: name.padEnd(10), fill: c.accent }, { text, fill: c.soft }],
    }),
  );
  const maxW = Math.max(...lines.map((ln) => ln.width));
  const pillW = pad * 2 + cw * 3 + maxW;
  const coverY = t.y - t.size * 1.05;
  const coverH = t.size * 1.5;
  const typed = lines
    .map((ln, i) => {
      const typeTime = Math.min(1.5, ln.chars * 0.042);
      css.push(
        `@keyframes c${i}{0%{transform:translateX(0);animation-timing-function:steps(${ln.chars},end)}` +
          `${pct(typeTime, total)}{transform:translateX(${n2(ln.width)}px)}` +
          `${pct(slot - 0.55, total)}{transform:translateX(${n2(ln.width)}px);animation-timing-function:steps(${ln.chars},end)}` +
          `${pct(slot - 0.15, total)},100%{transform:translateX(0)}}`,
      );
      const delay = i === 0 ? 0 : -(total - i * slot);
      css.push(`.p${i}{opacity:${i === 0 ? 1 : 0};animation:show ${total}s linear ${n2(delay)}s infinite}`);
      css.push(
        `.c${i}{transform:translateX(${i === 0 ? n2(ln.width) : 0}px);animation:c${i} ${total}s linear ${n2(delay)}s infinite}`,
      );
      return (
        `<g class="p${i}">${ln.svg}<g class="c${i}">` +
        `<rect x="${tx}" y="${n2(coverY)}" width="${n2(maxW + cw * 2)}" height="${n2(coverH)}" fill="${c.pill}"/>` +
        `<rect class="cursor" x="${n2(tx + 2)}" y="${n2(t.y - t.size * 0.86)}" width="${n2(cw * 0.55)}" height="${n2(t.size * 1.1)}" rx="1" fill="${c.accent}"/>` +
        `</g></g>`
      );
    })
    .join('');
  const share = 100 / PHRASES.length;
  css.push(`@keyframes show{0%,${n2(share - 0.01)}%{opacity:1}${n2(share)}%,100%{opacity:0}}`);

  let stars = '';
  if (c.stars) {
    const rand = rng(205745824);
    for (let i = 0; i < 60; i += 1) {
      const sx = rand() * w;
      const sy = rand() * h;
      const r = 0.4 + rand() * 0.9;
      const o = 0.2 + rand() * 0.5;
      const inPill = sx > x - 8 && sx < x + pillW + 8 && sy > pillY - 8 && sy < pillY + pillH + 8;
      if (!inPill) {
        stars += `<circle class="tw t${i % 4}" cx="${n2(sx)}" cy="${n2(sy)}" r="${n2(r)}" opacity="${n2(o)}"/>`;
      }
    }
  }

  const tag = l.tagline;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
<title id="t">bifrost0x</title>
<desc id="d">Self-hosted tools for people who run their own infrastructure. Northern lights drift behind thin arcs of light.</desc>
<style>
.blob{transform-box:fill-box;transform-origin:50% 50%}
.arc{fill:none;stroke-linecap:round;stroke-dasharray:100 100;animation:draw 2.6s cubic-bezier(.3,.7,.2,1) both}
.d1{animation-delay:.25s}.d2{animation-delay:.5s}
.spark{fill:none;stroke-linecap:round;stroke-dasharray:2.2 97.8;animation:run 11s linear -3s infinite}
.late{stroke-dasharray:1.4 98.6;animation-duration:17s;animation-delay:-9s}
.tw{fill:#fff;animation:twinkle 5s ease-in-out infinite}
.t1{animation-delay:-1.3s;animation-duration:6.5s}.t2{animation-delay:-2.9s;animation-duration:4.2s}.t3{animation-delay:-4.1s;animation-duration:7.4s}
.cursor{animation:blink 1.05s steps(1,end) infinite}
${RISE}
@keyframes draw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes run{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes twinkle{0%,100%{opacity:.9}50%{opacity:.15}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
${css.join('\n')}
${REDUCED}
</style>
<defs>
<clipPath id="panel"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="22"/></clipPath>
<clipPath id="line"><rect x="${tx}" y="${n2(coverY)}" width="${n2(maxW + cw)}" height="${n2(coverH)}"/></clipPath>
${blobDefs}
<linearGradient id="shade" x1="${l.shade.x1}" y1="${l.shade.y1}" x2="${l.shade.x2}" y2="${l.shade.y2}">${shade}</linearGradient>
<pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="${c.grid}" stroke-opacity="${c.gridOpacity}"/></pattern>
<radialGradient id="gridFade" gradientUnits="userSpaceOnUse" cx="${l.arcs.cx}" cy="${h}" r="${n2(w * 0.62)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="gridMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="url(#gridFade)"/></mask>
<linearGradient id="arc" gradientUnits="userSpaceOnUse" x1="${l.arcs.cx - r2}" y1="0" x2="${w}" y2="0"><stop offset="0" stop-color="${c.arc[0]}" stop-opacity="0"/><stop offset=".22" stop-color="${c.arc[0]}"/><stop offset=".6" stop-color="${c.arc[1]}"/><stop offset="1" stop-color="${c.arc[2]}"/></linearGradient>
<filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><feGaussianBlur stdDeviation="6"/></filter>
<linearGradient id="hex" x1="0" y1="0" x2="1" y2="0"><stop offset=".74" stop-color="${c.arc[0]}"/><stop offset=".88" stop-color="${c.arc[1]}"/><stop offset="1" stop-color="${c.arc[2]}"/></linearGradient>
</defs>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="22.5" fill="${c.bg}" stroke="${c.border}"/>
<g clip-path="url(#panel)">
${blobs}
<rect width="${w}" height="${h}" fill="url(#grid)" mask="url(#gridMask)"/>
<rect width="${w}" height="${h}" fill="url(#shade)"/>
${stars}
${arcs}
</g>
<text class="in" x="${x}" y="${l.eyebrow.y}" font-family="${MONO}" font-size="${l.eyebrow.size}" letter-spacing="3.2" fill="${c.muted}">MARCEL G.  /  IT SECURITY  /  OPEN SOURCE</text>
<text class="in i1" x="${x - 5}" y="${l.name.y}" font-family="${SANS}" font-size="${l.name.size}" font-weight="800" letter-spacing="-3.5" fill="${c.ink}">bifrost<tspan fill="url(#hex)">0x</tspan></text>
<g class="in i2" font-family="${SANS}" font-size="${tag.size}" fill="${c.soft}">
<text x="${x}" y="${tag.y}">Self-hosted tools for people who</text>
<text x="${x}" y="${tag.y + tag.lead}">run their own infrastructure.</text>
</g>
<g class="in i3">
<rect x="${x}" y="${n2(pillY)}" width="${n2(pillW)}" height="${n2(pillH)}" rx="${n2(pillH / 2)}" fill="${c.pill}" stroke="${c.pillBorder}"/>
<text x="${x + pad}" y="${t.y}" font-family="${MONO}" font-size="${t.size}" fill="${c.muted}">$</text>
<g clip-path="url(#line)">${typed}</g>
</g>
</svg>
`;
}

/* --------------------------------------------------------------- cards */

function card({ w, h, title, desc, accent, style, defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<style>
.halo{animation:halo 7s ease-in-out infinite}
@keyframes halo{0%,100%{opacity:1}50%{opacity:.55}}
${RISE}
${style}
${REDUCED}
</style>
<defs>
<clipPath id="panel"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="22"/></clipPath>
<radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="${n2(w * 0.78)}" cy="0" r="${n2(Math.max(w, h) * 0.85)}"><stop offset="0" stop-color="${accent}" stop-opacity=".3"/><stop offset=".5" stop-color="${accent}" stop-opacity=".07"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity=".035"/></pattern>
<linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${accent}" stop-opacity="0"/><stop offset=".5" stop-color="${accent}" stop-opacity=".9"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient>
${defs}
</defs>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="22.5" fill="${CARD.bg}" stroke="${CARD.border}"/>
<g clip-path="url(#panel)">
<rect width="${w}" height="${h}" fill="url(#grid)"/>
<rect class="halo" width="${w}" height="${h}" fill="url(#halo)"/>
<rect x="${n2(w * 0.2)}" y="0" width="${n2(w * 0.6)}" height="1.5" fill="url(#edge)"/>
${body}
</g>
</svg>
`;
}

function label({ x, y, text, accent }) {
  const t = monoText({ x: x + 16, y, size: 13.5, spacing: 2, parts: [{ text, fill: CARD.soft }] });
  return `<circle cx="${x + 4}" cy="${y - 4}" r="4" fill="${accent}"/>${t.svg}`;
}

/* -------------------------------------------------------------- webssh */

function webssh() {
  const w = 1200;
  const h = 400;
  const lime = '#c6ff3d';
  const termBg = '#0b0f14';
  const css = [];
  const total = 14;

  const win = { x: 610, y: 44, w: 530, h: 312, rail: 138 };
  const size = 15;
  const cw = size * 0.6;
  const lx = win.x + win.rail + 20;
  const ly = (i) => win.y + 36 + 40 + i * 32;

  const script = [
    { type: 'cmd', text: 'ssh atlas', t0: 0.5, t1: 1.3 },
    { type: 'out', text: 'kex mlkem768x25519-sha256  host key ok', at: 1.8, fill: '#6b7785' },
    { type: 'cmd', text: 'uptime', t0: 3.0, t1: 3.6 },
    { type: 'out', text: ' 18:42 up 41 days, load average: 0.08', at: 4.0, fill: '#c3ccd6' },
    { type: 'cmd', text: 'systemctl is-active caddy', t0: 5.4, t1: 7.2 },
    { type: 'out', text: 'active', at: 7.6, fill: lime },
    { type: 'prompt', at: 8.2 },
  ];

  const appear = (cls, at) => {
    css.push(`.${cls}{animation:${cls} ${total}s linear infinite}`);
    css.push(`@keyframes ${cls}{0%,${pct(at - 0.01, total)}{opacity:0}${pct(at, total)},100%{opacity:1}}`);
  };

  const rows = script
    .map((row, i) => {
      const y = ly(i);
      if (row.type === 'out') {
        appear(`o${i}`, row.at);
        return `<g class="o${i}">${monoText({ x: lx, y, size, parts: [{ text: row.text, fill: row.fill }] }).svg}</g>`;
      }
      if (row.type === 'prompt') {
        appear(`o${i}`, row.at);
        return (
          `<g class="o${i}">${monoText({ x: lx, y, size, parts: [{ text: '$', fill: lime }] }).svg}` +
          `<rect class="blink" x="${n2(lx + cw * 2)}" y="${y - 12}" width="${n2(cw * 0.9)}" height="16" rx="1" fill="${lime}"/></g>`
        );
      }
      const line = monoText({
        x: lx, y, size,
        parts: [{ text: '$ ', fill: lime }, { text: row.text, fill: '#f2f5f8' }],
      });
      const start = lx + cw * 2;
      const width = row.text.length * cw;
      const begin = Math.max(0, row.t0 - 0.4);
      appear(`l${i}`, begin);
      css.push(`.c${i}{transform:translateX(${n2(width)}px);animation:c${i} ${total}s linear infinite}`);
      css.push(
        `@keyframes c${i}{0%{transform:translateX(0)}${pct(row.t0, total)}{transform:translateX(0);animation-timing-function:steps(${row.text.length},end)}` +
          `${pct(row.t1, total)},100%{transform:translateX(${n2(width)}px)}}`,
      );
      css.push(`.k${i}{opacity:0;animation:k${i} ${total}s linear infinite}`);
      css.push(
        `@keyframes k${i}{0%,${pct(begin - 0.01, total)}{opacity:0}${pct(begin, total)},${pct(row.t1 + 0.3, total)}{opacity:1}${pct(row.t1 + 0.31, total)},100%{opacity:0}}`,
      );
      return (
        `<g class="l${i}">${line.svg}` +
        `<g clip-path="url(#row${i})"><g class="c${i}">` +
        `<rect x="${n2(start)}" y="${y - 14}" width="${n2(width + cw * 2)}" height="21" fill="${termBg}"/>` +
        `<rect class="k${i}" x="${n2(start + 1)}" y="${y - 12}" width="${n2(cw * 0.9)}" height="16" rx="1" fill="${lime}"/>` +
        `</g></g></g>`
      );
    })
    .join('\n');

  const clips = script
    .map((row, i) =>
      row.type === 'cmd'
        ? `<clipPath id="row${i}"><rect x="${n2(lx + cw * 2)}" y="${ly(i) - 14}" width="${n2(row.text.length * cw + cw * 1.2)}" height="21"/></clipPath>`
        : '',
    )
    .join('');

  const hosts = ['atlas', 'nas-01', 'pve-02', 'edge-gw']
    .map((name, i) => {
      const y = win.y + 96 + i * 32;
      const active = i === 0;
      return (
        (active
          ? `<rect x="${win.x + 10}" y="${y - 19}" width="${win.rail - 20}" height="28" rx="7" fill="${lime}" fill-opacity=".1"/>`
          : '') +
        `<circle cx="${win.x + 25}" cy="${y - 5}" r="3.5" fill="${i === 3 ? '#4b5563' : lime}"/>` +
        monoText({ x: win.x + 38, y, size: 13, parts: [{ text: name, fill: active ? '#f2f5f8' : '#8b96a3' }] }).svg
      );
    })
    .join('');

  return card({
    w, h,
    title: 'WebSSH',
    desc: 'WebSSH, a self-hosted SSH, files and automation workspace. A terminal session runs three commands on a saved host.',
    accent: lime,
    style: `.blink{animation:blink 1.05s steps(1,end) infinite}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
${css.join('\n')}`,
    defs: `${clips}<filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="22"/></filter>`,
    body: `
<g class="in">${label({ x: 64, y: 92, text: 'SSH WORKSPACE', accent: lime })}</g>
<g class="in i1"><g transform="translate(60 124) scale(.42)">
<rect x="6" y="6" width="116" height="116" rx="14" fill="#06090a" stroke="${lime}" stroke-width="7"/>
<path d="m34 35 28 28-28 28" fill="none" stroke="${lime}" stroke-width="9" stroke-linecap="square"/>
<path d="M70 92h29" stroke="${lime}" stroke-width="9"/>
</g></g>
<text class="in i1" x="130" y="170" font-family="${SANS}" font-size="56" font-weight="800" letter-spacing="-1.8" fill="${CARD.ink}">WebSSH</text>
<g class="in i2" font-family="${SANS}" font-size="25" fill="${CARD.soft}">
<text x="64" y="232">Your self-hosted SSH, files and</text>
<text x="64" y="266">automation workspace.</text>
</g>
<g class="in i3">${monoText({ x: 64, y: 318, size: 14, spacing: 1.6, parts: [{ text: 'GO  /  APACHE-2.0  /  ', fill: '#8591a0' }, { text: 'GETWEBSSH.COM', fill: lime }] }).svg}</g>
<g class="in i1">
<rect x="${win.x + 20}" y="${win.y + 40}" width="${win.w - 40}" height="${win.h - 30}" rx="20" fill="${lime}" opacity=".13" filter="url(#shadow)"/>
<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14" fill="${termBg}" stroke="#232c38"/>
<path d="M${win.x} ${win.y + 36}h${win.w}M${win.x + win.rail} ${win.y + 36}v${win.h - 36}" stroke="#1a222c" fill="none"/>
<circle cx="${win.x + 22}" cy="${win.y + 18}" r="5" fill="#2a3440"/><circle cx="${win.x + 40}" cy="${win.y + 18}" r="5" fill="#2a3440"/><circle cx="${win.x + 58}" cy="${win.y + 18}" r="5" fill="#2a3440"/>
<rect x="${win.x + win.rail}" y="${win.y + 1}" width="104" height="35" fill="#111720"/>
<path d="M${win.x + win.rail} ${win.y + 36}h104" stroke="${lime}" stroke-width="1.5"/>
<circle cx="${win.x + win.rail + 20}" cy="${win.y + 18}" r="3.5" fill="${lime}"/>
${monoText({ x: win.x + win.rail + 32, y: win.y + 23, size: 13, parts: [{ text: 'atlas', fill: '#dfe5ec' }] }).svg}
${monoText({ x: win.x + 18, y: win.y + 62, size: 10.5, spacing: 1.8, parts: [{ text: 'HOSTS', fill: '#56616e' }] }).svg}
${hosts}
${rows}
</g>`,
  });
}

/* ------------------------------------------------------- square cards */

const SQ = { w: 400, h: 420 };

function squareText({ name, lines, meta }) {
  const rows = lines.map((line, i) => `<text x="34" y="${334 + i * 26}">${esc(line)}</text>`).join('');
  return (
    `<text class="in i1" x="32" y="298" font-family="${SANS}" font-size="40" font-weight="800" letter-spacing="-1.2" fill="${CARD.ink}">${esc(name)}</text>` +
    `<g class="in i2" font-family="${SANS}" font-size="19.5" fill="${CARD.soft}">${rows}</g>` +
    `<g class="in i3">${monoText({ x: 34, y: 334 + lines.length * 26 + 8, size: 13.5, spacing: 1.4, parts: [{ text: meta, fill: '#8591a0' }] }).svg}</g>`
  );
}

function varde() {
  const flame = '#F2602F';
  const embers = [0, 1, 2, 3, 4]
    .map((i) => `<circle class="ember e${i}" cx="${n2(204 + (i - 2) * 8)}" cy="118" r="${i % 2 ? 2 : 1.5}" fill="#FFB27A"/>`)
    .join('');
  const emberCss = [0, 1, 2, 3, 4]
    .map((i) => `.e${i}{animation-delay:-${n2(i * 0.85)}s;animation-duration:${n2(3.6 + (i % 3) * 0.7)}s}`)
    .join('');
  return card({
    ...SQ,
    title: 'Varde',
    desc: 'Varde, security advisories for the self-hosted apps you run. A signal fire burns on a cairn.',
    accent: flame,
    style: `
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flicker 1.9s ease-in-out infinite}
.core{transform-box:fill-box;transform-origin:50% 100%;animation:flicker 1.3s ease-in-out -.4s infinite}
.heat{animation:heat 3.8s ease-in-out infinite}
.ember{opacity:0;animation:ember 4s ease-out infinite}
${emberCss}
@keyframes flicker{0%,100%{transform:scale(1,1) skewX(0)}30%{transform:scale(.95,1.09) skewX(-3deg)}60%{transform:scale(1.04,.95) skewX(2.5deg)}80%{transform:scale(.98,1.05) skewX(-1deg)}}
@keyframes heat{0%,100%{opacity:.75}50%{opacity:.4}}
@keyframes ember{0%{opacity:0;transform:translate(0,0)}15%{opacity:.9}100%{opacity:0;transform:translate(12px,-70px)}}`,
    defs: `<radialGradient id="heat" gradientUnits="userSpaceOnUse" cx="203" cy="132" r="150"><stop offset="0" stop-color="${flame}" stop-opacity=".7"/><stop offset=".45" stop-color="${flame}" stop-opacity=".16"/><stop offset="1" stop-color="${flame}" stop-opacity="0"/></radialGradient>`,
    body: `
<rect class="heat" width="400" height="300" fill="url(#heat)" opacity=".75"/>
<g class="in">${label({ x: 34, y: 52, text: 'ADVISORIES', accent: flame })}</g>
${embers}
<g transform="translate(112 66) scale(2.75)">
<path fill="none" stroke="#A3B0BC" stroke-width="2.6" stroke-linecap="round" d="M43.05 4.65A29.5 29.5 0 1 1 20.95 4.65"/>
<path fill="#A3B0BC" d="M11.4 47Q32 37 52.6 47A25.5 25.5 0 0 1 11.4 47z"/>
<g fill="#A3B0BC"><path d="M19.5 42.6l3.1-5 17.2-1 4.8 4.8z"/><path d="M23.4 35l2.8-4.4 12.2-.4 1.6 4.2z"/><path d="M28.6 28.4l1.6-3.2 6.4.2.4 2.8z"/></g>
<g transform="translate(33.2 23.7) scale(1.25) translate(-32 -23.7)">
<path class="flame" fill="${flame}" d="M32 7c1 3.9 5.6 6.5 5.6 11.2 0 3.2-2.5 5.5-5.6 5.5s-5.6-2.3-5.6-5.5c0-2.3 1.3-3.9 2.5-5.3.2 1.5.9 2.6 2 3.1.3-3.4.3-6.3 1.1-9z"/>
<path class="core" fill="#FFB27A" d="M32 15.5c.4 1.6 2.3 2.6 2.3 4.5 0 1.3-1 2.2-2.3 2.2s-2.3-.9-2.3-2.2c0-.9.5-1.6 1-2.1.1.6.4 1 .8 1.2.1-1.3.1-2.5.5-3.6z"/>
</g>
</g>
${squareText({ name: 'Varde', lines: ['Lit only when it matters.'], meta: 'GO  /  APACHE-2.0' })}`,
  });
}

function homegrid() {
  const green = '#7fcf93';
  const size = 58;
  const gap = 12;
  const cols = 4;
  const rowsN = 2;
  const ox = (SQ.w - (cols * size + (cols - 1) * gap)) / 2;
  const oy = 92;
  let cells = '';
  let css = '';
  for (let r = 0; r < rowsN; r += 1) {
    for (let col = 0; col < cols; col += 1) {
      const i = r * cols + col;
      const cx = ox + col * (size + gap);
      const cy = oy + r * (size + gap);
      const hot = i === 5;
      const ink = hot ? '#0b1210' : '#3b4959';
      const gx = cx + size / 2;
      const gy = cy + 23;
      const glyph = [
        `<circle cx="${gx}" cy="${gy}" r="8" fill="${ink}"/>`,
        `<rect x="${gx - 8}" y="${gy - 8}" width="16" height="16" rx="4" fill="${ink}"/>`,
        `<path d="M${gx} ${gy - 9}l9 9-9 9-9-9z" fill="${ink}"/>`,
        `<circle cx="${gx}" cy="${gy}" r="6.5" fill="none" stroke="${ink}" stroke-width="3.5"/>`,
        `<path d="M${gx - 9} ${gy + 7}l9-16 9 16z" fill="${ink}"/>`,
        `<path d="M${gx - 8} ${gy}h16M${gx} ${gy - 8}v16" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`,
        `<rect x="${gx - 9}" y="${gy - 6}" width="18" height="12" rx="6" fill="${ink}"/>`,
        `<path d="M${gx - 8} ${gy - 6}h16M${gx - 8} ${gy}h16M${gx - 8} ${gy + 6}h10" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
      ][i];
      const bar = 18 + (i % 3) * 5;
      cells +=
        `<g class="cell g${i}"><rect${hot ? ' class="hot"' : ''} x="${cx}" y="${cy}" width="${size}" height="${size}" rx="15" fill="${hot ? green : '#121821'}" stroke="${hot ? 'none' : '#242e3a'}"/>` +
        glyph +
        `<rect x="${n2(gx - bar / 2)}" y="${cy + 42}" width="${bar}" height="4" rx="2" fill="${hot ? '#0b1210' : '#283340'}" opacity="${hot ? 0.7 : 1}"/></g>`;
      css += `.g${i}{animation-delay:${n2((r + col) * 0.1 + 0.1)}s}`;
    }
  }
  return card({
    ...SQ,
    title: 'HomeGrid',
    desc: 'HomeGrid, a self-hosted start page for your homelab. A grid of service tiles, one cycling through accent colours.',
    accent: green,
    style: `
.cell{transform-box:fill-box;transform-origin:50% 50%;animation:pop 10s cubic-bezier(.2,.8,.2,1) infinite}
.hot{animation:accent 10s ease-in-out infinite}
${css}
@keyframes pop{0%{opacity:0;transform:scale(.6)}6%,100%{opacity:1;transform:scale(1)}}
@keyframes accent{0%,20%{fill:${green}}30%,45%{fill:#f2c572}55%,70%{fill:#7cc4f5}80%,92%{fill:#d0a3f0}100%{fill:${green}}}`,
    body: `
<g class="in">${label({ x: 34, y: 52, text: 'START PAGE', accent: green })}</g>
${cells}
${squareText({ name: 'HomeGrid', lines: ['Your services, one click away.'], meta: 'GO  /  REACT  /  APACHE-2.0' })}`,
  });
}

function dhcpulse() {
  const teal = '#54e3d0';
  const beat = 'l10 0l12-46l22 96l18-70l12 20l14 0';
  const d = `M-10 150H60${beat}H218${beat}H420`;
  return card({
    ...SQ,
    title: 'DHCPulse',
    desc: 'DHCPulse, plan DHCP changes before clients feel them. A pulse travels along a monitoring line.',
    accent: teal,
    style: `
.pulse{stroke-dasharray:16 84;animation:beat 3.6s linear infinite}
.tip{stroke-dasharray:3 97;animation:beat 3.6s linear infinite}
@keyframes beat{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}`,
    defs: `<filter id="glow" filterUnits="userSpaceOnUse" x="0" y="0" width="400" height="300"><feGaussianBlur stdDeviation="6"/></filter>`,
    body: `
<g class="in">${label({ x: 34, y: 52, text: 'DHCP PLANNING', accent: teal })}</g>
<path d="M0 104H400M0 196H400" stroke="#fff" stroke-opacity=".05" stroke-dasharray="3 7"/>
<path d="${d}" fill="none" stroke="${teal}" stroke-opacity=".22" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
<path class="pulse" d="${d}" pathLength="100" fill="none" stroke="${teal}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)" opacity=".75"/>
<path class="pulse" d="${d}" pathLength="100" fill="none" stroke="${teal}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
<path class="tip" d="${d}" pathLength="100" fill="none" stroke="#f0fffc" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
${squareText({ name: 'DHCPulse', lines: ['Plan DHCP changes before', 'clients feel them.'], meta: 'TYPESCRIPT  /  MIT' })}`,
  });
}

/* ------------------------------------------------------------- toolbox */

const TOOLS = ['Go', 'TypeScript', 'React', 'SQLite', 'Docker', 'Linux', 'Proxmox', 'Tailscale', 'GitHub Actions', 'Microsoft Sentinel', 'KQL'];

function toolbox(themeName) {
  const c = themeName === 'dark'
    ? { ink: '#c3ccd6', dot: '#67e8f9', line: '#1f2733' }
    : { ink: '#334155', dot: '#0e7490', line: '#dbe1e8' };
  const w = 1200;
  const h = 56;
  const gap = 34;
  let x = 0;
  let row = '';
  TOOLS.forEach((name) => {
    const text = monoText({ x: x + 20, y: 34, size: 16, spacing: 0.6, parts: [{ text: name, fill: c.ink }] });
    row += `<circle cx="${n2(x + 5)}" cy="28.5" r="3" fill="${c.dot}"/>${text.svg}`;
    x += 20 + text.width + gap;
  });
  const span = n2(x);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${TOOLS.join(', ')}">
<style>
.belt{animation:belt ${Math.round(span / 34)}s linear infinite}
@keyframes belt{from{transform:translateX(0)}to{transform:translateX(-${span}px)}}
${REDUCED}
</style>
<defs>
<linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".1" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="edges" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="url(#fade)"/></mask>
</defs>
<g mask="url(#edges)">
<path d="M0 .5H${w}M0 ${h - 0.5}H${w}" stroke="${c.line}"/>
<g class="belt"><g>${row}</g><g transform="translate(${span} 0)">${row}</g></g>
</g>
</svg>
`;
}

/* ------------------------------------------------------------- divider */

function divider() {
  const stops = ['#22d3ee', '#7c5cff', '#e25ad8'];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 20" width="1200" height="20" role="presentation">
<style>
.run{stroke-dasharray:5 95;animation:run 7s linear infinite}
@keyframes run{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
${REDUCED}
</style>
<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1200" y2="0"><stop offset="0" stop-color="${stops[0]}" stop-opacity="0"/><stop offset=".25" stop-color="${stops[0]}"/><stop offset=".5" stop-color="${stops[1]}"/><stop offset=".75" stop-color="${stops[2]}"/><stop offset="1" stop-color="${stops[2]}" stop-opacity="0"/></linearGradient></defs>
<path d="M0 10H1200" stroke="url(#g)" stroke-width="1.2" opacity=".5"/>
<path class="run" d="M0 10H1200" pathLength="100" stroke="url(#g)" stroke-width="2.6" stroke-linecap="round"/>
</svg>
`;
}

/* --------------------------------------------------------------- write */

const files = {
  'hero-dark.svg': hero('dark', 'lg'),
  'hero-light.svg': hero('light', 'lg'),
  'hero-dark-sm.svg': hero('dark', 'sm'),
  'hero-light-sm.svg': hero('light', 'sm'),
  'webssh.svg': webssh(),
  'varde.svg': varde(),
  'homegrid.svg': homegrid(),
  'dhcpulse.svg': dhcpulse(),
  'toolbox-dark.svg': toolbox('dark'),
  'toolbox-light.svg': toolbox('light'),
  'divider.svg': divider(),
};

mkdirSync(OUT, { recursive: true });
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(OUT, name), svg);
  console.log(`${name}  ${(Buffer.byteLength(svg) / 1024).toFixed(1)} kB`);
}
