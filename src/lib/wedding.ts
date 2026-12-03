/**
 * Every detail shown on the site lives here.
 * Edit this file to change names, times, venues or copy. No other file needs touching.
 */

export const wedding = {
  monogram: "A & G",
  groom: {
    firstName: "Albin",
    fullName: "Albin K Sabu",
    relation: "Son of",
    parents: "Sabu Thomas & Shanty Sabu",
    house: "Kallikattu House",
    place: "Vallichira, Pala",
  },
  bride: {
    firstName: "Greeshma",
    fullName: "Dr. Greeshma Raju",
    relation: "Daughter of",
    parents: "Raju Konnathu Thomas & Susan Raju",
    house: "Konnathu House",
    place: "Vadasserikara, Pathanamthitta",
  },

  /** ISO time with the India offset so the countdown is right in every time zone. */
  dateISO: "2026-12-28T11:00:00+05:30",
  dateLong: "Monday, 28 December 2026",
  dateShort: "December 28, 2026",
  dateDots: "28 · 12 · 2026",
  cityLine: "Pala, Kerala",

  blessing: "With the blessings of the Almighty",
  verse: {
    text: "Therefore what God has joined together, let no one separate.",
    ref: "Mark 10:9",
  },

  events: [
    {
      key: "ceremony",
      label: "Holy Matrimony",
      time: "11:00 AM",
      day: "Monday, 28 December 2026",
      venue: "St Mary's Lalam Church",
      place: "Pala, Kerala",
      mapsQuery: "St Mary's Lalam Church, Pala, Kerala",
    },
    {
      key: "reception",
      label: "Reception",
      time: "To follow the ceremony",
      day: "Monday, 28 December 2026",
      venue: "Lalam Parish Auditorium",
      place: "Pala, Kerala",
      mapsQuery: "Lalam Parish Auditorium, Pala, Kerala",
    },
  ],

  /** Used for "Add to calendar". The invitation gives no end time, so this is a guess. */
  calendar: {
    title: "Albin & Greeshma's Wedding",
    startUTC: "20261228T053000Z", // 11:00 AM IST
    endUTC: "20261228T093000Z", // 3:00 PM IST (assumed)
    location: "St Mary's Lalam Church, Pala, Kerala",
    details:
      "Holy Matrimony at 11:00 AM, St Mary's Lalam Church, Pala. Reception to follow at Lalam Parish Auditorium.",
  },

  rsvp: {
    /** Set to a string like "20 December 2026" to show a reply-by line. Left empty on purpose. */
    replyBy: "",
    maxGuests: 10,
  },
} as const;

export type Wedding = typeof wedding;
