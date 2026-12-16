"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { getImageProps } from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useI18n } from "@/components/providers/i18n";
import { ButtonLink } from "@/components/ui/button";
import type { KitchenSlotKey, SceneProduct } from "@/lib/kitchen";
import { use3DCapability, useInView } from "@/components/three/use-3d";
import { cn } from "@/lib/utils";

const HeroScene = dynamic(() => import("@/components/three/hero-scene"), { ssr: false });

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

function Poster({ alt }: { alt: string }) {
  const common = { alt, quality: 80, sizes: "100vw", loading: "eager" as const } as const;
  const { props: mobile } = getImageProps({ ...common, src: "/images/hero/kitchen-mobile.webp", width: 1080, height: 1350 });
  const { props: desktop } = getImageProps({ ...common, src: "/images/hero/kitchen.webp", width: 1920, height: 1080 });
  // Art-directed LCP image: preload the right candidate for each viewport, in the document head.
  preload(mobile.src, { as: "image", imageSrcSet: mobile.srcSet, imageSizes: "100vw", fetchPriority: "high", media: "(max-width: 767px)" });
  preload(desktop.src, { as: "image", imageSrcSet: desktop.srcSet, imageSizes: "100vw", fetchPriority: "high", media: "(min-width: 768px)" });
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={mobile.srcSet} sizes="100vw" />
      <img {...desktop} alt={alt} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
    </picture>
  );
}

/**
 * CinematicHero + ScrollStory. Real HTML headline and CTAs over an optimised poster render
 * (the LCP element). On capable desktops the WebGL kitchen fades in over the poster and the
 * camera follows the scroll; elsewhere the poster stays and the chapters still advance.
 */
export function CinematicHero({ slots }: { slots: Partial<Record<KitchenSlotKey, SceneProduct | null>> }) {
  const { dict, href } = useI18n();
  const cap = use3DCapability();
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);
  const inView = useInView(section, "0px");
  // The poster paints first (LCP); WebGL mounts once the page has settled.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), cap.mobile ? 1500 : 600);
    return () => clearTimeout(t);
  }, [cap.mobile]);
  const enable3D = settled && cap.ready && cap.webgl && !cap.reducedMotion && !cap.lowPower;
  const story = cap.ready && !cap.reducedMotion;

  useGSAP(
    () => {
      if (!story || !section.current) return;
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        onUpdate: (self) => {
          progress.current = self.progress;
          const c = self.progress < 0.12 ? 0 : self.progress < 0.4 ? 1 : self.progress < 0.68 ? 2 : 3;
          setChapter((prev) => (prev === c ? prev : c));
        },
      });
      // Poster motion (visible whenever WebGL is not running): a slow pan and push-in across
      // the kitchen, so the story still moves on phones without 3D.
      gsap.fromTo(
        "[data-hero-poster]",
        { scale: 1.04, xPercent: 0 },
        { scale: 1.22, xPercent: -6, ease: "none", scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: true } },
      );
      return () => st.kill();
    },
    { dependencies: [story], scope: section },
  );

  const chapters = dict.hero.chapters;

  return (
    <section ref={section} aria-labelledby="hero-title" className={cn("relative bg-forest-950", story ? "h-[340vh]" : "h-[100svh]")}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div data-hero-poster className="absolute inset-0 origin-center">
          <Poster alt={dict.hero.eyebrow} />
        </div>
        {enable3D && (
          <div className={cn("absolute inset-0 transition-opacity duration-[1400ms]", ready ? "opacity-100" : "opacity-0")}>
            <HeroScene progress={progress} chapter={chapter} slots={slots} active={inView} onReady={() => setReady(true)} mobile={cap.mobile} />
          </div>
        )}
        {/* Legibility veils */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-forest-950/55 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/25 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 start-0 w-2/3 bg-gradient-to-r from-forest-950/45 to-transparent rtl:bg-gradient-to-l" />

        <div className="container-x relative flex h-full flex-col justify-end pb-[max(3.5rem,8vh)] text-ivory">
          <motion.div animate={{ opacity: chapter === 0 ? 1 : 0, y: chapter === 0 ? 0 : -30 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className={cn("max-w-5xl", chapter !== 0 && "pointer-events-none")}>
            <h1 id="hero-title">
              <span className="eyebrow block !text-champagne">{dict.hero.eyebrow}</span>{" "}
              <span className="mt-5 block text-display font-medium">{dict.hero.title}</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/80 sm:text-lg">{dict.hero.subtitle}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={href("/boutique")} variant="light" size="lg">
                {dict.hero.primary}
              </ButtonLink>
              <ButtonLink href={href("/cuisine")} variant="outline" size="lg" className="border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory hover:text-forest">
                {dict.hero.secondary}
              </ButtonLink>
            </div>
          </motion.div>

          {story && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[max(3.5rem,8vh)]" aria-live="polite">
              <div className="container-x">
                <AnimatePresence mode="wait">
                  {chapter > 0 && (
                    <motion.div key={chapter} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="max-w-xl">
                      <p className="font-mono text-sm text-champagne" dir="ltr">
                        {chapters[chapter - 1].k} / 03
                      </p>
                      <p className="mt-3 text-headline font-medium">{chapters[chapter - 1].t}</p>
                      <p className="mt-4 text-lg text-ivory/80">{chapters[chapter - 1].d}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}

          {story && (
            <div className="absolute bottom-[max(3.5rem,8vh)] end-[clamp(1rem,4vw,3.5rem)] hidden flex-col items-center gap-3 md:flex" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={cn("w-px bg-ivory transition-all duration-700", i === chapter ? "h-10 opacity-100" : "h-4 opacity-35")} />
              ))}
              <span className="mt-2 text-[0.65rem] uppercase tracking-[0.3em] text-ivory/60 [writing-mode:vertical-rl]">{dict.hero.scroll}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
