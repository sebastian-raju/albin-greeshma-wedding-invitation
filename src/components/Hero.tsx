"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useIntro } from "./IntroProvider";
import { useCountdown } from "@/lib/useCountdown";
import { wedding } from "@/lib/wedding";
import { NAV_LINKS } from "./nav-links";

const alt = "Albin and Greeshma on the beach at sunset";

/* Art direction: portrait photo for phones, wide photo for tablet and desktop */
const { props: { srcSet: wideSet } } = getImageProps({
  alt, src: "/images/hero-desktop.jpg", width: 1584, height: 672, quality: 85, sizes: "100vw",
});
const { props: { srcSet: tallSet, ...tallRest } } = getImageProps({
  alt, src: "/images/hero-mobile.jpg", width: 896, height: 1200, quality: 85, sizes: "100vw", priority: true,
});

function DaysToGo() {
  const left = useCountdown(wedding.dateISO, 60_000);
  if (!left) return <span className="opacity-0">000 days to go!</span>;
  if (left.past) return <span>Just married!</span>;
  if (left.days === 0) return <span>Today is the day!</span>;
  return (
    <span>
      {left.days} {left.days === 1 ? "day" : "days"} to go!
    </span>
  );
}

export default function Hero() {
  const { opened } = useIntro();
  const root = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const inner = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  // Keep the photo at its designed proportions, but never let the hero run past one screen:
  // on short screens the photo gets just enough shorter that the whole hero (and the couple) fits.
  useEffect(() => {
    const box = inner.current, ph = photo.current;
    if (!box || !ph) return;
    const fit = () => {
      ph.style.maxHeight = "none";
      const others = box.offsetHeight - ph.offsetHeight;
      const vh = window.innerHeight;
      if (window.innerWidth < 768) {
        // Phones: photo gets ~58% of the screen, the names get the rest
        ph.style.maxHeight = `${Math.round(Math.max(vh * 0.54 - 72, 240))}px`;
        return;
      }
      const avail = vh - others;
      // a little shorter than its natural shape so the names get more room
      const natural = ph.offsetHeight * 0.9;
      ph.style.maxHeight = `${Math.max(Math.min(avail, natural), 260)}px`;
      // the layout moved, so scroll-linked effects (like when the top bar appears) must re-measure
      ScrollTrigger.refresh();
    };
    // Phone toolbars change the height while scrolling; only refit on real resizes.
    let lastW = window.innerWidth, lastH = window.innerHeight;
    const onResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      fit();
    };
    fit();
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      if (prefersReducedMotion()) return;

      const names = SplitText.create(q(".hero-names"), { type: "chars,words" });

      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "power3.out" } })
        .from(q(".hero-floral"), { opacity: 0, scale: 0.86, filter: "blur(12px)", duration: 2.2, ease: "power2.out" }, 0)
        // The photo simply fades up out of the paper
        .from(q(".hero-photo"), { autoAlpha: 0, duration: 2.4, ease: "sine.inOut" }, 0.2)
        .from(q(".hero-photo img"), { scale: 1.04, duration: 3, ease: "sine.out" }, 0.2)
        .from(names.chars, { opacity: 0, yPercent: 55, rotate: 5, filter: "blur(8px)", duration: 1.2, stagger: 0.045 }, 0.45)
        .from(q(".hero-meta"), { opacity: 0, y: 14, duration: 1, stagger: 0.12 }, 1.1)
        .from(q(".hero-nav li"), { opacity: 0, y: 10, duration: 0.8, stagger: 0.06 }, 1.3);

      // Gentle parallax on the photo once the page is open
      gsap.to(q(".hero-photo img"), {
        yPercent: 5,
        ease: "none",
        scrollTrigger: { trigger: q(".hero-photo")[0], start: "top top+=10%", end: "bottom top", scrub: true },
      });
      gsap.to(q(".hero-floral"), {
        yPercent: -12,
        rotate: -3,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root }
  );

  useEffect(() => {
    if (opened) tl.current?.play();
  }, [opened]);

  return (
    <section id="home" ref={root} className="grain relative flex h-dvh min-h-[540px] flex-col overflow-hidden md:h-auto md:min-h-dvh md:justify-center">
      {/* Desktop / tablet floral corner */}
      <Image
        src="/images/peony-corner.png"
        alt=""
        width={1140}
        height={930}
        priority
        className="hero-floral watercolor pointer-events-none absolute -right-[2vw] -top-[3vw] hidden w-[min(36vw,540px,55vh)] origin-top-right md:block"
      />

      {/* Mobile: flowers tucked into the top-left corner of the photo */}
      <Image
        src="/images/peony-corner-left.png"
        alt=""
        width={1140}
        height={930}
        priority
        className="hero-floral watercolor pointer-events-none absolute -left-3 top-11 z-10 w-[64%] max-w-[320px] origin-top-left md:hidden"
      />

      <div ref={inner} className="hero-inner relative flex min-h-0 flex-1 flex-col pb-[var(--gutter)] pt-[4.5rem] md:flex-initial md:pt-[clamp(2rem,6vh,5rem)]">
        {/* Names and details */}
        <div className="hero-text relative z-10 order-2 flex flex-1 flex-col justify-center px-5 py-6 text-center md:order-1 md:block md:flex-initial md:py-0">
          <h1 className="hero-names whitespace-nowrap font-script text-[clamp(2.1rem,9.6vw,3.2rem)] leading-[1.15] text-ink md:mt-0 md:text-[clamp(3.2rem,min(7.5vw,10vh),7rem)]">
            <span>{wedding.groom.firstName}</span>{" "}
            <span className="mx-1 font-serif text-[0.6em] italic text-accent md:mx-2">&amp;</span>{" "}
            <span>{wedding.bride.firstName}</span>
          </h1>
          <p className="hero-meta caps mt-5 text-[0.62rem] text-ink-soft xs:text-[0.7rem] sm:text-[0.8rem]">
            {wedding.dateShort} <span className="mx-2 text-gold">•</span> {wedding.cityLine}
          </p>
          <p className="hero-meta caps mt-1.5 text-[0.7rem] text-ink-soft sm:text-[0.8rem]">
            <DaysToGo />
          </p>

          <nav aria-label="Sections" id="hero-nav" className="hero-nav mt-[clamp(1.25rem,4vh,2.5rem)] hidden md:block">
            <ul className="flex flex-wrap items-center justify-center gap-x-9 gap-y-3">
              {NAV_LINKS.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className={`focus-ring group relative pb-1.5 text-[1.05rem] tracking-wide text-ink-soft transition-colors hover:text-ink ${i === 0 ? "text-ink" : ""}`}
                  >
                    {l.label}
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-px origin-center bg-ink transition-transform duration-500 ${i === 0 ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Photo */}
        <div className="order-1 px-[var(--gutter)] md:order-2 md:mt-[clamp(1.75rem,5vh,3.5rem)] md:px-8">
          <div ref={photo} className="hero-photo panel-radius relative mx-auto aspect-[4/5] w-full overflow-hidden xs:aspect-[5/6] md:aspect-[3/2] md:max-w-[1200px] lg:aspect-[1584/672]">
            <picture>
              <source media="(min-width: 768px)" srcSet={wideSet} />
              <source srcSet={tallSet} />
              {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
              <img
                {...tallRest}
                className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover object-[60%_45%] md:object-[68%_40%] lg:object-[60%_40%]"
                style={undefined}
              />
            </picture>
          </div>
        </div>
      </div>
    </section>
  );
}
