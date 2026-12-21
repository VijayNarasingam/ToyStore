import { ArrowRight, Sparkles, Star, Zap } from "lucide-react";

const INK = "#172033";
const CREAM = "#FFF9EE";
const CORAL = "#FF6B3D";
const SUN = "#FFD43B";
const COBALT = "#3155F5";
const MINT = "#8CE0C0";
const PINK = "#FF9DBC";

function StarBurst({ cx, cy, size, fill, strokeWidth = 5 }: { cx: number; cy: number; size: number; fill: string; strokeWidth?: number }) {
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = (Math.PI / 8) * index - Math.PI / 2;
    const radius = index % 2 === 0 ? size : size * 0.46;
    return `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
  }).join(" ");

  return <polygon points={points} fill={fill} stroke={INK} strokeWidth={strokeWidth} strokeLinejoin="round" />;
}

function HeroArt() {
  return (
    <svg
      viewBox="0 0 560 520"
      className="hero-art"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* loose confetti */}
        <circle cx="48" cy="232" r="6" fill={CORAL} stroke="none" />
        <circle cx="516" cy="278" r="5" fill={MINT} stroke="none" />
        <circle cx="330" cy="70" r="5" fill={CORAL} stroke="none" />
        <path d="M36 54l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={COBALT} stroke="none" />
        <path d="M510 180l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={CORAL} stroke="none" />
        <path d="M64 306l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={SUN} stroke="none" />

        {/* sun */}
        <g stroke={INK} strokeWidth="5">
          <circle cx="454" cy="94" r="42" fill={SUN} />
          <path d="M454 28V38 M454 150V160 M388 94H398 M510 94H520 M407 47L414 54 M494 134L501 141 M501 47L494 54 M414 134L407 141" fill="none" />
        </g>

        {/* cloud */}
        <path
          d="M48 118 Q48 102 64 102 Q70 82 92 86 Q108 74 122 90 Q142 88 142 106 Q142 118 126 118 H64 Q48 118 48 118 Z"
          fill={CREAM}
          stroke={INK}
          strokeWidth="4.5"
        />

        {/* big play arch */}
        <path d="M112 444 V254 A148 148 0 0 1 408 254 V444 Z" fill={COBALT} stroke={INK} strokeWidth="5" />
        <path d="M138 372 V258 A122 122 0 0 1 232 142" fill="none" stroke="#6F8BFF" strokeWidth="9" opacity="0.7" />
        <path d="M384 372 V258" fill="none" stroke="#2443D8" strokeWidth="10" opacity="0.55" />

        {/* floating toys in the background */}
        <StarBurst cx={470} cy={242} size={34} fill={SUN} />
        <StarBurst cx={108} cy={196} size={25} fill={MINT} strokeWidth={4.5} />
        <path d="M318 138l5 11 12 2-9 8 2 12-10-6-11 6 2-12-9-8 12-2 6-11z" fill={SUN} stroke={INK} strokeWidth="4" />

        {/* floor */}
        <rect x="48" y="432" width="464" height="26" rx="13" fill={CREAM} stroke={INK} strokeWidth="5" />

        {/* bouncy ball */}
        <g>
          <circle cx="102" cy="394" r="37" fill={CORAL} stroke={INK} strokeWidth="5" />
          <path d="M68 386 Q102 406 136 386" fill="none" stroke={CREAM} strokeWidth="8" />
          <path d="M102 370l5 10 11 1.5-8 7.5 2 11-10-5.3-10 5.3 2-11-8-7.5 11-1.5 5-10z" fill={SUN} stroke={INK} strokeWidth="3.2" />
        </g>

        {/* bunny */}
        <g>
          <g transform="rotate(-11 220 160)">
            <ellipse cx="220" cy="160" rx="17" ry="62" fill={CREAM} stroke={INK} strokeWidth="5" />
            <ellipse cx="220" cy="164" rx="7.5" ry="38" fill={PINK} stroke="none" />
          </g>
          <g transform="rotate(11 278 156)">
            <ellipse cx="278" cy="156" rx="17" ry="62" fill={CREAM} stroke={INK} strokeWidth="5" />
            <ellipse cx="278" cy="160" rx="7.5" ry="38" fill={PINK} stroke="none" />
          </g>
          <ellipse cx="248" cy="326" rx="62" ry="58" fill={CREAM} stroke={INK} strokeWidth="5" />
          <ellipse cx="196" cy="318" rx="15" ry="31" transform="rotate(22 196 318)" fill={CREAM} stroke={INK} strokeWidth="5" />
          <ellipse cx="300" cy="318" rx="15" ry="31" transform="rotate(-22 300 318)" fill={CREAM} stroke={INK} strokeWidth="5" />
          <rect x="192" y="198" width="112" height="96" rx="48" fill={CREAM} stroke={INK} strokeWidth="5" />
          <path d="M246 274 L214 256 Q204 276 214 296 Z" fill={CORAL} stroke={INK} strokeWidth="4.5" />
          <path d="M250 274 L282 256 Q292 276 282 296 Z" fill={CORAL} stroke={INK} strokeWidth="4.5" />
          <circle cx="248" cy="276" r="10" fill={SUN} stroke={INK} strokeWidth="4.5" />
          <circle cx="226" cy="242" r="5.5" fill={INK} stroke="none" />
          <circle cx="270" cy="242" r="5.5" fill={INK} stroke="none" />
          <path d="M242 255 Q248 250 254 255 Q252 262 248 262 Q244 262 242 255 Z" fill={PINK} stroke={INK} strokeWidth="3" />
          <path d="M248 262 Q242 271 233 266 M248 262 Q254 271 263 266" fill="none" stroke={INK} strokeWidth="3.5" />
          <circle cx="210" cy="259" r="8" fill={PINK} opacity="0.65" stroke="none" />
          <circle cx="286" cy="259" r="8" fill={PINK} opacity="0.65" stroke="none" />
        </g>

        {/* story blocks in front of the bunny */}
        <rect x="146" y="368" width="94" height="60" rx="12" fill={SUN} stroke={INK} strokeWidth="5" />
        <path d="M160 382 Q170 377 180 382" fill="none" stroke={CREAM} strokeWidth="5" opacity="0.75" />
        <text x="193" y="415" textAnchor="middle" fontFamily="'Bricolage Grotesque Variable', 'Trebuchet MS', sans-serif" fontSize="38" fontWeight="800" fill={INK} stroke="none">
          T
        </text>
        <rect x="240" y="384" width="104" height="44" rx="12" fill={MINT} stroke={INK} strokeWidth="5" />
        <path d="M254 396 Q264 391 274 396" fill="none" stroke={CREAM} strokeWidth="5" opacity="0.75" />
        <text x="296" y="417" textAnchor="middle" fontFamily="'Bricolage Grotesque Variable', 'Trebuchet MS', sans-serif" fontSize="32" fontWeight="800" fill={INK} stroke="none">
          O
        </text>

        {/* RC racer */}
        <g>
          <path
            d="M346 408 Q346 390 368 386 L386 361 Q392 352 406 352 H440 Q454 352 462 364 L472 382 L488 388 Q500 392 500 404 V410 Q500 422 488 422 H358 Q346 422 346 408 Z"
            fill={CORAL}
            stroke={INK}
            strokeWidth="5"
          />
          <path d="M402 364 Q405 361 410 361 H438 Q448 361 455 372 L466 384 L391 384 Z" fill={SUN} stroke={INK} strokeWidth="4.5" />
          <path d="M424 390V416" fill="none" stroke={INK} strokeWidth="4" opacity="0.35" />
          <circle cx="376" cy="422" r="20" fill={INK} stroke={INK} strokeWidth="5" />
          <circle cx="376" cy="422" r="8" fill={CREAM} stroke="none" />
          <circle cx="468" cy="422" r="20" fill={INK} stroke={INK} strokeWidth="5" />
          <circle cx="468" cy="422" r="8" fill={CREAM} stroke="none" />
          <circle cx="492" cy="402" r="5" fill={SUN} stroke={INK} strokeWidth="3" />
          <path d="M334 398H318 M338 410H310 M334 422H322" fill="none" stroke={INK} strokeWidth="5" opacity="0.55" />
          <path d="M366 344l5 11 11 1.6-8 7.6 2 11-10-5.4-10 5.4 2-11-8-7.6 11-1.6 5-11z" fill={SUN} stroke={INK} strokeWidth="3.5" />
        </g>
      </g>
    </svg>
  );
}

export default function Hero({ onShopAll }: { onShopAll: () => void }) {
  return (
    <section id="top" className="hero relative overflow-hidden">
      <div className="wrap relative z-10 grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pb-24 lg:pt-20">
        <div>
          <p className="eyebrow inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-2 shadow-[3px_3px_0_var(--ink)]">
            <Sparkles size={15} aria-hidden="true" className="text-coral" />
            The play-first toy shop
          </p>

          <h1 className="hero-title mt-6">
            <span className="block">
              Just{" "}
              <span className="hero-five">five</span>
            </span>
            <span className="block">
              more{" "}
              <span className="relative inline-block text-cobalt">
                minutes.
                <svg
                  viewBox="0 0 250 18"
                  className="hero-underline"
                  aria-hidden="true"
                  focusable="false"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M4 11 C34 1 48 17 78 8 S126 2 154 10 S204 15 246 5"
                    fill="none"
                    stroke="var(--coral)"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/75 sm:text-xl">
            Thoughtful toys for curious kids aged 0–12. Tested by tiny hands,
            chosen by grown-ups who want playtime to matter.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#shop"
              className="btn btn-primary"
              onClick={(event) => {
                event.preventDefault();
                onShopAll();
              }}
            >
              Shop all toys
              <ArrowRight size={19} aria-hidden="true" />
            </a>
            <a href="#bestsellers" className="btn btn-outline">
              <Star size={18} aria-hidden="true" fill="var(--sun)" />
              Meet the bestsellers
            </a>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <div className="flex -space-x-3" aria-hidden="true">
              <span className="avatar bg-cobalt text-cream">A</span>
              <span className="avatar bg-coral text-cream">R</span>
              <span className="avatar bg-mint text-ink">M</span>
              <span className="avatar bg-sun text-ink">+</span>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} size={15} fill={INK} stroke={INK} />
                  ))}
                </span>
                4.8 out of 5
              </p>
              <p className="mt-0.5 text-sm text-ink/65">
                Loved by 2,400+ families across India
              </p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="hero-stage">
            <HeroArt />
          </div>

          <div className="hero-chip left-[-8px] top-6 -rotate-[5deg] sm:left-[-22px] sm:top-10">
            <Star size={16} aria-hidden="true" fill="var(--coral)" stroke="var(--ink)" />
            Kid-tested. Parent-approved.
          </div>

          <div className="hero-chip bottom-7 right-[-4px] rotate-[4deg] bg-cobalt text-cream sm:right-[-18px] sm:bottom-10">
            <Zap size={16} aria-hidden="true" fill="var(--sun)" stroke="var(--ink)" />
            Ships in 24 hours
          </div>
        </div>
      </div>
    </section>
  );
}
