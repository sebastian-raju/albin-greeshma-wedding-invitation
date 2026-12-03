"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { wedding } from "@/lib/wedding";
import { SectionTitle } from "./Ornament";

type Attending = "yes" | "no" | null;
type Saved = { id: string; name: string; attending: "yes" | "no"; guests: number };
type Status = "idle" | "sending" | "done" | "error";

const KEY = "albin-greeshma-rsvp";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function readSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

const PETALS = Array.from({ length: 26 }, (_, i) => i);

export default function Rsvp() {
  const root = useRef<HTMLElement>(null);
  const guestsWrap = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLDivElement>(null);

  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [attending, setAttending] = useState<Attending>(null);
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Saved | null>(null);

  // Returning guest: prefill so a changed answer updates the same row in the sheet
  useEffect(() => {
    const s = readSaved();
    /* eslint-disable react-hooks/set-state-in-effect -- reading browser storage after mount */
    if (s) {
      setSaved(s);
      setId(s.id);
      setName(s.name);
      setAttending(s.attending);
      setGuests(s.guests || 1);
    } else {
      setId(newId());
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Smoothly open/close the guest counter
  useGSAP(
    () => {
      const el = guestsWrap.current;
      if (!el) return;
      const show = attending === "yes";
      if (prefersReducedMotion()) {
        gsap.set(el, { height: show ? "auto" : 0, autoAlpha: show ? 1 : 0 });
        return;
      }
      gsap.to(el, { height: show ? "auto" : 0, autoAlpha: show ? 1 : 0, duration: 0.6, ease: "power3.inOut" });
    },
    { dependencies: [attending], scope: root }
  );

  // Thank-you moment
  useGSAP(
    () => {
      if (status !== "done" || !thanks.current) return;
      const q = gsap.utils.selector(thanks);
      if (prefersReducedMotion()) return;
      const split = SplitText.create(q(".thanks-title"), { type: "words,chars" });
      const tl = gsap.timeline();
      tl.from(thanks.current, { opacity: 0, y: 20, duration: 0.8 })
        .from(q(".heart"), { drawSVG: 0, duration: 1.6, ease: "power2.inOut" }, 0.1)
        .from(split.chars, { opacity: 0, yPercent: 50, filter: "blur(6px)", stagger: 0.04, duration: 0.9 }, 0.5)
        .from(q(".thanks-copy"), { opacity: 0, y: 10, duration: 0.8, stagger: 0.12 }, 1);
      if (attending === "yes") {
        q(".petal").forEach((p) => {
          gsap.fromTo(
            p,
            { y: -40, x: gsap.utils.random(-20, 20), rotate: gsap.utils.random(0, 360), opacity: 0 },
            {
              y: gsap.utils.random(320, 560),
              x: `+=${gsap.utils.random(-90, 90)}`,
              rotate: `+=${gsap.utils.random(180, 540)}`,
              duration: gsap.utils.random(3, 5.5),
              delay: gsap.utils.random(0, 1.4),
              ease: "sine.in",
              keyframes: { opacity: [0, 1, 1, 0] },
            }
          );
        });
      }
    },
    { dependencies: [status], scope: root }
  );

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Please tell us your name.");
    if (!attending) return setError("Please let us know if you can make it.");

    const website = (new FormData(e.currentTarget).get("website") as string) || "";
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, attending, guests: attending === "yes" ? guests : 0, message, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || "We couldn't save your reply just now. Please try again.");
      const s: Saved = { id, name: name.trim(), attending, guests: attending === "yes" ? guests : 0 };
      try {
        localStorage.setItem(KEY, JSON.stringify(s));
      } catch {}
      setSaved(s);
      setStatus("done");
      root.current?.querySelector("#rsvp-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  const firstName = name.trim().split(" ")[0] || "friend";

  const choice = (value: "yes" | "no", title: string, sub: string, icon: React.ReactNode) => {
    const active = attending === value;
    return (
      <label
        className={`group relative flex cursor-pointer flex-col items-center gap-2 border px-4 py-5 text-center transition-all duration-500 ${
          active ? "border-ink bg-ink text-paper shadow-[0_18px_40px_-24px_rgba(60,30,36,.8)]" : "border-gold/50 bg-white/50 text-ink hover:border-ink/60 hover:bg-white"
        }`}
      >
        <input
          type="radio"
          name="attending"
          value={value}
          checked={active}
          onChange={() => setAttending(value)}
          className="peer sr-only"
        />
        <span className={`transition-transform duration-500 ${active ? "scale-110" : "group-hover:scale-105"}`}>{icon}</span>
        <span className="font-serif text-[1.25rem] leading-tight">{title}</span>
        <span className={`text-[0.92rem] italic ${active ? "text-paper/75" : "text-ink-soft"}`}>{sub}</span>
        <span className="pointer-events-none absolute inset-0 ring-accent ring-offset-2 peer-focus-visible:ring-2" />
      </label>
    );
  };

  return (
    <section id="rsvp" ref={root} aria-labelledby="rsvp-title" data-section="unfold" className="panel panel-line relative overflow-hidden bg-paper px-4 pb-28 pt-16 md:pb-36">
      <SectionTitle eyebrow="Kindly respond" title="Will you join us?" id="rsvp-title" />
      <p className="mx-auto mt-5 max-w-lg text-center text-[1.15rem] text-ink-soft" data-reveal="up">
        Your presence would make our day complete. Let us know if you can come, so we can save you a seat
        {wedding.rsvp.replyBy ? ` (kindly reply by ${wedding.rsvp.replyBy})` : ""}.
      </p>

      <div
        id="rsvp-card"
        data-reveal="card"
        className="grain arch relative mx-auto mt-14 max-w-xl bg-paper-2 px-5 pb-10 pt-20 shadow-[0_40px_80px_-50px_rgba(60,30,36,.55)] ring-1 ring-gold/40 sm:px-12"
      >
        <div className="arch pointer-events-none absolute inset-3 ring-1 ring-gold/25" />
        <Image
          src="/images/peony-corner.png"
          alt=""
          width={1140}
          height={930}
          className="watercolor pointer-events-none absolute -right-10 -top-6 w-48 sm:-right-14 sm:w-60"
        />

        {status === "done" && saved ? (
          <div ref={thanks} className="relative py-6 text-center" role="status" aria-live="polite">
            <div className="pointer-events-none absolute inset-x-0 -top-10 h-0" aria-hidden>
              {attending === "yes" &&
                PETALS.map((i) => (
                  <span
                    key={i}
                    className="petal absolute block h-3 w-2 rounded-[60%_40%_60%_40%] opacity-0"
                    style={{
                      left: `${(i * 37) % 100}%`,
                      background: i % 3 === 0 ? "var(--accent-soft)" : i % 3 === 1 ? "#ffffff" : "var(--accent)",
                      boxShadow: "0 1px 2px rgba(60,30,36,.15)",
                    }}
                  />
                ))}
            </div>
            <svg viewBox="0 0 60 54" className="mx-auto h-14 w-16" aria-hidden>
              <path
                className="heart"
                d="M30 50 C12 36 4 27 4 17 C4 9 10 4 17 4 C23 4 27 8 30 13 C33 8 37 4 43 4 C50 4 56 9 56 17 C56 27 48 36 30 50 Z"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.6"
              />
            </svg>
            <h3 className="thanks-title mt-4 text-balance font-script text-[2.5rem] leading-tight text-ink sm:text-[3rem]">
              {saved.attending === "yes" ? `Thank you, ${firstName}!` : `We'll miss you, ${firstName}`}
            </h3>
            <p className="thanks-copy mx-auto mt-4 max-w-sm text-[1.15rem] text-ink-soft">
              {saved.attending === "yes"
                ? saved.guests > 1
                  ? `We've saved ${saved.guests} seats for your party. We can't wait to celebrate with you on 28 December.`
                  : "We've saved a seat for you. We can't wait to celebrate with you on 28 December."
                : "Thank you for letting us know. You'll be in our hearts, and your prayers mean the world to us."}
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="thanks-copy caps focus-ring mt-8 border-b border-gold/70 pb-1 text-[0.62rem] text-ink-soft transition-colors hover:text-ink"
            >
              Change my reply
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="relative space-y-8">
            {saved && status === "idle" && (
              <p className="rounded-sm bg-white/60 px-4 py-3 text-center text-[1rem] italic text-ink-soft">
                Welcome back, {saved.name.split(" ")[0]}! Update your reply below and it will replace the earlier one.
              </p>
            )}

            <div>
              <label htmlFor="rsvp-name" className="caps block text-center text-[0.62rem] text-ink-soft">
                Your name
              </label>
              <input
                id="rsvp-name"
                name="name"
                autoComplete="name"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Anna Mathew"
                className="mt-3 w-full border-0 border-b border-gold/60 bg-transparent px-1 py-2 text-center font-serif text-[1.45rem] text-ink outline-none transition-colors placeholder:text-ink-soft/40 focus:border-ink"
              />
            </div>

            <fieldset>
              <legend className="caps mb-4 w-full text-center text-[0.62rem] text-ink-soft">Will you be there?</legend>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {choice(
                  "yes",
                  "Joyfully accept",
                  "Wouldn't miss it",
                  <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden><path d="M16 27 C7 20 3 15 3 10 C3 6 6 3 10 3 C13 3 15 5 16 7 C17 5 19 3 22 3 C26 3 29 6 29 10 C29 15 25 20 16 27 Z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                )}
                {choice(
                  "no",
                  "Regretfully decline",
                  "Celebrating from afar",
                  <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden><path d="M4 9 H28 V24 H4 Z M4 9 L16 18 L28 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>
                )}
              </div>
            </fieldset>

            <div ref={guestsWrap} className="invisible !mt-0 h-0 overflow-hidden opacity-0">
              <div className="pt-8 text-center">
                <p id="guests-label" className="caps text-[0.62rem] text-ink-soft">
                  How many of you, including yourself?
                </p>
                <div className="mt-4 inline-flex items-center gap-5" role="group" aria-labelledby="guests-label">
                  <button
                    type="button"
                    aria-label="One fewer guest"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    disabled={guests <= 1}
                    className="focus-ring flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 text-[1.4rem] text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
                  >
                    &minus;
                  </button>
                  <output aria-live="polite" className="w-16 text-center font-serif text-[2.6rem] font-light tabular-nums lining-nums leading-none text-ink">
                    {guests}
                  </output>
                  <button
                    type="button"
                    aria-label="One more guest"
                    onClick={() => setGuests((g) => Math.min(wedding.rsvp.maxGuests, g + 1))}
                    disabled={guests >= wedding.rsvp.maxGuests}
                    className="focus-ring flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 text-[1.4rem] text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
                  >
                    +
                  </button>
                </div>
                <p className="mt-2 text-[0.95rem] italic text-ink-soft">{guests === 1 ? "Just me" : `Me and ${guests - 1} more`}</p>
              </div>
            </div>

            <div>
              <label htmlFor="rsvp-message" className="caps block text-center text-[0.62rem] text-ink-soft">
                A note for the couple <span className="normal-case tracking-normal italic">(optional)</span>
              </label>
              <textarea
                id="rsvp-message"
                name="message"
                rows={3}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your wishes and blessings…"
                className="mt-3 w-full resize-none border border-gold/50 bg-white/50 px-4 py-3 font-serif text-[1.1rem] text-ink outline-none transition-colors placeholder:text-ink-soft/40 focus:border-ink"
              />
            </div>

            {/* Honeypot: hidden from people, tempting to bots */}
            <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {error && (
              <p role="alert" className="text-center text-[1rem] italic text-[#9b2c2c]">
                {error}
              </p>
            )}

            <div className="text-center">
              <button
                type="submit"
                disabled={status === "sending"}
                className="caps focus-ring group relative inline-flex min-w-52 items-center justify-center overflow-hidden bg-ink px-8 py-4 text-[0.68rem] text-paper transition-colors disabled:opacity-70"
              >
                <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
                <span className="relative">{status === "sending" ? "Sending…" : saved ? "Update my reply" : "Send my reply"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
