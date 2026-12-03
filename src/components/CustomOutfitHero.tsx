"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";
import React from"react";

export default function CustomOutfitHero() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("custom-fit-hero", "/banners/custom_fit_atelier_hero_v2.jpg");
  return (
    <section className="relative w-full h-[100dvh] min-h-[560px] overflow-hidden bg-store-canvas">
      {/* Clean, Full-Screen 100vh Luxury Editorial Banner (Without Text, Without Buttons) */}
      <div className="relative w-full h-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={bannerImage}
          alt="Suitoholic Bespoke Handcrafted Shirting"
          className="w-full h-full object-cover object-center"
          loading="eager"
        />
      </div>
    </section>
  );
}
