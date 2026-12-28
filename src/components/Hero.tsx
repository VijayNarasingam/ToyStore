"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight, Sparkles, Star, Zap } from "lucide-react";

const INK = "#172033";

export default function Hero({ onShopAll }: { onShopAll: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (reduced || !finePointer) {
      return;
    }

    let rafId = 0;

    const handleMove = (event: PointerEvent) => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }

      rafId = window.requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const normX = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const normY = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

        const tiltY = Math.max(-7, Math.min(7, normX * 6.5));
        const tiltX = Math.max(-6, Math.min(6, normY * -5.5));

        stage.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
        stage.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
        stage.style.setProperty("--px", `${(normX * 14).toFixed(1)}px`);
        stage.style.setProperty("--py", `${(normY * 11).toFixed(1)}px`);
        stage.style.setProperty("--glare-x", `${(50 + normX * 26).toFixed(1)}%`);
        stage.style.setProperty("--glare-y", `${(45 + normY * 22).toFixed(1)}%`);
      });
    };

    const handleLeave = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      stage.style.setProperty("--tilt-x", "0deg");
      stage.style.setProperty("--tilt-y", "0deg");
      stage.style.setProperty("--px", "0px");
      stage.style.setProperty("--py", "0px");
      stage.style.setProperty("--glare-x", "50%");
      stage.style.setProperty("--glare-y", "35%");
    };

    section.addEventListener("pointermove", handleMove);
    section.addEventListener("pointerleave", handleLeave);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      section.removeEventListener("pointermove", handleMove);
      section.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="hero relative overflow-hidden"
    >
      {/* Layered 3D-rendered studio background */}
      <div className="hero-bg-layer" aria-hidden="true" />
      <div className="hero-bg-scrim" aria-hidden="true" />

      {/* Subtle floating 3D matte orbs */}
      <span className="hero-orb hero-orb-coral" aria-hidden="true" />
      <span className="hero-orb hero-orb-mint" aria-hidden="true" />
      <span className="hero-orb hero-orb-cobalt" aria-hidden="true" />

      <div className="wrap relative z-10 grid items-center gap-10 pb-12 pt-9 sm:pb-14 sm:pt-11 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pb-16 lg:pt-12 xl:pb-20 xl:pt-16">
        <div className="hero-copy">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream/95 px-4 py-2 shadow-[3px_3px_0_var(--ink)] backdrop-blur-xs">
            <Sparkles size={15} aria-hidden="true" className="text-coral" />
            The play-first toy shop
          </p>

          <h1 className="hero-title mt-5">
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

          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/80 sm:text-lg xl:text-xl">
            Thoughtful toys for curious kids aged 0–12. Tested by tiny hands,
            chosen by grown-ups who want playtime to matter.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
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

          <div className="mt-7 flex flex-wrap items-center gap-4">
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
              <p className="mt-0.5 text-sm text-ink/70">
                Loved by 2,400+ families across India
              </p>
            </div>
          </div>
        </div>

        <div
          ref={stageRef}
          className="hero-stage-perspective relative mx-auto w-full max-w-[540px]"
        >
          <div className="hero-float">
            <div className="hero-stage">
              <div className="hero-stage-media">
                <Image
                  src="/images/hero-toybox.webp"
                  alt="ToyBox 3D toy collection featuring the plush bunny, RC racer, story blocks and bouncy ball"
                  width={1080}
                  height={810}
                  sizes="(min-width: 1024px) 540px, 92vw"
                  preload
                  loading="eager"
                  fetchPriority="high"
                  className="hero-art-img"
                />
                <span className="hero-glare" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="hero-chip hero-chip-top">
            <Star size={16} aria-hidden="true" fill="var(--coral)" stroke="var(--ink)" />
            Kid-tested. Parent-approved.
          </div>

          <div className="hero-chip hero-chip-bottom bg-cobalt text-cream">
            <Zap size={16} aria-hidden="true" fill="var(--sun)" stroke="var(--ink)" />
            Ships in 24 hours
          </div>
        </div>
      </div>
    </section>
  );
}
