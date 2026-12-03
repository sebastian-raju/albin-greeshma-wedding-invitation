import { wedding } from "@/lib/wedding";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function GET() {
  const c = wedding.calendar;
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Albin and Greeshma//Wedding//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:albin-greeshma-wedding-20261228@wedding",
    "DTSTAMP:20261201T000000Z",
    `DTSTART:${c.startUTC}`,
    `DTEND:${c.endUTC}`,
    `SUMMARY:${esc(c.title)}`,
    `LOCATION:${esc(c.location)}`,
    `DESCRIPTION:${esc(c.details)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Albin & Greeshma's wedding is tomorrow",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="albin-greeshma-wedding.ics"',
    },
  });
}
