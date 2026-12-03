"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { NAV_LINKS } from "./nav-links";
import { wedding } from "@/lib/wedding";

export default function Navbar() {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);

  // Desktop: show the compact bar once the hero navigation scrolls away
  useGSAP(() => {
    const heroNav = document.getElementById("hero-nav");
    // On short screens the hero hides its own menu, so the bar appears after a short scroll instead
    const heroNavHidden = () => !heroNav || getComputedStyle(heroNav).display === "none";
    // onRefresh can fire while the triggers are still being created, so read them defensively
    const st: { full?: ScrollTrigger; short?: ScrollTrigger } = {};
    const update = () => setPinned(Boolean(heroNavHidden() ? st.short?.isActive : st.full?.isActive));
    st.full = ScrollTrigger.create({
      trigger: "#hero-nav",
      start: "bottom top+=40",
      end: "max",
      onToggle: update,
      onRefresh: update,
    });
    st.short = ScrollTrigger.create({
      trigger: "#home",
      start: "top -80",
      end: "max",
      onToggle: update,
      onRefresh: update,
    });
    return () => {
      st.full?.kill();
      st.short?.kill();
    };
  });

  useGSAP(
    () => {
      if (!menu.current) return;
      const q = gsap.utils.selector(menu);
      if (open) {
        gsap.set(menu.current, { autoAlpha: 1 });
        gsap.fromTo(menu.current, { clipPath: "circle(0% at 100% 0%)" }, { clipPath: "circle(150% at 100% 0%)", duration: 0.9, ease: "power3.inOut" });
        gsap.fromTo(q("li"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.07, delay: 0.3, duration: 0.7 });
      } else {
        gsap.to(menu.current, { clipPath: "circle(0% at 100% 0%)", duration: 0.6, ease: "power3.inOut", onComplete: () => { gsap.set(menu.current, { autoAlpha: 0 }); } });
      }
    },
    { dependencies: [open] }
  );

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 border-b border-gold-soft/70 bg-paper/95 md:bg-paper/85 md:backdrop-blur-md transition-transform duration-500 md:-translate-y-full ${pinned ? "md:translate-y-0" : ""}`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="focus-ring relative z-[60] flex h-10 w-10 flex-col items-center justify-center gap-[5px] md:hidden"
          >
            <span className={`h-px w-6 bg-ink transition-transform duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
            <span className={`h-px w-6 bg-ink transition-opacity duration-300 ${open ? "opacity-0" : ""}`} />
            <span className={`h-px w-6 bg-ink transition-transform duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
          </button>

          <a href="#home" className="caps focus-ring text-[0.85rem] tracking-[0.3em] text-ink md:font-script md:text-[1.7rem] md:normal-case md:tracking-normal">
            {wedding.groom.firstName[0]} <span className="font-serif text-[0.8em] italic text-accent">&amp;</span> {wedding.bride.firstName[0]}
          </a>

          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {NAV_LINKS.slice(1).map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="focus-ring text-[0.98rem] text-ink-soft transition-colors hover:text-ink">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a href="#rsvp" className="caps focus-ring bg-ink px-3 py-2 text-[0.6rem] text-paper md:hidden">
            RSVP
          </a>
        </div>
      </header>

      {/* Mobile menu */}
      <div ref={menu} className="invisible fixed inset-0 z-40 bg-paper md:hidden" style={{ clipPath: "circle(0% at 100% 0%)" }}>
        <nav aria-label="Menu" className="flex h-full flex-col items-center justify-center">
          <ul className="space-y-6 text-center">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="focus-ring font-script text-[2.6rem] text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="hairline mt-10 w-40" />
          <p className="caps mt-4 text-[0.7rem] text-ink-soft">{wedding.dateShort}</p>
        </nav>
      </div>
    </>
  );
}
