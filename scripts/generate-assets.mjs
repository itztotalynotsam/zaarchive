// Generates original, licence-free raster artwork used by ZAARCHIVE.
// Run with: node scripts/generate-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const contentDir = path.join(root, 'src/assets/images');
const publicDir = path.join(root, 'public');
fs.mkdirSync(contentDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const FONT_SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const FONT_MONO = "Consolas, 'Cascadia Mono', 'Courier New', monospace";
const C = {
  bg: '#080D17',
  panel: '#101C28',
  ink: '#E5F0F5',
  muted: '#8295A9',
  green: '#75E6B1',
  blue: '#55BFEA',
  teal: '#3AD6C2',
  line: '#22384A',
  amber: '#F2C879',
};

function svgDoc(width, height, body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>${defs}</defs>
  ${body}
  </svg>`;
}

function escapeXml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function stars(width, height, count, seed = 7) {
  const random = seeded(seed);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const x = Math.round(random() * width);
    const y = Math.round(random() * height * 0.8);
    const r = random() > 0.86 ? 1.6 : 0.9;
    const opacity = (0.18 + random() * 0.45).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#DDF7F2" opacity="${opacity}"/>`;
  }
  return out;
}

function auroraRibbon(yBase, amplitude, thickness, colorA, colorB, opacity, phase = 0, width = 1200) {
  const top = [];
  const bottom = [];
  for (let x = 0; x <= width; x += 30) {
    const t = x / width;
    const wave = Math.sin(t * Math.PI * 2.1 + phase) * amplitude + Math.sin(t * 17 + phase * 2) * (amplitude * 0.28);
    top.push([x, yBase + wave]);

    bottom.push([x, yBase + wave + thickness + Math.sin(t * 13 + phase) * thickness * 0.18]);
  }
  const points = [...top, ...bottom.reverse()].map(([x, y]) => `${x},${y.toFixed(1)}`).join(' ');
  return `<polygon points="${points}" fill="url(#${colorA})" opacity="${opacity}" filter="url(#blur24)"/>
  <polyline points="${top.map(([x, y]) => `${x},${y.toFixed(1)}`).join(' ')}" fill="none" stroke="${colorB}" stroke-width="2.5" opacity="${Math.min(1, opacity * 1.4)}" filter="url(#blur6)"/>`;
}

const commonDefs = `
  <linearGradient id="auroraGreen" x1="0" x2="1" y1="0" y2="1">
    <stop offset="0" stop-color="${C.blue}" stop-opacity="0.15"/>
    <stop offset="0.5" stop-color="${C.green}" stop-opacity="0.85"/>
    <stop offset="1" stop-color="${C.teal}" stop-opacity="0.1"/>
  </linearGradient>
  <linearGradient id="auroraBlue" x1="0" x2="1" y1="0" y2="1">
    <stop offset="0" stop-color="${C.teal}" stop-opacity="0.2"/>
    <stop offset="0.55" stop-color="${C.blue}" stop-opacity="0.8"/>
    <stop offset="1" stop-color="${C.blue}" stop-opacity="0.05"/>
  </linearGradient>
  <filter id="blur24" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="24"/></filter>
  <filter id="blur6" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
  <radialGradient id="glowGreen" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="${C.green}" stop-opacity="0.42"/>
    <stop offset="1" stop-color="${C.green}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowBlue" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="${C.blue}" stop-opacity="0.38"/>
    <stop offset="1" stop-color="${C.blue}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cardStroke" x1="0" x2="1">
    <stop offset="0" stop-color="${C.green}" stop-opacity="0.65"/>
    <stop offset="1" stop-color="${C.blue}" stop-opacity="0.3"/>
  </linearGradient>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${C.line}" stroke-width="1" opacity="0.38"/>
  </pattern>
`;

// ---------------------------------------------------------------------------
// 1. Default Open Graph card
// ---------------------------------------------------------------------------
const og = svgDoc(
  1200,
  630,
  `
  <rect width="1200" height="630" fill="${C.bg}"/>
  <rect width="1200" height="630" fill="url(#grid)" opacity="0.45"/>
  <circle cx="1010" cy="80" r="340" fill="url(#glowBlue)"/>
  <circle cx="860" cy="300" r="390" fill="url(#glowGreen)"/>
  ${stars(1200, 380, 55, 19)}
  ${auroraRibbon(80, 50, 160, 'auroraGreen', C.green, 0.5, 0.4)}
  ${auroraRibbon(180, 42, 120, 'auroraBlue', C.blue, 0.42, 2.2)}
  <rect x="0" y="0" width="1200" height="630" fill="${C.bg}" opacity="0.25"/>
  <rect x="70" y="66" width="46" height="3" fill="${C.green}"/>
  <text x="132" y="74" font-family="${FONT_MONO}" font-size="19" letter-spacing="3" fill="${C.green}">INDEPENDENT KNOWLEDGE REPOSITORY</text>
  <text x="64" y="282" font-family="${FONT_MONO}" font-size="152" font-weight="700" letter-spacing="-5" fill="${C.ink}">ZA<tspan fill="${C.green}">ARCHIVE</tspan></text>
  <text x="72" y="346" font-family="${FONT_SANS}" font-size="31" fill="${C.muted}">Everything has a place in history.</text>
  <rect x="72" y="398" width="640" height="1.5" fill="${C.line}"/>
  <g font-family="${FONT_MONO}" font-size="18" fill="${C.muted}">
    <text x="72" y="448" fill="${C.blue}">01</text><text x="116" y="448">TELECOM &amp; NETWORKS</text>
    <text x="72" y="486" fill="${C.blue}">02</text><text x="116" y="486">SCIENCE &amp; RESEARCH</text>
    <text x="72" y="524" fill="${C.blue}">03</text><text x="116" y="524">INTERNET FOLKLORE</text>
    <text x="72" y="562" fill="${C.blue}">04</text><text x="116" y="562">FICTIONAL WORLDS</text>
  </g>
  <g transform="translate(790 378)">
    <rect x="0" y="0" width="336" height="170" rx="14" fill="#0A1622" fill-opacity="0.82" stroke="url(#cardStroke)" stroke-width="1.5"/>
    <circle cx="28" cy="30" r="5" fill="${C.green}"/>
    <text x="44" y="36" font-family="${FONT_MONO}" font-size="15" letter-spacing="1.5" fill="${C.muted}">ARCHIVE INDEX</text>
    <text x="26" y="82" font-family="${FONT_MONO}" font-size="24" fill="${C.ink}">&gt; search --all</text>
    <text x="26" y="118" font-family="${FONT_MONO}" font-size="16" fill="${C.green}">LOCAL FIRST</text>
    <text x="26" y="142" font-family="${FONT_MONO}" font-size="16" fill="${C.blue}">WIKIPEDIA AS FALLBACK</text>
  </g>
  <text x="1128" y="594" text-anchor="end" font-family="${FONT_MONO}" font-size="15" letter-spacing="2" fill="${C.muted}">ITZTOTALYNOTSAM.GITHUB.IO/ZAARCHIVE</text>
  `,
  commonDefs,
);
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(path.join(publicDir, 'og-default.png'));

// ---------------------------------------------------------------------------
// 2. Aurora field — atmospheric original illustration
// ---------------------------------------------------------------------------
const auroraField = svgDoc(
  1200,
  750,
  `
  <rect width="1200" height="750" fill="url(#sky)"/>
  ${stars(1200, 620, 130, 11)}
  <circle cx="900" cy="160" r="460" fill="url(#glowBlue)"/>
  <circle cx="580" cy="250" r="520" fill="url(#glowGreen)"/>
  ${[0, 1, 2, 3, 4].map((i) => auroraRibbon(115 + i * 32, 68 - i * 8, 185, i % 2 ? 'auroraBlue' : 'auroraGreen', i % 2 ? C.blue : C.green, 0.56 - i * 0.06, i * 1.15)).join('\n')}
  <path d="M0 590 C120 548 180 594 280 566 C390 534 450 588 570 562 C700 532 770 590 880 558 C1000 526 1080 582 1200 548 L1200 750 L0 750 Z" fill="#07101A"/>
  <path d="M0 640 C150 608 230 650 360 625 C500 598 590 652 740 622 C870 596 1010 656 1200 612 L1200 750 L0 750 Z" fill="#050B13"/>
  <g fill="#0A1622" stroke="#1E3446" stroke-width="2">
    <path d="M760 750 L770 600 L786 600 L796 750 Z"/>
    <path d="M796 750 L814 636 L826 636 L842 750 Z"/>
    <path d="M660 750 L688 668 L704 668 L730 750 Z"/>
  </g>
  <g stroke="${C.muted}" stroke-width="2" opacity="0.55">
    <path d="M778 600 L778 566 M814 636 L814 604 M696 668 L696 640"/>
  </g>
  <g fill="${C.green}" font-family="${FONT_MONO}" font-size="15" letter-spacing="2">
    <text x="48" y="64">FIG. A // AURORA FIELD</text>
  </g>
  <text x="48" y="700" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.8" fill="${C.muted}">ORIGINAL ARTWORK · ZAARCHIVE</text>
  `,
  `${commonDefs}
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#071320"/>
    <stop offset="0.6" stop-color="#0A1722"/>
    <stop offset="1" stop-color="#060C14"/>
  </linearGradient>`,
);
await sharp(Buffer.from(auroraField)).webp({ quality: 84 }).toFile(path.join(contentDir, 'aurora-field.webp'));

// ---------------------------------------------------------------------------
// 3. Aurora mechanism diagram
// ---------------------------------------------------------------------------
const card = (x, y, w, h, title, subtitle, accent = C.green, body = '') => `
  <g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="14" fill="#0B1824" stroke="${C.line}" stroke-width="1.5"/>
    <rect x="0" y="0" width="5" height="${h}" rx="2.5" fill="${accent}"/>
    <text x="22" y="35" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.8" fill="${accent}">${escapeXml(title)}</text>
    <text x="22" y="63" font-family="${FONT_SANS}" font-size="19" font-weight="600" fill="${C.ink}">${escapeXml(subtitle)}</text>
    ${body}
  </g>`;

const arrow = (x1, y, x2) => `<g stroke="${C.muted}" stroke-width="2" opacity="0.75"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><path d="M${x2 - 9} ${y - 6} L${x2} ${y} L${x2 - 9} ${y + 6}" fill="none"/></g>`;

const auroraDiagram = svgDoc(
  1200,
  675,
  `
  <rect width="1200" height="675" fill="#080F19"/>
  <rect width="1200" height="675" fill="url(#grid)" opacity="0.35"/>
  <text x="56" y="64" font-family="${FONT_MONO}" font-size="15" letter-spacing="2.5" fill="${C.green}">HOW THE NORTHERN LIGHTS WORK</text>
  <text x="56" y="104" font-family="${FONT_SANS}" font-size="35" font-weight="700" fill="${C.ink}">From solar wind to a glowing sky</text>
  <line x1="56" y1="128" x2="1144" y2="128" stroke="${C.line}"/>
  ${card(56, 170, 232, 170, '01 // SOURCE', 'The Sun', C.blue, `<text x="22" y="100" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">Charged particles stream</text><text x="22" y="126" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">out as the solar wind.</text>`)}
  ${arrow(298, 255, 344)}
  ${card(354, 170, 232, 170, '02 // SHIELD', 'Magnetosphere', C.blue, `<text x="22" y="100" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">Earth's magnetic field</text><text x="22" y="126" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">funnels some particles</text><text x="22" y="150" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">toward the poles.</text>`)}
  ${arrow(596, 255, 642)}
  ${card(652, 170, 232, 170, '03 // COLLISION', 'Upper atmosphere', C.green, `<text x="22" y="100" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">Particles excite oxygen</text><text x="22" y="126" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">and nitrogen roughly</text><text x="22" y="150" font-family="${FONT_SANS}" font-size="16" fill="${C.muted}">100–300 km up.</text>`)}
  ${arrow(894, 255, 940)}
  <g transform="translate(950 170)">
    <rect width="194" height="170" rx="14" fill="#0B1824" stroke="${C.green}" stroke-width="1.5"/>
    <text x="22" y="35" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.8" fill="${C.green}">04 // LIGHT</text>
    <text x="22" y="63" font-family="${FONT_SANS}" font-size="19" font-weight="600" fill="${C.ink}">Aurora</text>
    <path d="M22 132 C52 92 78 140 102 102 C126 70 148 126 172 92" fill="none" stroke="${C.green}" stroke-width="5" stroke-linecap="round" filter="url(#blur6)"/>
    <path d="M22 142 C52 102 78 150 102 112 C126 80 148 136 172 102" fill="none" stroke="${C.blue}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
  </g>
  <g transform="translate(56 388)">
    <rect width="1088" height="222" rx="14" fill="#0B1824" stroke="${C.line}"/>
    <text x="28" y="42" font-family="${FONT_MONO}" font-size="14" letter-spacing="2" fill="${C.blue}">THE COLOUR LEDGER</text>
    <line x1="28" y1="62" x2="1060" y2="62" stroke="${C.line}"/>
    <g font-family="${FONT_SANS}" font-size="18" fill="${C.ink}">
      <circle cx="42" cy="102" r="7" fill="${C.green}"/><text x="64" y="108">Oxygen, high altitude</text><text x="310" y="108" fill="${C.muted}">red to pink-red</text>
      <circle cx="42" cy="144" r="7" fill="${C.green}"/><text x="64" y="150">Oxygen, lower altitude</text><text x="310" y="150" fill="${C.muted}">the familiar vivid green</text>
      <circle cx="42" cy="186" r="7" fill="${C.blue}"/><text x="64" y="192">Nitrogen ions</text><text x="310" y="192" fill="${C.muted}">blue and purple fringes</text>
    </g>
    <g font-family="${FONT_MONO}" font-size="14" fill="${C.muted}">
      <text x="710" y="108">VISIBLE FROM SPACE</text><text x="710" y="146">STRONG SOLAR STORMS</text><text x="710" y="184">WIDER EQUATORWARD REACH</text>
    </g>
  </g>
  <text x="56" y="648" font-family="${FONT_MONO}" font-size="12" letter-spacing="1.6" fill="${C.muted}">SCHEMATIC · NOT TO SCALE · ZAARCHIVE ORIGINAL</text>
  `,
  commonDefs,
);
await sharp(Buffer.from(auroraDiagram)).webp({ quality: 86 }).toFile(path.join(contentDir, 'aurora-mechanism.webp'));

// ---------------------------------------------------------------------------
// 4. Telecommunications / network field illustration
// ---------------------------------------------------------------------------
const random = seeded(42);
const nodes = Array.from({ length: 24 }, (_, i) => {
  const col = i % 6;
  const row = Math.floor(i / 6);
  return {
    x: 130 + col * 165 + (random() - 0.5) * 70,
    y: 150 + row * 135 + (random() - 0.5) * 55,
    r: 5 + random() * 10,
    accent: i % 3 === 0,
  };
});
const links = [];
for (let i = 0; i < nodes.length; i += 1) {
  const candidates = nodes
    .map((node, index) => ({ index, dist: Math.hypot(node.x - nodes[i].x, node.y - nodes[i].y) }))
    .filter((item) => item.index !== i)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 2);
  for (const candidate of candidates) {
    if (candidate.index > i) links.push([i, candidate.index]);
  }
}
const telecomArt = svgDoc(
  1200,
  750,
  `
  <rect width="1200" height="750" fill="#07101A"/>
  <rect width="1200" height="750" fill="url(#grid)" opacity="0.5"/>
  <circle cx="920" cy="140" r="350" fill="url(#glowGreen)"/>
  <circle cx="180" cy="600" r="360" fill="url(#glowBlue)"/>
  <g fill="none" stroke="${C.blue}" stroke-width="1.4" opacity="0.42">
    ${links.map(([a, b]) => `<line x1="${nodes[a].x.toFixed(1)}" y1="${nodes[a].y.toFixed(1)}" x2="${nodes[b].x.toFixed(1)}" y2="${nodes[b].y.toFixed(1)}"/>`).join('')}
  </g>
  <g>
    ${nodes
      .map(
        (node, i) => `
      <circle cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${(node.r * 2.6).toFixed(1)}" fill="${node.accent ? C.green : C.blue}" opacity="0.1"/>
      <circle cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${node.r.toFixed(1)}" fill="#0B1A27" stroke="${node.accent ? C.green : C.blue}" stroke-width="2.5"/>
      <text x="${(node.x + node.r + 8).toFixed(1)}" y="${(node.y + 4).toFixed(1)}" font-family="${FONT_MONO}" font-size="12" fill="${C.muted}">${String(i + 1).padStart(2, '0')}</text>`,
      )
      .join('')}
  </g>
  <g transform="translate(425 245)">
    <circle cx="175" cy="128" r="148" fill="#08121D" fill-opacity="0.9" stroke="url(#cardStroke)" stroke-width="2"/>
    <path d="M175 194 L175 88 M147 110 L175 78 L203 110 M132 130 Q175 96 218 130 M118 152 Q175 102 232 152" fill="none" stroke="${C.green}" stroke-width="2.4" opacity="0.65"/>
    <circle cx="175" cy="72" r="7" fill="${C.green}"/>
    <text x="175" y="228" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" letter-spacing="2" fill="${C.ink}">RADIO ACCESS // CORE // EDGE</text>
  </g>
  <text x="50" y="58" font-family="${FONT_MONO}" font-size="15" letter-spacing="2.2" fill="${C.green}">FIG. B // SIGNAL TOPOLOGY</text>
  <text x="50" y="704" font-family="${FONT_MONO}" font-size="12" letter-spacing="1.8" fill="${C.muted}">CONCEPTUAL NETWORK · ORIGINAL ARTWORK · ZAARCHIVE</text>
  `,
  commonDefs,
);
await sharp(Buffer.from(telecomArt)).webp({ quality: 84 }).toFile(path.join(contentDir, 'network-topology.webp'));

// ---------------------------------------------------------------------------
// 5. ZAARCHIVE build architecture diagram
// ---------------------------------------------------------------------------
const archBox = (x, y, w, h, kicker, title, lines, accent) => `
  <g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="14" fill="#0B1824" stroke="${C.line}" stroke-width="1.5"/>
    <rect x="0" y="0" width="${w}" height="4" rx="2" fill="${accent}"/>
    <text x="22" y="38" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.8" fill="${accent}">${escapeXml(kicker)}</text>
    <text x="22" y="70" font-family="${FONT_SANS}" font-size="23" font-weight="700" fill="${C.ink}">${escapeXml(title)}</text>
    ${lines.map((line, i) => `<text x="22" y="${104 + i * 25}" font-family="${FONT_MONO}" font-size="14" fill="${C.muted}">${escapeXml(line)}</text>`).join('')}
  </g>`;

const archDiagram = svgDoc(
  1200,
  680,
  `
  <rect width="1200" height="680" fill="#080F19"/>
  <rect width="1200" height="680" fill="url(#grid)" opacity="0.35"/>
  <text x="54" y="62" font-family="${FONT_MONO}" font-size="15" letter-spacing="2.4" fill="${C.green}">ZAARCHIVE // BUILD PIPELINE</text>
  <text x="54" y="102" font-family="${FONT_SANS}" font-size="34" font-weight="700" fill="${C.ink}">One source of truth, many outputs</text>
  <line x1="54" y1="126" x2="1146" y2="126" stroke="${C.line}"/>
  ${archBox(54, 180, 272, 234, '01 // AUTHOR', 'Markdown + YAML', ['articles/*.md', 'categories/**/*.yaml', 'lore/<universe>/*.md', 'universes/*.yaml'], C.green)}
  ${arrow(336, 296, 394)}
  ${archBox(404, 180, 360, 234, '02 // VALIDATE + MODEL', 'Archive repository', ['schemas · category tree', 'backlinks · graph edges', 'internal-link checks', 'draft filtering'], C.blue)}
  ${arrow(774, 296, 832)}
  <g transform="translate(842 152)">
    <rect width="304" height="296" rx="14" fill="#0B1824" stroke="url(#cardStroke)" stroke-width="1.5"/>
    <text x="22" y="38" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.8" fill="${C.green}">03 // STATIC OUTPUTS</text>
    <text x="22" y="70" font-family="${FONT_SANS}" font-size="23" font-weight="700" fill="${C.ink}">HTML + open data</text>
    ${['article + category pages', 'search-index.json', 'archive-index.json', 'graph.json · sitemap.xml', 'llms.txt · raw Markdown', 'robots.txt · RSS-free calm'].map((line, i) => `<g transform="translate(22 ${102 + i * 28})"><path d="M0 6 L6 12 L16 0" fill="none" stroke="${C.green}" stroke-width="2.5"/><text x="28" y="12" font-family="${FONT_MONO}" font-size="14" fill="${C.muted}">${escapeXml(line)}</text></g>`).join('')}
  </g>
  <g transform="translate(54 470)">
    <rect width="1092" height="146" rx="14" fill="#0B1824" stroke="${C.line}"/>
    <text x="24" y="36" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.8" fill="${C.blue}">BROWSER</text>
    ${['LOCAL SEARCH FIRST', 'WIKIPEDIA FALLBACK ON ZERO HITS', 'NO BACKEND', 'NO DATABASE', 'NO TRACKERS'].map((label, i) => `<g transform="translate(${24 + i * 212} 72)"><rect width="196" height="46" rx="8" fill="#101F2D" stroke="${C.line}"/><text x="98" y="28" text-anchor="middle" font-family="${FONT_MONO}" font-size="12.5" letter-spacing="0.6" fill="${i === 1 ? C.blue : i === 0 ? C.green : C.muted}">${label}</text></g>`).join('')}
  </g>
  <text x="54" y="650" font-family="${FONT_MONO}" font-size="12" letter-spacing="1.6" fill="${C.muted}">DIAGRAM · ZAARCHIVE ORIGINAL</text>
  `,
  commonDefs,
);
await sharp(Buffer.from(archDiagram)).webp({ quality: 86 }).toFile(path.join(contentDir, 'zaarchive-pipeline.webp'));

// ---------------------------------------------------------------------------
// 6. Fictional map — The Halcyon Reach
// ---------------------------------------------------------------------------
const islands = [
  { cx: 300, cy: 270, rx: 112, ry: 58, rot: -18, name: 'Vesper Cay' },
  { cx: 530, cy: 180, rx: 84, ry: 42, rot: 14, name: 'Lumen Shoal' },
  { cx: 680, cy: 330, rx: 150, ry: 76, rot: -8, name: 'Glass Tides' },
  { cx: 910, cy: 215, rx: 92, ry: 50, rot: 24, name: 'North Lantern' },
  { cx: 410, cy: 492, rx: 126, ry: 54, rot: 12, name: 'Marrow Key' },
  { cx: 850, cy: 520, rx: 72, ry: 38, rot: -18, name: 'The Sill' },
];
const mapArt = svgDoc(
  1200,
  750,
  `
  <rect width="1200" height="750" fill="#07131D"/>
  <rect width="1200" height="750" fill="url(#grid)" opacity="0.3"/>
  <circle cx="180" cy="620" r="390" fill="url(#glowBlue)" opacity="0.7"/>
  <circle cx="980" cy="120" r="360" fill="url(#glowGreen)" opacity="0.5"/>
  <g fill="none" stroke="${C.line}" stroke-width="1.5" opacity="0.85">
    <path d="M0 170 C160 130 250 210 440 160 C620 110 760 190 940 140 C1060 108 1140 142 1200 126"/>
    <path d="M0 350 C180 310 300 380 480 338 C660 296 810 372 1000 322 C1090 298 1150 314 1200 302"/>
    <path d="M0 540 C170 500 310 566 510 520 C710 474 850 556 1040 505 C1110 486 1160 496 1200 486"/>
    <path d="M160 0 C220 140 170 280 240 420 C300 540 250 650 300 750"/>
    <path d="M520 0 C480 140 560 250 530 390 C500 520 580 640 540 750"/>
    <path d="M900 0 C830 130 920 270 870 390 C820 520 910 640 880 750"/>
  </g>
  <g fill="none" stroke="${C.blue}" stroke-width="1.1" stroke-dasharray="4 10" opacity="0.55">
    <path d="M300 270 C390 180 470 120 530 180 C590 250 610 300 680 330"/>
    <path d="M680 330 C760 260 820 190 910 215"/>
    <path d="M680 330 C620 430 520 500 410 492"/>
    <path d="M680 330 C750 430 800 500 850 520"/>
    <path d="M300 270 C240 350 300 430 410 492"/>
  </g>
  ${islands
    .map(
      (island, i) => `
    <g transform="translate(${island.cx} ${island.cy}) rotate(${island.rot})">
      <ellipse rx="${island.rx + 14}" ry="${island.ry + 14}" fill="${C.green}" opacity="0.06"/>
      <ellipse rx="${island.rx}" ry="${island.ry}" fill="#132534" stroke="${i % 2 ? C.blue : C.green}" stroke-width="2"/>
      <ellipse cx="-10" cy="-6" rx="${island.rx * 0.62}" ry="${island.ry * 0.55}" fill="#1A3040" stroke="${C.line}" stroke-width="1.2"/>
      <path d="M${-island.rx * 0.62} 4 Q0 -${island.ry * 0.42} ${island.rx * 0.62} 4" fill="none" stroke="${C.green}" stroke-width="1.6" opacity="0.55"/>
      <circle cx="${island.rx * 0.28}" cy="-${island.ry * 0.18}" r="5" fill="${C.amber}"/>
    </g>
    <text x="${island.cx}" y="${island.cy + island.ry + 36}" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" letter-spacing="1.2" fill="${C.ink}">${escapeXml(island.name.toUpperCase())}</text>`,
    )
    .join('')}
  <g transform="translate(54 56)">
    <text font-family="${FONT_MONO}" font-size="15" letter-spacing="2.2" fill="${C.amber}">FICTIONAL CARTOGRAPHY // THE HALCYON REACH</text>
    <text y="31" font-family="${FONT_SANS}" font-size="30" font-weight="700" fill="${C.ink}">Chart of lantern routes and remembered shores</text>
  </g>
  <g transform="translate(1008 640)">
    <circle r="46" fill="#0B1824" stroke="${C.line}"/>
    <path d="M0 -30 L8 0 L0 30 L-8 0 Z" fill="${C.amber}" opacity="0.85"/>
    <text y="-56" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" letter-spacing="1.5" fill="${C.muted}">NORTH BY LANTERN</text>
  </g>
  <text x="54" y="706" font-family="${FONT_MONO}" font-size="12" letter-spacing="1.6" fill="${C.muted}">INVENTED PLACE · NOT A REAL MAP · ZAARCHIVE LORE</text>
  `,
  commonDefs,
);
await sharp(Buffer.from(mapArt)).webp({ quality: 85 }).toFile(path.join(contentDir, 'halcyon-reach-map.webp'));

console.log('Generated public/og-default.png and 5 content illustrations.');
