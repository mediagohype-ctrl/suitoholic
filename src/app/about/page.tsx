"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";
import React from"react";
import Image from "next/image";
import Link from "next/link";
import Header from"@/components/Header";
import Footer from"@/components/Footer";
import AtelierStoryTimeline from "@/components/AtelierStoryTimeline";
import PrinciplesSection from"@/components/PrinciplesSection";
import CommitmentBannerSection from "@/components/CommitmentBannerSection";

export default function AboutPage() {
  const bannerMedia = useBannerMedia();

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-store-canvas text-black antialiased">
      {/* Global Header */}
      <Header activeTab="about" forceSolid />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION: A Better Fit Starts Here */}
      {/* ========================================================================= */}
      <section aria-labelledby="about-hero-heading" className="relative flex h-svh w-full items-center justify-center overflow-hidden bg-[#39291f]">
        <h1 id="about-hero-heading" className="sr-only">A Better Fit Starts Here</h1>
        <div aria-hidden="true" className="absolute inset-0 scale-105 bg-[url('/banners/about-better-fit-wide.webp')] bg-cover bg-center opacity-60 blur-xl landscape:hidden" />
        <div className="relative w-full shrink-0 landscape:min-w-[209.8153svh]">
          <picture>
            <source media="(orientation: landscape)" srcSet="/banners/about-better-fit-wide.webp" />
            <source media="(min-resolution: 1.5dppx) and (min-width: 960px)" srcSet="/banners/about-better-fit-starts-here-4k.webp" />
            <Image
              src="/banners/about-better-fit-starts-here.png"
              alt="Suitoholic ready-made shirts for every body type, with a personalized fit process in seven easy steps."
              width={1920}
              height={1080}
              unoptimized
              loading="eager"
              fetchPriority="high"
              className="block h-auto w-full"
            />
          </picture>
          <Link
            href="/shop"
            className="absolute top-[42.6%] left-[28%] h-[6.1%] w-[21.9%] rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white landscape:top-[41.2%] landscape:left-[32.4%] landscape:h-[5.45%] landscape:w-[16.9%]"
          >
            <span className="sr-only">Explore Collection</span>
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. OUR STORY: Heritage Timeline & Master Tailor Atelier Section           */}
      {/* ========================================================================= */}
      <AtelierStoryTimeline />

      {/* ========================================================================= */}
      {/* 3. WHAT WE VALUE: Principles That Guide Every Garment                     */}
      {/* ========================================================================= */}
      <PrinciplesSection />

      {/* ========================================================================= */}
      {/* 4. OUR COMMITMENT: A Standard We Hold Ourselves To.                       */}
      {/* ========================================================================= */}
      <CommitmentBannerSection image={bannerMedia("about-commitment", "/about_commitment_light_banner.jpg")} />

      {/* Global Luxury Footer */}
      <Footer />
    </div>
  );
}
