"use client";

import React from "react";

const FABRIC_HOUSES = [
  {
    name: "BURGOYNE",
    tagline: "THE ORIGINAL LINEN",
    description:
      "Irish linen heritage since 1912, known for refined natural linen and timeless character.",
    italicDesc: false,
  },
  {
    name: "LUTHAI",
    tagline: "MASTERY IN FINE COTTON",
    description:
      "Specialists in superfine cotton, premium yarns and finely developed shirting fabrics.",
    italicDesc: false,
  },
  {
    name: "VERCELLI",
    tagline: "ITALIAN TEXTILE DESIGNING",
    description: "and premium cotton shirtings.",
    italicDesc: true,
  },
  {
    name: "SOKTAS",
    tagline: "LUXURY AT EVERY LEVEL",
    description:
      "A specialist in premium cotton and cotton-blend shirting, shaped by generations of textile expertise.",
    italicDesc: false,
  },
] as const;

export default function WorldsFinestFabricsIntro() {
  return (
    <section
      aria-label="World's Finest Fabrics Atelier Preface"
      className="relative w-full bg-store-canvas text-[#1C1B19] py-14 sm:py-20 px-4 sm:px-8 lg:px-14 border-b border-[#E5DDD2] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Headline + Gold Diamond Divider */}
        <div className="text-center">
          <h2 className="font-serif-luxury text-2xl sm:text-4xl lg:text-[42px] font-semibold text-[#111111] tracking-[0.12em] uppercase leading-tight">
            WORLD&apos;S FINEST FABRICS
          </h2>
          <div className="mt-4 flex items-center justify-center gap-2 max-w-md mx-auto">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B68D4C]" />
            <span className="w-2 h-2 rotate-45 bg-[#B68D4C]" />
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B68D4C]" />
          </div>
        </div>

        {/* Subtitle */}
        <p className="mt-5 max-w-3xl mx-auto text-center text-[15px] sm:text-[17px] text-[#1C1B19] leading-relaxed font-serif-luxury">
          We carry a hand-picked selection of the finest cloth like Linen, Cotton, Supima Cotton, and their blends as well. This come from some of the world&apos;s most renowned fabric houses.
        </p>

        {/* Mill Names Row */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm sm:text-base lg:text-lg font-serif-luxury font-bold tracking-[0.14em] text-[#111111]">
          <span>BURGOYNE</span>
          <span className="text-[#B68D4C] font-normal">|</span>
          <span>LUTHAI</span>
          <span className="text-[#B68D4C] font-normal">|</span>
          <span>VERCELLI</span>
          <span className="text-[#B68D4C] font-normal">|</span>
          <span>SOKTAS</span>
        </div>

        {/* 4 Mill Cards */}
        <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FABRIC_HOUSES.map((house) => (
            <div
              key={house.name}
              className="rounded-2xl bg-[#F7F1E9]/85 border border-[#DFD3C3] px-5 py-7 text-center flex flex-col items-center shadow-2xs transition-all duration-300 hover:border-[#B68D4C]/60"
            >
              <h3 className="font-serif-luxury text-lg sm:text-xl font-bold tracking-[0.16em] text-[#111111] uppercase">
                {house.name}
              </h3>

              <div className="mt-3 mb-4 flex items-center justify-center gap-1.5 w-36">
                <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B68D4C]" />
                <span className="w-1.5 h-1.5 rotate-45 bg-[#B68D4C]" />
                <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B68D4C]" />
              </div>

              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.14em] uppercase text-[#2D2823] mb-3">
                {house.tagline}
              </p>

              <p
                className={`font-serif-luxury text-sm sm:text-[15px] leading-relaxed text-[#1C1B19] ${
                  house.italicDesc ? "italic" : ""
                }`}
              >
                {house.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom Gold Atelier Illustration */}
        <div className="mt-10 flex items-center justify-center gap-6">
          <span className="h-[1px] w-24 sm:w-44 bg-gradient-to-r from-transparent to-[#B68D4C]/70" />
          <svg
            viewBox="0 0 180 84"
            className="w-24 sm:w-28 h-auto text-[#8A6530]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <ellipse cx="32" cy="38" rx="13" ry="20" />
            <ellipse cx="32" cy="38" rx="5" ry="8" />
            <line x1="32" y1="18" x2="116" y2="18" />
            <line x1="32" y1="58" x2="116" y2="58" />
            <path d="M 116 18 A 13 20 0 0 1 116 58" />
            <path d="M 38 58 C 55 69, 102 75, 142 66 L 152 54 C 122 58, 85 52, 54 44" />
            <ellipse cx="72" cy="48" rx="7" ry="2.5" />
            <ellipse cx="72" cy="60" rx="7" ry="2.5" />
            <line x1="66" y1="48" x2="66" y2="60" />
            <line x1="78" y1="48" x2="78" y2="60" />
          </svg>
          <span className="h-[1px] w-24 sm:w-44 bg-gradient-to-l from-transparent to-[#B68D4C]/70" />
        </div>
      </div>
    </section>
  );
}
