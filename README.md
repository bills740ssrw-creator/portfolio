# Deepanshu — Portfolio

A minimal, motion-led portfolio for Deepanshu, an independent developer in Rewari, India.

- Interactive 3D project carousel in the hero (Three.js, drag or use arrow buttons)
- Real screenshots of live projects
- An 8-second 3D motion loop rendered from code (`public/media/motion-loop.mp4`)
- Selected work, more live work, and a short lab list
- Direct email and WhatsApp contact

## Stack

React 19, Vite 8, Three.js. Fonts are Bricolage Grotesque and Manrope from Google Fonts.

## Commands

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm run preview  # preview the build
npm run lint     # oxlint
```

Live on Vercel: https://deepanshu-site.vercel.app

The site also deploys to GitHub Pages from `dist/` through `.github/workflows/deploy.yml`.

## Editing content

Project titles, links, screenshots, and service copy live in `src/data/projects.js`.
Screenshots are in `public/shots/`. Contact details are in the `contact` export of the same data file.

## Regenerating the motion loop

`scripts/motion-scene.html` holds the Three.js scene. `scripts/render-motion.mjs` renders 192 frames in headless Edge and encodes them with ffmpeg:

```bash
node scripts/render-motion.mjs        # writes motion-loop.mp4 and motion-poster.jpg
node scripts/render-motion.mjs --still
```

Requires ffmpeg on PATH and `playwright-core`. Set `EDGE_PATH` if Edge is installed somewhere other than the default Windows path. The script also falls back to a normal Playwright browser when available.
