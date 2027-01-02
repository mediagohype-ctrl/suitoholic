"use client";

import React from"react";
import Image from "next/image";
import Link from "next/link";
import Header from"@/components/Header";
import Footer from"@/components/Footer";
import AtelierStoryTimeline from "@/components/AtelierStoryTimeline";
import PrinciplesSection from"@/components/PrinciplesSection";

export default function AboutPage() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-store-canvas text-black antialiased">
      {/* Global Header */}
      <Header activeTab="about" navTheme="white" />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION: A Better Fit Starts Here */}
      {/* ========================================================================= */}
      <section aria-labelledby="about-hero-heading" className="relative flex w-full justify-center overflow-hidden bg-[#24160e] pt-16 sm:pt-26 [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:pt-0">
        <h1 id="about-hero-heading" className="sr-only">A Better Fit Starts Here</h1>
        <div className="relative w-full shrink-0 [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:min-w-[211.72svh]">
          <picture>
            <source
              media="(min-width: 64rem) and (min-aspect-ratio: 16/9)"
              srcSet="/banners/about-better-fit-fullscreen-clean.webp"
              width={1825}
              height={862}
            />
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
            className="absolute top-[42.6%] left-[28%] h-[6.1%] w-[21.9%] rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:top-[50.1%] [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:left-[33%] [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:h-[5.1%] [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:w-[16.8%]"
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

      {/* Global Luxury Footer */}
      <Footer />
    </div>
  );
}
