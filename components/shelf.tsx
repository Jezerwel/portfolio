"use client";

import Link from "next/link";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from "react";
import type { Project } from "@/lib/projects";
import { Arrow, ExternalLink } from "@/components/ui";
import { useShelfDrop } from "@/components/play";
import { FeedButton, Water } from "@/components/water";

/** Each fish wears one project's colours. The lighter one goes on the body so it shows in the water. */
const light = (hex: string) => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][n], 0);

export function Shelf({ projects, children }: { projects: Project[]; children: React.ReactNode }) {
  const looks = useMemo(
    () => projects.map(({ color, ink }) => (light(color) > light(ink) ? { body: color, mark: ink } : { body: ink, mark: color })),
    [projects],
  );
  const [active, setActive] = useState(0);
  const spines = useRef<(HTMLButtonElement | null)[]>([]);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const shelf = useRef<HTMLDivElement>(null);
  useShelfDrop(shelf);
  const last = projects.length - 1;

  const step = (by: number) => setActive((now) => Math.min(last, Math.max(0, now + by)));

  function onKeyDown(event: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = Math.min(last, Math.max(0, active + by));
    setActive(next);
    spines.current[next]?.focus({ preventScroll: true });
  }

  function onPointerUp(event: PointerEvent) {
    if (startX.current === null) return;
    const moved = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(moved) < 40) return;
    swiped.current = true;
    step(moved < 0 ? 1 : -1);
  }

  return (
    <>
      <section id="work" aria-label="Projects">
        <div className="shelf-frame gutter overflow-x-clip">
          <div
            ref={shelf}
            className="shelf"
            style={{ "--count": projects.length, "--active": active } as CSSProperties}
            onKeyDown={onKeyDown}
            onPointerDown={(event) => {
              swiped.current = false;
              startX.current = event.pointerType === "mouse" ? null : event.clientX;
            }}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (startX.current = null)}
            onClickCapture={(event) => {
              // A swipe that ends on a box should not also open it.
              if (!swiped.current) return;
              swiped.current = false;
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <div className="shelf-track">
              {projects.map((project, i) => {
                const open = i === active;
                return (
                  <div
                    key={project.slug}
                    className="box box-in"
                    style={
                      {
                        "--i": i,
                        "--open": open ? 1 : 0,
                        "--after": i > active ? 1 : 0,
                        "--color": project.color,
                        "--ink": project.ink,
                        "--stretch": `${project.spineWidth}%`,
                      } as CSSProperties
                    }
                  >
                    <div className="face back" aria-hidden />
                    <button
                      ref={(node) => {
                        spines.current[i] = node;
                      }}
                      type="button"
                      className="face spine flex flex-col items-center justify-between"
                      aria-pressed={open}
                      aria-label={`Show ${project.name}`}
                      onClick={() => setActive(i)}
                    >
                      <span className="spine-name">{project.name}</span>
                      <span className="spine-kind hidden px-2 text-center text-[13px] leading-tight font-medium lg:block">
                        {project.kind}
                      </span>
                    </button>
                    <Link
                      href={`/work/${project.slug}`}
                      className="face cover block"
                      inert={!open}
                      aria-label={`${project.name} case study`}
                      draggable={false}
                    >
                      <Cover project={project} eager={i === 0} />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="dock" />
      </section>
      <Water looks={looks}>
        <div className="gutter mx-auto grid max-w-[calc(1480px+7rem)] grid-cols-[minmax(0,1fr)_auto] items-start gap-x-8 pt-12">
          <div className="grid" data-quiet>
            {projects.map((project, i) => (
              <div
                key={project.slug}
                data-caption={i === active ? "shown" : "hidden"}
                className="col-start-1 row-start-1 grid min-w-0 content-start gap-y-2 data-[caption=hidden]:invisible"
              >
                <div className="flex flex-wrap items-baseline gap-x-4">
                  <h2 className="text-2xl font-semibold tracking-tight">{project.name}</h2>
                  <p className="text-soft">{project.role}</p>
                </div>
                <p className="max-w-[60ch] text-lg leading-snug">{project.summary}</p>
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <Link href={`/work/${project.slug}`} className="text-link py-1.5 font-semibold">
                    Read the case study
                  </Link>
                  {project.links.slice(0, 1).map((link) => (
                    <ExternalLink key={link.href} href={link.href}>
                      {link.label}
                    </ExternalLink>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="col-start-2 row-start-1 flex justify-end gap-2">
            <ShelfButton label="Previous project" disabled={active === 0} onClick={() => step(-1)}>
              <Arrow className="rotate-180" />
            </ShelfButton>
            <ShelfButton label="Next project" disabled={active === last} onClick={() => step(1)}>
              <Arrow />
            </ShelfButton>
          </div>
          <p className="sr-only" aria-live="polite">
            {projects[active].name}, {projects[active].kind}
          </p>
          <div className="col-span-full mt-4 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-16">
            <FeedButton quiet />
          </div>
        </div>
        {children}
      </Water>
    </>
  );
}

function ShelfButton(props: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
      className="grid size-11 cursor-pointer place-items-center rounded-full border border-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-default disabled:border-line disabled:bg-transparent disabled:text-line"
    >
      {props.children}
    </button>
  );
}

function Cover({ project, eager }: { project: Project; eager: boolean }) {
  const { fit, ...shot } = project.cover;
  return (
    <>
      <span
        className="absolute top-[4.5%] left-[6%] leading-none font-bold tracking-[-0.03em]"
        style={{ fontSize: "calc(var(--h) * 0.115)", fontStretch: "88%" }}
      >
        {project.name}
      </span>
      <img
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt=""
        draggable={false}
        fetchPriority={eager ? "high" : "auto"}
        className={
          fit === "phone"
            ? "absolute top-[23%] left-1/2 w-[62%] -translate-x-1/2 rounded-t-[calc(var(--h)*0.07)]"
            : "absolute top-[23%] left-[6%] h-[77%] w-[94%] rounded-tl-md object-cover object-left-top"
        }
      />
    </>
  );
}
