"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";
export default function FabricsHeroCarouselBanner() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("fabrics-hero", "/banners/formal-fabrics-studio.png");
  return (
    <section aria-label="Suitoholic fabric collection banner" className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-[#30271F]">
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${JSON.stringify(bannerImage)})` }}
        className="absolute inset-0 scale-110 bg-cover bg-[59%_center] opacity-50 blur-2xl landscape:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bannerImage}
        alt="Formal Fabrics. Folded and draped shirting fabrics in blue, pink, olive, and cream."
        className="absolute inset-0 h-full w-full object-contain landscape:object-cover landscape:object-[59%_center]"
        loading="eager"
        fetchPriority="high"
      />
    </section>
  );
}
