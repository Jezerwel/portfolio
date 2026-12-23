import Link from "next/link";
import { FingerGun, HireMe } from "@/components/play";
import { profile } from "@/lib/profile";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <path d="M2 9h13M10 4l5 5-5 5" />
    </svg>
  );
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-link inline-block py-2.5">
      {children}
    </a>
  );
}

export function Header() {
  return (
    <header className="gutter relative mx-auto flex min-h-16 w-full max-w-[calc(1480px+7rem)] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
      <a
        href="#content"
        className="press absolute top-2 left-4 z-30 rounded-full bg-ink px-5 py-2.5 font-medium text-paper not-focus:sr-only"
      >
        Skip to content
      </a>
      <Link href="/" className="py-2 text-lg font-semibold whitespace-nowrap">
        {profile.name}
      </Link>
      <nav aria-label="Main" className="flex items-center gap-4 sm:gap-6">
        <Link href="/#work" className="hidden py-2 hover:underline sm:block">
          Work
        </Link>
        <Link href="/#experience" className="hidden py-2 hover:underline sm:block">
          Experience
        </Link>
        <Link href="/#contact" className="py-2 hover:underline">
          Contact
        </Link>
        <a
          href={profile.resume}
          className="press rounded-full bg-ink px-5 py-2.5 font-medium text-paper hover:bg-green"
        >
          Resume
        </a>
      </nav>
    </header>
  );
}

/** A round button with an arrow in it. */
export function RoundButton(props: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      disabled={props.disabled}
      onClick={props.onClick}
      className="press grid size-11 shrink-0 place-items-center rounded-full border border-ink hover:bg-ink hover:text-paper disabled:cursor-default disabled:border-line disabled:bg-transparent disabled:text-line"
    >
      {props.children}
    </button>
  );
}

export function Contact({ className = "water water-floor", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <footer id="contact" className={`overflow-clip ${className}`}>
      <div className="gutter mx-auto max-w-[calc(1480px+7rem)] relative flex flex-col pt-16 md:pt-24 lg:min-h-[46rem] lg:pb-24">
        <HireMe />
        <p className="mt-8 max-w-[34ch] text-xl leading-normal" data-quiet>
          I can take a product from the database to the phone, and to the hardware if there is some.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="text-link mt-6 self-start py-2 text-[clamp(1.15rem,2.4vw,2rem)] outline-offset-4"
          data-quiet
        >
          {profile.email}
        </a>
        <ul className="mt-8 flex flex-wrap gap-x-8 text-lg" data-quiet>
          <li>
            <ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink>
          </li>
          <li>
            <ExternalLink href={profile.github}>GitHub</ExternalLink>
          </li>
          <li>
            <a href={profile.resume} className="text-link inline-block py-2.5">
              Resume (PDF)
            </a>
          </li>
        </ul>
        {children}
        <FingerGun className="mt-10 ml-auto block w-[min(82%,24rem)] lg:absolute lg:right-[clamp(1.25rem,4vw,3.5rem)] lg:bottom-0 lg:mt-0 lg:h-[min(42rem,48vw)] lg:w-auto" />
      </div>
    </footer>
  );
}
