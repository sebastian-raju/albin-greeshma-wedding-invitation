import { wedding } from "@/lib/wedding";
import { SectionTitle } from "./Ornament";

type Person = (typeof wedding)["groom"] | (typeof wedding)["bride"];

function PersonCard({ p, role, side }: { p: Person; role: string; side: "left" | "right" }) {
  return (
    <div data-reveal="card" data-delay={side === "right" ? 0.15 : 0} className="relative mx-auto w-full max-w-sm text-center">
      <div className="arch relative border border-gold/50 bg-paper px-6 pb-10 pt-14 sm:px-8">
        <div className="arch pointer-events-none absolute inset-2 border border-gold/25" />
        <p className="caps text-[0.62rem] text-accent">{role}</p>
        <h3 className="mt-3 font-serif text-[1.9rem] font-medium leading-tight text-ink sm:text-[2.1rem]">{p.fullName}</h3>
        <div className="hairline mx-auto my-5 w-24" />
        <p className="text-[0.95rem] italic text-ink-soft">{p.relation}</p>
        <p className="mt-1 text-[1.15rem] text-ink">{p.parents}</p>
        <p className="caps mt-5 text-[0.62rem] leading-relaxed text-ink-soft">
          {p.house}
          <br />
          {p.place}
        </p>
      </div>
    </div>
  );
}

export default function Families() {
  return (
    <section id="families" aria-labelledby="families-title" data-section="unfold" className="panel panel-line relative bg-paper px-6 pb-24 pt-16 md:pb-28 md:pt-20">
      <blockquote className="mx-auto max-w-2xl text-center" data-reveal="fade">
        <p className="text-[1.35rem] italic leading-snug text-ink-soft sm:text-[1.6rem]">
          &ldquo;{wedding.verse.text}&rdquo;
        </p>
        <cite className="caps mt-3 block text-[0.62rem] not-italic text-gold">{wedding.verse.ref}</cite>
      </blockquote>

      <div className="mt-20">
        <SectionTitle eyebrow="Together with their families" title="Two families, one love" id="families-title" />
        <p className="mx-auto mt-6 max-w-xl text-center text-[1.15rem] text-ink-soft" data-reveal="up">
          request the honour of your presence and your prayers as their children are joined in Holy Matrimony.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-5xl items-center gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-6">
        <PersonCard p={wedding.groom} role="The Groom" side="left" />
        <div className="font-serif text-[3.5rem] italic leading-none text-accent md:text-[4.5rem]" data-reveal="zoom" aria-hidden>
          <span className="block text-center">&amp;</span>
        </div>
        <PersonCard p={wedding.bride} role="The Bride" side="right" />
      </div>
    </section>
  );
}
