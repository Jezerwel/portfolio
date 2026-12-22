import Link from "next/link";
import { profile } from "@/lib/profile";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M2 9h13M10 4l5 5-5 5" />
    </svg>
  );
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-link py-1.5">
      {children}
    </a>
  );
}

export function Header() {
  return (
    <header className="gutter mx-auto flex h-16 w-full max-w-[calc(1480px+7rem)] items-center justify-between gap-6">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        {profile.name}
      </Link>
      <nav aria-label="Main" className="flex items-center gap-6">
        <Link href="/#experience" className="hidden py-2 hover:underline sm:block">
          Experience
        </Link>
        <Link href="/#contact" className="py-2 hover:underline">
          Contact
        </Link>
        <a href={profile.resume} className="hidden rounded-full bg-ink px-5 py-2 font-medium text-paper transition-colors hover:bg-green sm:block">
          Resume
        </a>
      </nav>
    </header>
  );
}

export function Contact() {
  return (
    <footer id="contact" className="bg-green text-paper">
      <div className="gutter mx-auto max-w-[calc(1480px+7rem)] py-16 md:py-24">
        <h2 className="display text-[clamp(2.25rem,5.5vw,5rem)]">Have something to build?</h2>
        <a href={`mailto:${profile.email}`} className="text-link mt-6 inline-block py-2 text-[clamp(1.15rem,2.4vw,2rem)] outline-offset-4 focus-visible:outline-paper">
          {profile.email}
        </a>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-lg [&_a]:focus-visible:outline-paper">
          <li><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink></li>
          <li><ExternalLink href={profile.github}>GitHub</ExternalLink></li>
          <li><a href={profile.resume} className="text-link py-1.5">Resume (PDF)</a></li>
        </ul>
      </div>
    </footer>
  );
}
