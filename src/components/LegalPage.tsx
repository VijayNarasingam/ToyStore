import Link from "next/link";

interface LegalPageProps {
  title: string;
  updated: string;
  children: React.ReactNode;
}

export default function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <main id="main-content" className="bg-paper pb-16">
      <section className="subpage-header border-b-2 border-ink py-10 md:py-14">
        <div className="wrap relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink/55"
          >
            <Link href="/" className="transition-colors hover:text-cobalt">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span>{title}</span>
          </nav>
          <p className="eyebrow mt-6 text-coral">Policies</p>
          <h1 className="section-title mt-3">{title}</h1>
          <p className="mt-3 text-sm text-ink/60">Last updated: {updated}</p>
        </div>
      </section>

      <div className="wrap pt-10 md:pt-12">
        <div className="mx-auto max-w-2xl space-y-5 rounded-[26px] border-2 border-ink bg-cream p-5 text-[0.95rem] leading-relaxed shadow-[4px_4px_0_var(--ink)] sm:p-8">
          <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-sun/40 px-4 py-3 text-sm font-semibold">
            Draft for Kira to review. This is a short placeholder and is not
            final legal advice.
          </p>
          {children}
        </div>
      </div>
    </main>
  );
}
