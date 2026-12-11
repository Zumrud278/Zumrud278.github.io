# Zumrud's Personal Portfolio

My personal portfolio website, made for SITE 1101: Principles of Information Systems.

**Live site:** <https://zumrud278.github.io>

## Pages

| Page | What is on it |
| --- | --- |
| Home (`index.html`) | A short introduction about me |
| About (`about.html`) | Who I am, my studies, certificates, the YONCA win and a hackathon |
| Projects (`projects.html`) | Three projects: Logic Gates, Hour of Code and a Robotics Project |
| Contact (`contact.html`) | My contact details and a message form (a demo: nothing is sent) |
| Game (`game/index.html`) | My resume as a small browser game |

## Folder structure

```text
Zumrud278.github.io/
├── index.html        Home page
├── about.html        About page
├── projects.html     Projects page
├── contact.html      Contact page
├── css/              Styles
├── js/               Scripts
├── assets/
│   ├── images/       Photos and certificate images
│   └── icons/        Browser tab and home-screen icons
├── game/             The resume game
│   ├── index.html    Game page
│   ├── src/          Game code
│   ├── assets/       Game images
│   ├── vendor/       The Phaser library
│   └── README.md     Guide to the game's code
├── LICENSE           License
└── .nojekyll         Tells GitHub Pages to publish the files as they are
```

## CSS files

Every page uses `base.css` and `layout.css`, plus its own page file.

| File | What it is for |
| --- | --- |
| `css/base.css` | Colors, fonts, reset and the shared button style (all pages) |
| `css/layout.css` | Header, navigation, footer and page width (all pages) |
| `css/home.css` | Home page: intro, title, buttons and profile photo |
| `css/about.css` | About page: colored tiles, certificates and achievement button |
| `css/projects.css` | Projects page: title and project cards |
| `css/contact.css` | Contact page: title, contact stickers and message form |

## JavaScript files

| File | What it is for |
| --- | --- |
| `js/nav.js` | Opens and closes the navigation menu on phones (all pages) |
| `js/contact-form.js` | Checks the contact form and shows a thank-you message (nothing is sent) |

## The resume game

A 2D platformer made with [Phaser 3](https://phaser.io/). A girl explorer walks,
jumps and rides balloons across floating islands. Each island shows one part of
my resume: **Education**, **Skills**, **Projects** and **Achievement**.

**Controls**

- Computer: ← → or A / D to move, ↑ / W / Space to jump. On the balloon, ↑ / W rises and ↓ / S goes down.
- Phone: hold the phone sideways, then swipe or use the on-screen arrows and JUMP button.

The game needs a local web server to run (see below). It does not work if you
open `game/index.html` straight from the file.

## Run the site locally

There is no build step. Use one of these:

- In VS Code, right-click `index.html` and choose **Open with Live Server** (Live Server extension).
- Or run this in the project folder, then open <http://localhost:8000/>:

```bash
python -m http.server 8000
```

## License

The website code is under the MIT License. My personal writing, photos,
certificates and other personal media are not covered and remain all rights
reserved. See [LICENSE](./LICENSE).
