import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Dices,
  FlaskConical,
  Gamepad2,
  Gift,
  Heart,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIcon, Product } from "@/lib/products";
import {
  CATEGORIES,
  formatINR,
  getCategoryCount,
  PRODUCTS,
} from "@/lib/products";
import { BrandMark } from "./Header";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import LazyBg from "./LazyBg";

const CATEGORY_ICONS: Record<CategoryIcon, LucideIcon> = {
  flask: FlaskConical,
  sun: Sun,
  puzzle: Puzzle,
  heart: Heart,
  gamepad: Gamepad2,
  dice: Dices,
};

export function TrustBar() {
  const items = [
    {
      icon: Truck,
      title: "Free shipping over ₹999",
      copy: "Packed and on its way in 24 hours.",
      color: "bg-sun",
    },
    {
      icon: RotateCcw,
      title: "Easy 7-day returns",
      copy: "Changed your mind? No awkward questions.",
      color: "bg-mint",
    },
    {
      icon: Sparkles,
      title: "Age-smart picks",
      copy: "Every toy is matched to the right stage.",
      color: "bg-pink",
    },
    {
      icon: ShieldCheck,
      title: "Kid-safe materials",
      copy: "Non-toxic finishes and rounded edges.",
      color: "bg-[#C9D3FF]",
    },
  ];

  return (
    <section aria-label="ToyBox promises" className="border-b-2 border-ink bg-cream">
      <ul className="wrap grid grid-cols-1 gap-x-6 gap-y-5 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:py-7">
        {items.map((item) => (
          <li key={item.title} className="flex items-start gap-3">
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink ${item.color}`}
              aria-hidden="true"
            >
              <item.icon size={20} strokeWidth={2.2} />
            </span>
            <span>
              <span className="block font-display text-[1.02rem] font-bold leading-tight tracking-[-0.02em]">
                {item.title}
              </span>
              <span className="mt-0.5 block text-[0.82rem] leading-snug text-ink/60">
                {item.copy}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CategoryGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.icon];
        return (
          <Link
            key={category.id}
            href={`/categories/${category.id}`}
            className="cat-card"
            style={{ backgroundColor: category.tint }}
            aria-label={`Shop ${category.name} toys`}
          >
            <span className="flex w-full items-start justify-between">
              <span className="cat-icon" style={{ color: category.accent }}>
                <Icon size={27} strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="cat-arrow" aria-hidden="true">
                <ArrowUpRight size={20} strokeWidth={2.4} />
              </span>
            </span>

            <span className="mt-8 block">
              <span className="block font-display text-[1.75rem] font-extrabold leading-none tracking-[-0.04em]">
                {category.name}
              </span>
              <span className="mt-2 block text-sm font-medium text-ink/70">
                {category.tagline}
              </span>
            </span>

            <span className="mt-5 flex w-full items-center justify-between border-t-2 border-ink/15 pt-4 font-mono text-[0.66rem] font-bold uppercase tracking-[0.12em]">
              {getCategoryCount(category.id)} toys
              <span className="inline-flex items-center gap-1">
                Explore
                <ArrowRight size={13} aria-hidden="true" />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

interface ProductCollectionProps {
  products: readonly Product[];
  wishlist: string[];
  onToggleSaved: (productId: string) => void;
  onOpen: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function FeaturedSection({
  products,
  wishlist,
  onToggleSaved,
  onOpen,
  onQuickAdd,
  onShopAll,
}: ProductCollectionProps & { onShopAll: () => void }) {
  return (
    <section
      id="featured"
      className="section-cobalt section-featured relative overflow-hidden border-y-2 border-ink bg-cobalt py-20 text-cream md:py-28"
    >
      <LazyBg className="featured-bg-layer" src="/images/featured-bg.webp" />
      <div className="featured-bg-scrim" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="float-slow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-sun/25"
      />
      <div
        aria-hidden="true"
        className="float-reverse pointer-events-none absolute -bottom-20 left-[7%] h-40 w-40 rotate-12 rounded-[36px] border-[10px] border-coral/50"
      />

      <div className="wrap relative z-10">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-sun">Fresh out of the box</p>
              <h2 className="section-title mt-3 text-cream">
                Small wonders. Big “wow”.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/85 md:text-lg">
                Four new favourites our team cannot stop playing with. Yes, we
                tested them on company time.
              </p>
            </div>
            <button type="button" className="btn btn-light self-start md:self-auto" onClick={onShopAll}>
              See all {PRODUCTS.length} toys
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((product, index) => (
            <Reveal key={product.id} delayMs={index * 65} className="h-full">
              <ProductCard
                product={product}
                isSaved={wishlist.includes(product.id)}
                onToggleSaved={onToggleSaved}
                onOpen={onOpen}
                onQuickAdd={onQuickAdd}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function OffersSection({ onShopAll }: { onShopAll: () => void }) {
  return (
    <section aria-labelledby="offers-title" className="section-offers bg-paper py-20 md:py-28">
      <div className="wrap">
        <Reveal>
          <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="offer-main">
              <LazyBg className="offer-bg-layer" src="/images/banner-bg.webp" />
              <div className="offer-bg-scrim" aria-hidden="true" />
              <div className="relative z-10 max-w-[27rem]">
                <p className="eyebrow text-ink/70">The bundle deal</p>
                <h2 id="offers-title" className="section-title mt-4 text-[clamp(2.5rem,5.2vw,4.7rem)]">
                  Play more,
                  <br />
                  pay less.
                </h2>
                <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-ink/85 md:text-lg">
                  Add ₹1,500 or more to your bag and 10% comes off your toys
                  automatically. No code, no fine print, no calculator.
                </p>
                <button type="button" className="btn btn-dark mt-7" onClick={onShopAll}>
                  Fill your bag
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="offer-stamp float-slow" aria-hidden="true">
                <span>
                  10<span className="text-[0.55em]">%</span>
                </span>
                <small>off toys</small>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="offer-side offer-side-sun">
                <span className="offer-icon" aria-hidden="true">
                  <Truck size={23} strokeWidth={2.2} />
                </span>
                <div>
                  <p className="eyebrow text-ink/60">Always-on perk</p>
                  <h3 className="mt-2 font-display text-[1.65rem] font-extrabold leading-none tracking-[-0.04em]">
                    Free delivery over ₹999
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">
                    Smaller bags pay a flat ₹79. Spend a little more and shipping
                    is on us.
                  </p>
                </div>
              </div>

              <div className="offer-side offer-side-mint">
                <span className="offer-icon" aria-hidden="true">
                  <Gift size={23} strokeWidth={2.2} />
                </span>
                <div>
                  <p className="eyebrow text-ink/60">Birthday ready</p>
                  <h3 className="mt-2 font-display text-[1.65rem] font-extrabold leading-none tracking-[-0.04em]">
                    Packed for giving
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">
                    Every order arrives gift-ready with a blank tag, so you can
                    skip the wrapping desk.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function BestsellersSection({
  products,
  wishlist,
  onToggleSaved,
  onOpen,
  onQuickAdd,
  onShopAll,
}: ProductCollectionProps & { onShopAll: () => void }) {
  return (
    <section
      id="bestsellers"
      className="section-bestsellers relative overflow-hidden border-y-2 border-ink bg-cream py-20 md:py-28"
    >
      <div className="wrap relative z-10 grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <div>
            <p className="eyebrow text-coral">The popularity contest</p>
            <h2 className="section-title mt-3 max-w-lg">
              The ones they’ll beg for again.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink/65 md:text-lg">
              A live look at what is flying off our shelves this week, ranked by
              real ToyBox families.
            </p>
            <button type="button" className="btn btn-outline mt-7" onClick={onShopAll}>
              Browse all {PRODUCTS.length} toys
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-ink/50">
              <Star size={14} aria-hidden="true" fill="var(--sun)" stroke="var(--ink)" strokeWidth={1.6} />
              Ratings from verified grown-ups.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2">
          {products.map((product, index) => (
            <Reveal key={product.id} delayMs={index * 65} className="h-full">
              <ProductCard
                product={product}
                rank={index + 1}
                isSaved={wishlist.includes(product.id)}
                onToggleSaved={onToggleSaved}
                onOpen={onOpen}
                onQuickAdd={onQuickAdd}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    quote:
      "The story blocks are the first toy my daughter has chosen over the tablet. Worth every rupee.",
    name: "Ananya M.",
    detail: "Mum of one · Pune",
    initials: "AM",
    color: "bg-coral text-cream",
  },
  {
    quote:
      "The RC racer survived a staircase, a puddle and our dog. I am genuinely impressed.",
    name: "Rohan K.",
    detail: "Dad of two · Bengaluru",
    initials: "RK",
    color: "bg-cobalt text-cream",
  },
  {
    quote:
      "Ordered the bunny for a birthday and it arrived in two days. It has not left my son’s side since.",
    name: "Meera S.",
    detail: "Mum of one · Hyderabad",
    initials: "MS",
    color: "bg-sun text-ink",
  },
];

export function TestimonialsSection() {
  return (
    <section
      id="promise"
      className="section-testimonials relative overflow-hidden border-b-2 border-ink bg-mint py-20 md:py-28"
    >
      <LazyBg className="testimonials-bg-layer" src="/images/testimonials-bg.webp" />
      <div className="testimonials-bg-scrim" aria-hidden="true" />
      <div className="wrap relative z-10">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-ink/65">Tested by tiny critics</p>
            <h2 className="section-title mt-3">The reviews are in.</h2>
            <p className="mt-4 text-base leading-relaxed text-ink/75 md:text-lg">
              We could tell you our toys are good. Better that you hear it from
              the people who step on them at 7 a.m.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial, index) => (
            <Reveal key={testimonial.name} delayMs={index * 75} className="h-full">
              <figure className="testimonial-card h-full">
                <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star
                      key={star}
                      size={17}
                      aria-hidden="true"
                      fill="var(--sun)"
                      stroke="var(--ink)"
                      strokeWidth={1.8}
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1">
                  <p className="font-display text-[1.32rem] font-semibold leading-[1.25] tracking-[-0.02em]">
                    “{testimonial.quote}”
                  </p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t-2 border-dashed border-ink/20 pt-4">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-full border-2 border-ink font-display text-sm font-extrabold ${testimonial.color}`}
                    aria-hidden="true"
                  >
                    {testimonial.initials}
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{testimonial.name}</span>
                    <span className="block text-xs text-ink/55">{testimonial.detail}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const FOOTER_LINKS = [
  { href: "/#shop", label: "Shop all toys" },
  { href: "/categories", label: "Categories" },
  { href: "/#bestsellers", label: "Bestsellers" },
  { href: "/#promise", label: "Why ToyBox" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer relative overflow-hidden bg-ink text-paper">
      <LazyBg className="footer-bg-layer" src="/images/footer-bg.webp" />
      <div className="footer-bg-scrim" aria-hidden="true" />
      <div className="wrap relative z-10 pb-8 pt-16 md:pt-20">
        <div className="flex flex-col gap-8 border-b border-paper/15 pb-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-sun">Go on, make their day</p>
            <h2 className="mt-3 max-w-2xl font-display text-[clamp(2.7rem,5.8vw,5.2rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">
              Ready for playtime?
            </h2>
          </div>
          <Link href="/#shop" className="btn btn-light self-start lg:self-auto">
            Find their next favourite
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-[1.4fr_0.6fr_0.8fr]">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-xl" aria-label="ToyBox home">
              <BrandMark />
              <span className="font-display text-[1.8rem] font-extrabold leading-none tracking-[-0.055em]">
                toybox<span className="text-coral">.</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-paper/65">
              Thoughtful toys for curious kids. Built as a demo store for the
              ToyStore project, with original toys and artwork.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="eyebrow text-paper/45">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link text-sm font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow text-paper/45">The fine print</p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-paper/65">
              <li>Prices in Indian rupees (INR).</li>
              <li>Free shipping on orders over ₹999.</li>
              <li>10% off toys when your bag reaches ₹1,500.</li>
              <li>Cash on Delivery only. UPI and Card are coming soon.</li>
            </ul>
            <ul className="mt-4 space-y-2 text-sm text-paper/65">
              {[
                { href: "/privacy", label: "Privacy policy" },
                { href: "/terms", label: "Terms of use" },
                { href: "/refund-policy", label: "Refund and return policy" },
                { href: "/shipping", label: "Shipping policy" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-paper/15 pt-6 text-xs text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ToyBox. Made for five more minutes of fun.</p>
          <p className="font-mono uppercase tracking-[0.1em]">
            Bestsellers from {formatINR(499)} to {formatINR(2299)}
          </p>
        </div>
      </div>
    </footer>
  );
}
