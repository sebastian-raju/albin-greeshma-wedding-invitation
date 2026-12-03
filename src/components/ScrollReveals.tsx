"use client";

import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion, soft, isLite } from "@/lib/gsap";
import { useIntro } from "./IntroProvider";

/**
 * One place for every scroll animation that is driven by data attributes:
 *   data-reveal="up" | "fade" | "left" | "right" | "zoom" | "spread" | "card"   (optional data-delay="0.2")
 *   data-split                                            (heading reveals word by word)
 *   data-draw                                             (SVG paths draw themselves)
 *   data-parallax="-12"                                   (yPercent drift while scrolling)
 *   data-section="unfold"                                 (section panel scales up into place)
 */
export default function ScrollReveals() {
  const { opened } = useIntro();

  useGSAP(
    () => {
      if (!opened) return;
      if (prefersReducedMotion()) return;

      const from: Record<string, gsap.TweenVars> = {
        up: { y: 44, opacity: 0, ...soft(6) },
        fade: { opacity: 0, ...soft(4) },
        left: { x: -50, opacity: 0 },
        right: { x: 50, opacity: 0 },
        zoom: { scale: 0.92, opacity: 0, ...soft(6) },
        spread: { letterSpacing: "0.9em", opacity: 0 },
      };

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const kind = el.dataset.reveal || "up";
        const trigger = { trigger: el, start: "clamp(top 88%)", toggleActions: "play none none reverse" };
        if (kind === "card") {
          // Solid cards never fade (petals would show through); they unroll from the top instead.
          gsap.fromTo(
            el,
            { y: 50, clipPath: "inset(-25% -25% 100% -25%)" },
            {
              y: 0,
              clipPath: "inset(-25% -25% -25% -25%)",
              duration: 1.6,
              delay: Number(el.dataset.delay || 0),
              ease: "power3.inOut",
              scrollTrigger: trigger,
            }
          );
          return;
        }
        gsap.from(el, {
          ...from[kind],
          duration: kind === "spread" ? 1.8 : 1.4,
          delay: Number(el.dataset.delay || 0),
          ease: "power3.out",
          scrollTrigger: trigger,
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "words,lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.words, {
              yPercent: 110,
              opacity: 0,
              duration: 1.1,
              stagger: 0.06,
              ease: "power4.out",
              scrollTrigger: { trigger: el, start: "clamp(top 85%)", toggleActions: "play none none reverse" },
            });
          },
        });
      });

      gsap.utils.toArray<SVGGeometryElement>("[data-draw] path, [data-draw] line, [data-draw] circle").forEach((p) => {
        const host = p.closest("[data-draw]") as HTMLElement;
        gsap.from(p, {
          drawSVG: 0,
          duration: 2.2,
          ease: "power2.inOut",
          scrollTrigger: { trigger: host, start: "clamp(top 85%)", toggleActions: "play none none reverse" },
        });
      });

      // Section panels settle in: a slight scale-up and lift as they enter the screen.
      // Phones: a plain slide (scaling whole rounded, grain-textured panels on every scroll frame is heavy there)
      const lite = isLite();
      gsap.utils.toArray<HTMLElement>("[data-section='unfold']").forEach((el) => {
        gsap.fromTo(
          el,
          { scale: lite ? 1 : 0.94, y: lite ? 30 : 40, transformOrigin: "50% 0%" },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "clamp(top 45%)", scrub: 0.6 },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.to(el, {
          yPercent: Number(el.dataset.parallax),
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      ScrollTrigger.refresh();
    },
    { dependencies: [opened] }
  );

  return null;
}
