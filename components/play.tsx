"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { type RefObject, useRef } from "react";
import { tell } from "@/lib/pond";
import { profile } from "@/lib/profile";

gsap.registerPlugin(useGSAP, Draggable, ScrollTrigger, SplitText);

const MOTION = "(prefers-reduced-motion: no-preference)";
const moving = () => matchMedia(MOTION).matches;
const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};
/** Where the pond's surface is on screen, or undefined away from the home page. */
const surface = () => {
  const dock = document.querySelector(".dock")?.getBoundingClientRect();
  return dock && dock.bottom + 30;
};

/** Water thrown up in front of the dock, where the pond's own canvas cannot reach. */
function spray(x: number, y: number) {
  for (let i = 0; i < 34; i++) {
    const drop = document.createElement("i");
    const size = gsap.utils.random(5, 17);
    drop.setAttribute("aria-hidden", "true");
    drop.style.cssText = `position:fixed;z-index:40;pointer-events:none;left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-radius:50%;background:#2f8a74`;
    document.body.append(drop);
    const up = gsap.utils.random(60, 330), rise = 0.2 + up / 900;
    gsap
      .timeline({ onComplete: () => drop.remove() })
      .to(drop, { x: gsap.utils.random(-230, 230), duration: rise * 2.1, ease: "none" })
      .to(drop, { y: -up, duration: rise, ease: "power2.out" }, 0)
      .to(drop, { y: 20, scale: 0.4, duration: rise * 1.1, ease: "power2.in" }, rise);
  }
}

let dropped = false;

/** On the first visit the boxes fall out of the sky and hit the dock hard enough to rock the pond. */
export function useShelfDrop(shelf: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const boxes = gsap.utils.toArray<HTMLElement>(".box");
      // CSS hides the boxes for a moment so this can start clean. If the script came late, leave them be.
      const waiting = boxes[0]?.getAnimations().some((a) => a.playState === "running");
      const play = !dropped && waiting && moving();
      dropped = true;
      gsap.set(boxes, { animation: "none" });
      if (!play) return;

      const dock = document.querySelector(".dock");
      gsap.set(boxes, { transition: "none" });
      const tl = gsap.timeline({ onComplete: () => gsap.set(boxes, { clearProps: "--lift,transition" }) });
      boxes.forEach((box, i) => {
        const at = i * 0.05 + (i % 3) * 0.03;
        tl.fromTo(box, { "--lift": `-${box.offsetHeight * 1.15}px` }, { "--lift": "0px", duration: 0.9, ease: "bounce.out" }, at);
        tl.call(() => tell("splash", { x: middle(box).x, force: 5 }), [], at + 0.9 / 2.75);
        if (dock) tl.fromTo(dock, { y: 0 }, { y: 5, duration: 0.05, yoyo: true, repeat: 1 }, at + 0.9 / 2.75);
      });
    },
    { scope: shelf },
  );
}

/** The intro photo. Pushing it sends Jezerwel into the pond and back out. */
export function Headshot({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const busy = useRef(false);
  const { contextSafe } = useGSAP({ scope: root });

  const push = contextSafe(() => {
    const water = surface();
    if (busy.current || !water || !moving()) return;
    busy.current = true;
    const from = photo.current!.getBoundingClientRect();
    const aim = Math.max(70, Math.min(from.x - 60, innerWidth * 0.55));
    const x = aim - (from.x + from.width / 2);
    const y = water - from.bottom + from.height / 2;
    const plunge = () => {
      tell("splash", { x: aim, force: 34 });
      spray(aim, water);
      tell("scare", { x: aim, y: water + 60, reach: 700 });
    };
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(photo.current, { clearProps: "all" });
          busy.current = false;
        },
      })
      .set(photo.current, { zIndex: 30, position: "relative" })
      .to(photo.current, { rotation: 14, transformOrigin: "50% 100%", duration: 0.16, ease: "power2.out" })
      .to(photo.current, { rotation: -22, duration: 0.24, ease: "power2.in" })
      .set(photo.current, { transformOrigin: "50% 50%" })
      .to(photo.current, { x, duration: 1, ease: "none" })
      .to(photo.current, { rotation: -540, duration: 1, ease: "none" }, "<")
      .to(photo.current, { y: -110, duration: 0.36, ease: "power2.out" }, "<")
      .to(photo.current, { y, duration: 0.64, ease: "power2.in" }, "<0.36")
      .call(plunge)
      .to(photo.current, { y: y + 90, scale: 0.7, autoAlpha: 0, duration: 0.3, ease: "power2.out" })
      .to({}, { duration: 0.7 })
      .set(photo.current, { rotation: -20 })
      .to(photo.current, { y: y + 6, scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(3)" })
      .call(() => tell("splash", { x: aim, force: -14 }), [], "<0.15")
      .to(photo.current, { rotation: 16, y: y + 14, duration: 0.45, ease: "sine.inOut", yoyo: true, repeat: 3 })
      .to(photo.current, { x: 0, duration: 0.75, ease: "none" })
      .to(photo.current, { rotation: 360, duration: 0.75, ease: "none" }, "<")
      .to(photo.current, { y: -90, duration: 0.45, ease: "power2.out" }, "<")
      .call(() => tell("splash", { x: aim, force: -12 }), [], "<")
      .to(photo.current, { y: 0, duration: 0.3, ease: "power2.in" }, "<0.45")
      .fromTo(
        photo.current,
        { scaleY: 0.72, scaleX: 1.2, transformOrigin: "50% 100%" },
        { scaleX: 1, scaleY: 1, duration: 0.8, ease: "elastic.out(1, 0.35)" },
      );
  });

  return (
    <div ref={root} className="flex flex-wrap items-end gap-4 sm:flex-nowrap">
      <img
        ref={photo}
        src="/jezerwel.webp"
        width={320}
        height={400}
        alt="Jezerwel Griño, smiling"
        onClick={push}
        className="h-auto w-20 shrink-0 cursor-pointer rounded-md outline -outline-offset-1 outline-black/10 motion-reduce:cursor-auto"
      />
      <div className="min-w-[11rem] flex-1">
        {children}
        <button type="button" onClick={push} className="text-link -mb-2 min-h-11 cursor-pointer pr-4 font-semibold motion-reduce:hidden">
          Push me in
        </button>
      </div>
    </div>
  );
}

/** Letters fall in as the visitor arrives, lean away from the pointer and jump when poked. */
export function HireMe() {
  const title = useRef<HTMLHeadingElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(title.current, { type: "words,chars" });
        const chars = split.chars as HTMLElement[];
        // Hidden until they fall. The footer clips them, so they never cross the section above.
        gsap.set(chars, { autoAlpha: 0 });
        ScrollTrigger.create({
          trigger: title.current,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.set(chars, { autoAlpha: 1 });
            gsap.fromTo(
              chars,
              { y: () => -title.current!.offsetHeight * 2.2, rotation: () => gsap.utils.random(-100, 100) },
              { y: 0, rotation: 0, duration: 1.1, ease: "bounce.out", stagger: 0.06 },
            );
          },
        });

        const lean = chars.map((c) => ({
          x: gsap.quickTo(c, "xPercent", { duration: 0.5, ease: "power3" }),
          y: gsap.quickTo(c, "yPercent", { duration: 0.5, ease: "power3" }),
        }));
        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          chars.forEach((c, i) => {
            const at = middle(c);
            const dx = at.x - event.clientX,
              dy = at.y - event.clientY,
              near = Math.max(0, 1 - Math.hypot(dx, dy) / 260);
            lean[i].x(Math.sign(dx) * near * 26);
            lean[i].y(Math.sign(dy) * near * 20);
          });
        };
        const onPoke = contextSafe!((event: MouseEvent) => {
          const c = (event.target as Element).closest<HTMLElement>("[data-letter]");
          if (!c || gsap.isTweening(c)) return;
          gsap
            .timeline()
            .to(c, { y: -90, rotation: gsap.utils.random([-360, 360]), duration: 0.45, ease: "power2.out" })
            .to(c, { y: 0, duration: 0.9, ease: "bounce.out" })
            .set(c, { rotation: 0 });
          tell("scare", { ...middle(c), reach: 320 });
        });
        chars.forEach((c) => (c.dataset.letter = ""));
        addEventListener("pointermove", onMove, { passive: true });
        title.current!.addEventListener("click", onPoke);
        const el = title.current!;
        return () => {
          removeEventListener("pointermove", onMove);
          el.removeEventListener("click", onPoke);
          split.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: title },
  );

  return (
    <h2
      ref={title}
      data-toy
      className="w-fit cursor-default text-[clamp(4.5rem,17vw,15rem)] leading-[0.82] font-[780] tracking-[-0.05em] select-none lg:text-[clamp(4.5rem,14vw,15rem)]"
      style={{ fontStretch: "112%" }}
    >
      Hire me.
    </h2>
  );
}

/** Stands on the bottom edge. Pressing him fires fish food from the pointing hand. */
export function FingerGun({ className }: { className: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.from("img", {
          yPercent: 105,
          rotation: 7,
          duration: 1.1,
          ease: "back.out(1.5)",
          scrollTrigger: { trigger: button.current, start: "top 82%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: button },
  );

  const fire = contextSafe(() => {
    if (!moving()) return;
    // Measured for each shot, because the page may still be scrolling.
    const shoot = () => {
      const box = button.current!.getBoundingClientRect();
      tell("drop", { x: box.left, y: box.top + box.height * 0.44, vx: -760, count: 5 });
    };
    const tl = gsap.timeline();
    for (let i = 0; i < 4; i++) {
      tl.call(shoot);
      tl.fromTo("img", { x: 0, rotation: 0 }, { x: 16, rotation: 2.5, transformOrigin: "60% 100%", duration: 0.05 });
      tl.to("img", { x: 0, rotation: 0, duration: 0.14, ease: "back.out(3)" });
    }
  });

  return (
    <button
      ref={button}
      type="button"
      onClick={fire}
      aria-label="Fire fish food"
      className={`cursor-crosshair overflow-hidden motion-reduce:cursor-auto ${className}`}
    >
      <img
        src="/jezerwel-pointing.webp"
        width={869}
        height={1400}
        alt="Jezerwel in sunglasses, a white shirt and a black tie, pointing at you with one hand and at the words Hire me with the other"
        draggable={false}
        className="h-auto w-full lg:h-full lg:w-auto"
      />
    </button>
  );
}

/** A fishing line in the margin with the resume as bait. It sinks as the visitor scrolls. */
export function Bait() {
  const rig = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLAnchorElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION} and (min-width: 1280px)`, () => {
      const swing = gsap.quickTo(rig.current, "rotation", { duration: 0.9, ease: "elastic.out(1, 0.35)" });
      gsap.set(rig.current, { transformOrigin: "50% 0%" });
      gsap.fromTo(
        rig.current,
        { y: -140 },
        {
          y: () => innerHeight * 0.62,
          ease: "none",
          scrollTrigger: {
            trigger: ".water",
            start: "top 35%",
            end: "bottom bottom",
            scrub: 1.2,
            invalidateOnRefresh: true,
            onUpdate: (self) => swing(gsap.utils.clamp(-5, 5, self.getVelocity() / -400)),
          },
        },
      );
      ScrollTrigger.addEventListener("scrollEnd", settle);
      function settle() {
        swing(0);
      }
      const [tug] = Draggable.create(paper.current, {
        type: "y",
        bounds: { minY: 0, maxY: 170 },
        edgeResistance: 0.8,
        onDrag() {
          gsap.set(line.current, { scaleY: 1 + this.y / line.current!.offsetHeight });
        },
        onDragEnd() {
          const bite = this.y > 80;
          gsap.to(paper.current, { y: 0, duration: 1, ease: "elastic.out(1.2, 0.25)" });
          gsap.to(line.current, { scaleY: 1, duration: 1, ease: "elastic.out(1.2, 0.25)" });
          if (bite) window.open(profile.resume, "_blank", "noopener");
        },
      });
      return () => {
        ScrollTrigger.removeEventListener("scrollEnd", settle);
        tug.kill();
      };
    });
    return () => mm.revert();
  });

  return (
    <div ref={rig} className="fixed top-0 right-1.5 z-20 hidden w-10 -translate-y-40 xl:motion-safe:block">
      <div ref={line} className="absolute bottom-full left-1/2 h-[120vh] w-px origin-top bg-[#e9efec]/70" />
      <a
        ref={paper}
        href={profile.resume}
        target="_blank"
        rel="noreferrer"
        aria-label="Take the bait: open the resume"
        className="group relative block cursor-grab text-[#10191b] active:cursor-grabbing"
      >
        <svg
          viewBox="0 0 40 26"
          className="block w-full"
          fill="none"
          stroke="#e9efec"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M20 0v12c0 8 10 8 10 1M30 13l-4 3M30 13l3 4" />
        </svg>
        <span className="-mt-2 grid h-13 place-items-center rounded-[3px] bg-[#e9efec] text-[15px] font-bold shadow-lg transition-colors group-hover:bg-feed">
          CV
        </span>
      </a>
    </div>
  );
}

/** Wakes something large when the visitor scrolls past this point. */
export function GiantCue() {
  const mark = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    ScrollTrigger.create({ trigger: mark.current, start: "top 60%", once: true, onEnter: () => tell("giant") });
  });
  return <div ref={mark} aria-hidden />;
}
