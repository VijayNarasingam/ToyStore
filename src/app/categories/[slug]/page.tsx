import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, PRODUCTS } from "@/lib/products";
import CategoryToys from "@/components/CategoryToys";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ slug: category.id }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((item) => item.id === slug);

  if (!category) {
    return { title: "Category — ToyBox" };
  }

  return {
    title: `${category.name} toys — ToyBox`,
    description: `Shop ${category.name} toys at ToyBox. ${category.tagline}`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = CATEGORIES.find((item) => item.id === slug);

  if (!category) {
    notFound();
  }

  const products = PRODUCTS.filter((product) => product.category === category.id);

  return (
    <main id="main-content">
      <section
        className="category-header relative overflow-hidden border-b-2 border-ink py-12 md:py-16"
        style={{ backgroundColor: category.tint }}
      >
        <div className="category-header-bg" aria-hidden="true" />
        <div
          className="category-header-scrim"
          style={{
            background: `linear-gradient(105deg, ${category.tint}f5 0%, ${category.tint}d9 52%, ${category.tint}88 100%)`,
          }}
          aria-hidden="true"
        />
        <div className="wrap relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink/55"
          >
            <Link href="/" className="transition-colors hover:text-cobalt">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/categories" className="transition-colors hover:text-cobalt">
              Categories
            </Link>
            <span aria-hidden="true">/</span>
            <span>{category.name}</span>
          </nav>

          <p className="eyebrow mt-6 text-ink/60">
            {products.length} {products.length === 1 ? "toy" : "toys"}
          </p>
          <h1 className="section-title mt-3">{category.name}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/70 md:text-lg">
            {category.tagline}
          </p>
        </div>
      </section>

      <CategoryToys categoryId={category.id} categoryName={category.name} />
    </main>
  );
}
