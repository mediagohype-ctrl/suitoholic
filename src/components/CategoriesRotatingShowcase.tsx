"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useContent } from "@/context/SiteDataProvider";
import type { CategoryShowcaseItem } from "@/content/sections/categoriesShowcase";

export default function CategoriesRotatingShowcase() {
  const c = useContent("categoriesShowcase");
  const categoriesData: CategoryShowcaseItem[] = useMemo(
    () => [
      {
        title: "PLAIN FORMAL SHIRTS",
        image: "/categories/plain-shirts.jpg",
        href: "/shop?category=plain-formal-shirts",
      },
      {
        title: "STRIPE COTTON SHIRTS",
        image: "/categories/stripe-shirts.jpg",
        href: "/shop?category=stripe-cotton-shirts",
      },
      {
        title: "EXECUTIVE LINEN SHIRTS",
        image: "/categories/linen-shirts.jpg",
        href: "/shop?category=executive-linen-shirts",
      },
      {
        title: "HANDCRAFTED SHIRTS",
        image: "/categories/plain-shirts.jpg",
        href: "/shop?category=handcrafted-shirts",
      },
    ],
    []
  );
  const total = categoriesData.length;

  const [rawActiveIndex, setActiveIndex] = useState(() => Number(c.defaultActiveIndex) || 0); // Default to CO-ORD SETS matching reference
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Keep the index in range even if the admin removes items.
  const activeIndex = total > 0 ? ((Math.trunc(rawActiveIndex) % total) + total) % total : 0;

  // Clockwise rotation (Next category on right button click)
  const rotateClockwise = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (((prev % total) + total) % total + 1) % total);
  }, [total]);

  // Anti-Clockwise rotation (Previous category on left button click)
  const rotateAntiClockwise = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (((prev % total) + total) % total - 1 + total) % total);
  }, [total]);

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) {
      rotateClockwise();
    } else if (diff < -45) {
      rotateAntiClockwise();
    }
    touchStartX.current = null;
  };

  // Keyboard navigation when hovered
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isHovered) return;
      if (e.key ==="ArrowRight") rotateClockwise();
      if (e.key ==="ArrowLeft") rotateAntiClockwise();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isHovered, rotateClockwise, rotateAntiClockwise]);

  // Autoplay rotation every 2 seconds
  useEffect(() => {
    if (total <= 1) return;
    if (isHovered) return;

    const interval = setInterval(() => {
      rotateClockwise();
    }, 2000);

    return () => clearInterval(interval);
  }, [total, isHovered, rotateClockwise]);

  if (total === 0) return null;

  return (
    <section 
      className="w-full py-8 sm:py-12 lg:py-14 px-4 sm:px-8 lg:px-12 max-w-[1720px] mx-auto relative overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Heading */}
      <div className="text-center mb-8 sm:mb-12 max-w-4xl mx-auto px-4">
        <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-black tracking-[0.14em] uppercase leading-tight">
          {c.heading}
        </h2>
      </div>

      {/* 3D Coverflow Revolving Carousel Stage */}
      <div className="relative w-full h-[260px] sm:h-[340px] md:h-[380px] lg:h-[420px] flex items-center justify-center [perspective:1400px]">
        
        {/* Anti-Clockwise Left Button */}
        <button
          onClick={rotateAntiClockwise}
          aria-label={c.previousAriaLabel}
          type="button"
          className="absolute left-2 sm:left-6 lg:left-12 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black hover:bg-neutral-800 text-white flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-110 active:scale-95 group cursor-pointer"
        >
          <ChevronLeft size={20} className="transform group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {/* Clockwise Right Button */}
        <button
          onClick={rotateClockwise}
          aria-label={c.nextAriaLabel}
          type="button"
          className="absolute right-2 sm:right-6 lg:right-12 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black hover:bg-neutral-800 text-white flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-110 active:scale-95 group cursor-pointer"
        >
          <ChevronRight size={20} className="transform group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* 3D Rotating Category Cards */}
        <div className="relative w-full max-w-[1280px] h-full flex items-center justify-center">
          {categoriesData.map((category, index) => {
            // Compute shortest circular offset from active index
            let offset = index - activeIndex;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const isCenter = offset === 0;
            const isLeft = offset === -1 || (offset < 0 && Math.abs(offset) <= 1);
            const isRight = offset === 1 || (offset > 0 && Math.abs(offset) <= 1);

            // Position & 3D Transform Styles
            let transformStyle ="";
            let zIndex = 10;
            let opacity = 0;
            let pointerEvents:"auto" |"none" ="none";

            if (isCenter) {
              transformStyle ="translate3d(0, 0, 40px) scale(1.05) rotateY(0deg)";
              zIndex = 30;
              opacity = 1;
              pointerEvents ="auto";
            } else if (isLeft) {
              transformStyle ="translate3d(-76%, 0, 0px) scale(0.85) rotateY(0deg)";
              zIndex = 20;
              opacity = 0.92;
              pointerEvents ="auto";
            } else if (isRight) {
              transformStyle ="translate3d(76%, 0, 0px) scale(0.85) rotateY(0deg)";
              zIndex = 20;
              opacity = 0.92;
              pointerEvents ="auto";
            } else {
              transformStyle = offset < 0 
                ?"translate3d(-130%, 0, -100px) scale(0.7) rotateY(0deg)" 
                :"translate3d(130%, 0, -100px) scale(0.7) rotateY(0deg)";
              zIndex = 5;
              opacity = 0;
            }

            return (
              <div
                key={index}
                onClick={() => {
                  if (isLeft) rotateAntiClockwise();
                  if (isRight) rotateClockwise();
                }}
                style={{
                  transform: transformStyle,
                  zIndex,
                  opacity,
                  pointerEvents,
                }}
                className={`absolute w-[280px] sm:w-[380px] md:w-[460px] lg:w-[520px] h-[210px] sm:h-[280px] md:h-[320px] lg:h-[360px] rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 ease-out shadow-xl ${
                  isCenter ?"border border-white/40 shadow-2xl" :"brightness-90 hover:brightness-100"
                }`}
              >
                <Link href={category.href ||"/shop"} className="block w-full h-full relative group">
                  {/* Background Luxury Category Image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      category.title?.toLowerCase().includes("stripe")
                        ? "/categories/stripe-shirts.jpg"
                        : category.title?.toLowerCase().includes("plain")
                          ? "/categories/plain-shirts.jpg"
                          : category.title?.toLowerCase().includes("linen")
                            ? "/categories/linen-shirts.jpg"
                            : category.image
                    }
                    alt={category.title}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />

                  {/* Gradient Shadow Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/85" />

                  {/* Category Title Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex flex-col items-center text-center">
                    <div className="mb-2 text-[#F0B949] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                      {category.title?.toLowerCase().includes("linen") ? (
                        <svg
                          viewBox="0 0 32 32"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={isCenter ? "w-8 h-8 sm:w-9 sm:h-9" : "w-6 h-6 sm:w-7 sm:h-7"}
                        >
                          <path d="M7 25C7 15 14 7 25 6c-1 11-9 18-18 19Z" />
                          <path d="M6 26L21 11" />
                          <path d="M12 20h5M15 17v-5M17 15h4" />
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 32 32"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={isCenter ? "w-8 h-8 sm:w-9 sm:h-9" : "w-6 h-6 sm:w-7 sm:h-7"}
                        >
                          <path d="M11 5l5 3 5-3 5 3 2 10-4 1v9H8v-9l-4-1 2-10 5-3Z" />
                          <path d="M11 5l2.5 4.5L16 8l2.5 1.5L21 5" />
                          <path d="M16 8v20" />
                          <path d="M8 12v7M24 12v7" />
                        </svg>
                      )}
                    </div>
                    <h3
                      className={`font-serif-luxury text-white tracking-[0.16em] uppercase font-normal drop-shadow-md transition-all ${
                        isCenter
                          ? "text-xl sm:text-2xl lg:text-[28px]"
                          : "text-base sm:text-lg lg:text-xl opacity-95"
                      }`}
                    >
                      {category.title}
                    </h3>
                    <div className="mt-2.5 flex items-center justify-center gap-2 w-40 sm:w-48">
                      <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-[#F0B949]" />
                      <span className="w-2 h-2 rotate-45 bg-[#F0B949]" />
                      <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-[#F0B949]" />
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Horizontal Pagination Bars */}
      <div className="flex items-center justify-center gap-2 mt-6 sm:mt-8">
        {categoriesData.map((_, i) => {
          const isActive = i === activeIndex;
          return (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              type="button"
              aria-label={(c.dotAriaLabelTemplate ||"Go to category {n}").replace("{n}", String(i + 1))}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isActive
                  ?"w-8 sm:w-10 bg-black shadow-xs"
                  :"w-6 sm:w-8 bg-[#DCD4CE] hover:bg-black/50"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
