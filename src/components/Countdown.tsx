"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useCountdown } from "@/lib/useCountdown";
import { wedding } from "@/lib/wedding";
import { SectionTitle } from "./Ornament";

function Unit({ value, label }: { value: number | null; label: string }) {
  const num = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (value === null || !num.current) return;
    if (first.current) {
      first.current = false;
      return;
    }
    gsap.fromTo(num.current, { yPercent: -35, opacity: 0, filter: "blur(4px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power3.out" });
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <div className="arch relative flex h-28 w-20 items-end justify-center overflow-hidden border border-gold/50 bg-paper pb-4 xs:h-32 xs:w-24 sm:h-40 sm:w-32">
        <span ref={num} className="font-serif text-[2.6rem] font-light tabular-nums lining-nums leading-none text-ink xs:text-[3rem] sm:text-[4rem]">
          {value === null ? "--" : String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="caps mt-3 text-[0.58rem] text-ink-soft sm:text-[0.65rem]">{label}</span>
    </div>
  );
}

export default function Countdown() {
  const left = useCountdown(wedding.dateISO);

  return (
    <section id="countdown" data-section="unfold" aria-labelledby="countdown-title" className="panel grain relative overflow-hidden bg-paper-2 px-4 py-24 md:py-28">
      <Image
        src="/images/peony-corner.png"
        alt=""
        width={1140}
        height={930}
        className="watercolor pointer-events-none absolute -right-4 -top-4 w-[min(36vw,400px)] opacity-80"
        data-parallax="8"
      />
      <Image
        src="/images/peony-corner-bottom.png"
        alt=""
        width={1132}
        height={972}
        className="watercolor pointer-events-none absolute -bottom-4 -left-4 w-[min(34vw,360px)] opacity-70"
        data-parallax="10"
      />

      <div className="relative">
        <SectionTitle eyebrow={wedding.dateLong} title={left?.past ? "Happily ever after" : "Counting the days"} id="countdown-title" />
        <div className="mt-12 flex justify-center gap-3 xs:gap-4 sm:gap-8" data-reveal="card" role="timer" aria-live="off">
          <Unit value={left ? left.days : null} label="Days" />
          <Unit value={left ? left.hours : null} label="Hours" />
          <Unit value={left ? left.minutes : null} label="Minutes" />
          <Unit value={left ? left.seconds : null} label="Seconds" />
        </div>
        <p className="mx-auto mt-10 max-w-md text-center text-[1.1rem] italic text-ink-soft" data-reveal="fade">
          until we say &ldquo;I do&rdquo; at {wedding.events[0].venue}.
        </p>
      </div>
    </section>
  );
}
