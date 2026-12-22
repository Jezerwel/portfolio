"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { inView } from "@/lib/in-view";

/* The maker's 87-key layout, as Impact 80 Customizer draws it. */
type Key = { x: number; y: number; w: number; label: string; code: string; row: number; col: number };
const keys: Key[] = [];
const line = (y: number, parts: [row: number, col: number, width: number, gap: number, names: string][]) => {
  let x = 0;
  for (const [row, col, w, gap, names] of parts) {
    x += gap;
    names.split(" ").forEach((name, i) => {
      const [label, code = label] = name.split("=");
      keys.push({ x, y, w, label, code, row, col: col + i });
      x += w;
    });
  }
};
line(0, [
  [0, 0, 1, 0, "Esc=Escape"],
  [0, 1, 1, 1, "F1 F2 F3 F4"],
  [0, 5, 1, 0.5, "F5 F6 F7 F8"],
  [0, 9, 1, 0.5, "F9 F10 F11 F12"],
  [0, 13, 1, 0.25, "Prt=PrintScreen Scr=ScrollLock Pau=Pause"],
]);
line(1.25, [
  [
    1,
    0,
    1,
    0,
    "`=Backquote 1=Digit1 2=Digit2 3=Digit3 4=Digit4 5=Digit5 6=Digit6 7=Digit7 8=Digit8 9=Digit9 0=Digit0 -=Minus =Equal",
  ],
  [1, 13, 2, 0, "Backspace"],
  [1, 14, 1, 0.25, "Ins=Insert Home"],
  [3, 14, 1, 0, "PgUp=PageUp"],
]);
line(2.25, [
  [2, 0, 1.5, 0, "Tab"],
  [2, 1, 1, 0, "Q=KeyQ W=KeyW E=KeyE R=KeyR T=KeyT Y=KeyY U=KeyU I=KeyI O=KeyO P=KeyP [=BracketLeft ]=BracketRight"],
  [2, 13, 1.5, 0, "\\=Backslash"],
  [2, 14, 1, 0.25, "Del=Delete End"],
  [3, 15, 1, 0, "PgDn=PageDown"],
]);
line(3.25, [
  [3, 0, 1.75, 0, "Caps=CapsLock"],
  [3, 1, 1, 0, "A=KeyA S=KeyS D=KeyD F=KeyF G=KeyG H=KeyH J=KeyJ K=KeyK L=KeyL ;=Semicolon '=Quote"],
  [3, 13, 2.25, 0, "Enter"],
]);
line(4.25, [
  [4, 0, 2.25, 0, "Shift=ShiftLeft"],
  [4, 2, 1, 0, "Z=KeyZ X=KeyX C=KeyC V=KeyV B=KeyB N=KeyN M=KeyM ,=Comma .=Period /=Slash"],
  [4, 13, 2.75, 0, "Shift=ShiftRight"],
  [4, 14, 1, 1.25, "↑=ArrowUp"],
]);
line(5.25, [
  [5, 0, 1.25, 0, "Ctrl=ControlLeft Win=MetaLeft Alt=AltLeft"],
  [5, 5, 6.25, 0, "Space"],
  [5, 9, 1.25, 0, "Alt=AltRight Fn Menu=ContextMenu Ctrl=ControlRight"],
  [5, 13, 1, 0.25, "←=ArrowLeft ↓=ArrowDown →=ArrowRight"],
]);
keys.find((k) => k.code === "Equal")!.label = "=";

const W = 18.25,
  H = 6.25;
const mods = (k: Key) => k.w > 1 || k.x > 15 || (k.y === 0 && k.x > 6 && k.x < 11);

export function Keyboard() {
  const board = useRef<HTMLDivElement>(null);
  const caps = useRef<(HTMLSpanElement | null)[]>([]);
  const hue = useRef(150);
  const [last, setLast] = useState<Key | null>(null);

  function press(i: number) {
    const from = keys[i];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    hue.current = (hue.current + 47) % 360;
    setLast(from);
    keys.forEach((key, j) => {
      const away = Math.hypot(key.x + key.w / 2 - from.x - from.w / 2, (key.y - from.y) * 1.1);
      if (still && j !== i) return;
      const light = `oklch(0.82 0.17 ${hue.current + away * 15})`;
      caps.current[j]?.animate(
        {
          backgroundColor: [light, light, getComputedStyle(caps.current[j]!).getPropertyValue("--cap")],
          ...(j === i && !still && { translate: ["0 3px", "0 0", "0 0"] }),
        },
        { duration: j === i ? 900 : 620, delay: away * 42, easing: "ease-out" },
      );
    });
  }

  useEffect(() => {
    let showing = false;
    const seen = new IntersectionObserver((entries) => (showing = inView(entries)), { threshold: 0.6 });
    seen.observe(board.current!);
    const onKey = (event: globalThis.KeyboardEvent) => {
      const focused = document.activeElement === board.current;
      if ((!showing && !focused) || event.repeat) return;
      const i = keys.findIndex((k) => k.code === event.code);
      if (i < 0) return;
      // Space and arrows would scroll the board away while someone types on it.
      if (focused && /^(Space|Arrow|Page|Home|End|Quote|Slash)/.test(event.code) && !event.ctrlKey && !event.metaKey)
        event.preventDefault();
      press(i);
    };
    addEventListener("keydown", onKey);
    return () => {
      seen.disconnect();
      removeEventListener("keydown", onKey);
    };
  }, []);

  const at = (event: PointerEvent) =>
    caps.current.indexOf(
      (document.elementFromPoint(event.clientX, event.clientY) as Element | null)?.closest<HTMLSpanElement>("[data-key]") ?? null,
    );
  const under = useRef(-1);

  return (
    <div data-toy>
      <div
        ref={board}
        tabIndex={0}
        role="group"
        aria-label="Impact 80 keyboard. Type to light it up."
        className="keyboard relative w-full touch-pan-y select-none"
        style={{ aspectRatio: `${W + 0.9} / ${H + 0.9}` }}
        onPointerDown={(event) => {
          under.current = at(event);
          if (under.current >= 0) press(under.current);
        }}
        onPointerMove={(event) => {
          if (!event.buttons) return;
          const i = at(event);
          if (i >= 0 && i !== under.current) press(i);
          under.current = i;
        }}
      >
        <div className="absolute" style={{ inset: `${(0.45 / (H + 0.9)) * 100}% ${(0.45 / (W + 0.9)) * 100}%` }} aria-hidden>
          {keys.map((key, i) => (
            <span
              key={key.code}
              ref={(node) => {
                caps.current[i] = node;
              }}
              data-key={key.code}
              className="cap"
              data-tone={
                key.code === "Escape" || key.code === "Enter" || key.code === "Space" ? "accent" : mods(key) ? "mod" : "alpha"
              }
              style={{
                left: `${(key.x / W) * 100}%`,
                top: `${(key.y / H) * 100}%`,
                width: `${(key.w / W) * 100}%`,
                height: `${100 / H}%`,
              }}
            >
              <span>{key.label === "Space" ? "" : key.label}</span>
            </span>
          ))}
        </div>
      </div>
      <p className="mt-7 text-soft" data-quiet aria-live="off">
        {last
          ? `That was ${last.label}, wired to row ${last.row}, column ${last.col} of the real board.`
          : "Type on your own keyboard, or press and drag across this one."}
      </p>
    </div>
  );
}
