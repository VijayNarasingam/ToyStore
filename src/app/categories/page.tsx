import type { Metadata } from "next";
import Link from "next/link";
import { CategoryGrid } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Categories — ToyBox",
  description:
    "Browse every ToyBox aisle: educational toys, outdoor kits, puzzles, plush pals, RC racers and board games.",
};

export default function CategoriesPage() {
  return (
    <main id="main-content" className="bg-paper pb-12">
      <section className="py-14 md:py-20">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink/50">
            <Link href="/" className="transition-colors hover:text-cobalt">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span>Categories</span>
          </nav>

          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-coral">Find their thing</p>
              <h1 className="section-title mt-3">Pick a lane. Any lane.</h1>
            </div>
            <p className="max-w-sm text-base leading-relaxed text-ink/65 md:pb-1 md:text-right">
              From first blocks to full-blown kitchen-table tournaments. Six
              aisles, zero boring options.
            </p>
          </div>

          <CategoryGrid />
        </div>
      </section>
    </main>
  );
}
