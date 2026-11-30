"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";
export default function FabricsHeroCarouselBanner() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("fabrics-hero", "/banners/formal-fabrics-studio.png");
  return (
    <section aria-label="Suitoholic fabric collection banner" className="relative h-[100dvh] w-full overflow-hidden bg-[#ded8ce]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bannerImage}
        alt="Formal Fabrics. Folded and draped shirting fabrics in blue, pink, olive, and cream."
        className="absolute inset-0 h-full w-full object-cover object-center"
        loading="eager"
        fetchPriority="high"
      />
    </section>
  );
}
