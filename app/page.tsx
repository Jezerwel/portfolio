import Link from "next/link";
import { Contract } from "@/components/contract";
import { Feeder } from "@/components/feeder";
import { Keyboard } from "@/components/keyboard";
import { Bait, GiantCue, Headshot } from "@/components/play";
import { Shelf } from "@/components/shelf";
import { Contact, Header } from "@/components/ui";
import { FeedButton } from "@/components/water";
import { awards, jobs, profile, proof, skills } from "@/lib/profile";
import { projects } from "@/lib/projects";

const wrap = "gutter mx-auto max-w-[calc(1480px+7rem)]";
const heading = "display text-[clamp(2rem,4vw,3.5rem)]";

export default function Home() {
  return (
    <>
      <Header />
      <Bait />
      <main>
        <div className={`${wrap} grid w-full items-end gap-x-8 gap-y-4 pt-[2.5svh] pb-[5svh] lg:grid-cols-[1fr_22rem]`}>
          <h1 className="display text-[clamp(2.2rem,5vw,4.75rem)]">
            Jezerwel Griño builds web apps, mobile apps and one fish feeder.
          </h1>
          <Headshot>
            <p className="leading-snug text-pretty text-soft">
              Full-stack developer in Iloilo City, Philippines. Software Engineering graduate and co-founder of Ganapps.
            </p>
          </Headshot>
        </div>
        <Shelf projects={projects}>
          <section className={`${wrap} pt-[clamp(9rem,26svh,17rem)] pb-16 md:pb-24`} aria-labelledby="proof">
            <h2 id="proof" className={heading} data-quiet>
              If you only have a minute
            </h2>
            <ul className="mt-8 border-t border-line" data-quiet>
              {proof.map(({ claim, detail, href, link }) => (
                <li
                  key={claim}
                  className="grid gap-x-12 gap-y-2 border-b border-line py-6 lg:grid-cols-[3fr_2fr] lg:items-baseline"
                >
                  <p className="max-w-[26ch] text-[clamp(1.5rem,2.6vw,2.35rem)] leading-[1.08] font-semibold tracking-[-0.025em]">
                    {claim}
                  </p>
                  <p className="leading-relaxed text-soft">
                    {detail}{" "}
                    <Link href={href} className="text-link text-ink">
                      {link}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="rounded-full bg-ink px-6 py-3 font-semibold text-paper transition-colors hover:bg-white"
              >
                Email Jezerwel
              </a>
              <a
                href={profile.resume}
                className="rounded-full border border-ink px-6 py-3 font-semibold transition-colors hover:bg-ink hover:text-paper"
              >
                Open the resume
              </a>
            </div>
          </section>

          <section aria-labelledby="floyd">
            <Feeder>
              <h2 id="floyd" className={heading}>
                Take Floyd apart
              </h2>
              <p className="mt-3 text-lg leading-snug">
                Scroll to open the fish feeder. Drag to turn it.{" "}
                <Link href="/work/floyd" className="text-link">
                  Read about Floyd
                </Link>
              </p>
            </Feeder>
          </section>

          <section className={`${wrap} grid gap-20 py-16 md:gap-28 md:py-24`} aria-label="Try the work">
            <div>
              <div className="mb-8 grid items-end gap-x-12 gap-y-3 lg:grid-cols-[1fr_26rem]" data-quiet>
                <h2 className={heading}>Type something</h2>
                <p className="text-lg leading-snug">
                  This is the Impact 80, the keyboard I wrote lighting software for. The real app makes the lights follow your
                  music.{" "}
                  <Link href="/work/impact-80" className="text-link">
                    Read about Impact 80
                  </Link>
                </p>
              </div>
              <Keyboard />
            </div>
            <div>
              <div className="mb-8 grid items-end gap-x-12 gap-y-3 lg:grid-cols-[1fr_26rem]" data-quiet>
                <h2 className={heading}>Try to cheat the contract</h2>
                <p className="text-lg leading-snug">
                  On TipPost, a like sends the author real ether. These are its checks, simplified to run here without a wallet.{" "}
                  <Link href="/work/tippost" className="text-link">
                    Read about TipPost
                  </Link>
                </p>
              </div>
              <Contract />
              <GiantCue />
            </div>
          </section>

          <section className={`${wrap} py-16 md:py-24`} aria-labelledby="index">
            <h2 id="index" className={heading} data-quiet>
              All projects
            </h2>
            <ul className="mt-8 border-t border-line" data-quiet>
              {projects.map((project) => (
                <li key={project.slug} className="border-b border-line">
                  <Link
                    href={`/work/${project.slug}`}
                    className="group grid gap-x-8 gap-y-1 py-4 md:grid-cols-[14rem_1fr_minmax(0,22rem)] md:items-baseline"
                  >
                    <span className="text-xl font-semibold tracking-tight group-hover:underline">{project.name}</span>
                    <span className="leading-snug">{project.summary}</span>
                    <span className="text-soft">{project.stack.slice(0, 4).join(", ")}</span>
                  </Link>
                </li>
              ))}
              <li className="grid gap-x-8 gap-y-1 border-b border-line py-4 md:grid-cols-[14rem_1fr_minmax(0,22rem)] md:items-baseline">
                <span className="text-xl font-semibold tracking-tight">Wedding RSVP site</span>
                <span className="leading-snug">
                  An invitation site where guests reply and edit their answer, with an owner dashboard and CSV export. Private
                  client work.
                </span>
                <span className="text-soft">Next.js, React, Turso, Drizzle</span>
              </li>
            </ul>
          </section>

          <section id="experience" className={`${wrap} scroll-mt-4 pb-16 md:pb-24`}>
            <h2 className={heading} data-quiet>
              Experience
            </h2>
            <div className="mt-8 border-t border-line" data-quiet>
              {jobs.map((job) => (
                <div key={job.company} className="grid gap-x-8 gap-y-6 border-b border-line py-8 md:grid-cols-[14rem_1fr]">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{job.company}</h3>
                    {job.about && <p className="text-soft">{job.about}</p>}
                  </div>
                  <div className="grid gap-8">
                    {job.roles.map((role) => (
                      <div key={role.title} className="grid gap-x-8 gap-y-3 lg:grid-cols-[14rem_1fr]">
                        <div>
                          <h4 className="font-semibold">{role.title}</h4>
                          <p className="text-soft">{role.dates}</p>
                        </div>
                        <ul className="grid max-w-[65ch] gap-3 leading-relaxed">
                          {role.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={`${wrap} grid gap-x-16 gap-y-16 pb-20 md:pb-28 lg:grid-cols-[3fr_2fr]`}>
            <div>
              <h2 className={heading} data-quiet>
                Skills
              </h2>
              <dl className="mt-8 border-t border-line" data-quiet>
                {skills.map(([label, list]) => (
                  <div key={label} className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[12rem_1fr]">
                    <dt className="font-semibold">{label}</dt>
                    <dd className="leading-relaxed">{list}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className={heading} data-quiet>
                Education and awards
              </h2>
              <ul className="mt-8 border-t border-line" data-quiet>
                <li className="border-b border-line py-4">
                  <p className="font-semibold">B.S. in Software Engineering, Cum Laude</p>
                  <p className="text-soft">Central Philippine University, August 2026. GWA 1.53, where 1.00 is the highest.</p>
                </li>
                {awards.map(([title, detail]) => (
                  <li key={title} className="border-b border-line py-4">
                    <p className="font-semibold">{title}</p>
                    <p className="text-soft">{detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <Contact className="">
            <div className="mt-12">
              <FeedButton />
            </div>
          </Contact>
        </Shelf>
      </main>
    </>
  );
}
