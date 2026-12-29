"use client";

import { useBannerMedia } from "@/context/SiteDataProvider";
import React from"react";
import Image from "next/image";
import Link from "next/link";
import Header from"@/components/Header";
import Footer from"@/components/Footer";
import AtelierStoryTimeline from "@/components/AtelierStoryTimeline";
import PrinciplesSection from"@/components/PrinciplesSection";
export default function AboutPage() {
  const bannerMedia = useBannerMedia();
  const bannerImage = bannerMedia("about-hero", "/banners/tailoring-with-care-and-precision.png");

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-store-canvas text-black antialiased">
      {/* Global Header */}
      <Header activeTab="about" forceSolid />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION:"Tailoring with Care and Precision" (Light Atelier Aesthetic) */}
      {/* ========================================================================= */}
      <section aria-labelledby="about-hero-heading" className="relative h-svh w-full overflow-hidden bg-store-canvas">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${JSON.stringify(bannerImage)})` }}
          className="absolute inset-0 scale-110 bg-cover bg-center opacity-50 blur-2xl landscape:hidden"
        />
        <Image
          src={bannerImage}
          alt="Suitoholic tailoring atelier with fabric shelves, a measuring tape, and scissors"
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="object-contain landscape:object-cover"
        />
        <h1 id="about-hero-heading" className="sr-only">Tailoring with Care and Precision</h1>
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
      <section aria-labelledby="about-commitment-heading" className="grid min-h-svh w-full place-items-center bg-[#39291f]">
        <h2 id="about-commitment-heading" className="sr-only">A Better Fit Starts Here</h2>
        <div className="relative w-full max-w-[177.7778svh]">
          <Image
            src="/banners/about-better-fit-starts-here.png"
            alt="Suitoholic ready-made shirts for every body type, with a personalized fit process in seven easy steps."
            width={1920}
            height={1080}
            unoptimized
            className="block h-auto w-full"
          />
          <Link
            href="/shop"
            className="absolute top-[42.6%] left-[28%] h-[6.1%] w-[21.9%] rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="sr-only">Explore Collection</span>
          </Link>
        </div>
      </section>

      {/* Global Luxury Footer */}
      <Footer />
    </div>
  );
}
