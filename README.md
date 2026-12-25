# Portfolio

The portfolio of Jezerwel Griño. JEZERWEL has eight letters and there are eight projects, so each letter is a 3D block that floats on a pond and opens one of them. Scroll and the letters sink to their projects. The pond's fish follow you down the page, past a keyboard you can type on and a contract you can try to cheat.

Built with Next.js, TypeScript and Tailwind CSS, and exported as static pages.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev       # http://localhost:3000
```

## How the fun works

- `components/water.tsx` draws the pond and the fish on one canvas.
- `components/letters.tsx` and `lib/letters-scene.ts` draw the 3D letters. `components/flood.tsx` spreads a project's colour into its page.
- `components/depth.tsx` is the float that shows how deep you are and opens a map of the page.
- `components/skills.tsx` lists the skills. Pressing one calls over the fish of the projects that used it.
- `components/play.tsx` holds the GSAP gags: the photo that jumps in, the finger gun, the resume bait and the giant.
- `components/feeder.tsx` and `lib/feeder-scene.ts` show Floyd in 3D with Three.js. `public/work/floyd.glb` is made from the CAD file in the floyd-web-app repository, `docs/hardware/feeder/hagis-feeder.step`.
- They talk to the pond through `tell()` in `lib/pond.ts`. All of it stays still for visitors who ask for reduced motion.

## Change the content

- `lib/projects.ts` holds the projects. Each entry belongs to one letter of the name, and gets a row in the list and a page at `/work/<slug>`. Put its images in `public/work`.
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
