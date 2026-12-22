# Portfolio

The portfolio of Jezerwel Griño. The projects stand on a shelf as boxes. Choose one and it turns to show its cover.

Built with Next.js, TypeScript and Tailwind CSS, and exported as static pages.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev       # http://localhost:3000
```

## Change the content

- `lib/projects.ts` holds the projects. Each entry adds a box to the shelf, a row in the list and a page at `/work/<slug>`. Put its images in `public/work`.
- `lib/profile.ts` holds contact links, jobs, skills and awards.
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
