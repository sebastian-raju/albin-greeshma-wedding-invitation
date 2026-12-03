# Albin & Greeshma · Wedding website

A gift website for the wedding of **Albin K Sabu** and **Dr. Greeshma Raju**,
Monday 28 December 2026, 11:00 AM, St Mary's Lalam Church, Pala. Reception to follow at Lalam Parish Auditorium.

Built with **Next.js 16 (App Router)**, **Tailwind CSS 4** and **GSAP 3.15** (ScrollTrigger, SplitText, DrawSVG).

➡️ **To put it online and connect the RSVP sheet, follow [SETUP.md](SETUP.md).**

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Without `RSVP_SCRIPT_URL` set, the RSVP form works in demo mode: replies are only printed in the terminal.
Copy `.env.example` to `.env.local` and fill it in to send replies to the real sheet.

## What's on the page

| Section | What it does |
| --- | --- |
| Opening | A gold seam draws, an arched invitation card sketches itself, hydrangeas bloom in, the names write in letter by letter. "Open the invitation" parts the two halves like doors and reveals the site. |
| Home | The layout from the reference design: hydrangea corner, script names, date + city, live "days to go", navigation, then the couple photo (portrait photo on phones, wide photo on tablet and desktop). |
| Our Families | Bible verse, then groom and bride with their parents and family homes, exactly as on the invitation card. |
| Countdown | Live days / hours / minutes / seconds. Turns into "Happily ever after" after the wedding. |
| The Celebration | Ceremony and reception cards with Google Maps directions, Google Calendar and an Apple/Outlook `.ics` file, followed by the watercolour scene from the invitation. |
| RSVP | Name, "Joyfully accept / Regretfully decline", guest count (only when attending) and an optional note. Saves to Google Sheets through `/api/rsvp`. Falling petals on a yes. |
| Footer | Names, date, and a link to the original invitation card. |

Everything respects `prefers-reduced-motion`: people who switch animations off get the same content without movement.

## Changing things

- **Text, names, times, venues:** [`src/lib/wedding.ts`](src/lib/wedding.ts). Nothing else needs editing.
- **Colours:** the tokens at the top of [`src/app/globals.css`](src/app/globals.css). An alternative
  burgundy palette is included: add `data-theme="burgundy"` to `<html>` in `src/app/layout.tsx` to try it.
  (The watercolour flowers are blue because they come from the invitation, so a full burgundy switch would also need burgundy flower artwork.)
- **Photos:** replace the files in `public/images/` keeping the same names
  (`hero-desktop.jpg` wide, `hero-mobile.jpg` portrait, `og.jpg` 1200×630 for WhatsApp link previews).

## Project layout

```
src/app/page.tsx              page composition
src/app/api/rsvp/route.ts     validates a reply and forwards it to Google Apps Script
src/app/calendar.ics/route.ts calendar file for Apple Calendar / Outlook
src/components/               Intro, Navbar, Hero, Families, Countdown, Celebration, Rsvp, Footer
src/components/ScrollReveals.tsx  all scroll animations, driven by data-reveal / data-split / data-draw / data-parallax
src/lib/wedding.ts            all wedding details
apps-script/Code.gs           Google Sheets script: stores replies, builds the dashboard
public/images/                photos and watercolour artwork
```
