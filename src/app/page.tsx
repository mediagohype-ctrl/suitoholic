"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import CatalogImage from "@/components/CatalogImage";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroVideoBanner from "@/components/HeroVideoBanner";
import FeatureHighlightsBar from "@/components/FeatureHighlightsBar";
import ModernCollectionSection from "@/components/ModernCollectionSection";
import CategoriesRotatingShowcase from "@/components/CategoriesRotatingShowcase";
import AtelierEditorialBanner from "@/components/AtelierEditorialBanner";
import CategoriesEditorialBanner from "@/components/CategoriesEditorialBanner";
import ShopByCategoryGrid from "@/components/ShopByCategoryGrid";
import NewsletterSection from "@/components/NewsletterSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FaqSection from "@/components/FaqSection";
import { useBannerMedia, useCatalog, useContent } from "@/context/SiteDataProvider";
import { EXECUTIVE_STRIPED_CARD_IMAGES, HOME_CARD_IMAGES, LATEST_DROP_CARD_IMAGES } from "@/data/homeCardImages";

const Divider = ({ wide = false }: { wide?: boolean }) =>
  wide ? (
    <div className="w-full my-4 sm:my-6 lg:my-8">
      <div className="w-full h-[1px] bg-[#E5E3DD]" />
    </div>
  ) : (
    <div className="w-full max-w-[1720px] mx-auto px-3.5 sm:px-6 lg:px-10 xl:px-12 my-4 sm:my-6 lg:my-8">
      <div className="w-full h-[1px] bg-[#E5E3DD]" />
    </div>
  );

// Showcase blocks interleaved: rotating showcase after collection 1,
// and ShopByCategoryGrid followed immediately by the video banner after collection 2.
const INTERLUDES: React.ComponentType[][] = [
  [CategoriesRotatingShowcase, CategoriesEditorialBanner],
  [ShopByCategoryGrid, AtelierEditorialBanner],
];

export default function Home() {
  const bannerMedia = useBannerMedia();
  const { products, homeCollections } = useCatalog();
  const c = useContent("homePage");
  const interludesAfter = (index: number) => INTERLUDES[index] ?? [];

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-store-canvas text-black antialiased">
      {/* Header */}
      <Header />

      {/* Main Interactive Hero Video Banner */}
      <HeroVideoBanner />

      {/* Feature Highlights Bar (Custom Fit | Premium Fabrics | Perfect Details | Easy Returns) */}
      <FeatureHighlightsBar />

      {/* Split Feature Banners (PREMIUM FABRICS & CUSTOM FIT - EDITORIAL CARDS MATCHING REFERENCE) */}
      <section id="fabrics" className="w-full py-3 sm:py-4 px-3.5 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-[1780px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">

          {c.splitBanners.map((banner, i) => (
            <Link
              key={`${banner.href}-${i}`}
              href={banner.href}
              className="relative overflow-hidden h-[180px] sm:h-[220px] lg:h-[260px] xl:h-[280px] rounded-lg sm:rounded-xl flex flex-col justify-end p-5 sm:p-7 group cursor-pointer shadow-md transition-all duration-500 hover:shadow-2xl bg-[#14110E]"
            >
              <CatalogImage
                src={bannerMedia(`home-feature-${i}`, banner.image)}
                alt={banner.alt}
                sizes="(max-width: 767px) 100vw, 50vw"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out opacity-85"
              />
              {/* Ambient Dark Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

              {/* Typography Overlay */}
              <div className="relative z-10 flex flex-col items-start">
                <h3 className="text-xl sm:text-2xl lg:text-[28px] font-bold uppercase tracking-wide text-[#FAF8F5] leading-tight mb-2">
                  {banner.titleLines.map((line, j) => (
                    <React.Fragment key={j}>
                      {j > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </h3>
                <div className="inline-flex items-center space-x-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.16em] text-[#FAF8F5]/90 group-hover:text-white uppercase transition-colors">
                  <span>{banner.cta}</span>
                  <span className="transform group-hover:translate-x-1 transition-transform duration-200">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Horizontal Divider */}
      <Divider wide />

      {/* ========================================================================= */}
      {/* 5 BESPOKE CLOTHING SHOWCASE SECTIONS (WITH 3D REVOLVING & ATELIER BANNER) */}
      {/* ========================================================================= */}
      <div className="space-y-2 sm:space-y-4 py-2 sm:py-3">
        {homeCollections
          .filter((col) => {
            const id = col.id || (col as unknown as { key?: string })?.key;
            return id !== "trousers" && id !== "tshirts";
          })
          .map((collection, index) => {
            const colId = collection.id || (collection as unknown as { key?: string })?.key;
            const isShopByFabrics =
              colId === "formal_bespoke" ||
              index === 2 ||
              (collection.title && collection.title.toLowerCase().includes("fabric"));

            const collectionProducts = products.filter(
              (p) =>
                p.category === colId ||
                (isShopByFabrics &&
                  (p.category === "formal_bespoke" ||
                    p.category === "fabrics" ||
                    p.category === "formal_stripes" ||
                    p.category === "formal_shirts"))
            );

            // Deduplicate products strictly so no repeated shirt or duplicate appears
            const seenNames = new Set<string>();
            const seenImages = new Set<string>();
            const dedupedCollectionProducts = collectionProducts.filter((p) => {
              const nameKey = p.name ? p.name.trim().toLowerCase() : String(p.id);
              const imgKey = p.image ? p.image.trim().toLowerCase() : "";
              if (seenNames.has(nameKey) || (imgKey && seenImages.has(imgKey))) return false;
              seenNames.add(nameKey);
              if (imgKey) seenImages.add(imgKey);
              return true;
            });

            // Keep original collection sort order directly from database
            const orderedProducts = dedupedCollectionProducts;

            // Latest Drop and Executive Striped Formal Shirts show up to 12 products.
            const finalProducts = isShopByFabrics
              ? orderedProducts
              : index === 0 || colId === "formal_stripes"
                ? orderedProducts.slice(0, 12)
                : orderedProducts;

            return (
              <React.Fragment key={colId || index}>
                {index > 0 && <Divider />}
                {isShopByFabrics && index > 0 && (
                  <section aria-labelledby="fabric-difference-title" className="relative isolate overflow-hidden bg-store-canvas md:min-h-[clamp(19rem,25vw,28rem)] md:flex md:items-center">
                    <div className="relative z-10 px-6 py-8 sm:px-10 md:w-2/5 lg:px-[6.25%] lg:py-12">
                      <h2 id="fabric-difference-title" className="font-serif text-4xl font-semibold uppercase leading-[0.95] tracking-wide text-[#211A15] lg:text-6xl">
                        The Fabric<br />Difference
                      </h2>
                      <p className="mt-3 max-w-[18rem] text-base leading-snug text-[#352A23]">
                        Explore the colors and textures of our plain formal shirting.
                      </p>
                      <Link href={`#${colId}`} className="mt-5 inline-flex border border-[#795C47] px-4 py-2 text-sm font-semibold text-[#33251B] transition-colors hover:bg-[#33251B] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4">
                        Explore Fabrics
                      </Link>
                    </div>
                    <div className="relative h-48 sm:h-60 md:absolute md:inset-0 md:h-auto">
                      <Image
                        src="/banners/plain-formal-fabric-difference.webp"
                        alt="Suitoholic plain shirting fabrics in white, sandstone, deep wine and onyx black"
                        fill
                        sizes="100vw"
                        className="object-cover object-right md:object-center"
                      />
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-store-canvas)_0%,var(--color-store-canvas)_16%,transparent_42%)] md:block" />
                    </div>
                  </section>
                )}
                <ModernCollectionSection
                  collection={collection}
                  products={finalProducts}
                  cardImages={index === 0 ? LATEST_DROP_CARD_IMAGES : colId === "formal_stripes" ? EXECUTIVE_STRIPED_CARD_IMAGES : HOME_CARD_IMAGES}
                  headerTitle={
                    index === 0
                      ? c.firstCollectionTitle
                      : isShopByFabrics
                        ? "SHOP BY FABRICS"
                        : collection.title
                  }
                  cardsPerView={isShopByFabrics ? 3 : 4}
                />

                {/* Testimonial / Reviews Section followed by FAQ Section */}
                {isShopByFabrics && (
                  <React.Fragment key="testimonials-and-faq-block">
                    <Divider />
                    <TestimonialsSection />
                    <Divider />
                    <FaqSection />
                  </React.Fragment>
                )}

                {/* Rotating categories, shop-by-category grid and atelier banner follow the first three collections */}
                {interludesAfter(index).map((Interlude, i) => (
                  <React.Fragment key={i}>
                    <Divider />
                    <Interlude />
                  </React.Fragment>
                ))}
              </React.Fragment>
            );
          })}
      </div>

      {/* Standalone Compact Newsletter Section */}
      <NewsletterSection />

      {/* Comprehensive E-Commerce Luxury Footer */}
      <Footer />
    </div>
  );
}

