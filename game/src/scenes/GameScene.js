import Phaser from 'phaser';
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  ISLANDS,
  CAMERA_LOOKAHEAD,
  ROUTE,
  PROJECT_SUB,
  PROJECT_NODES,
  VIEW_ZOOM,
} from '../utils/constants.js';
import { Player } from '../entities/Player.js';
import { Island } from '../entities/Island.js';
import { Bridge } from '../entities/Bridge.js';
import { Stars } from '../entities/Stars.js';
import { BalloonRide } from '../entities/BalloonRide.js';
import { IdleLife } from '../entities/IdleLife.js';
import { GuideCoins } from '../effects/GuideCoins.js';
import { ParallaxBackground } from '../effects/ParallaxBackground.js';
import { RainbowDestination } from '../effects/RainbowDestination.js';
import { Scenery } from '../effects/Scenery.js';
import { decorateNode } from '../effects/NodeDecor.js';
import { drawBackground } from '../art/RuneArt.js';

// Index used for the rainbow island in island-changed events
const DESTINATION_INDEX = ISLANDS.length;
// Camera: her feet sit this share of the view height below the screen centre
// (≈92 world px on a 1280×720 screen; lower on tall phone screens), leaving
// the top for the node cards. The vertical deadzone is tall in the air
// (jumps don't bob the view) and small when she stands, so on every island
// or bridge she settles at the same height
const CAM_FEET_FRAC = 0.154;
// Short screens (phones turned sideways, 500px tall or less — the same rule as the
// card styles in infoPanel.css): she stands lower (feet at about 80% of the screen
// height), so the node card fits above her head with room to spare
const CAM_FEET_FRAC_SHORT = 0.3;
const SHORT_SCREEN = window.matchMedia('(max-height: 500px)');
const camFeetFrac = () => (SHORT_SCREEN.matches ? CAM_FEET_FRAC_SHORT : CAM_FEET_FRAC);
const CAM_DEADZONE_AIR = 140;
const CAM_DEADZONE_GROUND = 16;
// While she's in a jump (not below the height she jumped from) the view stays
// still: ±210 world px is more than her highest jump (≈186px)
const CAM_DEADZONE_JUMP = 420;
// How high above the START island she appears when the game opens (she falls onto it)
const INTRO_DROP = 110;   // just above START: a very short drop (~0.45 s)
// Falling this far below the platform she last stood on → she's put back on it
const FALL_RESPAWN = 360;

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'Game' });
  }

  create() {
    // ── World: open at the bottom so falling off can trigger a respawn ──
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.physics.world.setBoundsCollision(true, true, false, false);

    // ── Background ──
    this.background = new ParallaxBackground(this);
    // twilight atmosphere drawn in code: giant glowing mushrooms, gold stars, mist
    this.runeBackground = drawBackground(this);

    // ── Islands: START → EDUCATION → SKILLS → PROJECTS → ACHIEVEMENT → RAINBOW ──
    this.islands = ISLANDS.map((cfg, i) => new Island(this, cfg, i));
    this.destination = new RainbowDestination(this);

    // Left wall sits at the START island's edge so she can't walk off the back
    const startLeft = this.islands[0].collider.body.left + 10;
    this.physics.world.setBounds(startLeft, 0, WORLD_WIDTH - startLeft, WORLD_HEIGHT);

    // ── The route between nodes: bridges, stepping-stone rocks, jump gaps ──
    this.buildRoute();

    // ── Node details: rim light and light motes (EDUCATION, SKILLS) ──
    this.islands.forEach((isl) => { if (isl.id === 'education' || isl.id === 'skills') decorateNode(this, isl, isl.id); });

    // ── Environment depth & atmosphere (visual only: forest layers, glows, spores) ──
    this.scenery = new Scenery(this, [...this.islands, ...this.rocks, this.destination.island]
      .map((i) => ({ x: i.x, surfaceY: i.surfaceY, width: i.width })));
    this.wasOnBridge = false;
    // Checked after EVERY physics step (a slow frame can run several steps),
    // so she can never move past a deck between two checks
    this.physics.world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, this.standOnBridges, this);
    // (On restart Phaser may already have destroyed the world — and its
    // listeners with it — before this runs, hence the ?.)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.physics.world?.off(Phaser.Physics.Arcade.Events.WORLD_STEP, this.standOnBridges, this);
    });

    // ── Balloon after PROJECTS (keyboard-controlled ride up to ACHIEVEMENT) ──
    // (created after the player below; position is known now)

    // ── Collectible stars along the route (incl. a trail up the balloon ride) ──
    const L = this.launch;
    const skyTrail = [];
    for (let k = 1; k <= 6; k++) {
      const t = k / 7;
      skyTrail.push({
        x: Phaser.Math.Linear(L.x + 40, L.target.collider.body.left - 30, t),
        y: Phaser.Math.Linear(L.y - 140, L.target.surfaceY - 90, t) - Math.sin(Math.PI * t) * 60,
      });
    }
    this.stars = new Stars(this, this.islands, this.bridges, this.jumpGaps, skyTrail);

    this.platforms = this.physics.add.staticGroup();
    [...this.islands, ...this.rocks, this.destination.island].forEach((island) => {
      if (island.collider) this.platforms.add(island.collider);
    });

    // ── Player on the START island ──
    const start = ISLANDS[0];
    // The game opens here: she drops in from the sky onto the START island
    // (falling pose → landing), with the camera following her down
    this.player = new Player(this, start.x - 40, start.surfaceY - INTRO_DROP);
    this.currentIsland = 0;
    this.currentNode = this.islands[0];   // the node island she's on (PROJECTS has several)
    this.leftNode = false;      // has she gone away from currentIsland since landing on it?
    // Last platform she stood on (node or rock) — where a fall respawns her
    this.checkpoint = { x: start.x, y: start.surfaceY };

    // Balloons both ways between PROJECTS and ACHIEVEMENT
    const ach = this.launch.target;
    this.ride = new BalloonRide(this, this.player, this.launch, ach, { name: 'up' });       // up
    this.rideDown = new BalloonRide(this, this.player,
      { x: ach.collider.body.left + 30, y: ach.surfaceY }, null, {                            // down
        name: 'down',
        // the balloons she lands with wait on the post: once she has walked
        // away from it, she can take them again
        facing: -1,
        hint: '🎈 Ride down',
        waitForArrival: true,     // empty until she arrives and puts her own bouquet down here
        ceilingIsland: ach,
        isTarget: (feetY) => feetY > ach.surfaceY + 40,   // landed anywhere below ACHIEVEMENT
      });
    this.ride.handoffTo = this.rideDown;
    this.createLandHereMarker(ach);                              // riding up → land on ACHIEVEMENT
    this.rides = [this.ride, this.rideDown];
    // The first time she grabs the balloon up, the camera shows her where to land
    this.ridePreview = null;          // the preview while it runs
    this.ridePreviewShown = false;
    this.events.on('balloon-grab', (name) => {
      if (name === 'up' && !this.ridePreviewShown) this.startRidePreview();
    });

    // "Follow the stars" guide between SKILLS and ACHIEVEMENT (both ways)
    this.guideCoins = new GuideCoins(this, this.guidePoints(skyTrail));
    this.guide = null;          // 'up' | 'down' | null
    this.heading = 0;           // last direction she was steered (1 right, -1 left)
    this.lastNode = 0;          // index of the last node she stood on

    this.physics.add.collider(this.player, this.platforms, (player, zone) => {
      if (!player.body.touching.down || !zone.island) return;
      this.checkpoint = { x: zone.island.x, y: zone.island.surfaceY };
      if (zone.island.index >= 0) this.reachNode(zone.island.index, zone.island);
      if (zone.island.index === DESTINATION_INDEX) this.arrive();
    });

    // ── Camera: fixed zoom, smooth follow, clamped to the world ──
    // Small vertical deadzone so jumps don't make the view bob;
    // a horizontal look-ahead shows more of where she's heading.
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    cam.setZoom(VIEW_ZOOM);   // world shown larger (HUD and cards are separate, not zoomed)
    // She stands in the lower part of the screen, leaving the top for the node cards
    cam.startFollow(this.player, true, 0.1, 0.08, 0, (cam.height / VIEW_ZOOM) * camFeetFrac());
    cam.setDeadzone(40, CAM_DEADZONE_AIR);
    this.camDeadzoneH = CAM_DEADZONE_AIR;
    cam.fadeIn(400, 30, 15, 60);
    this.lookAhead = 0;

    // ── Keyboard: arrows + WASD + Space ──
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');

    this.arrived = false;      // reached the rainbow island (ending shown)
    this.idleLife = new IdleLife(this, this.player);   // blinks, breathing, reactions there
    this.restarting = false;

    this.setupBackgroundCamera();

    // ── UI overlay (level indicator, buttons, instructions) ──
    this.scene.launch('UI');
  }

  /**
   * The world is zoomed (VIEW_ZOOM) but the sky, the parallax forest strips,
   * the vignette and the foreground ferns are laid out for the screen at
   * zoom 1. They are drawn by their own unzoomed camera, behind the world
   * camera: everything with a scroll factor below 1 goes to it, the rest
   * (and anything created later) is drawn by the main, zoomed camera.
   * Camera fades on the main camera still cover the whole screen.
   */
  setupBackgroundCamera() {
    const main = this.cameras.main;
    const bg = this.cameras.add(0, 0, main.width, main.height, false, 'background');
    const list = this.cameras.cameras;
    list.splice(list.indexOf(bg), 1);
    list.unshift(bg);                        // rendered first, under the world
    this.bgCam = bg;
    this.children.list.forEach((o) => {
      if (o.scrollFactorX < 1 || o.scrollFactorY < 1) main.ignore(o);
      else bg.ignore(o);
    });
    const onAdded = (o) => bg.ignore(o);
    this.events.on(Phaser.Scenes.Events.ADDED_TO_SCENE, onAdded);
    const onResize = (size) => bg.setSize(size.width, size.height);
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.ADDED_TO_SCENE, onAdded);
      this.scale.off(Phaser.Scale.Events.RESIZE, onResize);
    });
    this.syncBackgroundCamera();
  }

  // Background camera = the screen-sized view whose left/bottom edges match
  // the zoomed world view (so at the ground row it's exactly where it was)
  syncBackgroundCamera() {
    const cam = this.cameras.main;
    const bg = this.bgCam;
    const z = cam.zoom;
    bg.scrollX = cam.scrollX + (cam.width * (1 - 1 / z)) / 2;
    bg.scrollY = cam.scrollY + (cam.height * (1 + 1 / z)) / 2 - bg.height;
  }

  update(time, delta) {
    if (!this.player?.active) return;

    this.syncBackgroundCamera();
    const bgCam = this.bgCam;
    this.background.update(bgCam.scrollX, bgCam.scrollY);
    this.scenery.update(bgCam.scrollX, bgCam.scrollY);
    this.runeBackground.update(bgCam.scrollX, bgCam.scrollY);


    // While a resume panel is open, she stands still (keys are ignored)
    const c = this.cursors;
    const mobile = this.scene.get('UI')?.mobileControls;
    const input = {
      left: !!(c.left.isDown || this.wasd.A.isDown || mobile?.left),
      right: !!(c.right.isDown || this.wasd.D.isDown || mobile?.right),
      jump: !!(c.up.isDown || c.space.isDown || this.wasd.W.isDown || mobile?.jump),
      up: !!(c.up.isDown || this.wasd.W.isDown || mobile?.up),
      down: !!(c.down.isDown || this.wasd.S.isDown || mobile?.down),
    };
    const paused = this.isPanelOpen() || !!this.ridePreview;   // the landing preview holds her at the post
    const none = { left: false, right: false, jump: false, up: false, down: false };

    // Holding the balloon: the ride steers her instead of walking/jumping
    const rideInput = paused ? none : input;
    const active = this.rides.find((r) => r.holding);
    const riding = active
      ? active.update(rideInput, delta / 1000)
      : this.rides.some((r) => r.update(rideInput, delta / 1000));
    if (riding) {
      this.player.jumpHeld = input.jump;   // no surprise jump when she lets go
    } else if (paused) {
      this.player.update(none);
      // A jump key still held when the panel closes must be released and
      // pressed again — otherwise she'd hop by herself on close
      this.player.jumpHeld = input.jump;
    } else {
      this.player.update(input);
    }

    this.updateGuide(input, paused);
    this.closeCardWhenAway();
    this.trackLeftNode();
    this.checkNodeEdge();
    this.guideCoins.update(time);

    // On the rainbow island she stays lively while standing still
    this.idleLife.update(time, delta, rideInput, riding);

    // Collect any star she's touching
    this.stars.update(this.player.body);

    // Camera smoothing scaled by the real frame time, so following (e.g. a
    // fall) is equally smooth at any frame rate — Phaser applies the lerp
    // once per drawn frame, so a fixed value judders when frames are uneven
    const k = Math.min(delta, 100) / (1000 / 60);
    this.cameras.main.setLerp(1 - Math.pow(1 - 0.1, k), 1 - Math.pow(1 - 0.08, k));

    // Standing (island, bridge, or sitting still — e.g. at ACHIEVEMENT after
    // the balloon ride): small deadzone → the view eases back to her usual
    // height; in the air or on a balloon: the tall one
    const still = Math.abs(this.player.body.velocity.y) < 1;
    this.stillFor = still ? (this.stillFor || 0) + delta : 0;
    const standing = !riding && (this.player.onGround || this.wasOnBridge || this.stillFor > 200);
    if (standing || this.groundFeetY == null) this.groundFeetY = this.player.y;   // height she last stood at
    // In a jump the screen doesn't move; once she drops below the height she
    // jumped from (a real fall), or rides a balloon, the camera follows her
    const falling = this.player.y > this.groundFeetY + 20;
    const dz = standing ? CAM_DEADZONE_GROUND : (riding || falling) ? CAM_DEADZONE_AIR : CAM_DEADZONE_JUMP;
    if (dz !== this.camDeadzoneH) {
      this.camDeadzoneH = dz;
      // Resize in place: Phaser's setDeadzone() would also snap the view onto
      // her (a jolt at every take-off / landing); the camera re-centres the
      // deadzone on itself every frame anyway
      this.cameras.main.deadzone.setSize(40, dz);
    }

    // Camera look-ahead eases toward the facing direction
    // (held still during the landing preview, so the camera glides back to exactly where it follows from)
    if (!this.ridePreview) {
      const target = -this.player.facing * CAMERA_LOOKAHEAD;
      this.lookAhead = Phaser.Math.Linear(this.lookAhead, target, 0.04);
      this.cameras.main.followOffset.x = this.lookAhead;
      this.cameras.main.followOffset.y = (this.cameras.main.height / this.cameras.main.zoom) * camFeetFrac();   // follows window resizes and phone turns
    }

    // Fell off → back to the last island stood on. As soon as she has dropped
    // well below it (no long plunge through the forest), with a soft fade
    const freeFall = !this.player.onGround && !this.rides.some((r) => r.holding);
    if (!this.respawning && (this.player.y > WORLD_HEIGHT + 150 ||
        (freeFall && this.player.body.bottom > this.checkpoint.y + FALL_RESPAWN))) {
      this.fallRespawn();
    }


    // Heading on from ACHIEVEMENT: the rainbow sweeps into view ahead of her
    if (!this.destination.revealed && this.player.x > this.islands[this.islands.length - 1].x + 60) {
      this.destination.reveal();
    }
  }

  /**
   * Builds each crossing between two nodes (the rainbow island is the last node):
   *   [node] ══bridge══ (rock) ~~ jump gap ~~ (rock) ══bridge══ [node]
   * The rocks sit halfway up any height difference; the bridges take the climb.
   */
  buildRoute() {
    const rockCfg = ROUTE.rock;
    const rockTex = this.textures.get(rockCfg.key).getSourceImage();
    const rockW = rockTex.width * rockCfg.scale * 0.78;   // walkable width (matches Island)

    this.rocks = [];
    this.bridges = [];
    this.jumpGaps = [];
    const nodes = [...this.islands, this.destination.island];
    nodes.slice(0, -1).forEach((a, i) => {
      const b = nodes[i + 1];
      const left = a.collider.body.right;
      const right = b.collider.body.left;

      // Last crossing (PROJECTS → ACHIEVEMENT): first the other project nodes
      // (PROJECT 2, PROJECT 3 … — same level, one bridge apart), then a bridge
      // to a launch rock with a balloon; ACHIEVEMENT is far above
      if (i === this.islands.length - 2) {
        a.projectItem = 0;
        this.projectNodes = [a];
        let from = left;
        const subTex = this.textures.get(PROJECT_SUB.key).getSourceImage();
        const subHalf = (subTex.width * PROJECT_SUB.scale * 0.78) / 2;
        for (let k = 1; k < PROJECT_NODES; k++) {
          const sub = new Island(this, {
            key: PROJECT_SUB.key, scale: PROJECT_SUB.scale, grassFrac: PROJECT_SUB.grassFrac,
            x: from + PROJECT_SUB.bridge + subHalf, surfaceY: a.surfaceY,
            label: PROJECT_SUB.labels[k] || `PROJECT ${k + 1}`, icon: 'projects',
            polished: 'node_project_sub',
          }, a.index);                                   // part of the PROJECTS level
          sub.projectItem = k;
          this.bridges.push(new Bridge(this, { x: from, y: a.surfaceY }, { x: sub.collider.body.left, y: a.surfaceY }));
          this.rocks.push(sub);                          // a platform like the rocks
          this.projectNodes.push(sub);
          from = sub.collider.body.right;
        }
        const rock = new Island(this, { ...rockCfg, x: from + ROUTE.launchBridge + rockW / 2, surfaceY: a.surfaceY }, -1);
        this.rocks.push(rock);
        this.bridges.push(new Bridge(this, { x: from, y: a.surfaceY }, { x: rock.collider.body.left, y: a.surfaceY }));
        this.launch = { x: rock.x + 18, y: a.surfaceY, rock, target: b };
        return;
      }

      const span = (right - left - 2 * rockW - ROUTE.jumpGap) / 2;   // each bridge's length
      const rockY = (a.surfaceY + b.surfaceY) / 2;

      const r1 = new Island(this, { ...rockCfg, x: left + span + rockW / 2, surfaceY: rockY }, -1);
      const r2 = new Island(this, { ...rockCfg, x: right - span - rockW / 2, surfaceY: rockY }, -1);
      this.rocks.push(r1, r2);

      this.bridges.push(
        new Bridge(this, { x: left, y: a.surfaceY }, { x: r1.collider.body.left, y: rockY }),
        new Bridge(this, { x: r2.collider.body.right, y: rockY }, { x: right, y: b.surfaceY })
      );
      this.jumpGaps.push({ x1: r1.collider.body.right, x2: r2.collider.body.left, y: rockY });
    });
  }

  // Bridges are line segments (Arcade physics has no slopes): when her feet
  // reach the deck while falling or walking, hold them exactly on it.
  // One-way like the islands — while rising she passes up through it.
  standOnBridges() {
    const body = this.player?.body;
    if (!body?.enable || this.rides?.some((r) => r.holding)) return;
    const x = body.position.x + body.halfWidth;
    const bridge = this.bridges.find((b) => b.covers(x));
    if (!bridge || body.velocity.y < 0) {
      this.wasOnBridge = false;
      return;
    }
    const below = body.bottom - bridge.yAt(x);      // > 0: feet below the deck
    // Already walking (on the bridge or the island before it) → stay attached
    // going downhill, where the deck drops a few px per frame; otherwise only
    // catch feet that actually reach the deck
    const reachAbove = this.wasOnBridge || this.player.wasOnGround ? 14 : 2;
    if (below >= -reachAbove && below <= 22) {
      body.y -= below;            // the sprite follows the body after the step
      body.velocity.y = 0;
      body.blocked.down = true;
      this.wasOnBridge = true;
    } else {
      this.wasOnBridge = false;
    }
  }

  // Full resume panel or ending card open → game input is paused
  // (the small node card at the top doesn't pause the game)
  isPanelOpen() {
    const ui = this.scene.get('UI');
    return !!(ui?.panel?.blocksGame || ui?.ending?.isOpen);
  }

  // Once she has gone well away from the node she last stood on, coming back
  // to it shows its information again
  trackLeftNode() {
    if (this.leftNode) return;
    const isl = this.currentNode;
    if (!isl) return;
    const b = this.player.body;
    // same distance at which the card closes — step back on and it opens again
    if (Math.abs(b.center.x - isl.x) > isl.width / 2 + 20 || Math.abs(b.bottom - isl.surfaceY) > 300) {
      this.leftNode = true;
    }
  }

  /**
   * While she rides the balloon up, a bobbing "Land here" sign floats over the
   * ACHIEVEMENT island — that's where she has to set down.
   */
  createLandHereMarker(ach) {
    const y = ach.surfaceY - 120;
    const label = this.add.text(0, 0, '⬇  Land here  ⬇', {
      fontFamily: 'Georgia, serif', fontSize: '18px', fontStyle: 'bold', color: '#FFE37A',
      backgroundColor: 'rgba(45,27,78,0.88)', padding: { x: 14, y: 7 },
    }).setOrigin(0.5);
    const ring = this.add.ellipse(0, 120, ach.collider.body.width * 0.8, 22, 0xffd700, 0.18).setStrokeStyle(2, 0xffd700, 0.8);
    const marker = this.add.container(ach.x, y, [ring, label]).setDepth(12).setVisible(false).setAlpha(0);
    this.landHere = marker;
    this.tweens.add({ targets: label, y: -8, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: ring, alpha: 0.35, scaleX: 1.06, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const show = (on) => {
      this.tweens.killTweensOf(marker);
      if (on) marker.setVisible(true);
      this.tweens.add({ targets: marker, alpha: on ? 1 : 0, duration: 250, onComplete: () => { if (!on) marker.setVisible(false); } });
    };
    this.events.on('balloon-grab', (name) => { if (name === 'up') show(true); });
    this.events.on('balloon-release', (onTarget, name) => { if (name === 'up') show(false); });
  }

  /**
   * First grab of the balloon up: she floats at the post (controls paused)
   * while the camera glides up to ACHIEVEMENT (~1 s), shows the "Land here"
   * sign with a banner (~1.5 s), and glides back to her (~1 s). Then the ride
   * goes on as usual. Any key or tap skips it.
   */
  startRidePreview() {
    this.ridePreviewShown = true;
    const cam = this.cameras.main;
    const ach = this.launch.target;
    const preview = { ending: false };
    this.ridePreview = preview;

    // Any new key press or tap skips (keys still held from walking don't count)
    preview.onKey = (e) => { if (!e.repeat) this.endRidePreview(300); };
    preview.onTap = () => this.endRidePreview(300);
    window.addEventListener('keydown', preview.onKey, true);
    window.addEventListener('pointerdown', preview.onTap, true);
    preview.removeListeners = () => {
      window.removeEventListener('keydown', preview.onKey, true);
      window.removeEventListener('pointerdown', preview.onTap, true);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, preview.removeListeners);

    cam.stopFollow();
    cam.pan(ach.x, ach.surfaceY - 70, 1000, 'Sine.easeInOut', true);   // the sign and the island under it
    preview.timer = this.time.delayedCall(1000 + 1500, () => this.endRidePreview(1000));
    this.events.emit('ride-preview-start');
  }

  // Glide back to her, then hand the controls back
  endRidePreview(ms) {
    const preview = this.ridePreview;
    if (!preview || preview.ending) return;
    preview.ending = true;
    preview.timer?.remove();
    preview.removeListeners();
    this.events.emit('ride-preview-leave');      // the banner goes

    const cam = this.cameras.main;
    // where following her puts the view (startFollow below picks up from exactly there)
    const backX = this.player.x - cam.followOffset.x;
    const backY = this.player.y - cam.followOffset.y;
    cam.pan(backX, backY, ms, 'Sine.easeInOut', true, (c, progress) => {
      if (progress < 1 || this.ridePreview !== preview) return;
      cam.startFollow(this.player, true, 0.1, 0.08, cam.followOffset.x, cam.followOffset.y);
      this.ridePreview = null;
      this.events.emit('ride-preview-end');
    });
  }

  // She has reached a node: show its information (again, if she had left it)
  reachNode(index, island = null) {
    const node = island || (index === DESTINATION_INDEX ? this.destination.island : this.islands[index]);
    const item = node?.projectItem ?? null;              // which project (PROJECTS has one node per project)
    const newNode = node !== this.currentNode;
    this.lastNode = index;
    this.currentNode = node;
    if (index !== this.currentIsland) this.setCurrentIsland(index, item);
    else if (this.leftNode || newNode) this.events.emit('island-changed', index, item);   // another / the same node again: show its info
    this.leftNode = false;
  }

  // The moment her feet reach the edge of a node's picture (walking in over
  // its bridge), the node counts as reached — she doesn't have to walk on to
  // its narrower walkable platform first, so the info card opens right away
  checkNodeEdge() {
    const b = this.player.body;
    if (!(this.player.onGround || this.wasOnBridge) || this.rides.some((r) => r.holding)) return;
    const nodes = [...this.islands.map((isl, i) => [isl, i]), ...(this.projectNodes || []).slice(1).map((isl) => [isl, isl.index])];
    nodes.forEach(([isl, i]) => {
      if (isl === this.currentNode && !this.leftNode) return;
      if (Math.abs(b.center.x - isl.x) <= isl.width / 2 - 4 && Math.abs(b.bottom - isl.surfaceY) < 6) this.reachNode(i, isl);
    });
  }

  // The small node card goes away as soon as she steps off its node
  closeCardWhenAway() {
    const panel = this.scene.get('UI')?.panel;
    if (!panel?.isOpen || !panel.compact || panel.nodeIndex == null) return;
    const isl = this.currentNode;                 // the node whose card is open
    if (!isl) return;
    const b = this.player.body;
    const dy = b.bottom - isl.surfaceY;          // a normal jump on the node (~186px) doesn't count
    const off = Math.abs(b.center.x - isl.x) > isl.width / 2 + 20 || dy > 120 || dy < -240;   // past the edge of the island picture = she has moved on
    if (off) panel.close();
  }

  // "Play again": fade out and start over from the START island
  restartGame() {
    if (this.restarting) return;
    this.restarting = true;
    const cam = this.cameras.main;
    cam.fadeOut(600, 30, 15, 60);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop('UI');
      this.scene.restart();
    });
  }

  /**
   * Where the guide coins sit: low along the walkway from SKILLS to the
   * balloon post, then up through the sky along the balloon ride (between
   * the collectible stars). `both` marks the part she also takes coming back.
   */
  guidePoints(skyTrail) {
    const skills = this.islands[2];
    const projects = this.islands[3];
    const L = this.launch;
    const platforms = [...this.islands, ...this.rocks].map((i) => i.collider.body);
    const groundY = (x) => {
      const br = this.bridges.find((b) => b.covers(x));
      if (br) return br.yAt(x);
      const pl = platforms.find((b) => x > b.left + 8 && x < b.right - 8);
      return pl ? pl.top : null;
    };
    const pts = [];
    for (let x = skills.collider.body.right + 30; x < L.x - 30; x += 85) {
      const y = groundY(x);
      if (y !== null) pts.push({ x, y: y - 24, both: x > projects.collider.body.right });
    }
    const n = skyTrail.length;
    for (let k = 0; k <= n; k++) {
      const t = (k + 0.5) / (n + 1);
      pts.push({
        x: Phaser.Math.Linear(L.x + 40, L.target.collider.body.left - 30, t),
        y: Phaser.Math.Linear(L.y - 140, L.target.surfaceY - 90, t) - Math.sin(Math.PI * t) * 60,
        both: true,
        sky: true,
      });
    }
    return pts;
  }

  /**
   * "Follow the stars ↑" appears the moment she grabs the balloon at PROJECTS
   * and stays while she rides it up; it hides when she lands on ACHIEVEMENT.
   * "Follow the stars ↓" shows while she heads from ACHIEVEMENT back down to
   * PROJECTS (including the ride down); it hides when she reaches PROJECTS.
   */
  updateGuide(input, paused) {
    if (!paused) {
      if (input.right && !input.left) this.heading = 1;
      else if (input.left && !input.right) this.heading = -1;
    }
    const b = this.player.body;
    const x = b.center.x;
    const ach = this.launch.target;

    let g = null;
    if (this.ridePreview) g = null;              // the landing preview has the top of the screen
    else if (this.rideDown.holding) g = 'down';
    else if (this.ride.holding) g = 'up';
    else if (this.lastNode === 4 && this.heading < 0 && x < ach.x && this.rideDown.ready && !this.rideDown.locked &&
      (this.guide === 'down' || b.velocity.x < -20)) g = 'down';         // only when the balloons can take her down

    if (g !== this.guide) {
      this.guideCoins.show(g);
      this.guide = g;
      this.events.emit('guide', g);
    }
  }

  // She walked onto the rainbow island: light the landing platform, then the
  // ending (quote + contact card) plays — once per playthrough
  arrive() {
    if (this.arrived) return;
    this.arrived = true;
    this.destination.reveal();          // in case she got here very fast
    this.destination.onLanded();
    // this.idleLife.start();   // idle life (turning, cheering, blinking) switched off: she stays still when you do nothing
    // The ending quote appears where the island's "RAINBOW" sign floats — fade the sign out
    const sign = this.destination.island.label;
    if (sign) {
      this.tweens.killTweensOf(sign);
      this.tweens.add({ targets: sign, alpha: 0, duration: 500 });
    }
    this.time.delayedCall(700, () => this.events.emit('journey-complete'));
  }

  setCurrentIsland(index, item = null) {
    if (this.currentIsland === index) return;
    this.currentIsland = index;
    this.events.emit('island-changed', index, item);
  }

  // Fade out while she falls, put her back, fade in — no long fall, no jump cut
  fallRespawn() {
    this.respawning = true;
    const cam = this.cameras.main;
    cam.fadeOut(220, 30, 15, 60);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.respawn();
      cam.fadeIn(320, 30, 15, 60);
      this.respawning = false;
    });
  }

  respawn() {
    this.rides.forEach((r) => r.cancel());
    // Back on the last platform she stood on (a node or a stepping rock)
    this.player.resetTo(this.checkpoint.x, this.checkpoint.y - 60);
    this.cameras.main.centerOn(this.player.x, this.player.y - 60);   // camera is already there when the fade lifts
  }
}
