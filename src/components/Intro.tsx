"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, SplitText, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useIntro } from "./IntroProvider";
import { wedding } from "@/lib/wedding";

/* Deterministic "random" so server and client render the same particles */
function seeded(n: number) {
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: n }, () => ({
    x: r() * 100,
    y: r() * 100,
    size: 1.5 + r() * 3,
    delay: r() * 4,
    dur: 5 + r() * 6,
  }));
}
const PARTICLES = seeded(34);

/* Two concentric semicircles (same centre at 150,150), so the inner and outer lines stay parallel */
const ARCH_OUTER = "M8 460 V150 A142 142 0 0 1 292 150 V460";
const ARCH_INNER = "M20 460 V150 A130 130 0 0 1 280 150 V460";
const ARCH_FILL = "M8 460 V150 A142 142 0 0 1 292 150 V460 Z";

export default function Intro() {
  const { setOpened } = useIntro();
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tlIn = useRef<gsap.core.Timeline | null>(null);
  const opening = useRef(false);

  const finish = () => {
    document.documentElement.classList.remove("intro-lock");
    window.scrollTo(0, 0);
    setGone(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = prefersReducedMotion();

      // Floating gold dust, always on
      q(".dust").forEach((el) => {
        gsap.to(el, {
          y: gsap.utils.random(-60, -140),
          x: gsap.utils.random(-30, 30),
          opacity: gsap.utils.random(0.25, 0.9),
          duration: Number((el as HTMLElement).dataset.dur),
          delay: Number((el as HTMLElement).dataset.delay),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      if (reduced) {
        gsap.set(q(".intro-reveal"), { autoAlpha: 1 });
        return;
      }

      const albin = SplitText.create(q(".n-albin"), { type: "words,chars" });
      const greeshma = SplitText.create(q(".n-greeshma"), { type: "words,chars" });

      gsap.set(q(".intro-reveal"), { autoAlpha: 1 });
      gsap.set(q(".arch-path"), { drawSVG: "50% 50%" });
      gsap.set(q(".cross-path"), { drawSVG: "0%" });

      const tl = gsap.timeline({ delay: 0.25 });
      tlIn.current = tl;
      tl.from(q(".seam"), { scaleY: 0, duration: 1.1, ease: "power2.inOut" })
        .from(q(".glow"), { opacity: 0, scale: 0.6, duration: 2, ease: "sine.out" }, 0.2)
        .from(q(".card-fill"), { opacity: 0, duration: 1.4, ease: "sine.out" }, 0.7)
        .to(q(".arch-path"), { drawSVG: "0% 100%", duration: 2.1, ease: "power2.inOut", stagger: 0.12 }, 0.6)
        .to(q(".cross-path"), { drawSVG: "100%", duration: 0.9, ease: "power1.inOut", stagger: 0.25 }, 1.3)
        .from(q(".bloom"), { opacity: 0, scale: 0.82, filter: "blur(10px)", duration: 2, ease: "power2.out", stagger: 0.25 }, 1.5)
        .from(q(".blessing"), { opacity: 0, y: 8, duration: 1 }, 1.7)
        .from(q(".wedding-of"), { opacity: 0, letterSpacing: "0.7em", duration: 1.4, ease: "power2.out" }, 2)
        .from(albin.chars, { opacity: 0, yPercent: 40, rotate: 6, filter: "blur(6px)", duration: 1.1, stagger: 0.07 }, 2.3)
        .from(q(".n-amp"), { opacity: 0, scale: 0.6, duration: 1, ease: "back.out(2)" }, 2.75)
        .from(greeshma.chars, { opacity: 0, yPercent: 40, rotate: 6, filter: "blur(6px)", duration: 1.1, stagger: 0.06 }, 2.9)
        .from(q(".intro-rule"), { scaleX: 0, duration: 1.2, ease: "power2.inOut" }, 3.4)
        .from(q(".intro-meta"), { opacity: 0, y: 10, duration: 1, stagger: 0.15 }, 3.6)
        .from(q(".open-btn"), { opacity: 0, y: 14, duration: 1 }, 4.1)
        .add(() => {
          gsap.to(q(".open-ring"), {
            scale: 1.35,
            opacity: 0,
            duration: 1.8,
            repeat: -1,
            ease: "sine.out",
          });
        });
    },
    { scope: root }
  );

  const open = () => {
    if (opening.current) return;
    opening.current = true;
    const q = gsap.utils.selector(root);
    tlIn.current?.progress(1);

    if (prefersReducedMotion()) {
      setOpened(true);
      gsap.to(root.current, { autoAlpha: 0, duration: 0.6, onComplete: finish });
      return;
    }

    gsap
      .timeline({ onComplete: finish })
      .to(q(".open-btn"), { opacity: 0, y: -8, duration: 0.4, ease: "power2.in" })
      .to(q(".card"), { scale: 1.08, opacity: 0, filter: "blur(6px)", duration: 1, ease: "power2.in" }, 0.1)
      .to(q(".dust-layer"), { opacity: 0, duration: 0.8 }, 0.1)
      .to(q(".bloom"), { opacity: 0, scale: 1.05, duration: 1, ease: "power2.in" }, 0.1)
      .to(q(".seam"), { boxShadow: "0 0 24px 4px rgba(180,154,104,.65)", duration: 0.5 }, 0.5)
      .add(() => setOpened(true), 0.95)
      .to(q(".door-l"), { xPercent: -100, duration: 1.6, ease: "power3.inOut" }, 0.9)
      .to(q(".door-r"), { xPercent: 100, duration: 1.6, ease: "power3.inOut" }, 0.9)
      .to(q(".seam"), { opacity: 0, duration: 0.4 }, 1);
  };

  if (gone) return null;

  return (
    <div
      ref={root}
      id="intro"
      role="dialog"
      aria-modal="true"
      aria-label="Wedding invitation"
      className="fixed inset-0 z-[100] overflow-hidden"
    >
      <noscript>
        <style>{`html.intro-lock,html.intro-lock body{overflow:auto;height:auto}#intro{display:none}`}</style>
      </noscript>

      {/* Doors */}
      <div className="door-l grain absolute inset-y-0 left-0 w-1/2 bg-paper" />
      <div className="door-r grain absolute inset-y-0 right-0 w-1/2 bg-paper" />
      <div
        className="glow pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(242,221,224,.55) 0%, rgba(234,220,198,.35) 35%, transparent 65%)" }}
      />
      <div className="seam absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-gold/70" />

      {/* Gold dust */}
      <div className="dust-layer pointer-events-none absolute inset-0">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="dust absolute rounded-full bg-gold"
            data-delay={p.delay.toFixed(2)}
            data-dur={p.dur.toFixed(2)}
            style={{
              left: `${p.x.toFixed(2)}%`,
              top: `${p.y.toFixed(2)}%`,
              width: p.size.toFixed(1) + "px",
              height: p.size.toFixed(1) + "px",
              opacity: 0.35,
              boxShadow: "0 0 6px rgba(180,154,104,.6)",
            }}
          />
        ))}
      </div>

      {/* Corner flowers, top right of the screen like the reference design */}
      <Image
        src="/images/peony-corner.png"
        alt=""
        width={1140}
        height={930}
        priority
        className="bloom intro-reveal invisible watercolor pointer-events-none absolute -right-[4%] -top-[3%] w-[min(78vw,620px)] origin-top-right"
      />

      {/* The card */}
      <div className="absolute inset-0 flex items-center justify-center p-5">
        <div className="card intro-reveal invisible relative w-[min(88vw,370px,56svh)] [aspect-ratio:300/460]">


          <svg
            viewBox="0 0 300 460"
            className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_30px_40px_rgba(60,30,36,.18)]"
            aria-hidden
          >
            <path className="card-fill" d={ARCH_FILL} fill="rgba(255,255,255,.82)" />
            <path className="arch-path" d={ARCH_OUTER} fill="none" stroke="var(--gold)" strokeWidth="1.2" />
            <path className="arch-path" d={ARCH_INNER} fill="none" stroke="var(--gold)" strokeWidth="0.6" />
          </svg>

          <div className="relative flex h-full flex-col items-center justify-center px-8 pb-4 pt-12 text-center">
            <svg viewBox="0 0 24 34" className="mb-3 h-7 w-5" aria-hidden>
              <path className="cross-path" d="M12 2 V32" stroke="var(--gold)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path className="cross-path" d="M3 11 H21" stroke="var(--gold)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </svg>
            <p className="blessing font-serif text-[0.95rem] italic text-ink-soft">{wedding.blessing}</p>
            <p className="wedding-of caps mt-5 text-[0.62rem] text-ink-soft sm:text-[0.68rem]">The wedding of</p>

            <h1 className="mt-2 font-script leading-[0.95] text-ink">
              <span className="n-albin block text-[2.9rem] xs:text-[3.3rem] sm:text-[3.8rem]">{wedding.groom.firstName}</span>
              <span className="n-amp block font-serif text-[1.6rem] italic text-accent">&amp;</span>
              <span className="n-greeshma block text-[2.9rem] xs:text-[3.3rem] sm:text-[3.8rem]">{wedding.bride.firstName}</span>
            </h1>

            <div className="intro-rule hairline mt-5 w-32" />
            <p className="intro-meta caps mt-4 text-[0.78rem] lining-nums text-ink">{wedding.dateDots}</p>
            <p className="intro-meta mt-1 text-[0.95rem] italic text-ink-soft">St Mary&apos;s Lalam Church, Pala</p>

            <button
              type="button"
              onClick={open}
              className="open-btn focus-ring group relative mt-6 cursor-pointer rounded-full border border-gold/70 bg-paper/80 px-7 py-3 backdrop-blur-sm transition-colors hover:bg-ink hover:text-paper"
            >
              <span className="open-ring pointer-events-none absolute inset-0 rounded-full border border-gold/60" />
              <span className="caps relative text-[0.66rem]">Open the invitation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
