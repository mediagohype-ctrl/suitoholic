"use client";

import React, { useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DETAIL_ONLY_GALLERY_SLUGS, useBannerMedia, useCatalog, useContent, useSiteData } from "@/context/SiteDataProvider";
import ModernProductCard from "@/components/ModernProductCard";
import CommonAtelierShowcase from "@/components/CommonAtelierShowcase";
import ShopNatureHeroBanner from "@/components/ShopNatureHeroBanner";
import { getShopCollectionId, shopCategoryHref, shopCollections } from "@/data/shopCollections";

function ShopContent() {
  const selectedCategory = useSearchParams().get("category") || "all";
  const isLinenCollection = selectedCategory === "executive-linen-shirts" || selectedCategory === "linen_collection";
  const isDarkHero = selectedCategory === "stripe-cotton-shirts" || selectedCategory === "formal_stripes" || selectedCategory === "plain-formal-shirts" || selectedCategory === "handcrafted-shirts";

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-store-canvas text-black antialiased selection:bg-black selection:text-white">
      <Header activeTab="shop" forceSolid navTheme={isLinenCollection ? "black" : isDarkHero ? "white" : "dark"} />
      <ShopCatalog key={selectedCategory} selectedCategory={selectedCategory} />
      <CommonAtelierShowcase />
      <Footer />
    </div>
  );
}

function ShopCatalog({ selectedCategory }: { selectedCategory: string }) {
  const { products, categories } = useCatalog();
  const { products: backendProducts } = useSiteData();
  const modelCardImages = new Map(
    Array.from(DETAIL_ONLY_GALLERY_SLUGS, (slug, index) => {
        const product = backendProducts.find((item) => item.slug === slug);
        const photos = product?.gallery?.filter((photo) => photo && photo !== product.image) ?? [];
        const cardImage = photos[index % 4] ?? photos[0];
        return [slug, {
          cardImage,
          cardHoverImage: photos[(index + 2) % 4] ?? photos.find((photo) => photo !== cardImage),
        }];
      }),
  );
  const c = useContent("shopPage");
  const [visibleCount, setVisibleCount] = useState(14);
  const isShopAll = selectedCategory === "all";
  const isStripedCollection = selectedCategory === "stripe-cotton-shirts" || selectedCategory === "formal_stripes";
  const isHandcraftedCollection = selectedCategory === "handcrafted-shirts";
  const isLinenCollection = selectedCategory === "executive-linen-shirts" || selectedCategory === "linen_collection";
  const collection = shopCollections.find(({ id }) => id === selectedCategory);
  const legacyCategory = categories.find(({ id }) => id === selectedCategory);
  const currentCategoryName = collection?.title || legacyCategory?.title || c.allCategoryName;

  const categoryProducts = useMemo(() => {
    if (isShopAll) return products;
    return products.filter((product) =>
      collection ? getShopCollectionId(product) === collection.id : product.category === selectedCategory,
    );
  }, [products, isShopAll, collection, selectedCategory]);

  const displayProducts = useMemo(() => {
    return categoryProducts.slice(0, visibleCount);
  }, [categoryProducts, visibleCount]);
  const showCustomFit = isHandcraftedCollection && categoryProducts.length === 0;

  // Alternate four standard cards with rows whose third card spans two columns.
  const productRows = useMemo(() => {
    const rows: { type: 4 | 3; items: typeof displayProducts }[] = [];
    let i = 0;
    let targetCount: 4 | 3 = 4;
    while (i < displayProducts.length) {
      const chunk = displayProducts.slice(i, i + targetCount);
      rows.push({ type: targetCount, items: chunk });
      i += targetCount;
      targetCount = targetCount === 4 ? 3 : 4;
    }
    return rows;
  }, [displayProducts]);

  const heroCollectionId = isStripedCollection ? "stripe-cotton-shirts" : isLinenCollection ? "executive-linen-shirts" : selectedCategory;
  const heroCollection = shopCollections.find(({ id }) => id === heroCollectionId);
  const bannerMedia = useBannerMedia();
  const collectionHeroImage =
    heroCollection?.heroImage ||
    bannerMedia(`shop-${selectedCategory}`, legacyCategory?.bgImage || legacyCategory?.image || "/banners/shop_hero_banner_hd.jpg");

  return (
    <main className="relative flex-1 pb-12 sm:pb-20">
      {isShopAll ? (
        <>
          <h1 className="sr-only">{c.allCategoryName}</h1>
          <ShopNatureHeroBanner />
        </>
      ) : isStripedCollection || collection?.id === "plain-formal-shirts" ? (
        <section className="relative h-[100dvh] w-full overflow-hidden bg-[#514438]">
          <picture className="absolute inset-0">
            <source media="(orientation: portrait)" srcSet={isStripedCollection ? "/banners/striped-formal-shirts-luthai-portrait.webp" : "/banners/plain-formal-shirts-portrait.webp"} />
            <img
              src={collectionHeroImage}
              alt={isStripedCollection ? "Two colleagues walking down stone steps in sky-blue and black-and-white striped shirts" : "Two colleagues in light blue and white formal shirts working at a laptop"}
              className={`h-full w-full object-cover object-center${isStripedCollection ? " landscape:object-top" : ""}`}
              fetchPriority="high"
            />
          </picture>
          <Link
            href="#collection-products"
            aria-label={isStripedCollection ? "Shop striped formal shirts" : "Shop plain formal shirts"}
            className={`group absolute inset-0 flex flex-col items-center px-4 text-center text-[#fff1df] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${isStripedCollection ? "pt-[max(6rem,15dvh)] landscape:pl-[60%] landscape:pt-[max(6rem,24dvh)]" : "pt-[max(6rem,20dvh)] landscape:pt-[max(6rem,21dvh)]"}`}
          >
            <svg aria-hidden="true" viewBox="0 0 120 35" fill="none" stroke="currentColor" strokeWidth="1" className={`h-[clamp(1.5rem,6dvh,3.5rem)] w-auto drop-shadow-sm ${isStripedCollection ? "text-[#e5bd83]" : ""}`}>
              <path d="M2 33 35 3c5-5 8-2 3 3L2 33M35 6c-13 1-15-8-8-4 14 7 24 0 37 12s25 18 41 11c6-2 10-2 13-1" />
            </svg>
            <h1 className={`font-serif-luxury mt-[2dvh] leading-tight italic drop-shadow-[0_1px_4px_#35291f] ${isStripedCollection ? "text-[clamp(1.6rem,3vw,3.25rem)]" : "text-[clamp(1.8rem,4.2vw,3.25rem)] text-white"}`}>
              {isStripedCollection ? <>Striped <span className="text-[#e5bd83]">Formal Shirts</span></> : currentCategoryName}
            </h1>
            <span aria-hidden="true" className={`my-[2dvh] h-px w-20 sm:w-28 ${isStripedCollection ? "bg-[#e5bd83]" : "bg-current"}`} />
            <span className={`border bg-black/15 px-7 py-2.5 text-xs font-medium uppercase tracking-[0.2em] transition-colors group-hover:bg-black/40 sm:px-10 sm:text-sm ${isStripedCollection ? "border-[#e5bd83]" : "border-current"}`}>
              Shop now <span aria-hidden="true">→</span>
            </span>
          </Link>
        </section>
      ) : isLinenCollection ? (
        <section className="relative w-full overflow-hidden bg-[#ead8c3] pt-16 sm:pt-26 [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:pt-0">
          <h1 className="sr-only">{currentCategoryName}</h1>
          <Link
            href="#collection-products"
            aria-label="Shop linen formal shirts"
            className="relative flex justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-black"
          >
            <img
              src="/banners/executive-linen-shirts-fullscreen.webp"
              alt="Executive Linen Shirts, with a model in a cream linen shirt seated under a desert canopy"
              width={1817}
              height={866}
              className="block h-auto w-full shrink-0 [@media(min-width:64rem)_and_(min-aspect-ratio:16/9)]:min-w-[209.8153svh]"
              fetchPriority="high"
            />
          </Link>
        </section>
      ) : isHandcraftedCollection ? (
        <section className="relative w-full h-[100dvh] overflow-hidden bg-[#211b16]">
          <h1 className="sr-only">{currentCategoryName}</h1>
          <div
            aria-hidden="true"
            className="absolute inset-0 scale-110 bg-cover bg-center opacity-65 blur-xl landscape:hidden"
            style={{ backgroundImage: `url(${collectionHeroImage})` }}
          />
          <Link
            href={showCustomFit ? "/custom-shirt" : "#collection-products"}
            aria-label={showCustomFit ? "Explore Custom Fit" : "Shop handcrafted shirts"}
            className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          >
            <picture className="block h-full w-full">
              <img
                src={collectionHeroImage}
                alt="Premium Hand-Stitched Shirts, with a close-up of the stitching on a brown shirt collar"
                className="h-full w-full object-contain landscape:absolute landscape:right-0 landscape:min-w-[min(1250px,150vw)] landscape:object-cover landscape:object-right-top"
                fetchPriority="high"
              />
            </picture>
            <span className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap border border-white bg-black/50 px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white">
              {showCustomFit ? "Explore Custom Fit" : "Shop now"}
            </span>
          </Link>
        </section>
      ) : (
        <section className="relative h-[100dvh] w-full overflow-hidden bg-[#e7e7e4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={collectionHeroImage}
            alt={currentCategoryName}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.5)]">
            <h1 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-white tracking-[0.14em] uppercase leading-tight max-w-4xl">
              {currentCategoryName}
            </h1>
            <Link
              href={showCustomFit ? "/custom-shirt" : "#collection-products"}
              className="mt-6 sm:mt-8 inline-flex h-10 min-w-[150px] items-center justify-center border border-white bg-white/10 hover:bg-white hover:text-black px-8 text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-[2px] transition-all duration-300 shadow-sm cursor-pointer active:scale-95"
            >
              {showCustomFit ? "Explore Custom Fit" : "Shop now"}
            </Link>
          </div>
        </section>
      )}

      <div className="w-full pt-6 sm:pt-10">
        {!isShopAll && (
          <nav aria-label="Shop collections" className="mx-auto mb-6 flex w-full max-w-[1720px] flex-wrap items-center gap-3 px-4 sm:mb-8 sm:px-8 lg:px-12">
            <Link href="/shop" className="mr-2 text-xs font-bold uppercase tracking-widest text-[#555555] hover:text-black">
              Shop All
            </Link>
            {shopCollections.map(({ id, title }) => {
              const isActive = selectedCategory === id;
              return (
                <Link
                  key={id}
                  href={shopCategoryHref(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                    isActive
                      ? "border-black bg-black text-white"
                      : "border-[#E5E3DD] bg-white text-[#555555] hover:border-black hover:text-black"
                  }`}
                >
                  {title}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      <div id="collection-products" className="w-full scroll-mt-24 space-y-6 pt-2 mb-14 sm:mb-20">
        {/* Header with Title & Item Count */}
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-8 lg:px-12 pt-2 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E3DD]">
          <div>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-black tracking-[0.14em] uppercase leading-tight">
              {isShopAll ? "All Products" : currentCategoryName}
            </h2>
          </div>
          <span className="text-[12px] sm:text-[13px] font-medium tracking-[0.14em] uppercase text-black/60 shrink-0">
            {categoryProducts.length} ITEMS
          </span>
        </div>

        {displayProducts.length === 0 && (
          <div className="max-w-[1720px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="bg-white border border-[#E5E3DD] rounded-[24px] p-10 text-center space-y-4 shadow-sm">
              <p className="text-sm text-[#666666]">
                {showCustomFit ? "No handcrafted shirts are listed yet." : c.emptyText}
              </p>
              <Link
                href={showCustomFit ? "/custom-shirt" : "/shop"}
                className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-neutral-800"
              >
                {showCustomFit ? "Explore Custom Fit" : "Shop All"}
              </Link>
            </div>
          </div>
        )}

        <div className="flex w-full flex-col gap-8 sm:gap-12 lg:gap-14">
          {productRows.map((row) => (
            <div
              key={row.items[0].id}
              className="grid w-full grid-cols-2 items-start gap-x-[15px] px-[7.5px] lg:grid-cols-4"
            >
              {row.items.map((product, index) => {
                const isWide = row.type === 3 && index === 2;
                return (
                  <div key={product.id} className={isWide ? "col-span-2" : "col-span-1"}>
                    <ModernProductCard product={product} {...modelCardImages.get(product.slug)} isWideSpan={isWide} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Load More Button if remaining products exist */}
        {visibleCount < categoryProducts.length && (
          <div className="flex items-center justify-center pt-8 sm:pt-12 px-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 7)}
              className="inline-flex items-center justify-center bg-black hover:bg-neutral-800 text-white text-xs font-bold tracking-[0.22em] px-10 sm:px-14 py-3.5 sm:py-4 rounded-full transition-all duration-300 uppercase shadow-sm cursor-pointer active:scale-98"
            >
              LOAD MORE ({categoryProducts.length - visibleCount} MORE)
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function ShopLoading() {
  const c = useContent("shopPage");
  return (
    <div className="min-h-screen bg-store-canvas flex items-center justify-center text-sm font-semibold tracking-widest uppercase text-black">
      {c.loadingText}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopLoading />}>
      <ShopContent />
    </Suspense>
  );
}
