# Zumrud's Personal Portfolio

Personal portfolio website for SITE 1101: Principles of Information Systems.

## Resume game

The site includes a small browser game, opened with the **Game** link in the
navigation bar or footer (`game/index.html`). It is a 2D side-scrolling
platformer made with [Phaser 3](https://phaser.io/): a girl explorer walks,
jumps and rides balloons across floating islands, and each island shows one
part of my resume:

| Island | What it shows |
| --- | --- |
| Education | My degree at ADA University and my progress through it |
| Skills | My programming languages and their levels |
| Projects | Three projects: logic gates, Hour of Code and a robotics project |
| Achievement | The YONCA AI farm planner win, with the certificate |

**Controls:** ← → or A / D to move, ↑ / W / Space to jump. On phones, use the
on-screen buttons. The **Back to Home** link in the top-right corner returns to
this website.

The game runs straight from the files, with no build step: Phaser is included in
`game/vendor/phaser/`, and every path in the game is relative, so it works both
on GitHub Pages and locally. To run it locally, serve the repository folder with
a local web server (for example the Live Server extension in VS Code) and open
`game/index.html`. Opening the file directly (`file://`) does not work, because
browsers block JavaScript modules there.

The game is developed in its own repository (`game--for-resume`) and was added
here with `git subtree` under `game/`. To bring in later changes from that
repository:

```bash
git subtree pull --prefix=game <game-repository-url> main
```

## Folder structure

```text
Zumrud278.github.io/
├── index.html          Home page
├── about.html          About me
├── projects.html       Projects
├── contact.html        Contact form
├── css/                Site styles (base, layout, components)
├── js/main.js          Site navigation menu and contact form
├── assets/images/      Site photos and certificate images
└── game/               The resume game (added with git subtree)
    ├── index.html      Game page (main file)
    ├── src/            Game code
    │   ├── main.js         Starts the game
    │   ├── config/         Phaser game settings
    │   ├── scenes/         Boot (loading), Game (world) and UI (HUD, cards) scenes
    │   ├── entities/       Player, islands, bridges, balloons, stars
    │   ├── effects/        Background, decorations, final island
    │   ├── art/            Background art drawn in code
    │   ├── ui/             Info cards, HUD, ending card and their CSS
    │   ├── data/resume.js  The resume content shown in the game
    │   └── utils/          Game settings and layout constants
    ├── assets/         Game images (character, islands, backgrounds, icons)
    ├── vendor/phaser/  Phaser library (MIT license)
    └── CHAT_HISTORY*.md  Development notes copied from the game repository
```

## License

The original website source code is licensed under the MIT License. Personal
writing, photographs, certificates, and other personal media are not covered
and remain all rights reserved by their respective owners. See [LICENSE](./LICENSE).
