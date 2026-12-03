/** Small hand-drawn style flourish used between headings. Draws itself on scroll. */
export default function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 24" className={`mx-auto h-5 w-44 ${className}`} data-draw aria-hidden>
      <path d="M2 12 H86" stroke="var(--gold)" strokeWidth="0.8" fill="none" />
      <path d="M134 12 H218" stroke="var(--gold)" strokeWidth="0.8" fill="none" />
      <path
        d="M110 3 C104 8 104 16 110 21 C116 16 116 8 110 3 Z M92 12 C98 6 104 8 110 12 C116 16 122 18 128 12 M92 12 C98 18 104 16 110 12 C116 8 122 6 128 12"
        stroke="var(--gold)"
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SectionTitle({ eyebrow, title, id }: { eyebrow: string; title: string; id?: string }) {
  return (
    <div className="text-center">
      <svg viewBox="0 0 12 64" className="mx-auto mb-5 h-12 w-3 md:h-16" data-draw aria-hidden>
        <path d="M6 0 V50" stroke="var(--gold)" strokeWidth="0.8" fill="none" />
        <path d="M6 52 L9 56 L6 60 L3 56 Z" stroke="var(--gold)" strokeWidth="0.8" fill="none" strokeLinejoin="round" />
      </svg>
      <p className="caps text-[0.68rem] text-accent" data-reveal="spread">
        {eyebrow}
      </p>
      <h2 id={id} data-split className="mt-3 font-script text-[clamp(2.8rem,8vw,4.6rem)] leading-[1.1] text-ink">
        {title}
      </h2>
      <Ornament className="mt-3" />
    </div>
  );
}
