import Link from "next/link";
import { Shelf } from "@/components/shelf";
import { Contact, Header } from "@/components/ui";
import { awards, jobs, skills } from "@/lib/profile";
import { projects } from "@/lib/projects";

const wrap = "gutter mx-auto max-w-[calc(1480px+7rem)]";
const heading = "display text-[clamp(2rem,4vw,3.5rem)]";

export default function Home() {
  return (
    <>
      <div className="flex min-h-svh flex-col">
        <Header />
        <main className="flex grow flex-col">
          <div className={`${wrap} my-auto grid w-full items-end gap-x-12 gap-y-4 py-6 lg:grid-cols-[1fr_20rem]`}>
            <h1 className="display text-[clamp(2.2rem,5vw,4.75rem)]">
              Jezerwel Griño builds web apps, mobile apps and one fish feeder.
            </h1>
            <p className="text-lg leading-snug text-soft">
              Full-stack developer in Iloilo City, Philippines. Software Engineering graduate and co-founder of Ganapps.
            </p>
          </div>
          <Shelf projects={projects} />
        </main>
      </div>

      <section className={`${wrap} py-16 md:py-24`} aria-labelledby="index">
        <h2 id="index" className={heading}>All projects</h2>
        <ul className="mt-8 border-t border-ink">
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
              An invitation site where guests reply and edit their answer, with an owner dashboard and CSV export. Private client work.
            </span>
            <span className="text-soft">Next.js, React, Turso, Drizzle</span>
          </li>
        </ul>
      </section>

      <section id="experience" className={`${wrap} scroll-mt-4 pb-16 md:pb-24`}>
        <h2 className={heading}>Experience</h2>
        <div className="mt-8 border-t border-ink">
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
                      {role.points.map((point) => <li key={point}>{point}</li>)}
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
          <h2 className={heading}>Skills</h2>
          <dl className="mt-8 border-t border-ink">
            {skills.map(([label, list]) => (
              <div key={label} className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[12rem_1fr]">
                <dt className="font-semibold">{label}</dt>
                <dd className="leading-relaxed">{list}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className={heading}>Education and awards</h2>
          <ul className="mt-8 border-t border-ink">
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
      <Contact />
    </>
  );
}
