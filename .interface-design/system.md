# Design system

The home page is a shelf of project boxes over a fish pond. The boxes carry the colour; everything around them stays quiet.

## Tokens

- Colours are in `@theme` in `app/globals.css`: paper, ink, soft, line, green, feed. `.water` swaps them to light on dark.
- Each project's colour pair lives in `lib/projects.ts` and is used for its box, its fish and its case study.
- One typeface, Archivo. Width and weight do the work: `display` for headings, 88% wide.
- Depth comes from the boxes and the water. No card shadows, no hairline tables.

## Type

- Headings: line height 1 to 1.1, tracking about -0.02em.
- Copy that wraps: line height 1.5 or more, at most about 62 characters wide.

## Controls

- Buttons are pills with the `press` utility. Arrow buttons are `RoundButton`.
- Standalone links use `text-link` with enough padding for a 44px tap area.
- One filled button per view. "Feed the fish" is an outline while Resume is on screen.
- Focus rings go inside boxes, because neighbouring boxes cover a ring drawn outside.

## Motion

| What | Time | Curve |
| --- | --- | --- |
| Press down, release | 80ms, 150ms | `--ease-out` |
| Hover, caption change | 200ms | `--ease-out` |
| Feeder caption | 250ms | `--ease-out` |
| Box turning, by pointer | 600ms | `--ease-out` |
| Box turning, by arrow key | 150ms | `--ease-out` |

- Bounce belongs to the one-off gags: boxes landing, "Push me in", "Hire me".
- Hover never moves an element out from under the pointer.
- Anything that can be dragged also works with a button or a link.
- With reduced motion on, go straight to the result.
