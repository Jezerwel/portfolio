"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FloodLink } from "@/components/flood";
import { tell } from "@/lib/pond";
import { skills } from "@/lib/profile";
import { projects } from "@/lib/projects";

/** "ESP32 (C++)" and "Ethereum (Hardhat, ethers.js)" each name several tools. */
const tools = (text: string) => text.split(/[(),]/).map((t) => t.trim()).filter(Boolean);
/** The same tool under the name a project gives it. */
const alias: Record<string, string> = { "Bluetooth LE": "Web Bluetooth" };

const groups = skills.map(([label, list]) => ({
  label,
  skills: list.split(/, (?![^(]*\))/).map((name) => {
    const wanted = tools(alias[name] ?? name);
    return { name, used: projects.flatMap((p, i) => (p.stack.flatMap(tools).some((t) => wanted.includes(t)) ? [i] : [])) };
  }),
}));

/** The skills, with their evidence. Pressing one calls over the fish of every project that used it. */
export function Skills() {
  const [picked, setPicked] = useState<string>();
  const places = useRef<(Element | null)[]>([]);
  const used = groups.flatMap((g) => g.skills).find((s) => s.name === picked)?.used ?? [];

  useEffect(() => () => tell("school", []), []);

  function pick(name: string, button: HTMLElement) {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setPicked(name === picked ? undefined : name));
    // Closing a school further up must not move the skill that was just pressed.
    scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
    tell("school", [...places.current]);
  }

  return (
    <>
      <p className="mt-4 max-w-[46ch] text-lg leading-normal" data-quiet>
        Press an underlined skill to call over the projects that used it.
      </p>
      <dl className="mt-10 grid max-w-[74rem] gap-6" data-quiet>
        {groups.map(({ label, skills }) => (
          <div key={label} className="text-xl leading-9">
            <dt className="inline font-semibold">{label}: </dt>
            <dd className="inline text-soft">
              {skills.map(({ name, used }, i) => (
                <Fragment key={name}>
                  {i > 0 && ", "}
                  {used.length ? (
                    <button type="button" className="skill" aria-pressed={name === picked} onClick={(e) => pick(name, e.currentTarget)}>
                      {name}
                    </button>
                  ) : (
                    name
                  )}
                </Fragment>
              ))}
            </dd>
            {skills.some((s) => s.name === picked) && (
              <dd>
                <ul className="school" aria-label={`Projects that used ${picked}`}>
                  {used.map((i) => (
                    <li key={projects[i].slug}>
                      <FloodLink href={`/work/${projects[i].slug}`} color={projects[i].color} className="school-link">
                        <span
                          ref={(el) => {
                            places.current[i] = el;
                          }}
                          className="block h-20 md:h-24"
                        />
                        {projects[i].name}
                      </FloodLink>
                    </li>
                  ))}
                </ul>
              </dd>
            )}
          </div>
        ))}
      </dl>
      <p className="sr-only" aria-live="polite">
        {picked && `${picked}: used in ${used.map((i) => projects[i].name).join(", ")}`}
      </p>
    </>
  );
}
