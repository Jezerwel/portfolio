# Portfolio

The portfolio of Jezerwel Griño. The projects stand on a dock as boxes. Choose one and it turns to show its cover. Below the dock is a pond whose fish follow you down the page, a keyboard you can type on and a contract you can try to cheat.

Built with Next.js, TypeScript and Tailwind CSS, and exported as static pages.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev       # http://localhost:3000
```

## How the fun works

- `components/water.tsx` draws the pond and the fish on one canvas.
- `components/play.tsx` holds the GSAP gags: falling boxes, the photo that jumps in, the finger gun, the resume bait and the giant.
- `components/feeder.tsx` and `lib/feeder-scene.ts` show Floyd in 3D with Three.js. `public/work/floyd.glb` is made from the CAD file in the floyd-web-app repository, `docs/hardware/feeder/hagis-feeder.step`.
- They talk to the pond through `tell()` in `lib/pond.ts`. All of it stays still for visitors who ask for reduced motion.

## Change the content

- `lib/projects.ts` holds the projects. Each entry adds a box to the shelf, a row in the list and a page at `/work/<slug>`. Put its images in `public/work`.
- `lib/profile.ts` holds contact links, the one-minute summary, jobs, skills and awards.
- `public/jezerwel-grino-resume.pdf` is the resume download. This repository is public, so leave the phone number out of it.

## Test it

```
npm run build
npm run typecheck
npm run e2e       # Playwright, on desktop and phone sizes
```

The tests run against the build in `out/`, so build first. If Playwright has no browser yet, run `npx playwright install chromium`.

## Publish it

Import the repository in Vercel. It needs no settings or environment variables.
