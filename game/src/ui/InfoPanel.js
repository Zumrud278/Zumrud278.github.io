import { RESUME } from '../data/resume.js';

// Image file for each icon key used in resume.js
const ICON_SRC = {
  education: 'assets/objects/education.png',
  skills: 'assets/objects/skills.png',
  projects: 'assets/objects/projects-chip.png',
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

// Logic gate symbols (smooth gold lines on a dark tile)
const GATE_PATHS = {
  and: '<path d="M2 9H12M2 19H12M32 14H42"/><path class="g" d="M12 4H21A10 10 0 0 1 21 24H12Z"/>',
  or: '<path d="M2 9H14M2 19H14M33 14H42"/><path class="g" d="M10 4Q26 4 33 14Q26 24 10 24Q16 14 10 4Z"/>',
  not: '<path d="M2 14H12M36 14H42"/><path class="g" d="M12 4L30 14L12 24Z"/><circle class="g" cx="33" cy="14" r="3"/>',
};
function gateIcon(gate) {
  return `<svg viewBox="0 0 44 28" width="44" height="28" aria-hidden="true" fill="none" stroke="#FFD76A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${GATE_PATHS[gate] || ''}</svg>`;
}

// ── Project Two card art (drawn in code) ──
// Dashca Village Secondary School in Gabala, pixel art on an 80×48 grid
// shown at 2×: snow-capped Greater Caucasus peaks, green hills, a
// two-storey brown school, trees and a path.
function schoolArt() {
  const px = [];
  const r = (x, y, w, h, c) => px.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  // sky
  r(0, 0, 80, 6, '#8FCBEE'); r(0, 6, 80, 6, '#A9D8F2'); r(0, 12, 80, 14, '#C6E6F7');
  r(9, 4, 5, 1, '#FFFFFF'); r(8, 5, 8, 1, '#FFFFFF'); r(62, 7, 6, 1, '#FFFFFF'); r(60, 8, 9, 1, '#FFFFFF');   // clouds
  // mountains: one column at a time, snow on the high peaks
  const peaks = [[10, 9], [27, 4], [45, 7], [66, 3], [80, 10]];
  for (let x = 0; x < 80; x++) {
    let top = 30, left = false;
    peaks.forEach(([pxx, py]) => { const t = py + Math.abs(x - pxx); if (t < top) { top = t; left = x < pxx; } });
    r(x, top, 1, 28 - top, left ? '#8E9DC0' : '#7486AD');
    if (top < 11) r(x, top, 1, Math.min(3, 11 - top), left ? '#FFFFFF' : '#DCE6F5');
  }
  // hills and ground
  for (let x = 0; x < 80; x++) {
    const h = 24 + Math.round(2 * Math.sin(x / 7));
    r(x, h, 1, 48 - h, '#79BC52');
    const g = 31 + Math.round(1.5 * Math.sin(x / 5 + 1));
    r(x, g, 1, 48 - g, '#5FA23F');
  }
  // path from the door down to the front edge
  for (let y = 39; y < 48; y++) { const half = 2 + Math.round((y - 39) * 0.8); r(40 - half, y, half * 2, 1, (y % 3) ? '#E2C997' : '#D3B47C'); }
  // trees
  const tree = (x, y) => { r(x + 2, y + 5, 1, 3, '#6B4226'); r(x + 1, y, 3, 1, '#3F8A2E'); r(x, y + 1, 5, 4, '#3F8A2E'); r(x + 1, y + 1, 2, 2, '#5DB247'); };
  tree(6, 27); tree(14, 30); tree(62, 29); tree(70, 26); tree(56, 33);
  // school: two storeys, brown walls, darker roof, window rows, door
  const x0 = 24, w = 32;
  r(x0 - 2, 17, w + 4, 2, '#6E3420'); r(x0 - 1, 16, w + 2, 1, '#86442A');   // roof with eaves
  r(x0, 19, w, 20, '#A8673C');                                             // walls
  r(x0, 19, w, 1, '#7F4A2A'); r(x0, 28, w, 1, '#7F4A2A'); r(x0, 38, w, 1, '#6B3D22');   // floor bands
  r(x0, 19, 1, 20, '#8D5532'); r(x0 + w - 1, 19, 1, 20, '#8D5532');
  [21, 30].forEach((wy) => {
    for (let i = 0; i < 6; i++) {
      const wx = x0 + 2 + i * 5;
      if (wy === 30 && (i === 2 || i === 3)) continue;                      // door in the middle downstairs
      r(wx, wy, 3, 4, '#F2E3C6'); r(wx, wy, 3, 3, '#9FD4F2'); r(wx + 1, wy, 1, 3, '#CDEBFA');
    }
  });
  r(36, 30, 8, 2, '#F2E3C6'); r(37, 30, 6, 1, '#7A3E12');                   // sign above the door
  r(37, 32, 6, 7, '#5A2F17'); r(39, 32, 2, 7, '#4A2512'); r(42, 35, 1, 1, '#E3B44A');   // door
  return `<svg class="rp-school-art" viewBox="0 0 80 48" width="160" height="96" role="img" aria-label="Pixel-art Dashca Village Secondary School: a two-storey brown school, green hills, a path and the snow-capped Greater Caucasus Mountains">`
    + `<g shape-rendering="crispEdges">${px.join('')}</g></svg>`;
}

// ── Project Three card art (drawn in code) ──
// A LEGO MINDSTORMS EV3 line follower seen from straight above on a
// light-grey track mat: 68×44 grid drawn at exactly 2× (136×88 px) so every
// pixel stays crisp. Light from the top-left: soft shadows to the lower
// right, dark outlines, white parts shaded on their right side.
//   EV3 brick       white face, dark-grey sides with port slots, input ports
//                   at the top end, grey-green LCD, back button, button
//                   cross with the green status light, output ports below
//   large motors    white, dark-grey rear end, red axle hub, one per side
//   wheels          black tyres with tread and a grey hub rim
//   colour sensor   in front on a grey beam, its red light on the line
//   ball caster     steel ball at the back
// The black line comes up from the bottom of the mat, straight under the
// robot, and from the sensor bends in a wide curve to the right and down.
function robotArt() {
  const px = [];
  const r = (x, y, w, h, c) => px.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  const OUT = '#26272D', DARK = '#474A52', GREY = '#7D818B', GREY_HI = '#A9ADB7', HOLE = '#53565E';
  const WHITE = '#F4F4F6', WHITE_SH = '#D9DBE1', SHADOW = '#C3C5CC';

  // ── mat ──
  r(0, 0, 68, 44, '#B3B5BD'); r(1, 1, 66, 42, '#DFE0E5');
  r(1, 1, 66, 1, '#EAEBEF');
  for (let g = 9; g < 68; g += 8) r(g, 2, 1, 41, '#D6D7DD');
  for (let g = 10; g < 44; g += 8) r(1, g, 66, 1, '#D6D7DD');

  // ── black line (3 px wide) ──
  const C = 26;
  const dot = (x, y) => r(Math.round(x) - 1, Math.round(y) - 1, 3, 3, '#1A1A1F');
  const cubic = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  for (let y = 42; y >= 6; y--) dot(C, y);                                                  // up under the robot
  for (let t = 0; t <= 1; t += 0.005) dot(cubic(t, C, C, 60, 60), cubic(t, 6, 3.6, 3.6, 23));   // the bend
  for (let y = 23; y <= 42; y++) dot(60, y);                                                // down the mat
  const line = px.length;                                   // everything after this is the robot (moved 1 px down)

  // ── shadows (offset 1 px to the lower right) ──
  r(7, 16, 7, 16, SHADOW); r(41, 16, 7, 16, SHADOW);        // wheels
  r(14, 13, 5, 21, SHADOW); r(36, 13, 5, 21, SHADOW);       // motors
  r(19, 12, 17, 24, SHADOW);                                // brick
  r(16, 10, 23, 2, SHADOW); r(24, 4, 7, 5, SHADOW);         // front beam, sensor
  r(25, 36, 5, 4, SHADOW);                                  // caster

  // ── wheels: rounded black tyres with tread, grey hub rim on the inner side ──
  const wheel = (x, hubX) => {
    r(x, 16, 7, 14, '#17171C'); r(x + 1, 15, 5, 16, '#17171C');
    for (let y = 16; y < 30; y += 2) r(x + 1, y, 5, 1, '#2D2D35');
    r(x + 1, 16, 1, 14, '#3C3C46');                         // light edge (top-left light)
    r(hubX, 18, 1, 10, '#6A6D76'); r(hubX, 18, 1, 1, '#9DA1AB');
  };
  wheel(6, 11); wheel(40, 41);

  // ── large motors: white, dark rear end, red axle hub ──
  const motor = (x) => {
    r(x, 12, 5, 21, OUT);
    r(x + 1, 13, 3, 19, WHITE); r(x + 3, 13, 1, 19, WHITE_SH); r(x + 1, 13, 3, 1, '#FFFFFF');
    r(x + 1, 28, 3, 4, DARK); r(x + 1, 28, 3, 1, '#5E616A');
    r(x + 1, 20, 3, 3, '#3A3C43'); r(x + 2, 21, 1, 1, '#E0442F');
  };
  motor(13); motor(35);
  r(12, 22, 1, 2, GREY); r(40, 22, 1, 2, GREY);             // axles into the wheels

  // ── front beam (liftarm with holes) + sensor beam ──
  r(15, 9, 23, 2, GREY); r(15, 9, 23, 1, GREY_HI);
  for (let x = 16; x < 38; x += 2) r(x, 10, 1, 1, HOLE);
  r(25, 7, 3, 2, GREY); r(25, 7, 1, 2, GREY_HI);

  // ── colour sensor: dark housing, white lens ring, red light ──
  px.push(`<rect x="${C - 2}" y="0.5" width="5" height="3" fill="#FF4A3D" fill-opacity="0.35"/>`);   // red glow on the line
  r(23, 3, 7, 5, OUT); r(24, 4, 5, 3, '#3B3D45');
  r(25, 4, 3, 3, '#D8DAE0'); r(26, 5, 1, 1, '#FF3B30'); r(25, 4, 1, 1, '#FFFFFF');

  // ── EV3 brick ──
  r(18, 11, 17, 24, OUT);                                   // outline
  r(19, 12, 15, 22, DARK);                                  // dark-grey sides
  [14, 18, 22, 26, 30].forEach((y) => { r(19, y, 1, 2, '#7C808A'); r(33, y, 1, 2, '#6A6E78'); });   // side port slots
  r(21, 12, 11, 22, WHITE); r(31, 12, 1, 22, WHITE_SH); r(21, 12, 11, 1, '#FFFFFF');   // white face
  r(21, 12, 11, 2, DARK); [22, 25, 28].forEach((x) => r(x, 13, 2, 1, '#9DA1AB'));       // input ports 1–4 end
  // LCD screen
  r(22, 15, 9, 7, '#2C2E34'); r(23, 16, 7, 5, '#B9C4A4'); r(23, 16, 7, 1, '#A6B291');
  r(24, 17, 3, 1, '#56624C'); r(28, 17, 1, 1, '#56624C'); r(24, 19, 5, 1, '#56624C');
  // back button
  r(22, 22, 2, 1, '#5C5F68');
  // button cross with the green status light around it
  r(24, 23, 5, 8, '#3FCB5B'); r(22, 25, 9, 4, '#3FCB5B');
  r(25, 24, 3, 6, '#43464E'); r(23, 26, 7, 2, '#43464E');
  r(25, 26, 3, 2, '#8E929C'); r(25, 26, 1, 1, '#B9BDC6');
  // output ports A–D at the back end
  r(21, 32, 11, 2, DARK); [22, 25, 28].forEach((x) => r(x, 32, 2, 1, '#9DA1AB'));

  // ── rear beam + steel ball caster ──
  r(21, 35, 11, 1, GREY); r(21, 35, 11, 1, GREY_HI);
  r(24, 35, 5, 4, OUT); r(25, 36, 3, 3, '#C9CCD3'); r(25, 36, 1, 1, '#FFFFFF'); r(27, 38, 1, 1, '#8E929C');

  const robot = px.splice(line);
  return `<svg class="rp-robot-art" viewBox="0 0 68 44" width="136" height="88" role="img" aria-label="Pixel-art LEGO MINDSTORMS EV3 line-following robot seen from above: white EV3 brick with screen and buttons, two motors, two black wheels, a colour sensor and a ball caster, on a curved black line on a light-grey mat">`
    + `<g shape-rendering="crispEdges">${px.join('')}<g transform="translate(0 1)">${robot.join('')}</g></g></svg>`;
}

// Small gold line icons for the Project Two / Three cards
const STAT_ICON = {
  team: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-4 2.7-6 6-6s6 2 6 6M10 20c0-4 2.7-6 6-6s6 2 6 6"/>',
  pin: '<path d="M12 22s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12Z"/><circle cx="12" cy="10" r="2.5"/>',
  code: '<rect x="2.5" y="3.5" width="19" height="13" rx="1.5"/><path d="M9 21h6M12 16.5V21M10 8l-2.5 2 2.5 2M14 8l2.5 2-2.5 2"/>',
  heart: '<path d="M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20Z"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0"/><path d="M9 9.5v.5M15 9.5v.5"/>',
  code2: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>',
  oval: '<rect x="2.5" y="6" width="19" height="12" rx="6"/><rect x="7" y="10" width="10" height="4" rx="2"/>',
  scurve: '<path d="M3 19.5c4 0 5-3 4.5-5.5S9 9 12 9s4.5-2.5 4-4.5 1-2.5 4.5-2.5"/><circle cx="3" cy="19.5" r="1.3"/><circle cx="20.5" cy="2.5" r="1.3"/>',
  team3: '<circle cx="5" cy="9" r="2.3"/><circle cx="12" cy="7" r="2.8"/><circle cx="19" cy="9" r="2.3"/><path d="M1 19c0-3 1.8-5 4-5M23 19c0-3-1.8-5-4-5M6.5 20c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
};
const statIcon = (k, size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="#FFD76A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${STAT_ICON[k]}</svg>`;
const PIN_ICON = '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M12 23s-8-7.5-8-13a8 8 0 0 1 16 0c0 5.5-8 13-8 13Z" fill="#E0342B" stroke="#FFF4DA" stroke-width="1.6"/><circle cx="12" cy="10" r="3" fill="#FFF4DA"/></svg>';

const PLAY_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill="rgba(255,215,106,0.18)" stroke="#FFD76A" stroke-width="1.3"/><path d="M6.4 4.8L11.2 8L6.4 11.2Z" fill="#FFF4DA"/></svg>';

// ── Achievement card art (drawn in code) ──
// Gold four-point star that sits on top of the certificate frame
const STAR4 = '<svg class="rp-star4" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" fill="#FFD76A" stroke="#B8862B" stroke-width="1"/><path d="M12 4L13.3 10.7L20 12L13.3 13.3L12 20Z" fill="#FFF4C2" opacity="0.7"/></svg>';

// Magnifier shown on the certificate (it can be opened and zoomed)
const ZOOM_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="#FFF4DA" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg>';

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
          <span class="rp-foot-extra"></span>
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
    // The certificate in the Achievement card opens the zoom viewer
    this.el.body.addEventListener('click', (e) => {
      const btn = e.target.closest('.rp-cert-btn');
      if (btn) this.zoom.open(btn.dataset.src, btn.dataset.alt);
    });
    this.zoom = new ZoomViewer();
    // Enter or Esc closes it (a key still held from before doesn't count)
    this.onKey = (e) => {
      if (this.zoom.isOpen) return;          // the zoom viewer handles its own keys
      if (!this.isOpen || e.repeat) return;
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();          // no extra click on the focused button
        this.close();
      }
    };
    window.addEventListener('keydown', this.onKey);
  }

  /** The full panel and the zoom viewer pause the game; the small node card doesn't. */
  get blocksGame() {
    return (this.isOpen && !this.compact) || this.zoom.isOpen;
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
    const watch = this.footerWatch(show);
    this.root.querySelector('.rp-foot-extra').innerHTML = watch;
    this.root.classList.toggle('rp-foot-has-watch', !!watch);
    this.el.cont.textContent = 'Continue ✦';
    this.open();
  }

  showAll() {
    this.setCompact(false);
    this.setTwilight(false);
    this.setSkillsLook(false);
    this.root.classList.remove('rp-edu');
    this.root.classList.remove('rp-showcase', 'rp-projects', 'rp-foot-has-watch');
    this.root.querySelector('.rp-foot-extra').innerHTML = '';   // no card video button in the full resume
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
      ? 'Move to another node to close'          // node cards close when she walks on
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

  // Project One card: title + team badge, the three gates as tiles in one
  // row (icon, name, status), then the video button across the
  // full width. Project Two (kind 'event') has its own layout.
  renderShowcase(item) {
    const sc = item.showcase;
    if (sc.kind === 'event') return this.renderEvent(item);
    if (sc.kind === 'robot') return this.renderRobot(item);
    if (sc.kind === 'award') return this.renderAward(item);
    const gates = (sc.gates || []).map((g) => `<li class="rp-gate">
          <span class="rp-gate-icon">${gateIcon(g.gate)}</span>
          <span class="rp-gate-text"><b>${escapeHtml(g.name)}</b><small>${escapeHtml(g.status || '')}</small></span>
        </li>`).join('');
    const label = (item.link?.label || 'Watch the video').replace(/^▶\s*/, '');
    return `<div class="rp-show">
        <div class="rp-show-head">
          <h3 class="rp-item-title rp-show-title">${escapeHtml(item.title)}</h3>
          ${sc.team ? `<span class="rp-team">${escapeHtml(sc.team)}</span>` : ''}
        </div>
        <ul class="rp-gates">${gates}</ul>
        ${item.link ? `<a class="rp-link rp-watch" href="${safeUrl(item.link.url)}" target="_blank" rel="noopener">${PLAY_ICON}<span>${escapeHtml(label)}</span></a>` : ''}
      </div>`;
  }

  // Project Three card: title; left: the robot on its track mat, then a team
  // icon + "Team Project" badge; right: three status cards. The video button
  // goes in the footer, next to the close hint.
  renderRobot(item) {
    const sc = item.showcase;
    const cards = (sc.checks || []).map((c) => `<li class="rp-stat rp-status">
          <span class="rp-stat-icon">${statIcon(c.icon)}</span>
          <span class="rp-status-text"><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.status || '')}</small></span>
        </li>`).join('');
    return `<div class="rp-show rp-robot">
        <h3 class="rp-item-title rp-show-title">${escapeHtml(item.title)}</h3>
        <div class="rp-event-grid">
          <div class="rp-event-left">
            <div class="rp-school">${robotArt()}</div>
            ${sc.team ? `<p class="rp-robot-team">${statIcon('team3', 22)}<span class="rp-team">${escapeHtml(sc.team)}</span></p>` : ''}
          </div>
          <ul class="rp-stats rp-status-list">${cards}</ul>
        </div>
      </div>`;
  }

  // Achievement card: left, the real YONCA certificate photo under a gold
  // four-point star (click it to open the zoom viewer); right, three badge labels
  renderAward(item) {
    const sc = item.showcase;
    const badges = (sc.badges || []).map((b) => `<li class="rp-stat rp-badge">
          <span class="rp-stat-text">${escapeHtml(b.label)}</span>
        </li>`).join('');
    return `<div class="rp-show rp-award">
        <div class="rp-event-grid">
          <div class="rp-event-left">
            ${item.image ? `<div class="rp-cert">${STAR4}<button type="button" class="rp-cert-btn" data-src="${safeUrl(item.image.src)}" data-alt="${escapeHtml(item.image.alt || '')}" aria-label="Open the certificate and zoom in"><img class="rp-cert-img" src="${safeUrl(item.image.src)}" alt="${escapeHtml(item.image.alt || '')}" /><span class="rp-cert-zoom" aria-hidden="true">${ZOOM_ICON}</span></button></div>` : ''}
          </div>
          <ul class="rp-stats rp-badge-list">${badges}</ul>
        </div>
      </div>`;
  }

  // The video button in the footer (Project Three card), or nothing
  footerWatch(item) {
    if (!item?.showcase || item.showcase.kind !== 'robot' || !item.link) return '';
    const label = (item.link.label || 'Watch the video').replace(/^▶\s*/, '');
    return `<a class="rp-link rp-watch rp-foot-watch" href="${safeUrl(item.link.url)}" target="_blank" rel="noopener">${PLAY_ICON}<span>${escapeHtml(label)}</span></a>`;
  }

  // Project Two card: title; left: the school picture with a map
  // pin, the video button; right: EVENT STATS rows and a short subtitle
  renderEvent(item) {
    const sc = item.showcase;
    const stats = (sc.stats || []).map((st) => {
      const icons = (Array.isArray(st.icon) ? st.icon : [st.icon]);
      return `<li class="rp-stat">
          <span class="rp-stat-icon${icons.length > 1 ? ' rp-stat-multi' : ''}">${icons.map((k) => statIcon(k, icons.length > 1 ? 13 : 20)).join('')}</span>
          <span class="rp-stat-text">${escapeHtml(st.text)}</span>
        </li>`;
    }).join('');
    const label = (item.link?.label || 'Watch the video').replace(/^▶\s*/, '');
    return `<div class="rp-show rp-event">
        <h3 class="rp-item-title rp-show-title">${escapeHtml(item.title)}</h3>
        <div class="rp-event-grid">
          <div class="rp-event-left">
            <div class="rp-school">${schoolArt()}${sc.pin ? `<span class="rp-pin">${PIN_ICON}${escapeHtml(sc.pin)}</span>` : ''}</div>
            ${item.link ? `<a class="rp-link rp-watch" href="${safeUrl(item.link.url)}" target="_blank" rel="noopener">${PLAY_ICON}<span>${escapeHtml(label)}</span></a>` : ''}
          </div>
          <div class="rp-event-right">
            <p class="rp-stats-title">${escapeHtml(sc.statsTitle || 'Event Stats')}</p>
            <ul class="rp-stats">${stats}</ul>
            ${sc.subtitle ? `<p class="rp-stats-sub">${escapeHtml(sc.subtitle)}</p>` : ''}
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
    this.zoom.close();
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
    this.zoom.destroy();
    this.root.remove();
  }
}

/**
 * Full-screen picture viewer with zoom (used for the YONCA certificate).
 *   zoom in / out: + − buttons, mouse wheel, pinch, + / − keys, double-click
 *   move around:   drag (mouse or finger) or the arrow keys when zoomed in
 *   reset:         the 1:1 button or 0       close: ✕, Esc, Enter, the dark backdrop
 * While it's open the game waits (see InfoPanel.blocksGame).
 */
class ZoomViewer {
  constructor() {
    this.isOpen = false;
    this.min = 1;
    this.max = 5;
    this.root = document.createElement('div');
    this.root.className = 'rp-zv';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="rp-zv-stage"><img class="rp-zv-img" alt="" draggable="false" /></div>
      <button type="button" class="rp-zv-close" aria-label="Close">✕</button>
      <div class="rp-zv-bar" role="toolbar" aria-label="Zoom">
        <button type="button" data-zv="out" aria-label="Zoom out">−</button>
        <span class="rp-zv-pct">100%</span>
        <button type="button" data-zv="in" aria-label="Zoom in">+</button>
        <button type="button" data-zv="reset" class="rp-zv-reset" aria-label="Reset zoom">1:1</button>
      </div>
      <p class="rp-zv-hint">Scroll, pinch or use + − to zoom · drag to move · Esc to close</p>`;
    document.body.appendChild(this.root);
    this.stage = this.root.querySelector('.rp-zv-stage');
    this.img = this.root.querySelector('.rp-zv-img');
    this.pct = this.root.querySelector('.rp-zv-pct');
    this.pointers = new Map();

    this.root.querySelector('.rp-zv-close').addEventListener('click', () => this.close());
    this.root.querySelector('.rp-zv-bar').addEventListener('click', (e) => {
      const k = e.target.closest('[data-zv]')?.dataset.zv;
      if (k === 'in') this.zoomBy(1.4);
      else if (k === 'out') this.zoomBy(1 / 1.4);
      else if (k === 'reset') this.reset();
    });
    // the dark area around the picture closes it (only a click, not the end of a drag)
    this.stage.addEventListener('click', (e) => { if (e.target === this.stage && !this.dragged) this.close(); });
    this.stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoomBy(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    }, { passive: false });
    this.img.addEventListener('dblclick', (e) => {
      if (this.s > 1.05) this.reset(); else this.zoomTo(2.5, e.clientX, e.clientY);
    });
    this.stage.addEventListener('pointerdown', (e) => this.onDown(e));
    this.stage.addEventListener('pointermove', (e) => this.onMove(e));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => this.stage.addEventListener(t, (e) => this.onUp(e)));
    this.onKey = (e) => {
      if (!this.isOpen) return;
      const step = 60;
      const act = {
        Escape: () => this.close(), Enter: () => this.close(),
        '+': () => this.zoomBy(1.4), '=': () => this.zoomBy(1.4), '-': () => this.zoomBy(1 / 1.4), '0': () => this.reset(),
        ArrowLeft: () => this.pan(step, 0), ArrowRight: () => this.pan(-step, 0), ArrowUp: () => this.pan(0, step), ArrowDown: () => this.pan(0, -step),
      }[e.key];
      if (act) { e.preventDefault(); e.stopPropagation(); if (!e.repeat || e.key.startsWith('Arrow')) act(); }
    };
    window.addEventListener('keydown', this.onKey, true);   // before the game and the card see the key
  }

  open(src, alt = '') {
    this.img.src = src;
    this.img.alt = alt;
    this.isOpen = true;
    this.root.hidden = false;
    this.reset();
    requestAnimationFrame(() => this.root.classList.add('rp-zv-visible'));
    this.root.querySelector('.rp-zv-close').focus({ preventScroll: true });
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.pointers.clear();
    this.root.classList.remove('rp-zv-visible');
    setTimeout(() => { if (!this.isOpen) this.root.hidden = true; }, 200);
    document.activeElement?.blur?.();
  }

  reset() { this.s = 1; this.tx = 0; this.ty = 0; this.apply(); }

  // zoom so the point under (cx, cy) stays where it is
  zoomTo(s, cx, cy) {
    const ns = Math.min(this.max, Math.max(this.min, s));
    const r = this.stage.getBoundingClientRect();
    const px = (cx ?? r.left + r.width / 2) - (r.left + r.width / 2);
    const py = (cy ?? r.top + r.height / 2) - (r.top + r.height / 2);
    const k = ns / this.s;
    this.tx = px - (px - this.tx) * k;
    this.ty = py - (py - this.ty) * k;
    this.s = ns;
    this.apply();
  }

  zoomBy(f, cx, cy) { this.zoomTo(this.s * f, cx, cy); }

  pan(dx, dy) { this.tx += dx; this.ty += dy; this.apply(); }

  // keep the picture on screen: when zoomed in its edges can't be pulled past the middle
  clamp() {
    const w = this.img.offsetWidth * this.s, h = this.img.offsetHeight * this.s;
    const mx = Math.max(0, (w - this.img.offsetWidth) / 2 + this.img.offsetWidth * 0.15);
    const my = Math.max(0, (h - this.img.offsetHeight) / 2 + this.img.offsetHeight * 0.15);
    this.tx = this.s <= 1 ? 0 : Math.min(mx, Math.max(-mx, this.tx));
    this.ty = this.s <= 1 ? 0 : Math.min(my, Math.max(-my, this.ty));
  }

  apply() {
    this.clamp();
    this.img.style.transform = `translate(${this.tx}px, ${this.ty}px) scale(${this.s})`;
    this.pct.textContent = `${Math.round(this.s * 100)}%`;
    this.root.classList.toggle('rp-zv-zoomed', this.s > 1.01);
  }

  onDown(e) {
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.dragged = false;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: this.s };
    }
    if (e.target === this.img) this.stage.setPointerCapture?.(e.pointerId);
  }

  onMove(e) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (this.pointers.size === 2 && this.pinch) {
      const [a, b] = [...this.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      this.zoomTo(this.pinch.s * (d / this.pinch.d), (a.x + b.x) / 2, (a.y + b.y) / 2);
      this.dragged = true;
    } else if (this.s > 1) {
      if (Math.abs(dx) + Math.abs(dy) > 0) this.dragged = true;
      this.pan(dx, dy);
    }
  }

  onUp(e) {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinch = null;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKey, true);
    this.root.remove();
  }
}
