import Phaser from 'phaser';
import { HUD } from '../ui/HUD.js';
import { MobileControls } from '../ui/MobileControls.js';
import { InfoPanel } from '../ui/InfoPanel.js';
import { EndingPanel } from '../ui/EndingPanel.js';
import { ISLANDS } from '../utils/constants.js';
import { RESUME_SECTIONS } from '../data/resume.js';

// On touch screens, one HUD unit is shown at least this many CSS pixels wide
const MIN_TOUCH_UI_SCALE = 0.8;

export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UI' });
  }

  create() {
    const gameScene = this.scene.get('Game');

    // Touch screens get on-screen controls (read by GameScene.update) and phone-sized HUD text
    this.isTouch = this.sys.game.device.input.touch;
    this.hud = new HUD(this, { touch: this.isTouch });
    if (this.isTouch) {
      this.mobileControls = new MobileControls(this);
    }

    // Window resized or phone turned (the view fills the whole browser): re-anchor the HUD
    const onResize = () => this.applyLayout();
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);
    this.applyLayout();

    // Resume information panel (HTML overlay)
    this.panel = new InfoPanel();

    // Ending on the rainbow island: quote + contact card
    this.ending = new EndingPanel({
      onRestart: () => gameScene.restartGame(),
    });

    // Reaching an island: update the level badge and show its resume info
    const onIsland = (index, item = null) => {
      this.hud.setLevel(index);
      const section = RESUME_SECTIONS[ISLANDS[index]?.id];
      // PROJECTS: each project node opens only its own project
      if (section) this.panel.showSection(section, index, section.splitNodes ? (item ?? 0) : null);
    };
    gameScene.events.on('island-changed', onIsland);

    // Star counter
    this.hud.setStars(0, gameScene.stars.total, false);
    const onStar = (count, total) => this.hud.setStars(count, total);
    gameScene.events.on('star-collected', onStar);

    // Balloon ride: show its controls while she's holding the balloon
    // Riding up: she has to set down on the ACHIEVEMENT island
    // (the first time, the controls text waits until the landing preview is over)
    const onGrab = (name) => {
      if (gameScene.ridePreview) return;
      this.hud.setInstructions(name === 'up'
        ? '🎈  ↑ Rise      ← → Drift      ↓ Descend      —  land on ACHIEVEMENT'
        : '🎈  ↑ Rise      ← → Drift      ↓ Descend      (land to let go)');
    };
    // Landing preview: the banner while the camera shows ACHIEVEMENT, then the ride's controls
    const onPreviewStart = () => this.hud.showBanner();
    const onPreviewLeave = () => this.hud.hideBanner();
    const onPreviewEnd = () => { if (gameScene.ride.holding) onGrab('up'); };
    gameScene.events.on('ride-preview-start', onPreviewStart);
    gameScene.events.on('ride-preview-leave', onPreviewLeave);
    gameScene.events.on('ride-preview-end', onPreviewEnd);
    const onLetGo = (onTarget, name, cancelled) => {
      this.hud.setInstructions();
      if (name === 'up' && !onTarget && !cancelled) {
        this.hud.toast('🎈 Grab the balloon again and land on the ACHIEVEMENT island', 3200);
      }
    };
    gameScene.events.on('balloon-grab', onGrab);
    gameScene.events.on('balloon-release', onLetGo);

    // "Follow the stars" hint between SKILLS and ACHIEVEMENT
    const onGuide = (mode) => this.hud.setGuide(mode);
    gameScene.events.on('guide', onGuide);
    if (gameScene.guide) this.hud.setGuide(gameScene.guide);

    // Balloon journey: controls are paused, so say what's happening
    const onJourneyStart = () => this.hud.setInstructions('✦  The balloons are carrying you to the Rainbow…  ✦');
    const onJourneyEnd = () => {
      this.hud.setInstructions();
      this.ending.play();
    };
    gameScene.events.on('journey-start', onJourneyStart);
    gameScene.events.on('journey-complete', onJourneyEnd);

    // Explore Resume button: the whole resume in one panel
    this.events.on('explore-resume', () => this.panel.showAll());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, onResize);
      gameScene.events.off('island-changed', onIsland);
      gameScene.events.off('star-collected', onStar);
      gameScene.events.off('balloon-grab', onGrab);
      gameScene.events.off('balloon-release', onLetGo);
      gameScene.events.off('ride-preview-start', onPreviewStart);
      gameScene.events.off('ride-preview-leave', onPreviewLeave);
      gameScene.events.off('ride-preview-end', onPreviewEnd);
      gameScene.events.off('guide', onGuide);
      gameScene.events.off('journey-start', onJourneyStart);
      gameScene.events.off('journey-complete', onJourneyEnd);
      this.panel.destroy();
      this.ending.destroy();
    });
  }

  // Sizes the HUD layer for the screen. The game is designed at 1280 × 720, so on a phone
  // everything drawn on the canvas shrinks to about half size. On touch screens the UI
  // camera zooms in until the HUD is readable again (zoom is anchored at the top-left).
  applyLayout() {
    const { width, height } = this.scale.gameSize;
    const canvasCssWidth = this.game.canvas.getBoundingClientRect().width || width;
    const cssPerUnit = canvasCssWidth / width;
    const zoom = this.isTouch ? Phaser.Math.Clamp(MIN_TOUCH_UI_SCALE / cssPerUnit, 1, 2) : 1;

    this.cameras.main.setOrigin(0, 0).setZoom(zoom);
    const viewWidth = width / zoom;
    const viewHeight = height / zoom;
    this.hud.layout(viewWidth, viewHeight);
    this.mobileControls?.layout(viewWidth, viewHeight, cssPerUnit * zoom);
  }
}
