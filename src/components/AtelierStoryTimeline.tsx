"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Laptop, Scissors, Spool } from "lucide-react";

const milestones = [
  {
    title: "A Better Fit Starts Here",
    story: "Suitoholic was established in 2003. Our journey began with a focus on premium tailoring and personal service, believing that clothing should feel as good as it looks, and that the right fit makes all the difference.",
    Icon: Scissors,
  },
  {
    title: "Two Decades of Experience",
    story: "Bringing more than two decades of tailoring experience, we combine craftsmanship, thoughtful details, and a customer-first approach to make finding your fit easier.",
    Icon: Spool,
  },
  {
    title: "Suitoholic.shop",
    story: "With suitoholic.shop, we bring that experience into a convenient online journey—helping customers explore premium clothing and fitting options while keeping personalized service at heart.",
    Icon: Laptop,
  },
];

export default function AtelierStoryTimeline() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const rail = railRef.current;
    if (!timeline || !rail) return;

    const markers = Array.from(timeline.querySelectorAll<HTMLElement>("[data-marker]"));
    const lastMarker = markers[markers.length - 1];

    function updateTrace() {
      if (!timeline || !rail) return;

      const railTop = timeline.getBoundingClientRect().top;
      const markerCenters = markers.map((marker) => {
        const bounds = marker.getBoundingClientRect();
        return bounds.top + bounds.height / 2 - railTop;
      });
      const railHeight = markerCenters[markerCenters.length - 1];
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const traceHeight = reduceMotion
        ? railHeight
        : Math.max(0, Math.min(railHeight, window.innerHeight * 0.72 - railTop));

      rail.style.height = `${railHeight}px`;
      rail.style.setProperty("--trace-height", `${traceHeight}px`);
      markers.forEach((marker, index) => {
        marker.dataset.reached = String(traceHeight >= markerCenters[index]);
      });
    }

    const observer = new ResizeObserver(updateTrace);
    observer.observe(timeline);
    observer.observe(lastMarker);
    window.addEventListener("scroll", updateTrace, { passive: true });
    window.addEventListener("resize", updateTrace);
    updateTrace();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateTrace);
      window.removeEventListener("resize", updateTrace);
    };
  }, []);

  return (
    <section
      aria-labelledby="about-story-heading"
      className="w-full bg-store-canvas px-5 py-10 text-[#20150e] sm:px-8 lg:px-12 lg:py-14"
    >
      <div className="mx-auto grid max-w-[1660px] items-start gap-9 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div>
          <h2 id="about-story-heading" className="font-serif-luxury text-3xl uppercase leading-[1.05] sm:text-4xl xl:text-5xl">
            Two Decades of <span className="block text-[#735019]">Craft &amp; <em>Tailoring Experience</em></span>
          </h2>
          <div aria-hidden="true" className="my-4 h-px w-20 bg-[#956a27]" />
          <p className="max-w-[62ch] text-base leading-relaxed lg:text-lg">
            Established in 2003, Suitoholic brings more than two decades of tailoring experience, craftsmanship, and a commitment to quality and fit. We believe clothing should feel as good as it looks, and that the right fit makes all the difference.
          </p>
          <div className="relative mt-5 aspect-[1015/775] w-full overflow-hidden [clip-path:polygon(0_0,96%_0,96%_61%,100%_61%,100%_100%,0_100%)]">
            <Image
              src="/banners/two-decades-of-craft.png"
              alt="Suitoholic workshop photographs labeled 2003 The Beginning, 2010 Growing Our Expertise, and Today A Modern Workshop for a Better Fit."
              width={1920}
              height={1080}
              unoptimized
              className="pointer-events-none absolute top-[-39.355%] left-0 h-auto w-[189.163%] max-w-none"
            />
          </div>
        </div>

        <div ref={timelineRef} className="relative mt-4 lg:mt-16">
          <div ref={railRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-[13px] w-0.5 bg-[#c4a674]">
            <div className="h-[var(--trace-height,0px)] w-full bg-[#805315]" />
          </div>
          <ol className="grid gap-6 pt-2 sm:gap-8">
            {milestones.map(({ title, story, Icon }) => (
              <li key={title} className="relative grid grid-cols-[28px_1fr] items-start gap-3 sm:gap-6">
                <span
                  data-marker=""
                  aria-hidden="true"
                  className="z-10 mt-7 grid size-7 place-items-center rounded-full border-2 border-[#c4a674] bg-[#fff0d9] text-[#c4a674] data-[reached=true]:border-[#805315] data-[reached=true]:text-[#20150e]"
                >
                  <span className="size-2.5 rounded-full bg-current" />
                </span>
                <article className="rounded-2xl border border-white/75 bg-[#fff0db]/80 p-5 shadow-[0_6px_16px_#69431926] sm:p-7">
                  <div className="flex items-start gap-4 sm:gap-6">
                    <Icon aria-hidden="true" className="mt-1 hidden size-9 shrink-0 text-[#805315] sm:block" />
                    <div className="sm:border-l sm:border-[#bb935e] sm:pl-6">
                      <h3 className="font-serif-luxury text-xl font-bold leading-tight sm:text-2xl xl:text-3xl">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed sm:text-base">{story}</p>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
