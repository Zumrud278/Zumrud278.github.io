import Phaser from 'phaser';
import { FONT_FAMILY, ISLANDS, DESTINATION } from '../utils/constants.js';

const CONTROLS_TEXT = '←  →  or  A  D   Move        ↑  /  W  /  Space   Jump';
const TOUCH_CONTROLS_TEXT = 'Swipe  ← →  to move    ·    ↑  to jump';

// Top banner while the camera shows where the balloon ride up has to land
const LANDING_PREVIEW_TEXT = '✦  Fly up with ↑ or W, then land here with ↓ or S!  ✦';
const TOUCH_LANDING_PREVIEW_TEXT = '✦  Fly up with ↑, then land here with ↓!  ✦';

const MARGIN = 20;

// Top-left HUD (level card + star counter): crisp pixel-art panels drawn
// 1:1 on canvases with NEAREST filtering — dark translucent twilight glass,
// thin gold + lavender borders, a few tiny stars and a small crescent moon
// Heights are fixed; each pill's length follows its words (+ room for the ornaments)
const CARD_H = 50, CARD_ORN = 66;    // level card
const BADGE_H = 32, BADGE_ORN = 34;  // star counter

// Pixel patterns (# = colour A, + = colour B)
const SPARK5 = ['..#..', '..#..', '##+##', '..#..', '..#..'];              // 4-point sparkle
const SPARK3 = ['.#.', '#+#', '.#.'];
const MOON4 = ['.##', '#+.', '#+.', '.##'];                                      // small crescent
const MOON9 = ['...###.', '..##+..', '.##+...', '.#+....', '.#+....', '.#+....', '.##+...', '..##+..', '...###.'];   // bigger crescent
const SPARK7 = ['...#...', '...#...', '..#+#..', '##+++##', '..#+#..', '...#...', '...#...'];          // ✦

/**
 * A celestial HUD panel, drawn pixel by pixel (shown 1:1, NEAREST → crisp):
 * an oval capsule (pill) with a rich indigo-plum fill, a strong 2px warm-gold
 * outer border and a subtle cream inner border, and celestial ornaments —
 * kept to the right-hand side so they never touch the text.
 */
function celestialPanel(scene, key, W, H, { ornaments = 'card', gold = '#e9b84a', goldLit = '#ffd97a', cream = 'rgba(255, 238, 200, 0.5)' } = {}) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, W, H);
  const ctx = tex.getContext();
  const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const pat = (rows, x, y, a, b = a) => rows.forEach((row, yy) => [...row].forEach((ch, xx) => {
    if (ch === '#') orect(x + xx, y + yy, 1, 1, a);
    else if (ch === '+') orect(x + xx, y + yy, 1, 1, b);
  }));

  // Capsule (pill) shape: every pixel is placed by its distance to the
  // pill's edge — gold ring outside, a dark gap, a cream ring inside, and the
  // midnight-purple gradient filling the rest. Hard edges (no blur) keep it pixel art.
  const R = H / 2;
  const edge = (px, py) => Math.hypot(px - Math.min(Math.max(px, R), W - R), py - R) - R;   // < 0 inside
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = edge(x + 0.5, y + 0.5);
      if (d > 0) continue;
      if (d > -2.2) { rect(x, y, 1, 1, y < H * 0.45 ? goldLit : gold); continue; }   // strong warm-gold outer border (lit on top)
      if (d > -4.1 && d <= -3.1) { rect(x, y, 1, 1, cream); continue; }              // subtle cream inner border
      const t = y / H;                                                                 // rich indigo → plum
      const r = Math.round(0x1f + (0x30 - 0x1f) * t), g = Math.round(0x14 + (0x19 - 0x14) * t), bl = Math.round(0x42 + (0x4a - 0x42) * t);
      rect(x, y, 1, 1, `rgba(${r}, ${g}, ${bl}, 0.95)`);
    }
  }
  // ornaments may only draw inside the inner border (nothing pokes out of the rounded ends)
  const orect = (x, y, w, h, col) => {
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const px = Math.round(x) + xx, py = Math.round(y) + yy;
      if (edge(px + 0.5, py + 0.5) < -5) rect(px, py, 1, 1, col);
    }
  };

  const GOLD = '#ffd76a', CREAM = '#fff4d6', SOFT = 'rgba(255, 236, 190, 0.8)';
  const dots = (list) => list.forEach(([x, y, c, n = 1]) => orect(x, y, n, n, c));
  if (ornaments === 'card') {
    const R = W - CARD_ORN + 4;  // celestial cluster lives in x ≥ R (the text ends before it)
    // delicate curved arcs: an orbit (solid on top, dotted below) and a smaller inner arc
    const cx = W - 30, cy = H / 2 + 2;
    for (let a = 0; a < Math.PI * 2; a += 0.06) {
      const x = cx + Math.cos(a) * 20, y = cy + Math.sin(a) * 8;
      if (a > Math.PI) orect(x, y, 1, 1, 'rgba(255, 222, 140, 0.95)');                       // upper arc
      else if (Math.floor(a / 0.06) % 3 !== 2) orect(x, y, 1, 1, 'rgba(244, 230, 192, 0.6)');  // dotted lower arc
    }
    for (let a = Math.PI * 1.1; a < Math.PI * 1.9; a += 0.08) orect(cx + Math.cos(a) * 11, cy - 1 + Math.sin(a) * 4, 1, 1, 'rgba(255, 240, 200, 0.7)');
    orect(cx - 1, cy - 1, 3, 3, '#f0c45a'); orect(cx - 1, cy - 1, 1, 1, '#fff6cc');   // a little planet
    orect(cx + 18, cy + 1, 2, 2, GOLD);                                              // a moonlet on the orbit
    // crescent moons
    pat(MOON9, W - 27, 6, '#fff0c0', 'rgba(255, 226, 150, 0.55)');
    pat(MOON4, R + 3, H - 14, '#ffe39a', 'rgba(255, 228, 150, 0.5)');
    // ✦ sparkles
    pat(SPARK7, W - 52, 5, GOLD, '#ffffff');
    pat(SPARK5, W - 17, H - 18, CREAM, '#ffffff');
    pat(SPARK3, R, 9, GOLD, '#ffffff');
    // tiny dots
    dots([[R + 12, 7, CREAM], [W - 37, 12, GOLD, 2], [W - 58, H - 10, CREAM], [W - 9, H / 2 + 2, GOLD], [W - 40, H - 10, GOLD, 2], [R + 18, 14, SOFT], [W - 24, H - 9, CREAM]]);
  } else {
    // counter badge: two small crisp sparkles on its right end
    pat(SPARK5, W - 17, 5, GOLD, '#ffffff');
    pat(SPARK3, W - 28, H - 11, CREAM, '#ffffff');
    dots([[W - 9, H - 11, GOLD], [W - 32, 8, SOFT]]);
  }
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

// A tiny twinkling sparkle sprite (5×5 pixel art)
function twinkleTexture(scene, key = 'hud_twinkle') {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, 5, 5);
  const ctx = tex.getContext();
  SPARK5.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    ctx.fillStyle = ch === '+' ? '#ffffff' : '#ffe9a6';
    ctx.fillRect(x, y, 1, 1);
  }));
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

function softGlow(scene, key, W, H, color, blur) {
  if (scene.textures.exists(key)) return;
  const pad = blur * 2;
  const tex = scene.textures.createCanvas(key, W + pad * 2, H + pad * 2);
  const ctx = tex.getContext();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const r = H / 2;                       // capsule outline
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + W - r, pad);
  ctx.arc(pad + W - r, pad + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(pad + r, pad + H);
  ctx.arc(pad + r, pad + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
  ctx.stroke();
  tex.refresh();
}

function starGlow(scene, key = 'hud_star_glow') {
  if (scene.textures.exists(key)) return;
  const S = 48;
  const tex = scene.textures.createCanvas(key, S, S);
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255, 220, 120, 0.85)');
  g.addColorStop(0.45, 'rgba(255, 200, 80, 0.3)');
  g.addColorStop(1, 'rgba(255, 190, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  tex.refresh();
}

/**
 * Screen-fixed overlay:
 *  - level card + star counter (upper-left)
 *  - controls hint (bottom): keyboard keys, or the on-screen buttons on touch screens
 */
export class HUD {
  constructor(scene, { touch = false } = {}) {
    this.scene = scene;
    this.controlsText = touch ? TOUCH_CONTROLS_TEXT : CONTROLS_TEXT;
    this.landingPreviewText = touch ? TOUCH_LANDING_PREVIEW_TEXT : LANDING_PREVIEW_TEXT;
    const { width, height } = scene.scale.gameSize;
    this.viewWidth = width;

    this.createLevelIndicator();
    this.createStarCounter();
    this.createInstructions(width, height);
    this.createGuide();
    this.createBanner();
    this.layout(width, height);
  }

  // Keep the right / bottom anchored elements in place at any view size
  layout(width, height) {
    this.viewWidth = width;
    this.instructions.setPosition(width / 2, height - MARGIN - 4);
    this.drawInstructionsBg();
    // Top centre; on narrow screens below the badges so nothing overlaps
    this.guide.setPosition(width / 2, width < 820 ? MARGIN + 128 : MARGIN + 24);
    // The landing preview banner sits in the same spot (the guide is hidden meanwhile)
    this.banner.setPosition(width / 2, this.guide.y);
    if (this.banner.visible) this.drawBanner();
  }

  // ── Top centre, during the balloon landing preview ──
  createBanner() {
    this.bannerText = this.scene.add.text(0, 1, '', {
      fontFamily: FONT_FAMILY,
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#FFE37A',
      align: 'center',
    }).setOrigin(0.5);
    this.bannerBg = this.scene.add.graphics();
    this.bannerGlow = this.scene.add.graphics();
    this.banner = this.scene.add.container(0, 0, [this.bannerGlow, this.bannerBg, this.bannerText])
      .setDepth(152).setAlpha(0).setVisible(false);
    this.scene.tweens.add({ targets: this.bannerGlow, alpha: { from: 0.35, to: 1 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Pill sized to the text (wraps onto two lines if the screen is narrow)
  drawBanner() {
    this.bannerText.setWordWrapWidth(Math.max(200, this.viewWidth - 80));
    const w = this.bannerText.width + 48;
    const h = this.bannerText.height + 20;
    const r = Math.min(h / 2, 22);
    this.bannerBg.clear();
    this.bannerBg.fillStyle(0x2D1B4E, 0.9);
    this.bannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    this.bannerBg.lineStyle(2, 0xFFD700, 1);
    this.bannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    this.bannerGlow.clear();
    this.bannerGlow.lineStyle(6, 0xFFD700, 0.25);
    this.bannerGlow.strokeRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, r + 3);
  }

  showBanner(message = this.landingPreviewText) {
    const b = this.banner;
    this.bannerText.setText(message);
    this.drawBanner();
    this.scene.tweens.killTweensOf(b);
    b.setVisible(true).setScale(0.6);
    this.scene.tweens.add({ targets: b, alpha: 1, duration: 250 });
    this.scene.tweens.add({ targets: b, scale: 1, duration: 420, ease: 'Back.easeOut' });
  }

  hideBanner() {
    const b = this.banner;
    if (!b.visible) return;
    this.scene.tweens.killTweensOf(b);
    this.scene.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.setVisible(false) });
  }

  // ── Top centre: "Follow the stars ↑ / ↓" ──
  createGuide() {
    this.guideText = this.scene.add.text(0, 1, '', {
      fontFamily: FONT_FAMILY,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#FFE37A',
    }).setOrigin(0.5);
    this.guideBg = this.scene.add.graphics();
    this.guideGlow = this.scene.add.graphics();
    this.guide = this.scene.add.container(0, 0, [this.guideGlow, this.guideBg, this.guideText])
      .setDepth(150).setAlpha(0).setVisible(false);
    this.scene.tweens.add({ targets: this.guideGlow, alpha: { from: 0.35, to: 1 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** 'up' | 'down' | null */
  setGuide(mode) {
    const g = this.guide;
    this.scene.tweens.killTweensOf(g);
    if (!mode) {
      this.scene.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.setVisible(false) });
      return;
    }
    this.guideText.setText(mode === 'up'
      ? '✦  Follow the stars ↑  ·  land on ACHIEVEMENT  ✦'
      : '✦  Follow the stars ↓  ✦');
    const w = this.guideText.width + 44;
    const h = 40;
    this.guideBg.clear();
    this.guideBg.fillStyle(0x2D1B4E, 0.85);
    this.guideBg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    this.guideBg.lineStyle(2, 0xFFD700, 1);
    this.guideBg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    this.guideGlow.clear();
    this.guideGlow.lineStyle(6, 0xFFD700, 0.25);
    this.guideGlow.strokeRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, h / 2 + 3);
    g.setVisible(true);
    // pops in with a little bounce so it catches the eye
    g.setScale(0.6);
    this.scene.tweens.add({ targets: g, alpha: 1, duration: 250 });
    this.scene.tweens.add({ targets: g, scale: 1, duration: 420, ease: 'Back.easeOut' });
  }

  // ── Upper-left: level card ("Start / Begin the journey", then the current level) ──
  createLevelIndicator() {
    const scene = this.scene;
    starGlow(scene);
    twinkleTexture(scene);
    this.level = scene.add.container(MARGIN, MARGIN).setDepth(150);
    this.levelHome = MARGIN;

    this.levelGlow = scene.add.image(0, 0, '__DEFAULT').setAlpha(0);
    this.levelBg = scene.add.image(0, 0, '__DEFAULT').setOrigin(0, 0);
    const halo = scene.add.image(25, CARD_H / 2, 'hud_star_glow').setBlendMode(Phaser.BlendModes.ADD).setScale(1.0).setAlpha(0.7);
    const star = scene.add.image(25, CARD_H / 2, 'star').setScale(0.48);
    scene.tweens.add({ targets: halo, alpha: 1, scale: 1.1, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.levelText = scene.add.text(48, 7, '', {
      fontFamily: FONT_FAMILY, fontSize: '16px', fontStyle: 'bold', color: '#FFF1C9',   // bright cream-gold
      resolution: 2, shadow: { offsetX: 0, offsetY: 1, color: '#140a28', blur: 0, fill: true },
    });
    this.levelName = scene.add.text(48, 28, '', {
      fontFamily: FONT_FAMILY, fontSize: '12px', color: '#BEB3D6', resolution: 2,     // soft lavender-gray
    });
    // two sparkles on the right end gently twinkle
    this.levelTw = [0, 900].map((d) => {
      const t = scene.add.image(0, 0, 'hud_twinkle').setAlpha(0.2);
      scene.tweens.add({ targets: t, alpha: 1, duration: 700, delay: d, hold: 200, yoyo: true, repeat: -1, repeatDelay: 1400 });
      return t;
    });
    this.level.add([this.levelGlow, this.levelBg, ...this.levelTw, halo, star, this.levelText, this.levelName]);

    // Subtle hover glow + lift (the card is not a button — nothing else changes)
    this.level.setSize(100, CARD_H);
    this.level.setInteractive(new Phaser.Geom.Rectangle(50, CARD_H / 2, 100, CARD_H), Phaser.Geom.Rectangle.Contains);
    this.level.on('pointerover', () => {
      scene.tweens.add({ targets: this.level, y: this.levelHome - 2, duration: 140, ease: 'Sine.easeOut' });
      scene.tweens.add({ targets: this.levelGlow, alpha: 0.85, duration: 160 });
    });
    this.level.on('pointerout', () => {
      scene.tweens.add({ targets: this.level, y: this.levelHome, duration: 140, ease: 'Sine.easeOut' });
      scene.tweens.add({ targets: this.levelGlow, alpha: 0, duration: 200 });
    });
    this.setLevel(0);
  }

  // The card's length follows its words: text + padding + the ornament zone
  fitLevelCard() {
    const scene = this.scene;
    const textW = Math.max(this.levelText.width, this.levelName.width);
    const W = Math.ceil((48 + textW + 12 + CARD_ORN) / 2) * 2;
    const key = `hud_pill_card_v3_${W}`, glowKey = `hud_pill_card_glow_v3_${W}`;
    celestialPanel(scene, key, W, CARD_H, { ornaments: 'card' });
    softGlow(scene, glowKey, W, CARD_H, 'rgba(255, 215, 106, 0.9)', 10);
    this.levelBg.setTexture(key);
    this.levelGlow.setTexture(glowKey).setPosition(W / 2, CARD_H / 2);
    this.levelTw[0].setPosition(W - 49, CARD_H - 13);
    this.levelTw[1].setPosition(W - 15, CARD_H - 16);
    this.level.setSize(W, CARD_H);
    this.level.input.hitArea.setTo(W / 2, CARD_H / 2, W, CARD_H);
    this.levelW = W;
  }

  // 0 = START, 1–4 = resume levels, ISLANDS.length = rainbow island
  setLevel(index) {
    const levels = ISLANDS.length - 1;
    if (index === 0) {
      this.levelText.setText('Start');
      this.levelName.setText('Begin the journey');
    } else if (index >= ISLANDS.length) {
      this.levelText.setText(DESTINATION.hudName + ' ✦');
      this.levelName.setText('Journey complete!');
    } else {
      this.levelText.setText(`Level ${index} / ${levels}`);
      this.levelName.setText(ISLANDS[index].hudName);
    }
    this.fitLevelCard();

    this.scene.tweens.add({
      targets: this.level,
      scale: { from: 1.08, to: 1 },
      duration: 250,
      ease: 'Back.easeOut',
    });
  }

  // ── Directly under the level card, left-aligned: collected stars ──
  createStarCounter() {
    const scene = this.scene;
    starGlow(scene);
    twinkleTexture(scene);
    this.starBox = scene.add.container(MARGIN, MARGIN + CARD_H + 6).setDepth(150);
    this.starBg = scene.add.image(0, 0, '__DEFAULT').setOrigin(0, 0);
    const halo = scene.add.image(17, BADGE_H / 2, 'hud_star_glow').setBlendMode(Phaser.BlendModes.ADD).setScale(0.78).setAlpha(0.7);
    scene.tweens.add({ targets: halo, alpha: 1, duration: 1600, delay: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const icon = scene.add.image(17, BADGE_H / 2, 'star').setScale(0.38);
    // tabular (even-width, lining) digits so the count doesn't jiggle as it changes
    this.starText = scene.add.text(34, BADGE_H / 2 + 1, '', {
      fontFamily: 'Verdana, "Segoe UI", Arial, sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#FFE6A0', resolution: 2,
      shadow: { offsetX: 0, offsetY: 1, color: '#140a28', blur: 0, fill: true },
    }).setOrigin(0, 0.5);
    this.starTw = scene.add.image(0, 7, 'hud_twinkle').setAlpha(0.2);
    scene.tweens.add({ targets: this.starTw, alpha: 1, duration: 700, delay: 1700, hold: 200, yoyo: true, repeat: -1, repeatDelay: 1600 });
    this.starBox.add([this.starBg, this.starTw, halo, icon, this.starText]);
    // subtle hover lift + glow, like the card
    this.starHome = this.starBox.y;
    this.starBox.setSize(100, BADGE_H);
    this.starBox.setInteractive(new Phaser.Geom.Rectangle(50, BADGE_H / 2, 100, BADGE_H), Phaser.Geom.Rectangle.Contains);
    this.starBox.on('pointerover', () => { scene.tweens.add({ targets: this.starBox, y: this.starHome - 2, duration: 140 }); halo.setScale(0.78); });
    this.starBox.on('pointerout', () => { scene.tweens.add({ targets: this.starBox, y: this.starHome, duration: 140 }); halo.setScale(0.62); });
    this.setStars(0, 0, false);
  }

  setStars(count, total, pulse = true) {
    this.starText.setText(`${count} / ${total}`);
    // the pill's length follows the count's text
    const W = Math.ceil((34 + this.starText.width + 10 + BADGE_ORN) / 2) * 2;
    const full = count && count === total;           // all stars: brighter gold rim
    const key = `hud_pill_badge_v3${full ? '_full' : ''}_${W}`;
    celestialPanel(this.scene, key, W, BADGE_H, full ? { ornaments: 'badge', gold: '#ffd25a', goldLit: '#ffeaa0', cream: 'rgba(255, 246, 220, 0.7)' } : { ornaments: 'badge' });
    this.starBg.setTexture(key);
    this.starTw.x = W - 15;
    this.starBox.setSize(W, BADGE_H);
    this.starBox.input.hitArea.setTo(W / 2, BADGE_H / 2, W, BADGE_H);
    this.badgeW = W;
    if (pulse) {
      this.scene.tweens.add({ targets: this.starBox, scale: { from: 1.15, to: 1 }, duration: 260, ease: 'Back.easeOut' });
    }
  }

  // ── Bottom: controls hint ──
  createInstructions(width, height) {
    const text = this.scene.add
      .text(width / 2, height - MARGIN - 4, this.controlsText, {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        color: '#FFFFFF',
      })
      .setOrigin(0.5, 1)
      .setDepth(151);

    this.instructions = text;
    this.instructionsBg = this.scene.add.graphics().setDepth(150);
    this.drawInstructionsBg();
  }

  drawInstructionsBg() {
    const t = this.instructions;
    const padX = 22;
    const padY = 8;
    const bg = this.instructionsBg;
    bg.clear();
    bg.fillStyle(0x2D1B4E, 0.7);
    bg.fillRoundedRect(t.x - t.width / 2 - padX, t.y - t.height - padY, t.width + padX * 2, t.height + padY * 2, 12);
  }

  // Swap the bottom bar text (e.g. during the balloon journey)
  setInstructions(message = this.controlsText) {
    this.instructions.setText(message);
    this.drawInstructionsBg();
  }

  // Small temporary message under the top bar
  toast(message, ms = 1600) {
    this.currentToast?.destroy();
    const t = this.scene.add
      .text(this.viewWidth - MARGIN, 90, message, {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        color: '#FFFFFF',
        backgroundColor: 'rgba(45,27,78,0.85)',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(1, 0)
      .setDepth(160);
    this.currentToast = t;
    this.scene.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 400, onComplete: () => t.destroy() });
  }
}
