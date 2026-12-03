"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Quote, Star } from "lucide-react";

interface TestimonialData {
  name: string;
  initials?: string;
  avatarColor: string;
  location: string;
  role: string;
  rating: number;
  date: string;
  text: string;
}

const TESTIMONIALS: TestimonialData[] = [
  {
    name:"Vikramaditya Singhania",
    initials:"VS",
    avatarColor:"#4285F4",
    location:"New Delhi",
    role:"Managing Partner, Singhania Capital",
    rating: 5,
    date:"4 days ago",
    text:"The fit around the shoulders and collar roll is unbelievable. Egyptian Giza 140s drape feels superior in every boardroom meeting. Hands down the finest bespoke tailoring experience in India.",
  },
  {
    name:"Arjun Mehta",
    initials:"AM",
    avatarColor:"#34A853",
    location:"Mumbai",
    role:"Senior Advocate, High Court",
    rating: 5,
    date:"2 weeks ago",
    text:"Finally a brand that understands sleeve pitch and waist tapering without multiple trial visits. The custom collar spread frames my tie knot like a painting. Outstanding quality.",
  },
  {
    name:"Aditi Verma",
    initials:"AV",
    avatarColor:"#8B5CF6",
    location:"Bengaluru",
    role:"Creative Director & Stylist",
    rating: 5,
    date:"1 month ago",
    text:"Honestly surprised by the fabric quality. It's lightweight, breathable, and gives that rich satin luster without looking loud. Perfect for executive meetings and evening dinners alike.",
  },
  {
    name:"Rajeshwar Malhotra",
    initials:"RM",
    avatarColor:"#1A365D",
    location:"New Delhi",
    role:"Executive Chairman, Malhotra Holdings",
    rating: 5,
    date:"1 month ago",
    text:"The paper pattern drafted specifically for my posture made all the difference. No pulling at the chest, no sagging at the shoulders.",
  },
  {
    name:"Rohan Oberoi",
    initials:"RO",
    avatarColor:"#2563EB",
    location:"Mumbai",
    role:"Managing Director, Equitas Partners",
    rating: 5,
    date:"2 months ago",
    text:"Tailored to absolute perfection. The attention given to the collar height, armhole comfort, and cuff closure proves their master cutters are among the best in the bespoke trade.",
  },
  {
    name:"Dia Ajmera",
    initials:"DA",
    avatarColor:"#D97706",
    location:"Hyderabad",
    role:"Architect & Design Principal",
    rating: 5,
    date:"2 months ago",
    text:"A total masterpiece. The geometric jacquard weave looks regal and the tailored fit sits perfectly on the shoulders. Unmatched attention to every single detail from cloth to finish.",
  },
  {
    name:"Siddharth Singhal",
    initials:"SS",
    avatarColor:"#059669",
    location:"Gurugram, Haryana",
    role:"VP of Global Product Strategy",
    rating: 5,
    date:"3 months ago",
    text:"Each piece fits like second skin. Never going back to ready-to-wear shirts again.",
  },
];

function ReviewCard({ item }: { item: TestimonialData }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-white/80 bg-[#FFFDFA] p-5 text-[#29201A] shadow-[0_12px_26px_rgba(67,45,28,.12)] sm:p-6 xl:min-h-[21rem] xl:p-7">
      <header className="text-center">
        <div aria-hidden="true" className="mx-auto grid size-11 place-items-center rounded-full bg-[#5D4636] text-xs font-semibold text-white">
          {item.initials}
        </div>
        <h3 className="mt-2 text-sm font-semibold">{item.name}</h3>
        <p className="mt-1 text-xs leading-snug text-[#635448]">{item.role} &middot; {item.location}, India</p>
        <div role="img" aria-label={item.rating + " out of 5 stars"} className="mt-3 flex justify-center gap-0.5 text-[#925323]">
          {Array.from({ length: item.rating }, (_, index) => <Star key={index} size={12} fill="currentColor" />)}
        </div>
      </header>
      <blockquote className="relative mt-5 flex-1 pt-3 text-sm leading-relaxed sm:text-base">
        <Quote aria-hidden="true" className="pointer-events-none absolute -left-1 -top-1 size-7 rotate-180 fill-current text-[#8e6441]/15" />
        <p className="relative">{item.text}</p>
      </blockquote>
    </article>
  );
}

export default function TestimonialsSection() {
  const track = useRef<HTMLUListElement>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(0);
  const [isVisible, setVisible] = useState(false);

  const goTo = useCallback((index: number, smooth = true) => {
    const list = track.current;
    const card = list?.children[index];
    if (!list || !card) return;
    const offset = card.getBoundingClientRect().left - list.getBoundingClientRect().left;
    list.scrollTo({ left: list.scrollLeft + offset, behavior: smooth ? "smooth" : "instant" });
  }, []);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(list);
    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const timer = window.setInterval(() => {
      if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      goTo(active + 1);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [active, goTo, isVisible]);

  function updateActive() {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      const list = track.current;
      if (!list) return;
      const first = list.children[0];
      const second = list.children[1];
      const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
      if (step <= 0) return;
      const index = Math.round(list.scrollLeft / step);
      const wrapped = index % TESTIMONIALS.length;
      if (index !== wrapped) goTo(wrapped, false);
      setActive(wrapped);
    }, 120);
  }

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative isolate overflow-hidden bg-store-canvas pt-16 pb-12 sm:pt-24 sm:pb-16">
      <div aria-hidden="true" className="absolute inset-x-[5%] top-8 bottom-24 -z-10 rounded-[36px] bg-[#F7EFE4] shadow-[0_22px_64px_rgba(102,74,49,.08)] sm:inset-x-[12%] sm:top-12" />
      <Quote aria-hidden="true" className="absolute left-[12%] top-14 -z-10 size-16 rotate-180 fill-current text-[#8e6441]/12 sm:left-[17%] sm:top-20 sm:size-28" />
      <h2 id="testimonials-title" className="mx-auto px-8 text-center font-serif text-3xl font-bold text-[#211912] sm:text-5xl">
        The Trust We Have Earned
      </h2>
      <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-24 rounded-full bg-[#9B613D]" />
      <ul
        ref={track}
        onScroll={updateActive}
        aria-label="Customer reviews"
        className="mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-[1840px] snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scrollbar-none py-8 [--review-width:100%] sm:[--review-width:calc((100%-1rem)/2)] lg:w-[calc(100%-4rem)] lg:gap-6 lg:[--review-width:calc((100%-4.5rem)/4)]"
      >
        {[...TESTIMONIALS, ...TESTIMONIALS.slice(0, 4)].map((item, index) => (
          <li key={item.name + index} aria-hidden={index >= TESTIMONIALS.length || undefined}
            aria-current={active === index ? "true" : undefined}
            className="w-[var(--review-width)] shrink-0 snap-start">
            <ReviewCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
