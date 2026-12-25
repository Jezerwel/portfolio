"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { useFlood } from "@/components/flood";
import { inView } from "@/lib/in-view";
import { type PondEvents, surface, tell } from "@/lib/pond";

/* The pond. Fish live in page depth, so they swim after the
   visitor instead of scrolling past. One canvas, drawn only while it is on screen. */

const AIR = 30; // strip of sky above the surface
const COLUMN = 12; // width of one surface spring

type FishLook = { body: string; mark: string; eye?: string };
/** Every fish is a project: point at one to read its name, press it to open the page. */
type Swimmer = FishLook & { name: string; href: string; color: string };
type Fish = Swimmer & {
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: number;
  side: number;
  size: number;
  beat: number;
  mood: number;
  fear: number;
  alpha: number;
  tx: number;
  ty: number;
};
type Pellet = { x: number; y: number; vx: number; vy: number; r: number; wet: boolean; age: number };

export function Water({ looks, children }: { looks: Swimmer[]; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flood = useFlood();
  const openPage = useRef(flood);
  openPage.current = flood;

  useEffect(() => {
    const water = root.current!;
    const view = canvas.current!;
    const ctx = view.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0,
      height = 0,
      cam = 0,
      floor = 0,
      open = 0,
      frame = 0,
      before = 0,
      visible = false,
      paused = false;
    let quiet: DOMRect[] = [];
    let springs: { y: number; v: number }[] = [];
    let pellets: Pellet[] = [];
    let drops: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    let places: PondEvents["school"] = [];
    let spots: ({ x: number; y: number } | undefined)[] = [];
    let mouse: { x: number; y: number } | undefined;
    let named: Fish | undefined;
    let namedUntil = 0;
    const giant = { x: 0, y: 0, beat: 0, face: 1 };
    let passing: gsap.core.Tween | undefined;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--color-paper");
    const type = `600 16px ${getComputedStyle(water).fontFamily}`;

    const fish: Fish[] = looks.map((look, i) => ({
      ...look,
      x: 0,
      y: 0,
      vx: i % 2 ? 1 : -1,
      vy: 0,
      face: i % 2 ? 1 : -1,
      side: i % 2 ? 1 : -1,
      size: 0,
      beat: i,
      mood: 0,
      fear: 0,
      alpha: 0,
      tx: 0,
      ty: 0,
    }));

    function measure() {
      const box = water.getBoundingClientRect();
      cam = Math.max(0, -box.top);
      floor = cam + innerHeight - Math.max(0, box.top);
      // Open water starts under the project caption, so that is where fish live and eat.
      const caption = water.querySelector("[data-quiet]");
      open = caption ? caption.getBoundingClientRect().bottom - box.top : AIR;
      const origin = view.getBoundingClientRect().top;
      quiet = [...water.querySelectorAll("[data-quiet]")]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.height && r.bottom > 0 && r.top < innerHeight)
        .map((r) => new DOMRect(r.x - 14, r.y - origin - 8, r.width + 28, r.height + 16));
      spots = places.map((el) => {
        const r = el?.getBoundingClientRect();
        // A place that has scrolled away lets its fish go.
        return r && r.bottom > 0 && r.top < innerHeight ? { x: r.x + r.width / 2, y: r.y + r.height / 2 - box.top } : undefined;
      });
    }

    /** The fish at a point on screen. While there is food about, a press always means more food. */
    function fishAt({ x, y }: { x: number; y: number }) {
      if (pellets.length) return;
      const top = view.getBoundingClientRect().top;
      return fish.findLast((f, i) => {
        const reach = f.size * (f === named ? 0.7 : 0.52);
        return !spots[i] && f.alpha > 0.6 && Math.abs(f.x - x) < reach && Math.abs(f.y - cam + top - y) < reach * 0.62;
      });
    }

    const band = () => ({ top: Math.max(open + 34, cam + 50), bottom: Math.max(open + 80, floor - 34) });

    function wander(f: Fish) {
      const { top, bottom } = band();
      f.tx = rand(width * 0.04, width * 0.96);
      f.ty = rand(top, bottom);
    }

    function resize() {
      const scale = Math.min(devicePixelRatio, 2);
      const first = !width;
      width = view.clientWidth;
      height = view.clientHeight;
      view.width = width * scale;
      view.height = height * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      springs = Array.from({ length: Math.ceil(width / COLUMN) + 2 }, () => ({ y: 0, v: 0 }));
      measure();
      fish.forEach((f, i) => {
        f.size = (width < 768 ? 52 : 84) * (1 + ((i * 5) % 8) / 14);
        if (!first) return;
        wander(f);
        f.x = (width * (i + 0.6)) / looks.length;
        f.y = f.ty;
      });
      if (still.matches) draw(0);
    }

    function poke(x: number, force: number) {
      const at = springs[Math.round(x / COLUMN)];
      if (at) at.v += force;
    }

    function step(dt: number, time: number) {
      const k = dt * 60;
      for (const s of springs) s.v = (s.v - s.y * 0.02 * k) * Math.pow(0.965, k);
      for (let i = 1; i < springs.length - 1; i++) {
        springs[i].v += (springs[i - 1].y + springs[i + 1].y - 2 * springs[i].y) * 0.11 * k;
      }
      for (const s of springs) s.y += s.v * k;

      for (const p of pellets) {
        p.age += dt;
        if (!p.wet) {
          p.vy += 620 * dt;
          if (p.y >= AIR) {
            p.wet = true;
            poke(p.x, 1.6);
            p.vy = 60;
            p.vx *= 0.3;
          }
        } else {
          p.vy += ((p.y < open + 20 ? 85 : 24) - p.vy) * 1.6 * dt;
          p.vx += Math.sin(time / 500 + p.r * 9) * 8 * dt - p.vx * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      pellets = pellets.filter((p) => p.age < 16 && p.y < floor + 60);

      for (const d of drops) {
        d.vy += 1100 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
      }
      drops = drops.filter((d) => d.y < AIR + 6);

      const { top, bottom } = band();
      for (const [i, f] of fish.entries()) {
        f.fear = Math.max(0, f.fear - dt);
        // A long jump down the page: come in from just outside the view.
        if (f.y < cam - 260) f.y = cam - 80;
        if (f.y > floor + 260) f.y = floor + 80;

        const spot = spots[i];
        let food: Pellet | undefined,
          near = 520;
        for (const p of pellets) {
          const d = Math.hypot(p.x - f.x, p.y - f.y);
          if (!spot && !f.fear && p.wet && p.y > open + 10 && d < near) {
            near = d;
            food = p;
          }
        }
        f.mood += ((food ? 1 : 0) - f.mood) * Math.min(1, dt * 4);
        if (food && near < f.size * 0.3) {
          pellets.splice(pellets.indexOf(food), 1);
          f.size *= f.size < (width < 768 ? 95 : 165) ? 1.012 : 1;
        }
        if (!spot && !food && (Math.hypot(f.tx - f.x, f.ty - f.y) < 60 || f.ty < top - 20 || f.ty > bottom + 20)) wander(f);
        const gx = (spot?.x ?? food?.x ?? f.tx) - f.x,
          gy = (spot?.y ?? food?.y ?? f.ty) - f.y,
          far = Math.hypot(gx, gy) || 1;
        const lost = f.y < cam || f.y > floor ? 2.4 : 1;
        // Called fish slow down as they arrive. One that is being pointed at waits.
        const speed = spot ? Math.min(520, far * 2.4) : (46 + f.size * 0.16 + f.mood * 170 + f.fear * 330) * lost * (f === named ? 0.1 : 1);
        const turn = spot ? dt * 5 : dt * (f === named ? 6 : food ? 4.5 : f.fear ? 0.5 : 1.1) * lost;
        f.vx += ((gx / far) * speed - f.vx) * turn;
        f.vy += ((gy / far) * speed * 0.8 - f.vy) * turn;
        for (const o of fish) {
          const dx = f.x - o.x,
            dy = f.y - o.y,
            d = Math.hypot(dx, dy),
            room = (f.size + o.size) * 0.42;
          if (!spot && o !== f && d < room && d > 0) {
            f.vx += (dx / d) * 60 * dt;
            f.vy += (dy / d) * 90 * dt;
          }
        }
        f.x += f.vx * dt;
        f.y = Math.max(AIR + f.size * 0.28, f.y + f.vy * dt);
        if (Math.abs(f.vx) > 6) f.side = Math.sign(f.vx);
        f.face += (f.side - f.face) * Math.min(1, dt * 11);
        f.beat += dt * (5 + Math.hypot(f.vx, f.vy) * 0.055);
      }
    }

    function draw(dt: number) {
      const c = ctx!;
      c.clearRect(0, 0, width, height);
      if (passing?.isActive()) {
        c.globalAlpha = 0.8;
        drawFish(
          c,
          {
            ...GIANT,
            x: giant.x,
            vx: giant.face * 90,
            vy: 0,
            face: giant.face,
            size: Math.max(620, width * 0.8),
            beat: giant.beat,
          },
          giant.y - cam,
        );
      }
      for (const [i, f] of fish.entries()) {
        const spot = spots[i];
        // Nothing swims while the pond is still, so a called fish is simply there.
        if (spot && (!dt || paused)) Object.assign(f, spot, { vx: f.side, vy: 0 });
        const y = f.y - cam,
          half = f.size / 2;
        // Fish fade behind words so the text always wins.
        const behind = !spot && quiet.some(
          (r) => f.x + half > r.left && f.x - half < r.right && y + half * 0.5 > r.top && y - half * 0.5 < r.bottom,
        );
        const goal = behind ? 0.13 : 1;
        f.alpha = dt ? f.alpha + (goal - f.alpha) * Math.min(1, dt * 7) : goal;
        c.globalAlpha = f.alpha;
        drawFish(c, f, y);
      }
      c.globalAlpha = 1;
      if (named) {
        c.font = type;
        const half = c.measureText(named.name).width / 2 + 12,
          x = Math.max(half + 4, Math.min(width - half - 4, named.x)),
          y = named.y - cam + named.size * 0.36 + 18;
        c.beginPath();
        c.roundRect(x - half, y - 15, half * 2, 30, 15);
        c.fillStyle = "#e9efec";
        c.fill();
        c.fillStyle = "#10191b";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(named.name, x, y + 1);
      }
      c.fillStyle = "#e9b872";
      for (const p of pellets) {
        c.beginPath();
        c.ellipse(p.x, p.y - cam, p.r, p.r * 0.8, 0, 0, 7);
        c.fill();
      }
      if (cam < AIR + 40) {
        c.beginPath();
        c.moveTo(0, -cam - 2);
        springs.forEach((s, i) => c.lineTo(i * COLUMN, AIR - cam + s.y));
        c.lineTo(width, -cam - 2);
        c.fillStyle = paper;
        c.fill();
        c.beginPath();
        springs.forEach((s, i) => c.lineTo(i * COLUMN, AIR - cam + s.y));
        c.strokeStyle = "rgb(255 255 255 / 0.55)";
        c.lineWidth = 2;
        c.stroke();
        // Spray flies through the strip of sky, so it is water coloured against the sky.
        c.fillStyle = "#2f7f6c";
        for (const d of drops) {
          c.beginPath();
          c.arc(d.x, d.y - cam, d.r, 0, 7);
          c.fill();
        }
      }
    }

    function tick(time: number) {
      const dt = Math.min(0.04, (time - before) / 1000 || 0.016);
      before = time;
      if (mouse) point(fishAt(mouse));
      else if (time > namedUntil) point(undefined);
      if (!paused) step(dt, time);
      if (!paused && cam < AIR) springs.forEach((s, i) => (s.v += Math.sin(time / 700 + i * 0.35) * 0.009));
      draw(dt);
      frame = requestAnimationFrame(tick);
    }

    function point(f: Fish | undefined) {
      named = f;
      water.style.cursor = f ? "pointer" : "";
    }

    function run() {
      cancelAnimationFrame(frame);
      if (still.matches) {
        fish.forEach((f, i) => {
          wander(f);
          f.x = (width * (i + 0.6)) / looks.length;
          f.y = f.ty;
        });
        draw(0);
      } else if (visible) frame = requestAnimationFrame(tick);
    }

    function onScroll() {
      mouse = undefined;
      measure();
      if (still.matches) run();
    }
    function onDrop(event: Event) {
      if (still.matches || paused) return;
      const { x, y, vx, count } = (event as CustomEvent<PondEvents["drop"]>).detail;
      const box = view.getBoundingClientRect();
      // Pellets fall out of Floyd's letter while it floats.
      const floyd = document.querySelector('[data-hopper]')?.getBoundingClientRect();
      const from = x ?? (cam < AIR && floyd ? Math.min(width - 40, Math.max(40, floyd.x + floyd.width / 2)) : width / 2);
      const spread = x === undefined ? 90 : 34;
      for (let i = 0; i < count && pellets.length < 90; i++) {
        const py = y === undefined ? cam : y - box.top + cam;
        pellets.push({
          x: from + rand(-8, 8),
          y: py + rand(-6, 6),
          vx: vx === undefined ? rand(-spread, spread) : vx * rand(0.6, 1.25),
          vy: vx === undefined ? rand(0, 40) : rand(-170, 120),
          r: rand(2.4, 4),
          wet: py > AIR,
          age: 0,
        });
      }
    }
    function onClick(event: MouseEvent) {
      if ((event.target as Element).closest("a, button, input, [data-toy]") || getSelection()?.toString()) return;
      // A mouse has already read the name. A finger reads it with the first tap and opens it with the second.
      const f = fishAt({ x: event.clientX, y: event.clientY });
      if (f && f === named) return openPage.current(f.href, f.color, event.clientX, event.clientY);
      point(f);
      namedUntil = performance.now() + 4000;
      if (still.matches) return draw(0);
      if (f) return;
      tell("drop", { x: event.clientX, y: event.clientY, count: 7 });
    }
    function onMove(event: PointerEvent) {
      if (event.pointerType === "mouse") {
        const over = event.target as Element;
        const free = water.contains(over) && !over.closest("a, button, input, [data-toy], [data-quiet]");
        mouse = free ? { x: event.clientX, y: event.clientY } : undefined;
        if (still.matches) {
          const f = mouse && fishAt(mouse);
          if (f !== named) {
            point(f);
            draw(0);
          }
        }
      }
      const y = event.clientY - view.getBoundingClientRect().top;
      if (cam < AIR && Math.abs(y - AIR) < 26)
        poke(event.clientX, Math.max(-0.7, Math.min(0.7, event.movementY * 0.12 + event.movementX * 0.02)));
    }
    function onSplash(event: Event) {
      if (still.matches || paused) return;
      const { x, force } = (event as CustomEvent<PondEvents["splash"]>).detail;
      for (let i = -2; i <= 2; i++) poke(x + i * COLUMN, force / (1 + Math.abs(i)) / 2);
      for (let i = 0; i < Math.abs(force) * 1.4; i++) {
        drops.push({
          x: x + rand(-14, 14),
          y: AIR,
          vx: rand(-1, 1) * (40 + Math.abs(force) * 9),
          vy: -rand(60, 130 + Math.abs(force) * 11),
          r: rand(1.5, 4),
        });
      }
    }
    function scare(x: number, y: number, reach: number) {
      for (const f of fish) {
        const dx = f.x - x,
          dy = f.y - y,
          d = Math.hypot(dx, dy) || 1;
        if (d > reach) continue;
        f.fear = 1.3 * (1 - d / reach) + 0.3;
        f.vx = (dx / d) * 620 * f.fear;
        f.vy = (dy / d) * 260 * f.fear;
      }
    }
    function onScare(event: Event) {
      if (still.matches || paused) return;
      const { x, y, reach } = (event as CustomEvent<PondEvents["scare"]>).detail;
      scare(x, y - view.getBoundingClientRect().top + cam, reach);
    }
    function onGiant() {
      if (still.matches || paused || passing?.isActive()) return;
      const size = Math.max(620, width * 0.8);
      giant.y = (cam + floor) / 2;
      passing = gsap.fromTo(
        giant,
        { x: -size * 0.6 },
        {
          x: width + size * 0.7,
          duration: 9,
          ease: "none",
          onUpdate() {
            giant.beat += 0.03;
            giant.y += ((cam + floor) / 2 - giant.y) * 0.02;
            // Everyone else gets out of its way.
            for (const f of fish) if (!f.fear && Math.abs(f.x - giant.x - size * 0.4) < 150) scare(f.x - 60, giant.y, 400);
          },
        },
      );
    }
    function onSchool(event: Event) {
      places = (event as CustomEvent<PondEvents["school"]>).detail;
      measure();
      if (still.matches) run();
    }
    function onPause(event: Event) {
      paused = (event as CustomEvent<boolean>).detail;
      passing?.paused(paused);
    }

    surface.wave = (x) => springs[Math.max(0, Math.min(springs.length - 1, Math.round(x / COLUMN)))]?.y ?? 0;
    surface.y = (x) => water.getBoundingClientRect().top + AIR + surface.wave!(x);
    const seen = new IntersectionObserver((entries) => {
      visible = inView(entries);
      run();
    });
    const sized = new ResizeObserver(resize);
    resize();
    seen.observe(water);
    sized.observe(view);
    sized.observe(water);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pond:drop", onDrop);
    addEventListener("pond:splash", onSplash);
    addEventListener("pond:scare", onScare);
    addEventListener("pond:giant", onGiant);
    addEventListener("pond:pause", onPause);
    addEventListener("pond:school", onSchool);
    addEventListener("pointermove", onMove, { passive: true });
    water.addEventListener("click", onClick);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      surface.wave = surface.y = undefined;
      seen.disconnect();
      sized.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pond:drop", onDrop);
      passing?.kill();
      removeEventListener("pond:splash", onSplash);
      removeEventListener("pond:scare", onScare);
      removeEventListener("pond:giant", onGiant);
      removeEventListener("pond:pause", onPause);
      removeEventListener("pond:school", onSchool);
      removeEventListener("pointermove", onMove);
      water.removeEventListener("click", onClick);
      still.removeEventListener("change", run);
    };
  }, [looks]);

  return (
    <div ref={root} className="water water-deep relative">
      <canvas ref={canvas} className="pointer-events-none sticky top-0 -mb-[100svh] block h-svh w-full" aria-hidden />
      {/* Its own box, so letters pulled up through the surface leave the water where it is. */}
      <div className="relative flow-root">{children}</div>
    </div>
  );
}

const GIANT = { body: "#062822", mark: "#031a16", eye: "#2b5d4e" };

/** A tilapia seen from the side. The tail fin narrows and widens as it beats. */
function drawFish(
  c: CanvasRenderingContext2D,
  f: FishLook & Pick<Fish, "x" | "vx" | "vy" | "face" | "size" | "beat">,
  y: number,
) {
  const s = f.size / 100;
  const sway = Math.sin(f.beat);
  const tail = 0.72 + 0.28 * sway;
  c.save();
  c.translate(f.x, y);
  c.scale((Math.abs(f.face) < 0.25 ? 0.25 * (Math.sign(f.face) || 1) : f.face) * s, s);
  c.rotate(Math.max(-0.5, Math.min(0.5, Math.atan2(f.vy, Math.abs(f.vx) + 20))));

  c.fillStyle = f.mark;
  c.beginPath(); // dorsal fin
  c.moveTo(20, -20);
  c.quadraticCurveTo(2, -37, -18, -29);
  c.quadraticCurveTo(-28, -27, -35, -19 + sway);
  c.lineTo(-26, -9);
  c.closePath();
  c.fill();
  c.beginPath(); // anal fin
  c.moveTo(-8, 18);
  c.quadraticCurveTo(-20, 30, -33, 20 - sway);
  c.lineTo(-26, 8);
  c.closePath();
  c.fill();
  c.beginPath(); // tail
  c.moveTo(-32, 0);
  c.quadraticCurveTo(-42, -4, -36 - 24 * tail, -20);
  c.quadraticCurveTo(-32 - 20 * tail, 0, -36 - 24 * tail, 20);
  c.quadraticCurveTo(-42, 4, -32, 0);
  c.fill();

  const body = new Path2D("M50 1 C44 -13 24 -25 4 -24 C-14 -23 -28 -11 -40 -6 L-40 6 C-28 11 -14 21 4 22 C24 23 44 14 50 1 Z");
  c.fillStyle = f.body;
  c.fill(body);
  c.save();
  c.clip(body);
  c.fillStyle = f.mark;
  c.globalAlpha *= 0.32;
  for (const x of [8, -7, -21, -33]) c.fillRect(x, -26, 6, 34);
  c.restore();

  c.strokeStyle = f.mark;
  c.lineWidth = 1.8;
  c.lineCap = "round";
  c.beginPath(); // gill
  c.arc(18, 0, 13, -0.9, 0.9);
  c.stroke();
  c.fillStyle = f.mark;
  c.beginPath(); // side fin
  c.ellipse(8, 7, 11, 5, 0.5 + sway * 0.25, 0, 7);
  c.fill();
  c.fillStyle = f.eye ?? "#fff";
  c.beginPath();
  c.arc(35, -6, 4.6, 0, 7);
  c.fill();
  c.fillStyle = "#071311";
  c.beginPath();
  c.arc(36, -6, 2.6, 0, 7);
  c.fill();
  c.restore();
}

/** Floyd's own feed cycle, with the timings from its app and firmware. */
const cycle = [
  { text: "Spinning up", ms: 2500 },
  { text: "Feeding", ms: 5000 },
  { text: "Clearing the auger", ms: 500 },
];

/** Every pause button on the page controls the same fish. */
export function usePaused() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const onPause = (event: Event) => setPaused((event as CustomEvent<boolean>).detail);
    addEventListener("pond:pause", onPause);
    return () => removeEventListener("pond:pause", onPause);
  }, []);
  return paused;
}

export function FeedButton({ quiet = false }: { quiet?: boolean }) {
  const [phase, setPhase] = useState(-1);
  const paused = usePaused();

  useEffect(() => {
    if (phase < 0) return;
    const feeding = phase === 1 ? setInterval(() => tell("drop", { count: 3 }), 220) : undefined;
    const next = setTimeout(() => setPhase(phase + 1 < cycle.length ? phase + 1 : -1), cycle[phase].ms);
    return () => {
      clearInterval(feeding);
      clearTimeout(next);
    };
  }, [phase]);

  useEffect(() => {
    if (paused) setPhase(-1);
  }, [paused]);

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 motion-reduce:hidden">
      <button
        type="button"
        data-quiet={quiet || undefined}
        aria-disabled={phase >= 0}
        onClick={() => {
          if (phase >= 0) return;
          if (paused) tell("pause", false);
          setPhase(0);
        }}
        className={`press relative min-w-44 overflow-hidden rounded-full px-6 py-3 font-semibold aria-disabled:cursor-default ${
          quiet ? "border border-ink not-aria-disabled:hover:bg-ink not-aria-disabled:hover:text-paper" : "bg-feed text-[#10191b] not-aria-disabled:hover:bg-[#f6cf93]"
        }`}
      >
        {phase >= 0 && (
          <span
            key={phase}
            className="feed-bar absolute inset-0 origin-left bg-black/15"
            style={{ animationDuration: `${cycle[phase].ms}ms` }}
          />
        )}
        <span className="relative" aria-live="polite">
          {phase < 0 ? "Feed the fish" : cycle[phase].text}
        </span>
      </button>
      <button
        type="button"
        className="text-link min-h-11 cursor-pointer"
        data-quiet
        onClick={() => tell("pause", !paused)}
      >
        {paused ? "Let the fish swim" : "Pause the fish"}
      </button>
    </div>
  );
}
