import { RESUME } from '../data/resume.js';

// Image file for each icon key used in resume.js
const ICON_SRC = {
  education: 'assets/objects/education.png',
  skills: 'assets/objects/skills.png',
  projects: 'assets/objects/projects-chip.png',
  certificate: 'assets/objects/certificate.png',
  trophy: 'assets/objects/trophy.png',
  star: 'assets/effects/star.png',
};

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Small badges used as skill icons on the Skills chart
const SKILL_ICON = { python: 'Py', html: '&lt;/&gt;', javascript: 'JS', cpp: 'C++' };
const toTitle = (t) => t.charAt(0) + t.slice(1).toLowerCase();

// Safe text with **bold** support
const richText = (s) => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
// Only web links and files inside the project are allowed in links / images
const safeUrl = (u) => (/^(https?:\/\/|assets\/)/.test(u || '') ? escapeHtml(u) : '#');

// Gold pixel checkmark on a 9×9 grid (2px cells): a 2-cell-thick stroke,
// light gold on top, deeper gold below, wrapped in a dark outline
function goldCheck() {
  const top = [[1, 4], [2, 5], [3, 6], [4, 5], [5, 4], [6, 3], [7, 2]];
  const low = top.map(([x, y]) => [x, y + 1]);
  const filled = new Set([...top, ...low].map(([x, y]) => `${x},${y}`));
  const edge = new Set();
  filled.forEach((k) => {
    const [x, y] = k.split(',').map(Number);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
      const n = `${x + dx},${y + dy}`;
      if (!filled.has(n) && x + dx >= 0 && x + dx <= 8 && y + dy >= 0 && y + dy <= 8) edge.add(n);
    });
  });
  const cells = (list, color) => list.map((k) => { const [x, y] = k.split(','); return `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`; }).join('');
  return `<svg class="rp-check" viewBox="0 1 9 8" width="18" height="16" shape-rendering="crispEdges" aria-hidden="true">`
    + cells([...edge], '#2a1408')
    + cells(low.map(([x, y]) => `${x},${y}`), '#e3a52c')
    + cells(top.map(([x, y]) => `${x},${y}`), '#ffe58f')
    + cells(['7,2'], '#fff7d6')
    + '</svg>';
}

// ── Project One card art (drawn in code) ──
// A real breadboard circuit, pixel art on an 80×56 grid shown at 2×.
// Holes sit every 3 units (columns x = 4, 7 … 76). Rows: top power rail
// (+ y4, − y7), terminal rows a–e (y13…25), the centre channel, rows f–j
// (y31…43), bottom power rail (− y48, + y51). Each terminal column of five
// holes is connected, so every part and wire below is placed so the
// circuit actually works:
//   U1, U2  14-pin logic chips straddling the channel (pins in rows e / f),
//           each with a red VCC wire to + and a black GND wire to −
//   inputs  U1's inputs tied HIGH (green wire to +) and LOW (purple wire to −)
//   yellow  U1 output → U2 input
//   R1 + D1 U2 output → 330 Ω resistor → red LED → −
//   Q1 + D2 U2 output → (blue wire) → transistor base; the transistor
//           switches the green LED, which is fed from the bottom + rail
function breadboardArt() {
  const px = [];
  const r = (x, y, w, h, c) => px.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  const COLS = Array.from({ length: 25 }, (_, k) => 4 + 3 * k);

  // ── board ──
  r(1, 0, 78, 56, '#24602E');                  // edge
  r(2, 1, 76, 54, '#3F9E4D');                  // body
  r(2, 1, 76, 1, '#63C470');                   // top light
  r(2, 54, 76, 1, '#2F7E3B');
  r(2, 27, 76, 3, '#2F8040');                  // centre channel
  r(2, 28, 76, 1, '#24602E');
  // power rails: + red / − blue stripes, holes in groups of five
  r(4, 2, 72, 1, '#E0483E'); r(4, 9, 72, 1, '#3E7BE0');
  r(4, 46, 72, 1, '#3E7BE0'); r(4, 53, 72, 1, '#E0483E');
  COLS.forEach((x, k) => {
    if (k % 6 !== 5) [4, 7, 48, 51].forEach((y) => r(x, y, 1, 1, '#1D4A25'));
    [13, 16, 19, 22, 25, 31, 34, 37, 40, 43].forEach((y) => r(x, y, 1, 1, '#1D4A25'));
  });

  const metal = '#D3D6E2';
  // jumper wire along a path of points; both ends sit in holes (silver tips)
  const wire = (pts, c, dark) => {
    for (let n = 0; n < pts.length - 1; n++) {
      const [x1, y1] = pts[n], [x2, y2] = pts[n + 1];
      r(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) + 1, Math.abs(y2 - y1) + 1, c);
    }
    const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
    r(ax, ay, 1, 1, metal); r(bx, by, 1, 1, metal);
    if (dark) {                                 // insulation shading next to the tips
      const near = (p, q) => [p[0] + Math.sign(q[0] - p[0]), p[1] + Math.sign(q[1] - p[1])];
      const a2 = near(pts[0], pts[1]), b2 = near(pts[pts.length - 1], pts[pts.length - 2]);
      r(a2[0], a2[1], 1, 1, dark); r(b2[0], b2[1], 1, 1, dark);
    }
  };
  // 14-pin DIP chip over the channel: pins in rows e (y25) and f (y31)
  const chip = (k0) => {
    const x0 = COLS[k0], x1 = COLS[k0 + 6];
    for (let k = k0; k <= k0 + 6; k++) { r(COLS[k], 25, 1, 2, metal); r(COLS[k], 30, 1, 2, metal); }
    r(x0 - 1, 26, x1 - x0 + 3, 5, '#1C1B26');
    r(x0 - 1, 26, x1 - x0 + 3, 1, '#3A3948');   // top edge light
    r(x0 - 1, 27, 1, 3, '#0E0D15');              // notch (pin-1 end)
    r(x0 + 1, 29, 1, 1, '#6E6D85');              // pin-1 dot
    r(x0 + 5, 28, 8, 1, '#4A4960');              // printed part number
  };
  // axial resistor between two holes on one row
  const resistor = (xa, xb, y, bands) => {
    r(xa, y, xb - xa + 1, 1, metal);
    const bx = xa + 3, bw = xb - xa - 5;
    r(bx, y - 1, bw, 3, '#E2C58F');
    r(bx, y - 1, 1, 1, '#3F9E4D'); r(bx + bw - 1, y - 1, 1, 1, '#3F9E4D');   // rounded ends
    r(bx, y + 1, 1, 1, '#3F9E4D'); r(bx + bw - 1, y + 1, 1, 1, '#3F9E4D');
    r(bx + 1, y - 1, bw - 2, 1, '#F2DDB0');                                   // light top
    bands.forEach(([dx, c]) => r(bx + dx, y - 1, 1, 3, c));
    r(xa, y, 1, 1, '#A9ACB8'); r(xb, y, 1, 1, '#A9ACB8');                     // leads in the holes
  };
  // 5 mm LED seen from above at an angle: dome + rim, two legs into holes
  const led = (xa, xb, y, body, light) => {
    const cx = (xa + xb) / 2;
    r(xa, y - 2, 1, 3, metal); r(xb, y - 3, 1, 4, metal);                    // legs (anode longer)
    const top = y - 9;
    r(cx - 1.5, top, 4, 1, body); r(cx - 2.5, top + 1, 6, 4, body);          // dome
    r(cx - 3, top + 5, 7, 1, body);                                          // rim
    r(cx - 3, top + 6, 7, 1, 'rgba(0,0,0,0.3)');                             // rim shadow
    r(cx - 1.5, top + 1, 1, 2, light); r(cx - 0.5, top + 1, 1, 1, '#FFFFFF');   // highlight
  };
  // TO-92 transistor seen from above: the classic "D" shape (round back,
  // flat printed face toward the legs), three legs into one row
  const transistor = (k0, y) => {
    const xs = [COLS[k0], COLS[k0 + 1], COLS[k0 + 2]];
    xs.forEach((x) => r(x, y - 3, 1, 4, metal));
    const x0 = xs[0] - 1, t = y - 9;           // body: 9 wide, rows t … t+5
    r(x0 + 2, t, 5, 1, '#1C1B26');
    r(x0 + 1, t + 1, 7, 1, '#1C1B26');
    r(x0, t + 2, 9, 3, '#1C1B26');
    r(x0, t + 5, 9, 1, '#3A3948');              // flat face
    r(x0 + 3, t + 1, 2, 1, '#4A4960');          // shine on the round back
    r(x0 + 2, t + 3, 5, 1, '#5A5970');          // printed type number
  };

  // ── parts ──
  chip(1);                                      // U1: columns 7…25
  chip(13);                                     // U2: columns 43…61
  resistor(13, 25, 37, [[1, '#8B4513'], [2, '#111111'], [3, '#E0483E'], [5, '#D4AF37']]);   // R2 pull-down on U1
  resistor(58, 70, 13, [[1, '#E67E22'], [2, '#E67E22'], [3, '#8B4513'], [5, '#D4AF37']]);   // R1 330 Ω → D1
  led(70, 73, 25, '#FF4D5E', '#FFB3BB');   // D1 red: anode col 70, cathode col 73 (row e)
  transistor(20, 40);                           // Q1: E col 64, B col 67, C col 70
  led(73, 76, 37, '#3FDC6A', '#B8FFC9');   // D2 green: cathode col 73, anode col 76

  // ── wires (drawn over the parts' columns, ends in holes) ──
  wire([[25, 4], [25, 13]], '#E8473C', '#A52A22');            // U1 VCC → +
  wire([[61, 4], [61, 13]], '#E8473C', '#A52A22');            // U2 VCC → +
  wire([[7, 43], [7, 48]], '#2B2B36', '#14141C');             // U1 GND → −
  wire([[43, 43], [43, 48]], '#2B2B36', '#14141C');           // U2 GND → −
  wire([[10, 4], [10, 13]], '#3CCB5A', '#21863A');            // U1 input HIGH
  wire([[13, 7], [13, 13]], '#A066E8', '#6A3BB0');            // U1 input LOW
  wire([[16, 19], [16, 11], [46, 11], [46, 19]], '#FFD23F', '#C99A12');   // U1 out → U2 in
  wire([[73, 13], [73, 7]], '#2B2B36', '#14141C');            // D1 cathode → −
  wire([[64, 43], [64, 48]], '#2B2B36', '#14141C');           // Q1 emitter → −
  wire([[55, 40], [55, 45], [67, 45], [67, 43]], '#4FA3FF', '#2C6CC0');   // U2 out → Q1 base
  wire([[70, 43], [73, 43]], '#FF9F43', '#C46A14');           // Q1 collector → D2 cathode
  wire([[76, 43], [76, 51]], '#E8473C', '#A52A22');           // D2 anode → bottom +

  return `<svg class="rp-board-art" viewBox="0 0 80 56" width="160" height="112" role="img" aria-label="Breadboard circuit: two logic chips, resistors, LEDs, a transistor and jumper wires">`
    + `<g shape-rendering="crispEdges">${px.join('')}</g></svg>`;
}

// Logic gate symbols (smooth gold lines on a dark tile)
const GATE_PATHS = {
  and: '<path d="M2 9H12M2 19H12M32 14H42"/><path class="g" d="M12 4H21A10 10 0 0 1 21 24H12Z"/>',
  or: '<path d="M2 9H14M2 19H14M33 14H42"/><path class="g" d="M10 4Q26 4 33 14Q26 24 10 24Q16 14 10 4Z"/>',
  not: '<path d="M2 14H12M36 14H42"/><path class="g" d="M12 4L30 14L12 24Z"/><circle class="g" cx="33" cy="14" r="3"/>',
};
function gateIcon(gate) {
  return `<svg viewBox="0 0 44 28" width="44" height="28" aria-hidden="true" fill="none" stroke="#FFD76A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${GATE_PATHS[gate] || ''}</svg>`;
}

// Gold team icon: three people (pixel art on a 21×14 grid, shown at 2×) —
// the one in the middle a little taller and brighter, each with a dark outline
function teamIcon() {
  const fill = [];
  const r = (x, y, w, h, c) => fill.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  const person = (x, y, s, c, hi) => {      // x,y = top-left of the head; s = head size
    r(x + 1, y, s - 2, 1, c); r(x, y + 1, s, s - 2, c); r(x + 1, y + s - 1, s - 2, 1, c);   // round head
    r(x + 1, y + 1, 1, 1, hi);
    const bx = x - 1, bw = s + 2, by = y + s + 1;
    r(bx + 1, by, bw - 2, 1, c); r(bx, by + 1, bw, 13 - by, c);                          // shoulders + body
    r(bx + 1, by + 1, 1, 2, hi);
  };
  person(1, 4, 4, '#D99A2B', '#F2C25A');
  person(16, 4, 4, '#D99A2B', '#F2C25A');
  person(8, 1, 5, '#FFD76A', '#FFF1C4');
  return `<svg class="rp-team-icon" viewBox="0 0 21 14" width="42" height="28" shape-rendering="crispEdges" aria-hidden="true">${fill.join('')}</svg>`;
}

const PLAY_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill="rgba(255,215,106,0.18)" stroke="#FFD76A" stroke-width="1.3"/><path d="M6.4 4.8L11.2 8L6.4 11.2Z" fill="#FFF4DA"/></svg>';

/**
 * Purple resume information panel, drawn as an HTML overlay so the text
 * is crisp, scrollable and responsive at any screen size.
 *
 *   panel.showSection(section, nodeIndex)
 *        – one island's information as a small card at the top of the
 *          screen: no backdrop, the game keeps running around it
 *   panel.showAll()   – the whole resume (Explore Resume button), full panel
 *                       over a dimmed backdrop; the game waits while it's open
 *   panel.close()
 *   panel.isOpen      panel.blocksGame (true only for the full panel)
 */
export class InfoPanel {
  constructor({ onOpen, onClose } = {}) {
    this.onOpen = onOpen;
    this.onClose = onClose;
    this.isOpen = false;
    this.compact = false;
    this.nodeIndex = null;

    this.root = document.createElement('div');
    this.root.className = 'rp-overlay';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="rp-panel" role="dialog" aria-modal="true" aria-labelledby="rp-title">
        <button type="button" class="rp-close" aria-label="Close">✕</button>
        <header class="rp-header">
          <img class="rp-icon" alt="" />
          <div>
            <p class="rp-level"></p>
            <h2 class="rp-title" id="rp-title"></h2>
          </div>
        </header>
        <div class="rp-body"></div>
        <footer class="rp-footer">
          <span class="rp-hint">Press Enter or Esc to close</span>
          <button type="button" class="rp-continue">Continue ✦</button>
        </footer>
      </div>`;
    document.body.appendChild(this.root);

    this.el = {
      icon: this.root.querySelector('.rp-icon'),
      level: this.root.querySelector('.rp-level'),
      title: this.root.querySelector('.rp-title'),
      body: this.root.querySelector('.rp-body'),
      close: this.root.querySelector('.rp-close'),
      cont: this.root.querySelector('.rp-continue'),
    };

    this.el.close.addEventListener('click', () => this.close());
    this.el.cont.addEventListener('click', () => this.close());
    // Click on the dimmed backdrop (outside the panel) closes it
    this.root.addEventListener('pointerdown', (e) => {
      if (e.target === this.root) this.close();
    });
    // Enter or Esc closes it (a key still held from before doesn't count)
    this.onKey = (e) => {
      if (!this.isOpen || e.repeat) return;
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();          // no extra click on the focused button
        this.close();
      }
    };
    window.addEventListener('keydown', this.onKey);
  }

  /** The full panel pauses the game; the small node card doesn't. */
  get blocksGame() {
    return this.isOpen && !this.compact;
  }

  setCompact(on) {
    this.compact = on;
    this.root.classList.toggle('rp-compact', on);
    this.root.querySelector('.rp-panel').setAttribute('aria-modal', on ? 'false' : 'true');
  }

  showSection(section, nodeIndex = null, item = null) {
    this.setCompact(true);
    this.nodeIndex = nodeIndex;
    this.el.icon.src = ICON_SRC[section.icon] || ICON_SRC.star;
    this.el.level.textContent = `Level ${section.level}`;
    this.el.title.textContent = section.title;
    // Technical Skills: twilight card with a proficiency chart
    const chart = Array.isArray(section.tiers);
    this.setTwilight(true);
    this.setSkillsLook(chart);
    const edu = !!(section.degree || section.progress);
    this.root.classList.toggle('rp-edu', edu);
    const items = item != null && section.items[item] ? [section.items[item]] : section.items;   // one project node → its own project
    const show = items.length === 1 && items[0].showcase ? items[0] : null;
    this.root.classList.toggle('rp-showcase', !!show);
    this.root.classList.toggle('rp-projects', section.id === 'projects');   // slightly smaller project cards
    this.el.body.innerHTML = chart ? this.renderSkillChart(section)
      : show ? this.renderShowcase(show)
        : (edu ? this.renderEducation(section) : '') + this.renderItems(items);
    this.el.cont.textContent = 'Continue ✦';
    this.open();
  }

  showAll() {
    this.setCompact(false);
    this.setTwilight(false);
    this.setSkillsLook(false);
    this.root.classList.remove('rp-edu');
    this.root.classList.remove('rp-showcase', 'rp-projects');
    this.nodeIndex = null;
    this.el.icon.src = ICON_SRC.star;
    this.el.level.textContent = `${RESUME.name}'s journey`;
    this.el.title.textContent = 'Resume';
    this.el.body.innerHTML = RESUME.sections
      .map(
        (s) => `
        <section class="rp-section">
          <h3 class="rp-section-title">
            <img src="${ICON_SRC[s.icon] || ICON_SRC.star}" alt="" />
            Level ${s.level} – ${escapeHtml(s.title)}
          </h3>
          ${this.renderItems(s.items, s.tiers)}
        </section>`
      )
      .join('');
    this.el.cont.textContent = 'Back to the game ✦';
    this.open();
  }

  // Node cards: twilight frosted glass + keycap badges in the footer
  // (the Skills card also gets its chart layout)
  setSkillsLook(on) {
    this.root.classList.toggle('rp-skills', on);
  }

  setTwilight(on) {
    this.root.classList.toggle('rp-twilight', on);
    this.root.querySelector('.rp-hint').innerHTML = on
      ? 'Press <kbd class="rp-key">Enter</kbd> or <kbd class="rp-key">Esc</kbd> to close'
      : 'Press Enter or Esc to close';
  }

  // Education: degree row (emblem + degree name) + progress track.
  // done = gold check, current = glowing gold star with the girl above it,
  // locked = gray padlock; the line is gold up to the current step.
  renderEducation(section) {
    const d = section.degree || {};
    const steps = section.progress || [];
    const cur = Math.max(0, steps.findIndex((s) => s.state === 'current'));
    const pct = steps.length > 1 ? (cur / (steps.length - 1)) * 100 : 0;
    // pixel icons (crisp SVG squares)
    const px = (cells, color, size = 12) => {
      const rects = cells.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`).join('');
      return `<svg viewBox="0 0 9 9" width="${size}" height="${size}" shape-rendering="crispEdges" fill="${color}" aria-hidden="true">${rects}</svg>`;
    };
    const CHECK = goldCheck();
    const LOCK = px([[3, 0], [4, 0], [5, 0], [2, 1], [6, 1], [2, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3],
      [1, 4], [2, 4], [3, 4], [5, 4], [6, 4], [7, 4], [1, 5], [2, 5], [3, 5], [5, 5], [6, 5], [7, 5], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7]], '#9a92ad', 12);
    const stepHtml = steps.map((s) => {
      const icon = s.state === 'done' ? CHECK
        : s.state === 'current' ? '<img class="rp-step-star" src="assets/effects/star.png" alt="" />'
          : LOCK;
      const girl = s.state === 'current'
        ? '<span class="rp-step-girl" aria-hidden="true"><span class="rp-marker-glow"></span><img src="assets/characters/idle-marker.png" alt="" /></span>' : '';
      const what = s.state === 'done' ? 'completed' : s.state === 'current' ? 'current' : 'locked';
      return `<li class="rp-step rp-step--${escapeHtml(s.state)}" aria-label="${escapeHtml(s.label)}: ${what}">${girl}<span class="rp-dot">${icon}</span><span class="rp-step-label">${escapeHtml(s.label)}</span></li>`;
    }).join('');
    return `<div class="rp-edu-head">
        ${d.emblem ? `<img class="rp-emblem" src="${safeUrl(d.emblem)}" alt="${escapeHtml(d.school || '')}" />` : ''}
        <div class="rp-degree">
          ${d.title ? `<p class="rp-degree-title">${escapeHtml(d.title)}</p>` : ''}
          ${d.field ? `<p class="rp-degree-field">${escapeHtml(d.field)}</p>` : ''}
        </div>
      </div>
      ${steps.length ? `<ol class="rp-track" style="--done:${pct}%; --n:${steps.length}">${stepHtml}</ol>` : ''}`;
  }

  // 5-tier proficiency chart: tier names on top, then one row per skill with
  // an icon, its name and a segmented bar; the girl stands on the active segment
  renderSkillChart(section) {
    const tiers = section.tiers;
    const head = tiers.map((t) => `<span>${escapeHtml(t)}</span>`).join('');
    const rows = section.items.map((item) => {
      const lvl = Math.max(1, Math.min(tiers.length, item.level || 1));
      const tier = toTitle(tiers[lvl - 1]);
      const segs = tiers.map((_, i) =>
        `<span class="rp-seg${i < lvl ? ' rp-seg-on' : ''}${i === lvl - 1 ? ' rp-seg-active' : ''}"></span>`).join('');
      return `<li class="rp-skill" aria-label="${escapeHtml(item.title)}: level ${lvl}, ${tier}">
          <div class="rp-skill-name">
            <span class="rp-skill-icon rp-skill-icon--${escapeHtml(item.icon || 'none')}" aria-hidden="true">${SKILL_ICON[item.icon] || ''}</span>
            <span class="rp-skill-title">${escapeHtml(item.title)}</span>
          </div>
          <div class="rp-bar" style="--lvl:${lvl}; --tiers:${tiers.length}">
            ${segs}
            <span class="rp-marker" aria-hidden="true"><span class="rp-marker-glow"></span><img src="assets/characters/idle-marker.png" alt="" /></span>
          </div>
        </li>`;
    }).join('');
    return `<div class="rp-chart">
        <div class="rp-chart-head"><span></span><div class="rp-tiers">${head}</div></div>
        <ul class="rp-skill-list">${rows}</ul>
      </div>`;
  }

  // Project One card: title, breadboard picture + team on the left, the
  // gates (icon, name, status, gold check) and the video button on the right
  renderShowcase(item) {
    const sc = item.showcase;
    const gates = (sc.gates || []).map((g) => `<li class="rp-gate">
          <span class="rp-gate-icon">${gateIcon(g.gate)}</span>
          <span class="rp-gate-text"><b>${escapeHtml(g.name)}</b><small>${escapeHtml(g.status || '')}</small></span>
          <span class="rp-gate-check" aria-label="done">${goldCheck()}</span>
        </li>`).join('');
    const label = (item.link?.label || 'Watch the video').replace(/^▶\s*/, '');
    return `<div class="rp-show">
        <h3 class="rp-item-title rp-show-title">${escapeHtml(item.title)}</h3>
        <div class="rp-show-grid">
          <div class="rp-show-left">
            ${sc.art === 'breadboard' ? `<div class="rp-board">${breadboardArt()}</div>` : ''}
            ${sc.team ? `<p class="rp-team">${teamIcon()}<span>${escapeHtml(sc.team)}</span></p>` : ''}
          </div>
          <div class="rp-show-right">
            <ul class="rp-gates">${gates}</ul>
            ${item.link ? `<a class="rp-link rp-watch" href="${safeUrl(item.link.url)}" target="_blank" rel="noopener">${PLAY_ICON}<span>${escapeHtml(label)}</span></a>` : ''}
          </div>
        </div>
      </div>`;
  }

  renderItems(items, tiers = null) {
    const li = items.map((item) => {
      if (tiers && item.level) {          // a skill in the full resume: name and its tier
        return `<li class="rp-item"><p class="rp-item-title">${escapeHtml(item.title)} — ${escapeHtml(toTitle(tiers[item.level - 1] || ''))}</p></li>`;
      }
      if (item.placeholder) {
        return `<li class="rp-item rp-placeholder">${escapeHtml(item.placeholder)}<span class="rp-tag">to add</span></li>`;
      }
      return `<li class="rp-item">
          ${item.title ? `<p class="rp-item-title">${richText(item.title)}</p>` : ''}
          ${item.text ? `<p class="rp-item-text">${richText(item.text)}</p>` : ''}
          ${item.image ? `<a class="rp-image" href="${safeUrl(item.image.src)}" target="_blank" rel="noopener" title="Open full size"><img src="${safeUrl(item.image.src)}" alt="${escapeHtml(item.image.alt || '')}" loading="lazy" /></a>` : ''}
          ${item.link ? `<a class="rp-link" href="${safeUrl(item.link.url)}" target="_blank" rel="noopener">${escapeHtml(item.link.label || 'Open link')}</a>` : ''}
        </li>`;
    });
    return `<ul class="rp-list">${li.join('')}</ul>`;
  }

  open() {
    this.el.body.scrollTop = 0;
    if (!this.isOpen) {
      this.isOpen = true;
      this.root.hidden = false;
      // next frame → fade/slide in
      requestAnimationFrame(() => this.root.classList.add('rp-visible'));
      this.onOpen?.();
    }
    // The full panel takes keyboard focus; the small card leaves it with the
    // game (so arrows / Space keep moving her, and Space can't "click" a button)
    if (this.compact) document.activeElement?.blur?.();
    else this.el.close.focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('rp-visible');
    setTimeout(() => {
      if (!this.isOpen) this.root.hidden = true;
    }, 220);
    // Give keyboard focus back to the game
    document.activeElement?.blur?.();
    this.onClose?.();
  }

  destroy() {
    window.removeEventListener('keydown', this.onKey);
    this.root.remove();
  }
}
