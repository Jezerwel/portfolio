"use client";

import { useEffect, useRef, useState } from "react";
import { usePaused } from "@/components/water";
import { tell } from "@/lib/pond";

const stops = [
  ["work", "Projects"],
  ["proof", "If you only have a minute"],
  ["floyd", "Take Floyd apart"],
  ["try", "Try the work"],
  ["experience", "Experience"],
  ["awards", "Education and awards"],
  ["skills", "Skills"],
  ["contact", "Contact"],
] as const;

/** A float that stays with the visitor once the menu has scrolled away. It says how deep they are and opens a map of the pond. */
export function Depth() {
  const map = useRef<HTMLElement>(null);
  const [{ at, shown, depths }, set] = useState({ at: 0, shown: false, depths: stops.map(() => 0) });
  const paused = usePaused();

  useEffect(() => {
    const measure = () => {
      const pond = document.querySelector(".water-deep")!.getBoundingClientRect().top;
      const tops = stops.map(([id]) => document.getElementById(id)!.getBoundingClientRect().top);
      const shown = pond < 0 && tops[stops.length - 1] > innerHeight * 0.55;
      if (!shown) map.current?.hidePopover?.();
      // One metre for every thousand pixels.
      const next = { at: Math.max(0, tops.findLastIndex((top) => top < innerHeight * 0.45)), shown, depths: tops.map((top) => Math.round((top - pond) / 1000)) };
      set((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    };
    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(document.body);
    addEventListener("scroll", measure, { passive: true });
    return () => {
      sized.disconnect();
      removeEventListener("scroll", measure);
    };
  }, []);

  return (
    <div className="depth water" data-shown={shown || undefined}>
      <button type="button" popoverTarget="depths" aria-label={`${stops[at][1]}, ${depths[at]} metres down. Open the map`} className="depth-float press">
        <svg width="16" height="26" viewBox="0 0 16 26" aria-hidden>
          <path d="M8 0v5M8 21v5" stroke="currentColor" strokeWidth="2" />
          <path d="M1 13a7 8 0 0 1 14 0z" fill="var(--color-feed)" />
          <path d="M1 13a7 8 0 0 0 14 0z" fill="currentColor" />
        </svg>
        {stops[at][1]}
        <span className="text-soft tabular-nums">{depths[at]} m</span>
      </button>
      <nav ref={map} id="depths" popover="auto" aria-label="Map of the page" className="depth-map water">
        <ol>
          {stops.map(([id, label], i) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={i === at ? "location" : undefined} onClick={() => map.current?.hidePopover()}>
                {label}
                <span className="text-soft tabular-nums">{depths[i]} m</span>
              </a>
            </li>
          ))}
        </ol>
        <button type="button" className="text-link min-h-11 cursor-pointer px-4 motion-reduce:hidden" onClick={() => tell("pause", !paused)}>
          {paused ? "Let the fish swim" : "Pause the fish"}
        </button>
      </nav>
    </div>
  );
}
