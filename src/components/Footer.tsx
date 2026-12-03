import Image from "next/image";
import { wedding } from "@/lib/wedding";
import Ornament from "./Ornament";

const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export default function Footer() {
  return (
    <footer data-section="unfold" className="panel grain relative z-[1] mb-[var(--gutter)] overflow-hidden bg-paper-2 px-6 pb-14 pt-24 text-center">
      <Image
        src="/images/peony-corner.png"
        alt=""
        width={1140}
        height={930}
        className="watercolor pointer-events-none absolute -left-4 -top-4 w-[min(40vw,380px)] -scale-x-100 opacity-80"
        data-parallax="-8"
      />
      <Image
        src="/images/peony-corner.png"
        alt=""
        width={1140}
        height={930}
        className="watercolor pointer-events-none absolute -right-4 -top-4 w-[min(40vw,380px)] opacity-80"
        data-parallax="-8"
      />
      <div className="relative">
        <p className="caps text-[0.66rem] text-accent" data-reveal="fade">
          We can&apos;t wait to celebrate with you
        </p>
        <h2 data-split className="mt-4 font-script text-[clamp(3.2rem,10vw,5.8rem)] leading-[1.05] text-ink">
          {wedding.groom.firstName} <span className="font-serif text-[0.6em] italic text-accent">&amp;</span> {wedding.bride.firstName}
        </h2>
        <Ornament className="mt-4" />
        <p className="caps mt-5 text-[0.75rem] text-ink" data-reveal="up">
          {wedding.dateDots}
        </p>
        <p className="mt-1 italic text-ink-soft" data-reveal="up">
          St Mary&apos;s Lalam Church, Pala
        </p>
        {/* Quick actions */}
        <div className="mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-center gap-3" data-reveal="up">
          <a href="#rsvp" className="caps focus-ring border border-ink bg-ink px-5 py-2.5 text-[0.6rem] text-paper transition-colors hover:border-accent hover:bg-accent">
            RSVP
          </a>
          <a
            href={mapsUrl(wedding.events[0].mapsQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="caps focus-ring border border-ink/40 px-5 py-2.5 text-[0.6rem] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            Directions
          </a>
          <a href="/calendar.ics" className="caps focus-ring border border-ink/40 px-5 py-2.5 text-[0.6rem] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper">
            Add to calendar
          </a>
        </div>

        {/* Families */}
        <div className="mx-auto mt-14 grid max-w-2xl gap-8 sm:grid-cols-2 sm:gap-6" data-reveal="fade">
          {[wedding.groom, wedding.bride].map((p) => (
            <div key={p.house}>
              <p className="caps text-[0.58rem] text-accent">{p.house}</p>
              <p className="mt-2 text-[1.05rem] italic text-ink-soft">{p.parents}</p>
            </div>
          ))}
        </div>

        <div className="hairline mx-auto mt-14 w-40" />
        <div className="mt-6 flex flex-col items-center justify-center gap-3 text-[0.95rem] text-ink-soft sm:flex-row sm:gap-6">
          <p className="italic">With love, the Kallikattu &amp; Konnathu families</p>
          <span className="hidden text-gold sm:inline">•</span>
          <a
            href="/images/invitation.jpg"
            target="_blank"
            rel="noopener"
            className="caps focus-ring border-b border-gold/70 pb-0.5 text-[0.58rem] transition-colors hover:text-ink"
          >
            View the invitation card
          </a>
        </div>
      </div>
    </footer>
  );
}
