/** Messages anything on the page can send to the pond. Screen coordinates. */
export type PondEvents = {
  drop: { x?: number; y?: number; vx?: number; count: number };
  splash: { x: number; force: number };
  scare: { x: number; y: number; reach: number };
  giant: undefined;
  pause: boolean;
};

export function tell<K extends keyof PondEvents>(name: K, ...[detail]: PondEvents[K] extends undefined ? [] : [PondEvents[K]]) {
  window.dispatchEvent(new CustomEvent(`pond:${name}`, { detail }));
}

/** The water's surface at a given x: how far it is from rest, and where that is on screen. Set while there is a pond. */
export const surface: { wave?: (x: number) => number; y?: (x: number) => number } = {};
