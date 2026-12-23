"use client";

import gsap from "gsap";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ComponentProps, useEffect } from "react";

let flood: HTMLElement | undefined;

/** Clears the colour once the page underneath has changed. */
export function Flood() {
  const path = usePathname();
  useEffect(() => {
    const el = flood;
    if (!el) return;
    flood = undefined;
    gsap.to(el, { autoAlpha: 0, duration: 0.35, delay: 0.08, ease: "power1.out", onComplete: () => el.remove() });
  }, [path]);
  return null;
}

/** A link whose colour spreads from the pointer until it fills the screen and becomes the next page. */
export function FloodLink({ color, href, ...props }: ComponentProps<typeof Link> & { color: string; href: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...props}
      onClick={(event) => {
        const plain = !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
        if (!plain || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        event.preventDefault();
        if (flood) return;
        const box = event.currentTarget.getBoundingClientRect();
        // Enter on the keyboard reports no position, so start from the middle of the link.
        const x = event.detail ? event.clientX : box.x + box.width / 2;
        const y = event.detail ? event.clientY : box.y + box.height / 2;
        const el = document.createElement("div");
        el.setAttribute("aria-hidden", "true");
        el.style.cssText = `position:fixed;inset:0;z-index:50;background:${color}`;
        document.body.append(el);
        flood = el;
        const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        gsap.fromTo(
          el,
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${reach}px at ${x}px ${y}px)`, duration: 0.5, ease: "power2.inOut", onComplete: () => router.push(href) },
        );
        // Never leave a visitor behind a wall of colour.
        setTimeout(() => {
          if (flood === el) flood = undefined;
          el.remove();
        }, 5000);
      }}
    />
  );
}
