# Resume Game

A 2D platformer made with [Phaser 3](https://phaser.io/) that shows my resume as floating islands.
It is part of my portfolio website: see the main [README](../README.md) for how to play and run it.

## Code structure

| Folder | What it holds |
| --- | --- |
| `src/main.js` | Starts the game with the three scenes |
| `src/config/` | Phaser settings (size, physics, scaling) |
| `src/scenes/` | `BootScene` loads images, `GameScene` runs the world, `UIScene` shows the HUD and cards |
| `src/entities/` | Things in the world: player, islands, bridges, balloon ride, stars |
| `src/effects/` | Background layers, scenery, island decorations, guide coins, rainbow island |
| `src/art/` | Background art drawn in code |
| `src/ui/` | On-screen interface: HUD and phone buttons (drawn by Phaser); info cards, picture zoom viewer and ending card (HTML overlays), and their CSS |
| `src/data/resume.js` | The resume text shown in the game: edit this to change the content |
| `src/utils/` | Shared constants (world size, physics, island positions, colors) and image helpers |
| `assets/` | Game images |
| `vendor/phaser/` | The Phaser library, so the game runs with no build step |

`package.json` and `vite.config.js` are only needed to update Phaser (`npm run update-phaser`)
or to run a development server (`npm run dev`); the published game does not use them.
