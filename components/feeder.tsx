"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Arrow, RoundButton } from "@/components/ui";
import { inView } from "@/lib/in-view";

const steps = [
  ["Lift the lid", "This is the engineering model for the next Floyd. It has 57 parts, and the hopper is drawn to hold 128 litres of feed. It has not been built yet."],
  ["Find the brain", "An ESP32-S3 runs the feeding schedule, so meals don’t depend on a phone being nearby. I worked on Floyd’s firmware and wrote the app that talks to it over Bluetooth."],
  ["Watch the auger", "The screw turns slowly and moves feed along the tube. Each turn moves about the same amount, so time sets the portion."],
  ["Feed the pond", "The thrower gets up to speed first. Then the auger starts and the pellets fly."],
];

/** Floyd in 3D. Scrolling takes it apart, puts it back together and starts it. */
export function Feeder({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef((_by: number) => {});
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const el = root.current!,
      view = canvas.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false,
      stop = () => {};

    async function start() {
      const { createFeeder, STEPS } = await import("@/lib/feeder-scene");
      if (gone) return;
      const still = calm.matches;
      const feeder = await createFeeder(view, still);
      if (gone) return feeder.dispose();

      const onScroll = () => {
        const box = el.getBoundingClientRect();
        const to = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - innerHeight)));
        feeder.scrollTo(to);
        setStep(STEPS.findLastIndex((from) => to >= from));
      };
      const onPause = (event: Event) => feeder.pause((event as CustomEvent<boolean>).detail);
      let last: number | undefined;
      const onDown = (event: PointerEvent) => {
        last = event.clientX;
        feeder.hold(true);
        view.setPointerCapture(event.pointerId);
      };
      const onDrag = (event: PointerEvent) => {
        if (last === undefined) return;
        feeder.turn((last - event.clientX) * 0.008);
        last = event.clientX;
      };
      const onUp = () => {
        last = undefined;
        feeder.hold(false);
      };
      const sized = new ResizeObserver(() => feeder.resize());
      const seen = new IntersectionObserver((entries) => feeder.play(inView(entries)));
      feeder.resize();
      onScroll();
      sized.observe(view);
      seen.observe(view);
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("pond:pause", onPause);
      view.addEventListener("pointerdown", onDown);
      view.addEventListener("pointermove", onDrag);
      view.addEventListener("lostpointercapture", onUp);
      turn.current = (by) => feeder.step(by);
      setState("ready");
      stop = () => {
        sized.disconnect();
        seen.disconnect();
        removeEventListener("scroll", onScroll);
        removeEventListener("pond:pause", onPause);
        view.removeEventListener("pointerdown", onDown);
        view.removeEventListener("pointermove", onDrag);
        view.removeEventListener("lostpointercapture", onUp);
        feeder.dispose();
      };
    }

    // Three.js and the model only download when the visitor gets close.
    const close = new IntersectionObserver(
      (entries) => {
        if (!inView(entries)) return;
        close.disconnect();
        start().catch(() => !gone && setState("failed"));
      },
      { rootMargin: "1200px" },
    );
    close.observe(el);
    return () => {
      gone = true;
      close.disconnect();
      stop();
    };
  }, []);

  return (
    <div ref={root} className="feeder" data-state={state} data-step={step}>
      <div className="feeder-view">
        {state === "failed" ? (
          <img
            src="/work/floyd-iso.webp"
            width={1200}
            height={900}
            alt="3D model of the feeder: a steel drum on a four-legged frame"
            className="feeder-stage rounded-md object-contain"
          />
        ) : (
          <canvas
            ref={canvas}
            data-toy
            role="img"
            aria-label="3D model of the Floyd fish feeder, taken apart to show the hopper, electronics, auger and thrower"
            className="feeder-stage cursor-grab touch-pan-y active:cursor-grabbing"
          />
        )}
        <div className="feeder-words gutter mx-auto w-full max-w-[calc(1480px+7rem)]">
          <div data-quiet>
            {children}
            {state !== "failed" && (
              <div className="mt-4 flex gap-2">
                <RoundButton label="Turn the feeder left" onClick={() => turn.current(-0.7)}>
                  <Arrow className="rotate-180" />
                </RoundButton>
                <RoundButton label="Turn the feeder right" onClick={() => turn.current(0.7)}>
                  <Arrow />
                </RoundButton>
              </div>
            )}
          </div>
          <ol className="feeder-steps" data-quiet>
            {steps.map(([title, text], i) => (
              <li key={title} data-on={i === step || undefined}>
                <h3 className="text-3xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-lg leading-normal">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
