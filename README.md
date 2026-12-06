# Zumrud's Personal Portfolio

Personal portfolio website for SITE 1101: Principles of Information Systems.

## AI Chat History

My full conversations with the AI assistants I used to build this project, with my requests and the
AI's answers copied word for word, in the order they happened:

| File | AI assistant | What was built | Dates (2026) |
| --- | --- | --- | --- |
| [CHAT_HISTORY_COPILOT.md](CHAT_HISTORY_COPILOT.md) | GitHub Copilot | The website: Home, About, Projects and Contact pages | 8 Nov – 5 Dec |
| [game/CHAT_HISTORY.md](game/CHAT_HISTORY.md) | Antigravity | First planning step for the resume game | 11 Nov |
| [game/CHAT_HISTORY_CLAUDE.md](game/CHAT_HISTORY_CLAUDE.md) | Claude Code | The resume game, adding it to the website, and the final website tidy-up | 11 Nov – 6 Dec |

`CHAT_HISTORY_COPILOT.md` was converted from Copilot's own chat exports, which are kept in the main
folder as `.json` files.

## Folder structure

```text
Zumrud278.github.io/
├── index.html          Home page
├── about.html          About me
├── projects.html       Projects
├── contact.html        Contact form
├── css/                Site styles (see below)
├── js/                 Site scripts (see below)
├── assets/images/      Site photos and certificate images (see below)
├── assets/icons/       Browser tab and home-screen icons (see below)
├── CHAT_HISTORY_COPILOT.md  AI chat history for the website (see AI Chat History)
├── LICENSE             License for the website code (see below)
├── .nojekyll           Tells GitHub Pages to publish the files as they are
├── .gitignore          Keeps editor and system files out of git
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
    └── CHAT_HISTORY*.md  AI chat histories for the game (see AI Chat History)
```

### CSS files

Every page links `base.css`, then `layout.css`, then only its own page file.

| File | What it is for | Used by |
| --- | --- | --- |
| `css/base.css` | Colors, fonts, reset, and the shared `.button` | All pages |
| `css/layout.css` | Header and navigation, footer, and page width | All pages |
| `css/home.css` | Intro, welcome title, buttons, and profile photo | `index.html` |
| `css/about.css` | Colored tiles, certificates, and achievement button | `about.html` |
| `css/projects.css` | Project cards | `projects.html` |
| `css/contact.css` | Contact stickers and message form | `contact.html` |

### JavaScript files

| File | What it is for | Used by |
| --- | --- | --- |
| `js/nav.js` | Opens and closes the navigation menu on phones | All pages |
| `js/contact-form.js` | Checks the contact form and shows a thank-you message (nothing is sent) | `contact.html` |

### Images

| File | Page |
| --- | --- |
| `assets/images/profile.jpg` | Home (`index.html`) |
| `assets/images/projects/logic-gates.jpeg` | Projects: Logic Gates |
| `assets/images/projects/hour-of-code.jpeg` | Projects: Hour of Code |
| `assets/images/projects/robotics.jpeg` | Projects: Robotics Project |
| `assets/images/certificates/yonca-win.jpg` | About: YONCA achievement certificate |

Image names use lowercase letters and hyphens, with no spaces.

### Icons

All four pages link these icons in their `<head>`.

| File | What it is for |
| --- | --- |
| `assets/icons/favicon.svg` | Browser tab icon: a white "Z" in the site's green, black-bordered box |
| `assets/icons/favicon-32.png` | The same icon as a 32×32 PNG, for browsers without SVG icon support |
| `assets/icons/apple-touch-icon.png` | 180×180 icon used when the site is added to a phone's home screen |

### Other files

- `LICENSE`: the MIT License for the website code (see [License](#license) below).
- `.nojekyll`: tells GitHub Pages not to run Jekyll, so every file is published exactly as it is.

## Run the site locally

There is no build step. Open the repository folder in VS Code, right-click
`index.html` and choose **Open with Live Server** (Live Server extension). Any
other local web server works too, for example:

```bash
python -m http.server 8000
```

and then open <http://localhost:8000/>. The website pages also open directly
from the files, but the game needs a local web server (see below).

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

## License

The original website source code is licensed under the MIT License. Personal
writing, photographs, certificates, and other personal media are not covered
and remain all rights reserved by their respective owners. See [LICENSE](./LICENSE).
