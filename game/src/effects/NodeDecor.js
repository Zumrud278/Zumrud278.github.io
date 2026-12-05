import Phaser from 'phaser';

/**
 * Small magical details for the EDUCATION and SKILLS nodes
 * (visual only — no physics, nothing she can touch):
 *  - a few soft light motes drifting around the island, in the node's colour
 *  - a faint rim light along the grass line
 * Each node has its own accent: Education gold, Skills cyan.
 */
const THEMES = {
  education: { tint: 0xffd76a },
  skills: { tint: 0x7fe3ff },
};

// Soft round glow (shared)
function glowTexture(scene) {
  const key = 'decor_glow';
  if (scene.textures.exists(key)) return key;
  const S = 64;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  scene.textures.addCanvas(key, c);
  return key;
}

/**
 * @param {Phaser.Scene} scene
 * @param {import('../entities/Island.js').Island} island
 * @param {'education'|'skills'} theme
 * @param {number} seed  varies the layout a little per island
 */
export function decorateNode(scene, island, theme, seed = 0) {
  const t = THEMES[theme];
  if (!t) return;
  const rnd = new Phaser.Math.RandomDataGenerator([`decor-${theme}-${seed}`]);
  const glow = glowTexture(scene);
  const b = island.image.getBounds();
  const top = island.surfaceY;

  // ── Faint rim light along the grass line ──
  const rim = scene.add.image(island.x, top + 4, glow).setDepth(1.9).setTint(t.tint)
    .setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.22).setScale((b.width * 0.95) / 64, 22 / 64);
  scene.tweens.add({ targets: rim, alpha: 0.12, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

  // ── Light motes drifting around the island ──
  for (let i = 0; i < 6; i++) {
    const x = island.x + rnd.realInRange(-0.45, 0.45) * b.width;
    const y = top - rnd.between(20, 150);
    const m = scene.add.image(x, y, glow).setDepth(3).setTint(t.tint)
      .setBlendMode(Phaser.BlendModes.ADD).setScale(rnd.realInRange(0.12, 0.2)).setAlpha(0);
    scene.tweens.add({
      targets: m, y: y - rnd.between(30, 60), x: x + rnd.between(-18, 18),
      duration: rnd.between(3200, 5200), yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: rnd.between(0, 2000),
    });
    scene.tweens.add({ targets: m, alpha: { from: 0, to: 0.75 }, duration: rnd.between(1400, 2400), yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: rnd.between(0, 2000) });
  }
}
