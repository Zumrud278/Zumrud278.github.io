import Phaser from 'phaser';
import { FONT_FAMILY, VIEW_ZOOM } from '../utils/constants.js';
import { POLISH_PAD } from '../utils/textureQuality.js';

/**
 * A floating grass island.
 * The image is anchored at its grass line, so `surfaceY` is exactly
 * where the player's feet rest.
 */
export class Island {
  constructor(scene, config, index, { solid = true } = {}) {
    this.scene = scene;
    this.config = config;
    this.index = index;
    this.id = config.id;
    this.x = config.x;
    this.surfaceY = config.surfaceY;

    // Footprint of the original picture at its game scale — the platform,
    // bridge attachment points and sign spacing are all based on it
    const src = scene.textures.get(config.key).getSourceImage();
    this.footprint = { w: src.width * config.scale, h: src.height * config.scale };

    // Island art. Level nodes use their polished copy (same artwork, upscaled
    // with high quality, sharpened and outlined at boot — drawn 1:1).
    const polished = config.polished || `node_${config.id}`;
    if ((config.id || config.polished) && scene.textures.exists(polished)) {
      const t = scene.textures.get(polished).getSourceImage();
      this.image = scene.add
        .image(config.x, config.surfaceY, polished)
        .setOrigin(0.5, (config.grassFrac * this.footprint.h * VIEW_ZOOM + POLISH_PAD) / t.height)
        .setScale(1 / VIEW_ZOOM)   // polished at the zoomed resolution
        .setDepth(2);
    } else {
      this.image = scene.add
        .image(config.x, config.surfaceY, config.key)
        .setOrigin(0.5, config.grassFrac)
        .setScale(config.scale)
        .setDepth(2);
    }

    // One-way platform along the grass:
    //  - narrower than the art so she doesn't stand on air at rounded edges
    //  - 28px thick, more than the max fall distance per physics step
    //  - only the TOP collides, so she can jump up through from below and
    //    never snags on an island's side
    this.collider = null;
    if (solid) {
      const w = this.footprint.w * 0.78;
      const thickness = 28;
      this.collider = scene.add.zone(config.x, config.surfaceY + thickness / 2, w, thickness);
      scene.physics.add.existing(this.collider, true);
      const body = this.collider.body;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      this.collider.island = this;
    }

    // Floating sign above the island: [icon] LABEL
    if (config.label) {
      const labelY = config.labelAbove
        ? config.surfaceY - config.labelAbove                       // fixed height above the grass
        : config.surfaceY - this.footprint.h * config.grassFrac - 34;
      this.label = this.createSign(scene, config, Math.min(labelY, config.surfaceY - 150));

      scene.tweens.add({
        targets: this.label,
        y: this.label.y - 6,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  createSign(scene, config, y) {
    return this.createNodeSign(scene, config, y);
  }

  // Previous flat sign (kept for reference; every sign now uses createNodeSign)
  createFlatSign(scene, config, y) {
    const ICON_H = 34;
    const PAD_X = 14;
    const GAP = 8;
    const H = 46;

    const text = scene.add
      .text(0, 0, config.label, {
        fontFamily: FONT_FAMILY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0, 0.5);

    let icon = null;
    let iconW = 0;
    if (config.icon && scene.textures.exists(config.icon)) {
      icon = scene.add.image(0, 0, config.icon).setOrigin(0, 0.5);
      icon.setScale(ICON_H / icon.height);
      iconW = icon.displayWidth + GAP;
    }

    const w = PAD_X * 2 + iconW + text.width;
    const left = -w / 2;
    icon?.setPosition(left + PAD_X, 0);
    text.setPosition(left + PAD_X + iconW, 1);

    const bg = scene.add.graphics();
    bg.fillStyle(0x2D1B4E, 0.82);
    bg.fillRoundedRect(left, -H / 2, w, H, H / 2);
    bg.lineStyle(2, 0xC9A0DC, 1);
    bg.strokeRoundedRect(left, -H / 2, w, H, H / 2);

    return scene.add
      .container(config.x, y, [bg, icon, text].filter(Boolean))
      .setDepth(4);
  }

  /**
   * Node signs: a smooth twilight pill drawn on a canvas — indigo-plum
   * gradient, soft top sheen, thin gold trim with a lavender inner line,
   * small gold studs at each end and a soft glow — with the node's icon and
   * label on top. Drawn at the zoomed resolution (VIEW_ZOOM) so it's crisp.
   */
  createNodeSign(scene, config, y) {
    const Z = VIEW_ZOOM;
    const H = 44, PAD_X = 16, GAP = 9, GLOW = 10, ICON = 30;
    const text = scene.add
      .text(0, 0, config.label, {
        fontFamily: FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: '#FFF4DA',
        shadow: { offsetX: 0, offsetY: 1, color: '#1A0D33', blur: 2, fill: true },
      })
      .setResolution(Z)
      .setOrigin(0, 0.5);
    const smoothIcon = `sign_icon_${config.icon}`;
    const iconKey = scene.textures.exists(smoothIcon) ? smoothIcon : config.icon;
    let icon = null;
    if (iconKey && scene.textures.exists(iconKey)) {
      icon = scene.add.image(0, 0, iconKey).setOrigin(0, 0.5);
      icon.setScale(ICON / icon.height);       // smooth icons are drawn at ICON × Z
    }
    const iconW = icon ? icon.displayWidth + GAP : 0;
    const w = Math.ceil(PAD_X * 2 + iconW + text.width);

    const key = `sign_node_${config.label}_${w}`;
    if (!scene.textures.exists(key)) {
      const c = document.createElement('canvas');
      c.width = Math.ceil((w + GLOW * 2) * Z);
      c.height = Math.ceil((H + GLOW * 2) * Z);
      const ctx = c.getContext('2d');
      ctx.scale(Z, Z);
      const pill = (inset) => {
        const x = GLOW + inset, yy = GLOW + inset, ww = w - inset * 2, hh = H - inset * 2, r = hh / 2;
        ctx.beginPath();
        ctx.moveTo(x + r, yy);
        ctx.arcTo(x + ww, yy, x + ww, yy + hh, r);
        ctx.arcTo(x + ww, yy + hh, x, yy + hh, r);
        ctx.arcTo(x, yy + hh, x, yy, r);
        ctx.arcTo(x, yy, x + ww, yy, r);
        ctx.closePath();
      };
      // soft glow
      ctx.save();
      ctx.shadowColor = 'rgba(255, 210, 120, 0.45)';
      ctx.shadowBlur = 9 * Z;
      pill(0);
      ctx.fillStyle = '#2B1A52';
      ctx.fill();
      ctx.restore();
      // body gradient
      const g = ctx.createLinearGradient(0, GLOW, 0, GLOW + H);
      g.addColorStop(0, '#4A2F7E');
      g.addColorStop(0.55, '#2E1B57');
      g.addColorStop(1, '#22133F');
      pill(0);
      ctx.fillStyle = g;
      ctx.fill();
      // top sheen
      ctx.save();
      pill(0);
      ctx.clip();
      const sh = ctx.createLinearGradient(0, GLOW, 0, GLOW + H * 0.5);
      sh.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      sh.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sh;
      ctx.fillRect(GLOW, GLOW, w, H * 0.5);
      ctx.restore();
      // gold trim + lavender inner line
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E8C36A';
      pill(1);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(201, 160, 220, 0.55)';
      pill(4);
      ctx.stroke();
      // gold studs at the ends
      [GLOW + 1, GLOW + w - 1].forEach((sx) => {
        ctx.save();
        ctx.translate(sx, GLOW + H / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#FFE08A';
        ctx.strokeStyle = '#7A4E12';
        ctx.lineWidth = 1;
        ctx.fillRect(-3.5, -3.5, 7, 7);
        ctx.strokeRect(-3.5, -3.5, 7, 7);
        ctx.restore();
      });
      scene.textures.addCanvas(key, c);
    }
    const bg = scene.add.image(0, 0, key).setScale(1 / Z);

    const left = -w / 2;
    icon?.setPosition(left + PAD_X, 0);
    text.setPosition(left + PAD_X + iconW, 1);
    return scene.add
      .container(config.x, y, [bg, icon, text].filter(Boolean))
      .setDepth(4);
  }

  get width() {
    return this.footprint.w;
  }
}
