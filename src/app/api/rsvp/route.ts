import { wedding } from "@/lib/wedding";

/**
 * Receives an RSVP from the form and forwards it to the Google Apps Script web app,
 * which writes it into the Google Sheet. The script URL and shared secret stay on the server.
 *
 * Env vars (set them in Vercel → Project → Settings → Environment Variables):
 *   RSVP_SCRIPT_URL   the Apps Script "Web app" URL ending in /exec
 *   RSVP_SECRET       any long random string; must match SHARED_SECRET in apps-script/Code.gs
 */

type Payload = {
  id?: unknown;
  name?: unknown;
  attending?: unknown;
  guests?: unknown;
  message?: unknown;
  website?: unknown; // honeypot
};

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Bots fill every field; people never see this one.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const name = clean(body.name, 80);
  const attending = body.attending === "yes" ? "Yes" : body.attending === "no" ? "No" : "";
  const id = clean(body.id, 64).replace(/[^a-zA-Z0-9-]/g, "");
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 500) : "";
  const guestsNum = Math.floor(Number(body.guests));
  const guests = attending === "Yes" ? Math.min(Math.max(guestsNum || 1, 1), wedding.rsvp.maxGuests) : 0;

  if (name.length < 2) return Response.json({ ok: false, error: "Please tell us your name." }, { status: 400 });
  if (!attending) return Response.json({ ok: false, error: "Please let us know if you can make it." }, { status: 400 });
  if (!id) return Response.json({ ok: false, error: "Something went wrong. Please refresh and try again." }, { status: 400 });

  const record = { id, name, attending, guests, message };
  const url = process.env.RSVP_SCRIPT_URL;

  if (!url) {
    // On the live site a missing URL must fail loudly, or guests would see "thank you" while nothing is saved.
    if (process.env.NODE_ENV === "production") {
      console.error("[rsvp] RSVP_SCRIPT_URL is not set; reply NOT saved:", record);
      return Response.json(
        { ok: false, error: "We couldn't save your reply just now. Please try again in a moment." },
        { status: 503 },
      );
    }
    // Not connected to a sheet yet (local preview). Accept it so the form can be tried out.
    console.info("[rsvp] RSVP_SCRIPT_URL is not set; would have saved:", record);
    return Response.json({ ok: true, demo: true });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...record, secret: process.env.RSVP_SECRET ?? "" }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    let data: { ok?: boolean; error?: string } = {};
    try {
      data = JSON.parse(text);
    } catch {
      console.error("[rsvp] Apps Script returned non-JSON:", res.status, text.slice(0, 300));
      throw new Error("bad response");
    }
    if (!data.ok) {
      console.error("[rsvp] Apps Script rejected the RSVP:", data.error);
      throw new Error(data.error || "rejected");
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[rsvp] failed to save", err);
    return Response.json(
      { ok: false, error: "We couldn't save your reply just now. Please try again in a moment." },
      { status: 502 }
    );
  }
}
