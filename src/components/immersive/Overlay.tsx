"use client";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/animations/register-gsap";
import { vehicles } from "@/data/vehicles";
import { ASSETS } from "./config";
import EnquiryForm from "./EnquiryForm";

interface Props {
  vehicle: string;
  onVehicleChange: (slug: string) => void;
  scrollTo: (id: string) => void;
  /** true once the loader is gone: starts the hero entrance */
  ready: boolean;
}

const kicker = "text-[0.7rem] uppercase tracking-[0.35em] text-[#c9ccd1]";
const h2 = "text-[clamp(2rem,5.5vw,4.5rem)] font-light leading-[1.05] tracking-tight";
const body = "max-w-md text-base leading-relaxed text-[#c9ccd1] md:text-lg";
const pad = "px-6 md:px-16";
const section = `relative flex min-h-[100svh] ${pad}`;
const shadow = "[text-shadow:0_2px_24px_rgba(0,0,0,0.6)]";

const TECH = [
  ["EV platform", "A dedicated electric architecture, engineered as one system."],
  ["Battery architecture", "Packaged low and central for balance and structural integrity."],
  ["Electric drive units", "Silent, immediate, and tuned for refinement."],
  ["Structural design", "Rigidity and lightness, resolved in the underbody."],
] as const;

const NAV = ["design", "collection", "technology"] as const;

export default function Overlay({ vehicle, onVehicleChange, scrollTo, ready }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Scroll reveals (run once).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          const mask = el.dataset.reveal === "mask";
          gsap.from(el, {
            y: mask ? 36 : 48,
            opacity: mask ? 1 : 0,
            clipPath: mask ? "inset(0 0 100% 0)" : undefined,
            duration: mask ? 1.3 : 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Hero entrance: waits for the loader so it is actually seen.
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-nav]", { opacity: 0, duration: 1.2, delay: 0.2 });
        gsap.from("[data-hero-line]", { yPercent: 110, duration: 1.3, ease: "power4.out", stagger: 0.12, delay: 0.4 });
        gsap.from("[data-hero-sub]", { y: 24, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.12, delay: 0.9 });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [ready] },
  );

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollTo(id);
  };
  const enquire = (slug: string) => {
    onVehicleChange(slug);
    scrollTo("enquire");
  };

  return (
    <div ref={root} className="relative z-10">
      {/* NAV */}
      <header data-hero-nav className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between py-5 ${pad}`}>
        <a href="#hero" onClick={go("hero")} aria-label="AURA, back to top">
          <Image src={ASSETS.wordmark} alt="AURA" width={240} height={48} priority style={{ height: 20, width: "auto" }} />
        </a>
        <nav aria-label="Primary" className="flex items-center gap-4 text-[0.7rem] uppercase tracking-[0.3em] text-[#f3efe6] md:gap-8">
          {NAV.map((id) => (
            <a key={id} href={`#${id}`} onClick={go(id)} className="hidden hover:text-white md:inline">
              {id}
            </a>
          ))}
          <button
            type="button"
            className="py-2 md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
          <a href="#enquire" onClick={go("enquire")} className="border border-white/40 px-4 py-2 hover:bg-white hover:text-[#0b0b0c]">
            Enquire
          </a>
        </nav>
        {menuOpen && (
          <div id="mobile-menu" className={`absolute inset-x-0 top-full bg-[#0b0b0c]/95 pb-6 md:hidden ${pad}`}>
            <ul className="grid gap-1 text-sm uppercase tracking-[0.3em] text-[#f3efe6]">
              {NAV.map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => {
                      go(id)(e);
                      setMenuOpen(false);
                    }}
                    className="block py-3"
                  >
                    {id}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* 1 HERO */}
      <section id="hero" data-scene-section className={`${section} items-end pb-16 md:pb-24`}>
        <div className={`max-w-5xl ${shadow}`}>
          <p data-hero-sub className={`${kicker} mb-6`}>AURA · Luxury Electric</p>
          <h1 className="text-[clamp(2.6rem,9vw,8rem)] font-light leading-[0.95] tracking-tight">
            <span className="block overflow-hidden"><span data-hero-line className="block">THE FUTURE,</span></span>
            <span className="block overflow-hidden"><span data-hero-line className="block">IN MOTION.</span></span>
          </h1>
          <p data-hero-sub className={`${body} mt-8`}>Electric luxury, engineered with restraint and shaped by light.</p>
          <div data-hero-sub className="mt-10 flex flex-wrap gap-4 text-xs uppercase tracking-[0.3em]">
            <a href="#collection" onClick={go("collection")} className="bg-[#f3efe6] px-8 py-3 text-[#0b0b0c] hover:bg-white">Explore the collection</a>
            <a href="#enquire" onClick={go("enquire")} className="border border-[#f3efe6]/60 px-8 py-3 hover:bg-[#f3efe6] hover:text-[#0b0b0c]">Enquire</a>
          </div>
        </div>
      </section>

      {/* 2 INTRO */}
      <section id="intro" data-scene-section className={`${section} items-center`}>
        <div className="max-w-3xl">
          <p data-reveal className={`${kicker} mb-6`}>The AURA idea</p>
          <h2 data-reveal="mask" className={h2}>A quieter kind of power.</h2>
          <p data-reveal className={`${body} mt-8`}>
            AURA is a luxury electric marque built on precision, calm and cinematic proportion. Nothing is added for show. Everything is there for a reason.
          </p>
        </div>
      </section>

      {/* 3 DESIGN */}
      <section id="design" data-scene-section className={`${section} items-center md:items-center`}>
        <div className={`max-w-xl ${shadow}`}>
          <p data-reveal className={`${kicker} mb-6`}>Design</p>
          <h2 data-reveal="mask" className={h2}>Sculpted by restraint.</h2>
          <p data-reveal className={`${body} mt-8`}>
            AURA One is drawn with a single continuous gesture. Clean surfaces, precise edges and light that moves along the body as you do.
          </p>
        </div>
      </section>

      {/* 4 COLLECTION */}
      <section id="collection" data-scene-section className={`${section} items-end pb-16 md:pb-20`}>
        <div className="grid w-full gap-8 md:grid-cols-2 md:gap-24">
          {vehicles.map((v) => (
            <article key={v.slug} data-reveal className={shadow}>
              <p className={`${kicker} mb-3`}>{v.tagline}</p>
              <h3 className="text-3xl font-light tracking-tight md:text-5xl">{v.name}</h3>
              <p className={`${body} mt-4`}>{v.description}</p>
              <button
                type="button"
                onClick={() => enquire(v.slug)}
                className="mt-6 border-b border-[#f3efe6] pb-1 text-xs uppercase tracking-[0.3em] hover:text-white"
              >
                Enquire about {v.name}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 5 TECHNOLOGY */}
      <section id="technology" data-scene-section className={`${section} items-center`}>
        <div className={`max-w-xl ${shadow}`}>
          <p data-reveal className={`${kicker} mb-6`}>Technology</p>
          <h2 data-reveal="mask" className={h2}>Engineered from the ground up.</h2>
          <ul className="mt-8 grid gap-5">
            {TECH.map(([t, d]) => (
              <li key={t} data-reveal>
                <p className="text-sm uppercase tracking-[0.25em] text-[#f3efe6]">{t}</p>
                <p className="mt-1 text-[#c9ccd1]">{d}</p>
              </li>
            ))}
          </ul>
          <p data-reveal className="mt-8 text-sm text-[#c9ccd1]/70">Detailed specifications have not been published yet.</p>
        </div>
      </section>

      {/* 6 ENQUIRE + FOOTER */}
      <section id="enquire" data-scene-section className={`${section} flex-col justify-center py-24`}>
        <div className="mx-auto w-full max-w-2xl bg-[#0b0b0c]/85 p-6 md:p-10">
          <p data-reveal className={`${kicker} mb-4`}>Experience AURA</p>
          <h2 data-reveal="mask" className={`${h2} mb-10`}>Begin the conversation.</h2>
          <div data-reveal>
            <EnquiryForm vehicle={vehicle} onVehicleChange={onVehicleChange} />
          </div>
        </div>
        <footer className="mx-auto mt-16 w-full max-w-2xl text-xs uppercase tracking-[0.25em] text-[#c9ccd1]/60">
          © AURA. The future, in motion.
        </footer>
      </section>
    </div>
  );
}
