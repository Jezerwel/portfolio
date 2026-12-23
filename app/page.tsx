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
      <main id="content" tabIndex={-1} className="outline-none">
        <div className={`${wrap} grid w-full items-end gap-x-14 gap-y-4 pt-[2.5svh] pb-[5svh] lg:grid-cols-[1fr_22rem]`}>
          <h1 className="display text-[clamp(2.2rem,5vw,4.75rem)]">
            Jezerwel Griño builds apps and one fish feeder.
          </h1>
          <Headshot>
            <p className="leading-normal text-soft">
              Full-stack web and mobile developer in Iloilo City, Philippines. Software Engineering graduate and co-founder of Ganapps.
            </p>
          </Headshot>
        </div>
        <Shelf projects={projects}>
          <section className={`${wrap} pt-[clamp(9rem,26svh,17rem)] pb-16 md:pb-24`} aria-labelledby="proof">
            <h2 id="proof" className={heading} data-quiet>
              If you only have a minute
            </h2>
            <ul className="mt-12 grid gap-x-20 gap-y-14 md:mt-16 md:grid-cols-2 md:gap-y-20" data-quiet>
              {proof.map(({ claim, detail, href, link }) => (
                <li key={claim}>
                  <h3 className="max-w-[20ch] text-[clamp(1.75rem,3.3vw,3.1rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-balance">
                    {claim}
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-soft">
                    {detail}{" "}
                    <Link href={href} className="text-link text-ink">
                      {link}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-14 flex flex-wrap gap-3" data-quiet>
              <a
                href={`mailto:${profile.email}`}
                className="press rounded-full bg-ink px-6 py-3 font-semibold text-paper hover:bg-white"
              >
                Email Jezerwel
              </a>
              <a
                href={profile.resume}
                className="press rounded-full border border-ink px-6 py-3 font-semibold hover:bg-ink hover:text-paper"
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
              <p className="mt-3 text-lg leading-normal">
                Scroll to open the fish feeder. Drag it or use the arrows to turn it.{" "}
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
                <p className="text-lg leading-normal">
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
                <p className="text-lg leading-normal">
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
            {/* The shelf's boxes again, lying flat in a pile on the way down. */}
            <ul className="pile mt-10">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/work/${project.slug}`}
                    className="pile-box"
                    style={{ background: project.color, color: project.ink }}
                  >
                    <span className="pile-name" style={{ fontStretch: `${project.spineWidth}%` }}>
                      {project.name}
                    </span>
                    <span className="max-w-[46ch] leading-normal">{project.summary}</span>
                  </Link>
                </li>
              ))}
              <li>
                <div className="pile-box bg-[#e9efec] text-[#10191b]">
                  <span className="pile-name">Wedding RSVP</span>
                  <span className="max-w-[46ch] leading-normal">
                    An invitation site where guests reply and edit their answer, with an owner dashboard and CSV export. Private
                    client work.
                  </span>
                </div>
              </li>
            </ul>
          </section>

          <section id="experience" className={`${wrap} scroll-mt-4 pb-16 md:pb-24`}>
            <h2 className={heading} data-quiet>
              Experience
            </h2>
            <div className="mt-12 grid gap-20 md:mt-16" data-quiet>
              {jobs.map((job) => (
                <div key={job.company} className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_2fr]">
                  <div>
                    <h3 className="text-[clamp(1.75rem,3.3vw,3.1rem)] leading-none font-semibold tracking-[-0.02em]">{job.company}</h3>
                    {job.about && <p className="mt-3 text-lg text-soft">{job.about}</p>}
                  </div>
                  <div className="grid gap-12">
                    {job.roles.map((role) => (
                      <div key={role.title}>
                        <h4 className="text-xl font-semibold">
                          {role.title} <span className="font-normal text-soft">{role.dates}</span>
                        </h4>
                        <ul className="mt-4 grid max-w-[62ch] gap-3 text-lg leading-relaxed">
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

          <section className={`${wrap} py-16 md:py-24`}>
            <h2 className={heading} data-quiet>
              Education and awards
            </h2>
            <div className="mt-12 grid gap-x-16 gap-y-12 md:mt-16 lg:grid-cols-[1fr_2fr]" data-quiet>
              <div>
                <h3 className="text-2xl leading-tight font-semibold tracking-tight">B.S. in Software Engineering, Cum Laude</h3>
                <p className="mt-3 max-w-[34ch] text-lg leading-relaxed text-soft">
                  Central Philippine University, August 2026. GWA 1.53, where 1.00 is the highest.
                </p>
              </div>
              <ul className="grid gap-x-16 gap-y-10 sm:grid-cols-2">
                {awards.map(([title, detail]) => (
                  <li key={title}>
                    <h3 className="text-2xl leading-tight font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2 max-w-[34ch] text-lg leading-normal text-soft">{detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={`${wrap} pt-8 pb-20 md:pb-28`}>
            <h2 className={heading} data-quiet>
              Skills
            </h2>
            <dl className="mt-10 grid max-w-[74rem] gap-6" data-quiet>
              {skills.map(([label, list]) => (
                <div key={label} className="text-xl leading-relaxed">
                  <dt className="inline font-semibold">{label}: </dt>
                  <dd className="inline text-soft">{list}</dd>
                </div>
              ))}
            </dl>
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
