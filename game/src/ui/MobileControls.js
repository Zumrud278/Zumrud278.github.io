// On-screen controls for touch screens (phones and tablets only; never created on a PC):
//  - arrow pad (bottom left) and a JUMP button (bottom right)
//  - swipes: a finger placed anywhere else on the game steers her by how far it moves
//      drag left / right → walk that way (while the finger stays there)
//      swipe up          → jump (keep the finger up for a higher jump)
//      on the balloon: drag up → rise, drag down → descend
//
// Every finger on the screen is checked each frame, so the player can hold an arrow and
// press JUMP at the same time, slide a finger from one arrow to the next, or swipe with
// one hand while pressing a button with the other.
// GameScene reads left / right / up / down / jump.

// Size of one arrow key on screen, in CSS pixels (about a fingertip)
const KEY_CSS_PX = 58;
// The arrow pad image (assets/ui/dpad.png) is 3 keys wide and 2 keys tall
const DPAD_KEYS_WIDE = 3;
// The JUMP button is a little bigger than one arrow key
const JUMP_SIZE_IN_KEYS = 1.35;
const JUMP_DRAW_RADIUS = 50;
// Gap between the controls and the screen edge, in CSS pixels
const EDGE_CSS_PX = 18;
// A touch this close outside a control still counts (part of one key)
const FORGIVENESS = 0.35;

// Swipes: how far (CSS pixels) a finger must move from where it touched down
const SWIPE_SIDEWAYS_CSS_PX = 22;   // to walk left / right
const SWIPE_UP_CSS_PX = 36;         // to jump (or rise on the balloon)
const SWIPE_DOWN_CSS_PX = 36;       // to descend on the balloon

const RELEASED = { left: false, right: false, up: false, down: false, jump: false };

export class MobileControls {
  constructor(scene) {
    this.scene = scene;
    this.state = RELEASED;
    this.stateFrame = -1;

    this.dpad = scene.add.image(0, 0, 'dpad')
      .setOrigin(0, 1)
      .setScrollFactor(0)
      .setDepth(200)
      .setAlpha(0.75);

    this.jumpButton = this.createJumpButton();

    // Swipe feedback: a faint ring where the finger touched down, a dot where it is now
    this.swipeMarks = scene.add.graphics().setScrollFactor(0).setDepth(199);
  }

  createJumpButton() {
    const r = JUMP_DRAW_RADIUS;
    const circle = this.scene.add.graphics();
    circle.fillStyle(0x4B2A85, 0.9);
    circle.fillCircle(0, 0, r);
    circle.lineStyle(5, 0xC9B2FF, 1);
    circle.strokeCircle(0, 0, r - 2.5);
    const label = this.scene.add.text(0, 0, 'JUMP', {
      fontFamily: 'Georgia, serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#FFFFFF',
    }).setOrigin(0.5);
    return this.scene.add.container(0, 0, [circle, label])
      .setScrollFactor(0)
      .setDepth(200)
      .setAlpha(0.75);
  }

  /**
   * Places and sizes the controls.
   * viewWidth / viewHeight: the visible UI area in UI units
   * cssPerUnit: how many CSS pixels one UI unit takes on screen
   */
  layout(viewWidth, viewHeight, cssPerUnit) {
    this.cssPerUnit = cssPerUnit;
    const keyUnits = KEY_CSS_PX / cssPerUnit;
    const edge = EDGE_CSS_PX / cssPerUnit;

    const keyImagePx = this.dpad.width / DPAD_KEYS_WIDE;
    this.dpad.setScale(keyUnits / keyImagePx);
    this.dpad.setPosition(edge, viewHeight - edge);

    const jumpRadius = (keyUnits * JUMP_SIZE_IN_KEYS) / 2;
    this.jumpButton.setScale(jumpRadius / JUMP_DRAW_RADIUS);
    this.jumpButton.setPosition(viewWidth - edge - jumpRadius, viewHeight - edge - jumpRadius);
    this.jumpRadius = jumpRadius;
    this.keyUnits = keyUnits;
  }

  get left() { return this.read().left; }
  get right() { return this.read().right; }
  get up() { return this.read().up; }
  get down() { return this.read().down; }
  get jump() { return this.read().jump; }

  // Works out which controls are pressed, once per frame.
  read() {
    const frame = this.scene.game.loop.frame;
    if (frame === this.stateFrame) return this.state;
    this.stateFrame = frame;

    const state = { ...RELEASED };
    const cam = this.scene.cameras.main;
    this.swipeMarks.clear();
    for (const pointer of this.scene.input.manager.pointers) {
      if (!pointer.isDown) continue;
      const now = cam.getWorldPoint(pointer.x, pointer.y);
      const start = cam.getWorldPoint(pointer.downX, pointer.downY);
      if (this.isOnButtons(start.x, start.y)) {
        // A finger that started on a button keeps working the buttons
        this.pressDpadKey(now.x, now.y, state);
        if (this.isOnJumpButton(now.x, now.y)) {
          state.jump = true;
          state.up = true;   // on the balloon, JUMP also rises
        }
      } else {
        this.applySwipe(start, now, state);
      }
    }
    if (state.up) state.jump = true;   // ↑ (arrow or swipe) jumps too

    this.dpad.setAlpha(state.left || state.right || state.up || state.down ? 0.95 : 0.75);
    this.jumpButton.setAlpha(state.jump ? 0.95 : 0.75);
    this.state = state;
    return state;
  }

  // A finger that touched down away from the buttons: its distance from that spot steers her.
  applySwipe(start, now, state) {
    const unitsPerCss = 1 / this.cssPerUnit;
    const dx = now.x - start.x;
    const dy = now.y - start.y;

    if (dx <= -SWIPE_SIDEWAYS_CSS_PX * unitsPerCss) state.left = true;
    if (dx >= SWIPE_SIDEWAYS_CSS_PX * unitsPerCss) state.right = true;
    if (dy <= -SWIPE_UP_CSS_PX * unitsPerCss) state.up = true;
    if (dy >= SWIPE_DOWN_CSS_PX * unitsPerCss) state.down = true;

    const ring = 26 * unitsPerCss;
    this.swipeMarks.lineStyle(3 * unitsPerCss, 0xFFFFFF, 0.35);
    this.swipeMarks.strokeCircle(start.x, start.y, ring);
    this.swipeMarks.fillStyle(0xFFFFFF, 0.45);
    this.swipeMarks.fillCircle(now.x, now.y, 12 * unitsPerCss);
  }

  isOnButtons(x, y) {
    return this.isOnDpad(x, y) || this.isOnJumpButton(x, y);
  }

  isOnDpad(x, y) {
    const pad = this.keyUnits * FORGIVENESS;
    const b = this.dpad.getBounds();
    return x >= b.x - pad && x <= b.right + pad && y >= b.y - pad && y <= b.bottom + pad;
  }

  // The pad is a 3 × 2 grid: ↑ in the top middle; ← ↓ → along the bottom.
  pressDpadKey(x, y, state) {
    if (!this.isOnDpad(x, y)) return;
    const b = this.dpad.getBounds();
    const column = Math.min(2, Math.max(0, Math.floor(((x - b.x) / b.width) * 3)));
    const topRow = y < b.y + b.height / 2;
    if (column === 0) state.left = true;
    else if (column === 2) state.right = true;
    else if (topRow) state.up = true;
    else state.down = true;
  }

  isOnJumpButton(x, y) {
    const reach = this.jumpRadius + this.keyUnits * FORGIVENESS;
    return Math.hypot(x - this.jumpButton.x, y - this.jumpButton.y) <= reach;
  }
}
