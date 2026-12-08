/**
 * Full-screen picture viewer with zoom (used for the YONCA certificate).
 *   zoom in / out: + − buttons, mouse wheel, pinch, + / − keys, double-click
 *   move around:   drag (mouse or finger) or the arrow keys when zoomed in
 *   reset:         the 1:1 button or 0       close: ✕, Esc, Enter, the dark backdrop
 * While it's open the game waits (see InfoPanel.blocksGame).
 */
export class ZoomViewer {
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
