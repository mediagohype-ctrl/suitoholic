"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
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
import { useCatalog, useContent } from "@/context/SiteDataProvider";
import { EXECUTIVE_STRIPED_CARD_IMAGES, HOME_CARD_IMAGES, LATEST_DROP_CARD_IMAGES } from "@/data/homeCardImages";
import { getShopCollectionId, shopCollections } from "@/data/shopCollections";

const linenCollection = shopCollections.find(({ id }) => id === "executive-linen-shirts");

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
  const { products, homeCollections } = useCatalog();
  const linenProducts = products
    .filter((product) => getShopCollectionId(product) === "executive-linen-shirts")
    .slice(0, 4);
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

      {/* Made-To-Measure Seven Simple Steps Banner */}
      <section id="fabrics" className="grid h-screen w-full grid-rows-[minmax(0,1fr)] items-center bg-store-canvas">
        <div className="relative w-full landscape:h-full">
          <Image
            src="/banners/custom-fit-seven-steps-wide.webp"
            alt="Made-to-Measure: Your Body, Your Fit in Just Seven Simple Steps"
            width={1817}
            height={866}
            unoptimized
            className="hidden h-full w-full mask-[linear-gradient(to_bottom,transparent_0.2%,black_2.6%,black_96%,transparent_99.8%)] landscape:block"
            loading="lazy"
            decoding="async"
          />
          <Image
            src="/banners/custom-fit-seven-steps-v2.png"
            alt="Made-to-Measure: Your Body, Your Fit in Just Seven Simple Steps"
            width={1510}
            height={1041}
            unoptimized
            className="block h-auto w-full mask-[linear-gradient(to_bottom,transparent_0.2%,black_2.6%,black_92%,transparent_99.8%)] landscape:hidden"
            loading="lazy"
            decoding="async"
          />
          <Link
            href="/custom-shirt"
            aria-label="Start your custom fit"
            className="absolute left-[10.3%] top-[61.9%] h-[7.2%] min-h-6 w-[34.9%] rounded-full hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62091A] landscape:left-[13.7%] landscape:top-[64.1%] landscape:h-[8.6%] landscape:w-[31.9%]"
          />
          <Link
            href="/shop?category=plain-formal-shirts"
            aria-label="Shop Plain Formal Shirts"
            className="absolute top-[75.8%] bottom-[8.3%] left-[3.1%] w-[23.4%] rounded-[1.4vw] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62091A] landscape:top-[77.9%] landscape:bottom-[4%] landscape:left-[5.8%] landscape:w-[21.7%]"
          />
          <Link
            href="/shop?category=stripe-cotton-shirts"
            aria-label="Shop Striped Shirts"
            className="absolute top-[75.8%] bottom-[8.3%] left-[27.3%] w-[22.8%] rounded-[1.4vw] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62091A] landscape:top-[77.9%] landscape:bottom-[4%] landscape:left-[28.2%] landscape:w-[21.5%]"
          />
          <Link
            href="/shop?category=executive-linen-shirts"
            aria-label="Shop Linen Shirts"
            className="absolute top-[75.8%] bottom-[8.3%] left-[50.5%] w-[22.5%] rounded-[1.4vw] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62091A] landscape:top-[77.9%] landscape:bottom-[4%] landscape:left-[50.3%] landscape:w-[21.5%]"
          />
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
              collection.title.trim().toLowerCase() === "shop by fabrics";

            if (isShopByFabrics) {
              return null;
            }

            const collectionProducts = products.filter((product) => product.category === colId);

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

            const finalProducts = index === 0 || colId === "formal_stripes"
              ? orderedProducts.slice(0, 8)
              : orderedProducts;

            return (
              <React.Fragment key={colId || index}>
                {index > 0 && <Divider />}
                <ModernCollectionSection
                  collection={collection}
                  products={finalProducts}
                  cardImages={index === 0 ? LATEST_DROP_CARD_IMAGES : colId === "formal_stripes" ? EXECUTIVE_STRIPED_CARD_IMAGES : HOME_CARD_IMAGES}
                  headerTitle={index === 0 ? c.firstCollectionTitle : colId === "formal_stripes" ? c.stripedCollectionTitle : collection.title}
                  headerSubtitle={index === 0 ? c.firstCollectionSubtitle : colId === "formal_stripes" ? c.stripedCollectionSubtitle : undefined}
                  cardsPerView={4}
                />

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

      <Divider />
      <section aria-labelledby="fabric-difference-title" className="relative isolate overflow-hidden bg-store-canvas md:min-h-[clamp(19rem,25vw,28rem)] md:flex md:items-center">
        <div className="relative z-10 px-6 py-8 sm:px-10 md:w-2/5 lg:px-[6.25%] lg:py-12">
          <h2 id="fabric-difference-title" className="font-serif text-4xl font-semibold uppercase leading-[0.95] tracking-wide text-[#211A15] lg:text-6xl">
            The Fabric<br />Difference
          </h2>
          <p className="mt-3 max-w-[18rem] text-base leading-snug text-[#352A23]">
            Explore the colors and textures of our plain formal shirting.
          </p>
          <Link href="/shop?category=plain-formal-shirts" className="mt-5 inline-flex border border-[#795C47] px-4 py-2 text-sm font-semibold text-[#33251B] transition-colors hover:bg-[#33251B] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4">
            Explore Fabrics
          </Link>
        </div>
        <div className="relative h-48 sm:h-60 md:absolute md:inset-0 md:h-auto">
          <Image
            src="/banners/fabric-difference-v2.jpg"
            alt="Suitoholic shirting fabrics in sky blue, black-and-white stripe, cream and espresso brown"
            fill
            sizes="100vw"
            className="object-cover object-[right_38%]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-store-canvas)_0%,var(--color-store-canvas)_38%,transparent_55%)] md:block" />
        </div>
      </section>

      {linenCollection && linenProducts.length > 0 && (
        <>
          <Divider />
          <ModernCollectionSection
            collection={{ ...linenCollection, subtitle: "", tag: "", bgImage: linenCollection.heroImage }}
            products={linenProducts}
            headerTitle={c.linenCollectionTitle}
            headerSubtitle={c.linenCollectionSubtitle}
            cardsPerView={4}
          />
        </>
      )}

      <Divider />
      <TestimonialsSection />
      <Divider />
      <FaqSection />

      {/* Standalone Compact Newsletter Section */}
      <NewsletterSection />

      {/* Comprehensive E-Commerce Luxury Footer */}
      <Footer />
    </div>
  );
}

