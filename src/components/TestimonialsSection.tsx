"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Quote, Star } from "lucide-react";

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
    name: "Vikramaditya Singhania",
    initials: "VS",
    avatarColor: "#4285F4",
    location: "New Delhi",
    role: "Managing Partner, Singhania Capital",
    rating: 5,
    date: "4 days ago",
    text: "The fit around the shoulders and collar roll is unbelievable. Egyptian Giza 140s drape feels superior in every boardroom meeting. Hands down the finest bespoke tailoring experience in India.",
  },
  {
    name: "Devendra Kapoor",
    initials: "DK",
    avatarColor: "#EA4335",
    location: "Dubai, UAE",
    role: "Founder & CEO, Horizon Ventures",
    rating: 5,
    date: "1 week ago",
    text: "Ordered with French double cuffs and mother-of-pearl buttons. The split yoke, chest drape, and precision stitching are true hallmarks of master craftsmanship. Immaculate white-glove delivery.",
  },
  {
    name: "Arjun Mehta",
    initials: "AM",
    avatarColor: "#34A853",
    location: "Mumbai",
    role: "Senior Advocate, High Court",
    rating: 5,
    date: "2 weeks ago",
    text: "Finally a brand that understands sleeve pitch and waist tapering without multiple trial visits. The custom collar spread frames my tie knot like a painting. Outstanding quality.",
  },
  {
    name: "Callum MacLeod",
    initials: "CM",
    avatarColor: "#8C7355",
    location: "London, UK",
    role: "Director of Investment Strategy",
    rating: 5,
    date: "3 weeks ago",
    text: "Exceptional craftsmanship. The fabric texture in hand is vastly superior to Savile Row off-the-rack luxury houses. Calibrated my exact measurements flawlessly across continents.",
  },
  {
    name: "Aditi Verma",
    initials: "AV",
    avatarColor: "#8B5CF6",
    location: "Bengaluru",
    role: "Creative Director & Stylist",
    rating: 5,
    date: "1 month ago",
    text: "Honestly surprised by the fabric quality. It's lightweight, breathable, and gives that rich satin luster without looking loud. Perfect for executive meetings and evening dinners alike.",
  },
  {
    name: "Avni Singh",
    initials: "AS",
    avatarColor: "#0D9488",
    location: "Abu Dhabi",
    role: "Luxury Lifestyle Consultant",
    rating: 5,
    date: "1 month ago",
    text: "So flattering and comfortable! Wore it for an exclusive preview gala in Abu Dhabi and received endless compliments. The fit is on point and the cloth drape is truly world-class.",
  },
  {
    name: "Rajeshwar Malhotra",
    initials: "RM",
    avatarColor: "#1A365D",
    location: "New Delhi",
    role: "Executive Chairman, Malhotra Holdings",
    rating: 5,
    date: "1 month ago",
    text: "The paper pattern drafted specifically for my posture made all the difference. No pulling at the chest, no sagging at the shoulders. A genuine bespoke house upholding Savile Row standards.",
  },
  {
    name: "Priyanka Yadav",
    initials: "PY",
    avatarColor: "#EC4899",
    location: "Singapore",
    role: "Head of Private Wealth",
    rating: 5,
    date: "2 months ago",
    text: "The hand-feel of this bespoke fabric is divine. The print clarity, shoulder structure, and natural fall make it effortless to wear for long days across Asia. Simply unmatched.",
  },
  {
    name: "Rohan Oberoi",
    initials: "RO",
    avatarColor: "#2563EB",
    location: "Mumbai",
    role: "Managing Director, Equitas Partners",
    rating: 5,
    date: "2 months ago",
    text: "Tailored to absolute perfection. The attention given to the collar height, armhole comfort, and cuff closure proves their master cutters are among the best in the bespoke trade.",
  },
  {
    name: "Dia Ajmera",
    initials: "DA",
    avatarColor: "#D97706",
    location: "Hyderabad",
    role: "Architect & Design Principal",
    rating: 5,
    date: "2 months ago",
    text: "A total masterpiece. The geometric jacquard weave looks regal and the tailored fit sits perfectly on the shoulders. Unmatched attention to every single detail from cloth to finish.",
  },
  {
    name: "Siddharth Singhal",
    initials: "SS",
    avatarColor: "#059669",
    location: "Gurgaon, Delhi NCR",
    role: "VP of Global Product Strategy",
    rating: 5,
    date: "3 months ago",
    text: "I commissioned 5 bespoke dress shirts for my European conference tour. Each piece fits like second skin. Never going back to ready-to-wear shirts again.",
  },
  {
    name: "Kunal Varma",
    initials: "KV",
    avatarColor: "#7C3AED",
    location: "London, UK",
    role: "Partner, Varma & Co. Solicitors",
    rating: 5,
    date: "3 months ago",
    text: "Incredible attention to proportion and balance. The collar roll under a tailored suit jacket is pristine. White-glove doorstep delivery was swift and impeccably packaged.",
  },
];

function ReviewCard({ item }: { item: TestimonialData }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-white/80 bg-[#FFFDFA] p-5 text-[#29201A] shadow-[0_12px_26px_rgba(67,45,28,.12)] sm:p-6">
      <header className="text-center">
        <div aria-hidden="true" className="mx-auto grid size-11 place-items-center rounded-full bg-[#5D4636] text-xs font-semibold text-white">
          {item.initials}
        </div>
        <h3 className="mt-2 text-sm font-semibold">{item.name}</h3>
        <p className="mt-1 text-xs leading-snug text-[#635448]">{item.role} ? {item.location}</p>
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
  const direction = useRef(1);
  const [active, setActive] = useState(1);
  const [isVisible, setVisible] = useState(false);
  const [isHovered, setHovered] = useState(false);
  const [isPaused, setPaused] = useState(false);

  const goTo = useCallback((index: number, smooth = true) => {
    const list = track.current;
    const card = list?.children[index];
    if (!list || !card) return;
    const cardBounds = card.getBoundingClientRect();
    const offset = cardBounds.left - list.getBoundingClientRect().left;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: list.scrollLeft + offset + cardBounds.width / 2 - list.clientWidth / 2,
      behavior: smooth && !reduceMotion ? "smooth" : "instant",
    });
  }, []);

  useEffect(() => {
    goTo(1, false);
    const list = track.current;
    if (!list) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(list);
    return () => observer.disconnect();
  }, [goTo]);

  useEffect(() => {
    if (!isVisible || isHovered || isPaused) return;
    const timer = window.setInterval(() => {
      if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (active === TESTIMONIALS.length - 1) direction.current = -1;
      if (active === 0) direction.current = 1;
      goTo(active + direction.current);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [active, goTo, isHovered, isPaused, isVisible]);

  function updateActive() {
    const list = track.current;
    if (!list) return;
    const center = list.getBoundingClientRect().left + list.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;
    Array.from(list.children).forEach((card, index) => {
      const bounds = card.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });
    setActive(closestIndex);
  }

  function shift(direction: number) {
    goTo(Math.max(0, Math.min(TESTIMONIALS.length - 1, active + direction)));
  }

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative isolate overflow-hidden bg-store-canvas py-16 sm:py-24">
      <div aria-hidden="true" className="absolute inset-x-[5%] top-8 bottom-28 -z-10 rounded-[36px] bg-[#F7EFE4] shadow-[0_22px_64px_rgba(102,74,49,.08)] sm:inset-x-[12%] sm:top-12 sm:bottom-32" />
      <Quote aria-hidden="true" className="absolute left-[12%] top-14 -z-10 size-16 rotate-180 fill-current text-[#8e6441]/12 sm:left-[17%] sm:top-20 sm:size-28" />
      <h2 id="testimonials-title" className="mx-auto px-8 text-center font-serif text-3xl font-bold text-[#211912] sm:text-5xl">
        The Trust We Have Earned
      </h2>
      <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-24 rounded-full bg-[#9B613D]" />
      <ul
        ref={track}
        onScroll={updateActive}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Customer reviews"
        className="mt-3 flex w-full snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scrollbar-none py-10 px-[max(1rem,calc((100%_-_var(--review-width))/2))] [--review-width:min(82vw,310px)] sm:gap-6 sm:[--review-width:330px]"
      >
        {TESTIMONIALS.map((item, index) => (
          <li key={item.name} aria-current={active === index ? "true" : undefined}
            className={"w-[var(--review-width)] shrink-0 snap-center transition-transform duration-500 motion-reduce:transition-none " + (active === index ? "relative z-10 -translate-y-2 scale-105" : "scale-95")}>
            <ReviewCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
