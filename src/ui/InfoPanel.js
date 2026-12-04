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
    this.el.body.innerHTML = chart ? this.renderSkillChart(section)
      : (edu ? this.renderEducation(section) : '') + this.renderItems(items);
    this.el.cont.textContent = 'Continue ✦';
    this.open();
  }

  showAll() {
    this.setCompact(false);
    this.setTwilight(false);
    this.setSkillsLook(false);
    this.root.classList.remove('rp-edu');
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
    // Gold pixel checkmark on a 9×9 grid (2px cells): a 2-cell-thick stroke,
    // light gold on top, deeper gold below, wrapped in a dark outline
    const checkIcon = () => {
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
    };
    const CHECK = checkIcon();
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
