"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 1 });
}

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Phones and tablets: skip the most expensive effects (animated blur, backdrop blur) so motion stays smooth. */
export const isLite = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

/** Animated blur is costly on phone GPUs; returns the blur only on desktop. Spread into tween vars. */
export const soft = (px: number): gsap.TweenVars => (isLite() ? {} : { filter: `blur(${px}px)` });
