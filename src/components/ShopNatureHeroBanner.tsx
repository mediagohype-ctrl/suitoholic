"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";
import React from"react";

export default function ShopNatureHeroBanner() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("shop-all", "/banners/shop-tailored-shirts-tea.png");
  return (
    <section
      aria-label="Shop Collection Hero Banner"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#e6dfd5]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bannerImage}
        alt="Three men in tailored shirts sharing tea in a sunlit sitting room."
        className="absolute inset-0 h-full w-full object-cover object-center"
        fetchPriority="high"
      />

      {/* Left Bottom: Minimalist Label */}
      <div className="absolute bottom-8 sm:bottom-12 left-6 sm:left-12 lg:left-16 z-20 flex items-center">
        <p className="font-sans text-xs sm:text-[13px] font-medium tracking-[0.22em] uppercase text-[#14110E]/90">
          The Bespoke Collection &middot; Tailored For You
        </p>
      </div>
    </section>
  );
}
