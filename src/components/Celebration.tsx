import Image from "next/image";
import { wedding } from "@/lib/wedding";
import { SectionTitle } from "./Ornament";

const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

const c = wedding.calendar;
const googleCal =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(c.title)}` +
  `&dates=${c.startUTC}/${c.endUTC}` +
  `&details=${encodeURIComponent(c.details)}` +
  `&location=${encodeURIComponent(c.location)}`;

function RingsIcon() {
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16" data-draw aria-hidden>
      <circle cx="24" cy="22" r="14" fill="none" stroke="var(--gold)" strokeWidth="1.2" />
      <circle cx="40" cy="22" r="14" fill="none" stroke="var(--gold)" strokeWidth="1.2" />
      <path d="M20 6 L24 2 L28 6" fill="none" stroke="var(--gold)" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

function GlassesIcon() {
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16" data-draw aria-hidden>
      <path d="M18 4 H30 L28 16 C27 20 21 20 20 16 Z M24 19 V34 M19 34 H29" fill="none" stroke="var(--gold)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M34 4 H46 L44 16 C43 20 37 20 36 16 Z M40 19 V34 M35 34 H45" fill="none" stroke="var(--gold)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M32 2 V6 M27 3 L29 6 M37 3 L35 6" fill="none" stroke="var(--gold)" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

const btn =
  "caps focus-ring inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-[0.6rem] transition-colors duration-300";

export default function Celebration() {
  return (
    <section id="celebration" aria-labelledby="celebration-title" data-section="unfold" className="panel relative overflow-hidden pt-24 md:pt-32">
      <div className="px-6">
        <SectionTitle eyebrow={wedding.dateLong} title="The Celebration" id="celebration-title" />
      </div>

      <div className="relative z-10 mx-auto mt-16 grid max-w-5xl gap-8 px-6 md:grid-cols-2 md:gap-10">
        {wedding.events.map((e, i) => (
          <article
            key={e.key}
            data-reveal="card"
            data-delay={i * 0.15}
            className="arch group relative bg-[#fdfcfa] px-7 pb-10 pt-14 text-center shadow-[0_30px_60px_-40px_rgba(60,30,36,.45)] ring-1 ring-gold/40 transition-transform duration-700 hover:-translate-y-1.5 sm:px-10"
          >
            <div className="arch pointer-events-none absolute inset-2.5 ring-1 ring-gold/20" />
            <div className="flex justify-center">{i === 0 ? <RingsIcon /> : <GlassesIcon />}</div>
            <p className="caps mt-5 text-[0.66rem] text-accent">{e.label}</p>
            <p className="mt-3 font-serif text-[2rem] font-medium leading-tight text-ink lining-nums sm:text-[2.3rem]">{e.time}</p>
            <div className="hairline mx-auto my-5 w-24" />
            <h3 className="text-[1.4rem] text-ink">{e.venue}</h3>
            <p className="text-[1.05rem] italic text-ink-soft">{e.place}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a href={mapsUrl(e.mapsQuery)} target="_blank" rel="noopener noreferrer" className={`${btn} border-ink bg-ink text-paper hover:border-accent hover:bg-accent`}>
                <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden><path d="M8 15s5-5 5-8.5A5 5 0 0 0 3 6.5C3 10 8 15 8 15Z M8 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
                Directions
              </a>
              {i === 0 && (
                <>
                  <a href={googleCal} target="_blank" rel="noopener noreferrer" className={`${btn} border-ink/40 text-ink hover:border-ink hover:bg-ink hover:text-paper`}>
                    Google Calendar
                  </a>
                  <a href="/calendar.ics" className={`${btn} border-ink/40 text-ink hover:border-ink hover:bg-ink hover:text-paper`}>
                    Apple / Outlook
                  </a>
                </>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* The watercolour scene from the invitation card */}
      <div className="relative mx-auto mt-12 max-w-[1100px] md:mt-16">
        <div data-reveal="card">
          <Image
            src="/images/ceremony-illustration.jpg"
            alt="Watercolour illustration of the bride and groom walking hand in hand towards a gazebo covered in burgundy and blush flowers"
            width={1376}
            height={768}
            sizes="(min-width: 1100px) 1100px, 100vw"
            className="h-auto w-full"
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-paper to-transparent" />
      </div>
    </section>
  );
}
