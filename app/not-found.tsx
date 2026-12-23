import type { Metadata } from "next";
import Link from "next/link";
import { Contact, Header } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="content" tabIndex={-1} className="gutter mx-auto max-w-[calc(1480px+7rem)] pt-16 pb-28 outline-none md:pt-24">
        <h1 className="display text-[clamp(2.2rem,5vw,4.75rem)]">This one got away.</h1>
        <p className="mt-5 max-w-[46ch] text-lg leading-normal text-soft">
          There is no page at this address. The link may be old, or it may have a typo.
        </p>
        <Link href="/" className="press mt-8 inline-block rounded-full bg-ink px-6 py-3 font-semibold text-paper hover:bg-green">
          See the projects
        </Link>
      </main>
      <Contact />
    </>
  );
}
