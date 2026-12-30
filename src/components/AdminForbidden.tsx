import Link from "next/link";

export default function AdminForbidden() {
  return (
    <main id="main-content" className="grid min-h-screen place-items-center bg-paper px-4 py-16">
      <div className="mx-auto max-w-lg rounded-[28px] border-2 border-ink bg-cream px-6 py-12 text-center shadow-[4px_4px_0_var(--ink)]">
        <p className="eyebrow text-coral">403</p>
        <h1 className="mt-2 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
          You cannot open this page.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/65">
          Only the ToyBox owner can use the admin area.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Back to the shop
        </Link>
      </div>
    </main>
  );
}
