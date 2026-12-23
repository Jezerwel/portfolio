import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contract } from "@/components/contract";
import { Feeder } from "@/components/feeder";
import { Keyboard } from "@/components/keyboard";
import { Contact, ExternalLink, Header } from "@/components/ui";
import { projects, type Shot } from "@/lib/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return { title: project?.name, description: project?.summary };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const at = projects.findIndex((p) => p.slug === slug);
  if (at < 0) notFound();
  const project = projects[at];
  const next = projects[(at + 1) % projects.length];
  const wide = project.shots.filter((shot) => shot.width > shot.height);
  const tall = project.shots.filter((shot) => shot.width <= shot.height);
  const wrap = "gutter mx-auto max-w-[calc(1480px+7rem)]";

  return (
    <>
      <Header />
      <main id="content" tabIndex={-1} className="outline-none">
        <div style={{ background: project.color, color: project.ink }}>
          <div className={`${wrap} pt-10 pb-10 md:pt-16`}>
            <h1
              className="text-[clamp(3.25rem,13vw,12rem)] leading-[0.86] font-bold tracking-[-0.03em]"
              style={{ fontStretch: "88%" }}
            >
              {project.name}
            </h1>
            <p className="mt-8 max-w-[34ch] text-[clamp(1.25rem,2.2vw,1.9rem)] leading-snug">{project.summary}</p>
          </div>
        </div>

        <div className={`${wrap} grid gap-x-16 gap-y-10 py-12 md:py-16 lg:grid-cols-[18rem_1fr]`}>
          <dl className="grid content-start gap-5 sm:grid-cols-3 lg:grid-cols-1">
            <div>
              <dt className="text-soft">Role</dt>
              <dd className="font-semibold">{project.role}</dd>
            </div>
            <div>
              <dt className="text-soft">Built with</dt>
              <dd className="font-semibold">{project.stack.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-soft">See it</dt>
              <dd className="flex flex-col items-start font-semibold">
                {project.links.map((link) => (
                  <ExternalLink key={link.href} href={link.href}>{link.label}</ExternalLink>
                ))}
              </dd>
            </div>
          </dl>
          <div className="max-w-[62ch] text-lg leading-relaxed">
            <p>{project.about}</p>
            <h2 className="mt-10 text-2xl font-semibold tracking-tight">What I worked on</h2>
            <ul className="mt-4 grid list-disc gap-3 pl-5 marker:text-soft">
              {project.built.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {project.note && <p className="mt-6 text-base text-soft">{project.note}</p>}
          </div>
        </div>

        {slug === "floyd" && (
          <section aria-labelledby="apart">
            <Feeder>
              <h2 id="apart" className="text-2xl font-semibold tracking-tight">Take it apart</h2>
              <p className="mt-2 text-lg leading-normal">Scroll to open the feeder. Drag it or use the arrows to turn it.</p>
            </Feeder>
          </section>
        )}

        {(slug === "impact-80" || slug === "tippost") && (
          <section className={`${wrap} pb-16`} aria-label="Try it">
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">{slug === "tippost" ? "Try to cheat the contract" : "Type something"}</h2>
            {slug === "tippost" ? <Contract /> : <Keyboard />}
          </section>
        )}

        <div className={`${wrap} grid gap-10 pb-20`}>
          <div className="grid gap-x-8 gap-y-10 md:grid-cols-2">
            {wide.map((shot) => (
              // 4:3 renders sit side by side; full screenshots take the whole row.
              <div key={shot.src} className={shot.width / shot.height > 1.4 ? "md:col-span-2" : ""}>
                <Figure shot={shot} />
              </div>
            ))}
          </div>
          {tall.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-8">
              {tall.map((shot) => <Figure key={shot.src} shot={shot} />)}
            </div>
          )}
        </div>

        <Link href={`/work/${next.slug}`} className="group block focus-visible:-outline-offset-8 focus-visible:outline-current" style={{ background: next.color, color: next.ink }}>
          <span className={`${wrap} flex items-center justify-between gap-6 py-10`}>
            <span className="text-[clamp(1.75rem,5vw,4rem)] leading-tight font-bold tracking-[-0.025em] decoration-2 underline-offset-[0.15em] group-hover:underline">Next project: {next.name}</span>
          </span>
        </Link>
      </main>
      <Contact />
    </>
  );
}

function Figure({ shot }: { shot: Shot }) {
  return (
    <figure>
      <img
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt={shot.alt}
        loading="lazy"
        className="h-auto w-full rounded-md outline -outline-offset-1 outline-black/10"
      />
      {shot.caption && <figcaption className="mt-3 text-soft">{shot.caption}</figcaption>}
    </figure>
  );
}
