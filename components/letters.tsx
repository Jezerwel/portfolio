"use client";

import { useEffect, useRef } from "react";
import { glyphs, LETTERS } from "@/lib/glyphs";
import { inView } from "@/lib/in-view";
import { projects, wet } from "@/lib/projects";

/** A flat letter. It holds the place of the 3D one, and stands in for it when there is no 3D. */
export function Glyph({ i, face, side }: { i: number; face: string; side: string }) {
  const { width, path } = glyphs[LETTERS[i]];
  return (
    <svg viewBox={`0 0 ${width} 1`} className="glyph" aria-hidden>
      <path d={path} fill={side} transform="translate(0.035 0.025)" />
      <path d={path} fill={face} />
    </svg>
  );
}

const darker = (hex: string) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.55).toString(16).padStart(2, "0")).join("")}`;

/** Turns every glyph on the page into a floating 3D block. */
export function Letters() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const view = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const opened = performance.now();
    let stop = () => {},
      gone = false;

    async function start() {
      const { createLetters } = await import("@/lib/letters-scene");
      if (gone || calm.matches) return;
      const find = (name: string, i: number) => document.querySelector(`[data-${name}="${i}"]`);
      const slots = projects.flatMap((project, i) => {
        const from = find("from", i);
        const { body, mark } = wet(project);
        const solo = from?.hasAttribute("data-solo");
        // Alone on its case study, a letter stands on the project's own colour.
        const [face, side] = solo ? [project.ink, darker(project.color)] : [project.color, project.ink];
        return from ? [{ letter: LETTERS[i], from, to: find("to", i), face, side, deepFace: body, deepSide: mark }] : [];
      });
      if (!slots.length) return;
      // They come up from the deep, unless the visitor has already seen them or started reading.
      const rise = scrollY < innerHeight * 0.2 && performance.now() - opened < 1500;
      const scene = createLetters(view, slots, rise);
      root.dataset.letters = "ready";

      const near = new Set<Element>();
      const seen = new IntersectionObserver(
        (entries) => {
          for (const e of entries) inView([e]) ? near.add(e.target) : near.delete(e.target);
          scene.play(near.size > 0);
        },
        { rootMargin: "60%" },
      );
      for (const { from, to } of slots) for (const el of [from, to]) if (el) seen.observe(el);
      const sized = new ResizeObserver(() => scene.resize());
      sized.observe(view);
      const onPause = (event: Event) => scene.pause((event as CustomEvent<boolean>).detail);
      addEventListener("pond:pause", onPause);
      stop = () => {
        delete root.dataset.letters;
        seen.disconnect();
        sized.disconnect();
        removeEventListener("pond:pause", onPause);
        scene.dispose();
      };
    }

    const reset = () => {
      stop();
      stop = () => {};
      if (!calm.matches) start().catch(() => {}); // The flat letters stay.
    };
    reset();
    calm.addEventListener("change", reset);
    return () => {
      gone = true;
      calm.removeEventListener("change", reset);
      stop();
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-10 h-lvh w-full" />;
}
