# Design system

JEZERWEL has eight letters and there are eight projects. Each letter floats on the pond in its project's colours, sinks beside that project as the page scrolls, and stands on its case study. The letters are the one loud thing; everything around them stays quiet.

A ninth project cannot simply be added: the name has no ninth letter. Swap one out, or list it in the note under the projects.

## Tokens

- Colours are in `@theme` in `app/globals.css`: paper, ink, soft, line, green, feed. `.water` swaps them to light on dark.
- Each project's colour pair lives in `lib/projects.ts` and is used for its letter, its fish and its case study. `wet()` puts the lighter colour in front for use on dark water.
- One typeface, Archivo. Width and weight do the work: `display` for headings, 88% wide.
- Letter shapes are in `lib/glyphs.ts`. The flat SVG and the 3D block use the same outline, so either can stand in the same place.
- Depth comes from the letters and the water. No card shadows, no hairline tables.

## Type

- Headings: line height 1 to 1.1, tracking about -0.02em.
- Copy that wraps: line height 1.5 or more, at most about 62 characters wide.

## Controls

- Buttons are pills with the `press` utility. Arrow buttons are `RoundButton`.
- Standalone links use `text-link` with enough padding for a 44px tap area.
- One filled button per view. "Feed the fish" is an outline while Resume is on screen.

## Motion

| What | Time | Curve |
| --- | --- | --- |
| Press down, release | 80ms, 150ms | `--ease-out` |
| Hover, caption change | 200ms | `--ease-out` |
| Feeder caption | 250ms | `--ease-out` |
| Colour flooding into a case study | 500ms | `power2.inOut` |

- Bounce belongs to the one-off gags: letters surfacing, "Push me in", "Hire me".
- Hover never moves an element out from under the pointer.
- Anything that can be dragged also works with a button or a link.
- With reduced motion on, go straight to the result: flat letters, no flood.
- Without WebGL the flat letters stay, and every link still works.
