import Link from "next/link";
import { Contract } from "@/components/contract";
import { Feeder } from "@/components/feeder";
import { Keyboard } from "@/components/keyboard";
import { FloodLink } from "@/components/flood";
import { Glyph, Letters } from "@/components/letters";
import { Bait, GiantCue, Headshot } from "@/components/play";
import { Contact, ExternalLink, Header } from "@/components/ui";
import { FeedButton, Water } from "@/components/water";
import { awards, jobs, profile, proof, skills } from "@/lib/profile";
import { type Project, projects, wet } from "@/lib/projects";

const wrap = "gutter mx-auto max-w-[calc(1480px+7rem)]";
const looks = projects.map(wet);
const heading = "display text-[clamp(2rem,4vw,3.5rem)]";

export default function Home() {
  return (
    <>
      <Header />
      <Bait />
      <main id="content" tabIndex={-1} className="outline-none">
        <div className={`hero ${wrap} grid w-full content-start gap-x-14 gap-y-6 pt-[3svh] lg:grid-cols-[1fr_22rem]`}>
          <h1 className="display max-w-[15ch] text-[clamp(2.1rem,3.9vw,3.9rem)]">Jezerwel Griño likes to build stuff.</h1>
          <Headshot>
            <p className="leading-normal text-soft">
              Full-stack web and mobile developer in Iloilo City, Philippines. Software Engineering graduate and co-founder of Ganapps.
            </p>
          </Headshot>
        </div>
        <Water looks={looks}>
          <nav aria-label="Projects by letter" className="letters-frame">
            <ul className="letters" data-toy>
              {projects.map(({ slug, name, color, ink }, i) => (
                <li key={slug}>
                  <FloodLink href={`/work/${slug}`} color={color} className="letter-link" aria-label={`${name} case study`}>
                    <span data-from={i} data-hopper={slug === "floyd" || undefined} className="block">
                      <Glyph i={i} face={color} side={ink} />
                    </span>
                    <span className="letter-name" data-quiet>
                      {name}
                    </span>
                  </FloodLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-10 gap-y-5 pt-8 lg:pt-12`}>
            <p className="max-w-[40ch] text-xl leading-normal" data-quiet>
              Eight letters, eight projects. Pick one, or keep scrolling and they will come with you.
            </p>
            <FeedButton quiet />
          </div>

          <section id="work" className={`${wrap} scroll-mt-4 pt-[clamp(8rem,34svh,22rem)] pb-16 md:pb-24`} aria-labelledby="projects">
            <h2 id="projects" className="sr-only">
              Projects
            </h2>
            <ol className="grid gap-y-16">
              {projects.map((project, i) => (
                <Row key={project.slug} project={project} i={i} />
              ))}
            </ol>
            <p className="mt-20 max-w-[60ch] text-lg leading-normal text-soft md:mt-28 lg:ml-[calc(var(--slot)+4rem)]" data-quiet>
              There is a ninth: a wedding site where guests reply and edit their answer, with an owner dashboard and CSV export. It
              is private client work, so it gets no letter.
            </p>
          </section>

          <section className={`${wrap} py-16 md:py-24`} aria-labelledby="proof">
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
        </Water>
      </main>
      <Letters />
    </>
  );
}

/** One project under water. Its letter sinks into the empty place on the left. */
function Row({ project, i }: { project: Project; i: number }) {
  const { slug, name, color, role, summary, links, spineWidth } = project;
  const { body, mark } = wet(project);
  const { fit, ...cover } = project.cover;
  return (
    <li className="row">
      <span className="row-letter" data-to={i} aria-hidden>
        <Glyph i={i} face={body} side={mark} />
      </span>
      <div className="row-words" data-quiet>
        <h3>
          <FloodLink href={`/work/${slug}`} color={color} className="row-name" style={{ fontStretch: `${spineWidth}%` }}>
            {name}
          </FloodLink>
        </h3>
        <p className="mt-3 text-soft">{role}</p>
        <p className="mt-3 max-w-[42ch] text-lg leading-normal">{summary}</p>
        {links.slice(0, 1).map(({ href, label }) => (
          <div key={href} className="relative z-10 mt-2 w-fit">
            <ExternalLink href={href}>{label}</ExternalLink>
          </div>
        ))}
      </div>
      <div className="row-cover" style={{ background: color }} data-fit={fit} data-quiet>
        <img src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} loading="lazy" />
      </div>
    </li>
  );
}
