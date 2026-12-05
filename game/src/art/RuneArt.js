import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT, VIEW_ZOOM } from '../utils/constants.js';

/**
 * Rune art: the twilight "rune" look, drawn entirely in code (canvas 2D, no
 * image files). Two layers:
 *
 *   Painters (plain canvas, no Phaser — reusable in any <canvas>):
 *     paintGiantMushroom(ctx, opts)     soft glowing mushroom silhouette
 *
 *   Phaser components (turn the painters into game objects):
 *     drawBackground(scene)             mist, twinkling gold stars, giant mushrooms
 *
 * Everything is seeded, so it looks the same every load.
 * Art is drawn at VIEW_ZOOM resolution and shown at 1 / VIEW_ZOOM (crisp).
 */

export const RUNE_PALETTE = {
  sky: ['#231347', '#4a2778'],
  star: '#f5c451',
  rock: ['#28183d', '#3a2554', '#4b2f6c', '#5b3c7a', '#7d55ad'],   // dark → light facets (slate → amethyst)
  rune: ['#e898c8', '#f5c451'],
  grass: { dark: '#2f6e3b', mid: '#4b9448', light: '#6fb95f', top: '#5aa552' },
  flowers: ['#8c4fd1', '#4d79d8', '#f0b843'],
  rope: { base: '#b8925a', twist: '#7a5b32', light: '#d9b57c' },
  plank: ['#9c7144', '#8a6239', '#75512d'],
  stone: { base: '#342254', bevel: '#4e3678', gold: ['#b88b35', '#f2c968'], star: '#ffd56b', text: '#ffe38f' },
  pebble: ['#5e5078', '#4a3d63', '#8a7aa8'],
};

// ── Small helpers ──────────────────────────────────────────────────────────

/** Seeded random numbers in [0, 1) (mulberry32); seed may be a string. */
export function seededRandom(seed) {
  let a = 0;
  const s = String(seed);
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 2654435761) >>> 0;
  a = (a ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Island ─────────────────────────────────────────────────────────────────

// ── Suspension bridge ──────────────────────────────────────────────────────

// ── Runic stone plaque ─────────────────────────────────────────────────────

// ── Background pieces ──────────────────────────────────────────────────────

/** A big, soft, glowing mushroom silhouette (blurred). */
export function paintGiantMushroom(ctx, { x, baseY, h, capW, blur = 5, seed = 1 }) {
  const R = seededRandom(`shroom-${seed}`);
  const capH = capW * 0.42, capY = baseY - h;
  const lean = (R() - 0.5) * capW * 0.25;
  ctx.save();
  if ('filter' in ctx) ctx.filter = `blur(${blur}px)`;
  // stem
  ctx.beginPath();
  ctx.moveTo(x - capW * 0.09, baseY);
  ctx.bezierCurveTo(x - capW * 0.08, baseY - h * 0.5, x + lean - capW * 0.07, capY + capH * 0.6, x + lean - capW * 0.06, capY + capH * 0.4);
  ctx.lineTo(x + lean + capW * 0.06, capY + capH * 0.4);
  ctx.bezierCurveTo(x + lean + capW * 0.07, capY + capH * 0.6, x + capW * 0.08, baseY - h * 0.5, x + capW * 0.09, baseY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(92, 60, 150, 0.85)';
  ctx.fill();
  // glowing gills under the cap
  ctx.beginPath();
  ctx.ellipse(x + lean, capY + capH * 0.42, capW * 0.47, capH * 0.22, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 170, 230, 0.55)';
  ctx.fill();
  // cap
  ctx.beginPath();
  ctx.moveTo(x + lean - capW / 2, capY + capH * 0.42);
  ctx.bezierCurveTo(x + lean - capW * 0.5, capY - capH * 0.35, x + lean + capW * 0.5, capY - capH * 0.35, x + lean + capW / 2, capY + capH * 0.42);
  ctx.quadraticCurveTo(x + lean, capY + capH * 0.25, x + lean - capW / 2, capY + capH * 0.42);
  const g = ctx.createLinearGradient(0, capY - capH * 0.3, 0, capY + capH * 0.45);
  g.addColorStop(0, 'rgba(190, 130, 235, 0.9)');
  g.addColorStop(1, 'rgba(110, 66, 180, 0.9)');
  ctx.fillStyle = g;
  ctx.fill();
  // soft spots
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x + lean + (R() - 0.5) * capW * 0.7, capY + (R() - 0.2) * capH * 0.4, capW * (0.025 + R() * 0.03), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 225, 250, 0.55)';
    ctx.fill();
  }
  ctx.restore();
}

/** 4-point twinkle star with a soft glow (size × size). */
function paintGoldStar(ctx, size, color = RUNE_PALETTE.star) {
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, 'rgba(255, 230, 160, 0.9)');
  g.addColorStop(0.25, 'rgba(245, 196, 81, 0.35)');
  g.addColorStop(1, 'rgba(245, 196, 81, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.beginPath();
  const a = size * 0.46, b = size * 0.07;
  ctx.moveTo(c, c - a); ctx.quadraticCurveTo(c + b, c - b, c + a, c); ctx.quadraticCurveTo(c + b, c + b, c, c + a);
  ctx.quadraticCurveTo(c - b, c + b, c - a, c); ctx.quadraticCurveTo(c - b, c - b, c, c - a);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath(); ctx.arc(c, c, size * 0.06, 0, Math.PI * 2); ctx.fillStyle = '#fff8dc'; ctx.fill();
}

// ── Phaser components ──────────────────────────────────────────────────────

/** Makes (once) a canvas texture drawn at VIEW_ZOOM resolution. */
function canvasTexture(scene, key, w, h, paint, zoom = VIEW_ZOOM) {
  if (!scene.textures.exists(key)) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w * zoom));
    c.height = Math.max(1, Math.ceil(h * zoom));
    const ctx = c.getContext('2d');
    ctx.scale(zoom, zoom);
    paint(ctx);
    scene.textures.addCanvas(key, c);
  }
  return key;
}

/**
 * Twilight atmosphere behind the islands: soft giant glowing mushrooms far
 * back, twinkling gold stars and two bands of drifting purple mist.
 * Returns { update(scrollX, scrollY) } — call it every frame with the
 * background camera's scroll (like Scenery).
 */
export function drawBackground(scene) {
  const R = seededRandom('rune-background');
  // giant mushrooms: one tileable strip (no mushroom crosses the tile edges)
  const SW = 1600, SH = 560;
  canvasTexture(scene, 'rune_giant_shrooms', SW, SH, (ctx) => {
    paintGiantMushroom(ctx, { x: 360, baseY: SH, h: 470, capW: 330, blur: 6, seed: 1 });
    paintGiantMushroom(ctx, { x: 1060, baseY: SH, h: 360, capW: 250, blur: 6, seed: 2 });
    paintGiantMushroom(ctx, { x: 1420, baseY: SH, h: 250, capW: 170, blur: 5, seed: 3 });
  }, 1);
  // mist: soft overlapping blobs that tile horizontally
  const MW = 1024, MH = 240;
  canvasTexture(scene, 'rune_mist', MW, MH, (ctx) => {
    for (let i = 0; i < 22; i++) {
      const x = R() * MW, y = MH * (0.35 + R() * 0.35), r = 60 + R() * 90;
      [x - MW, x, x + MW].forEach((xx) => {
        const g = ctx.createRadialGradient(xx, y, 0, xx, y, r);
        g.addColorStop(0, 'rgba(200, 150, 255, 0.16)');
        g.addColorStop(1, 'rgba(200, 150, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(xx, y, r * 1.8, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      });
    }
  }, 1);
  canvasTexture(scene, 'rune_gold_star', 32, 32, (ctx) => paintGoldStar(ctx, 32), 1);

  const layers = [
    { key: 'rune_giant_shrooms', depth: -24, fx: 0.05, fy: 0.035, y0: 70, alpha: 0.5, drift: 0 },
    { key: 'rune_mist', depth: -18.5, fx: 0.25, fy: 0.15, y0: 400, alpha: 0.9, drift: 6 },
    { key: 'rune_mist', depth: -15, fx: 0.45, fy: 0.22, y0: 520, alpha: 0.55, drift: -9 },
  ].map((l) => {
    const h = scene.textures.get(l.key).getSourceImage().height;
    l.sprite = scene.add.tileSprite(0, l.y0, GAME_WIDTH, h, l.key).setOrigin(0, 0)
      .setScrollFactor(0).setDepth(l.depth).setAlpha(l.alpha);
    if (l.key === 'rune_mist') l.sprite.setBlendMode(Phaser.BlendModes.ADD);
    return l;
  });

  // twinkling gold stars in the far sky (parallax like the other star layers)
  const f = 0.1;
  const spanW = 2600 + (WORLD_WIDTH - 2600) * f, spanH = 1300 + (WORLD_HEIGHT - 1300) * f;
  const n = Math.round(60 * (WORLD_WIDTH / 2900));
  for (let i = 0; i < n; i++) {
    const s = scene.add.image(R() * spanW, R() * spanH * 0.75, 'rune_gold_star')
      .setScrollFactor(f).setDepth(-24.5).setScale(0.22 + R() * 0.38).setAlpha(0.2)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: s, alpha: { from: 0.15, to: 0.95 }, duration: 900 + R() * 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: R() * 2500 });
  }

  let viewW = 0;
  let t0 = scene.time.now;
  return {
    layers,
    update(scrollX, scrollY) {
      const cam = scene.bgCam || scene.cameras.main;
      if (cam.width !== viewW) { viewW = cam.width; layers.forEach((l) => l.sprite.setSize(viewW, l.sprite.height)); }
      const below = cam.height - GAME_HEIGHT;
      const climbed = WORLD_HEIGHT - cam.height - scrollY;
      const secs = (scene.time.now - t0) / 1000;
      layers.forEach((l) => {
        l.sprite.tilePositionX = scrollX * l.fx + secs * l.drift;
        l.sprite.y = below + l.y0 + climbed * l.fy;
      });
    },
  };
}

