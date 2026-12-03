"use client";

import { useEffect, useState } from "react";

export type Remaining = { days: number; hours: number; minutes: number; seconds: number; past: boolean };

function diff(target: number): Remaining {
  const ms = target - Date.now();
  const past = ms <= 0;
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    past,
  };
}

/** Returns null until mounted, so server and client markup always match. */
export function useCountdown(iso: string, everyMs = 1000) {
  const [left, setLeft] = useState<Remaining | null>(null);
  useEffect(() => {
    const target = new Date(iso).getTime();
    const tick = () => setLeft(diff(target));
    tick();
    const id = window.setInterval(tick, everyMs);
    return () => window.clearInterval(id);
  }, [iso, everyMs]);
  return left;
}
