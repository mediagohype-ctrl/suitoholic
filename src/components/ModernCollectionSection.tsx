"use client";

import React, { useRef, useMemo } from"react";
import Link from"next/link";
import { ChevronLeft, ChevronRight, Plus, Heart } from"lucide-react";
import { CollectionCategory, ProductItem } from"@/data/products";
import ModernProductCard from"./ModernProductCard";
import { useCustomizer } from"@/context/CustomizerModalProvider";
import { useWishlist } from"@/context/WishlistProvider";
import { HOME_CARD_IMAGES } from "@/data/homeCardImages";

interface ModernCollectionSectionProps {
  collection: CollectionCategory;
  products: ProductItem[];
  headerTitle?: string;
  headerSubtitle?: string;
  cardsPerView?: number;
  isFabricCard?: boolean;
  cardImages?: Readonly<Partial<Record<string, string>>>;
}

const FALLBACK_FABRIC_ITEMS: ProductItem[] = [
  {
    id: 52,
    slug: "royal-blue-classic-bengal-stripe-twill-shirt",
    name: "Royal Blue Classic Bengal Stripe Twill Shirt",
    category: "formal_stripes",
    price: "₹ 2,600",
    rawPrice: 2600,
    subtitle: "Sharp and timeless royal blue striped shirt in premium twill weave",
    description: "Woven from high-grade cotton in a diagonal twill weave, this shirt features vibrant royal blue and white Bengal stripes.",
    fabric: "100% High-Grade Cotton",
    threadCount: "Diagonal Twill Weave",
    image: "/new_shirts/shirt_21.jpg",
    gallery: ["/new_shirts/shirt_21.jpg", "/customizer/full_shirt_21.jpg"],
    rating: 5.0,
    reviewsCount: 112,
  },
  {
    id: 51,
    slug: "dark-chocolate-brown-satin-twill-shirt",
    name: "Dark Chocolate Brown Satin Twill Shirt",
    category: "formal_shirts",
    price: "₹ 2,600",
    rawPrice: 2600,
    subtitle: "Luxurious silk-touch satin twill shirt with a rich lustrous finish",
    description: "Tailored from an ultra-fine cotton satin twill blend, this rich dark chocolate brown shirt exudes pure luxury and refinement.",
    fabric: "Ultra-Fine Cotton Satin Twill Blend",
    threadCount: "140s Silk-Touch Sateen",
    image: "/new_shirts/shirt_19.jpg",
    gallery: ["/new_shirts/shirt_19.jpg", "/customizer/full_shirt_19.jpg"],
    rating: 5.0,
    reviewsCount: 114,
  },
  {
    id: 50,
    slug: "beige-textured-linen-cotton-shirt",
    name: "Beige Textured Linen Cotton Shirt",
    category: "formal_shirts",
    price: "₹ 2,600",
    rawPrice: 2600,
    subtitle: "Lightweight breathable textured shirt for effortless smart styling",
    description: "Woven from a premium linen-cotton blend, this subtle textured beige shirt combines breathable comfort with an understated elegance.",
    fabric: "Premium Linen-Cotton Blend",
    threadCount: "Breathable Melange Texture",
    image: "/new_shirts/shirt_13.jpg",
    gallery: ["/new_shirts/shirt_13.jpg", "/customizer/full_shirt_13.jpg"],
    rating: 5.0,
    reviewsCount: 76,
  },
  {
    id: 54,
    slug: "crisp-snow-white-twill-shirt",
    name: "Crisp Executive Snow White Twill Shirt",
    category: "formal_shirts",
    price: "₹ 2,499",
    rawPrice: 2499,
    subtitle: "Pristine snow white formal dress shirt in refined diagonal twill",
    description: "Tailored from 100% Egyptian Giza cotton in a crisp diagonal twill weave, featuring a spread collar and convertible button cuffs.",
    fabric: "100% Egyptian Giza Cotton",
    threadCount: "140s Diagonal Twill",
    image: "/new_shirts/shirt_16.jpg",
    gallery: ["/new_shirts/shirt_16.jpg", "/customizer/full_shirt_16.jpg"],
    rating: 5.0,
    reviewsCount: 94,
  },
];

export default function ModernCollectionSection({

  collection,
  products,
  headerTitle,
  headerSubtitle,
  cardsPerView,
  isFabricCard,
  cardImages,
}: ModernCollectionSectionProps) {
  const colId = collection.id || (collection as unknown as { key?: string })?.key;
  const isThreeCardMode =
    cardsPerView === 3 ||
    colId ==="formal_bespoke" ||
    (headerTitle?.toLowerCase().includes("fabric") ?? false);

  const uniqueProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const seenIds = new Set<string | number>();
    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();
    const seenImages = new Set<string>();

    return products.filter((p) => {
      if (!p) return false;
      if (isThreeCardMode && p.slug === "burgundy-bespoke-cotton-shirt") return false;
      const idKey = p.id !== undefined && p.id !== null ? String(p.id) : null;
      const slugKey = p.slug ? p.slug.trim().toLowerCase() : null;
      const nameKey = p.name ? p.name.trim().toLowerCase() : null;
      const imgKey = p.image ? p.image.trim().toLowerCase() : null;

      if (idKey && seenIds.has(idKey)) return false;
      if (slugKey && seenSlugs.has(slugKey)) return false;
      if (nameKey && seenNames.has(nameKey)) return false;
      if (imgKey && seenImages.has(imgKey)) return false;

      if (idKey) seenIds.add(idKey);
      if (slugKey) seenSlugs.add(slugKey);
      if (nameKey) seenNames.add(nameKey);
      if (imgKey) seenImages.add(imgKey);
      return true;
    });
  }, [products, isThreeCardMode]);

  const displayProducts = useMemo(() => {
    let list = uniqueProducts;
    if (isThreeCardMode && list.length < 4) {
      const seenNames = new Set(list.map((p) => (p.name ? p.name.trim().toLowerCase() : String(p.id))));
      const seenImages = new Set(list.map((p) => (p.image ? p.image.trim().toLowerCase() : "")));
      const needed = FALLBACK_FABRIC_ITEMS.filter((p) => {
        const nKey = p.name ? p.name.trim().toLowerCase() : "";
        const iKey = p.image ? p.image.trim().toLowerCase() : "";
        return !seenNames.has(nKey) && (!iKey || !seenImages.has(iKey));
      });
      list = [...list, ...needed];
    }
    const available = list.length > 0 ? list : FALLBACK_FABRIC_ITEMS;
    return isThreeCardMode ? available.slice(0, 4) : available;
  }, [uniqueProducts, isThreeCardMode]);

  // Ensure 4-column grids never render an awkward incomplete trailing row with 1-3 empty spaces
  const gridProducts = useMemo(() => {
    if (isThreeCardMode) return displayProducts;

    const remainder = uniqueProducts.length % 4;
    return remainder === 0 ? uniqueProducts : uniqueProducts.slice(0, uniqueProducts.length - remainder);
  }, [uniqueProducts, isThreeCardMode, displayProducts]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { openCustomizer } = useCustomizer();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const handlePrev = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth } = scrollRef.current;
    if (scrollLeft <= 10) {
      scrollRef.current.scrollTo({ left: scrollWidth, behavior:"smooth" });
    } else {
      const card = scrollRef.current.firstElementChild as HTMLElement;
      const step = (card?.offsetWidth ?? 340) + 20;
      scrollRef.current.scrollBy({ left: -step, behavior:"smooth" });
    }
  };

  const handleNext = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth, scrollWidth } = scrollRef.current;
    if (scrollLeft + clientWidth >= scrollWidth - 15) {
      scrollRef.current.scrollTo({ left: 0, behavior:"smooth" });
    } else {
      const card = scrollRef.current.firstElementChild as HTMLElement;
      const step = (card?.offsetWidth ?? 340) + 20;
      scrollRef.current.scrollBy({ left: step, behavior:"smooth" });
    }
  };

  return (
    <section
      id={collection.id}
      className="py-10 sm:py-14 lg:py-18 w-full relative z-10 flex flex-col justify-center px-0"
    >
      {/* Centered Heading matching luxury scale */}
      <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-12 max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-center gap-3 sm:gap-6">
          {headerSubtitle && <span aria-hidden="true" className="h-px w-5 shrink-0 bg-black/40 sm:w-20" />}
          <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-black tracking-[0.14em] uppercase leading-tight">
            {headerTitle || collection.title}
          </h2>
          {headerSubtitle && <span aria-hidden="true" className="h-px w-5 shrink-0 bg-black/40 sm:w-20" />}
        </div>
        {headerSubtitle && (
          <p className="mt-1 font-serif-luxury text-base font-semibold italic text-black sm:text-xl">
            {headerSubtitle}
          </p>
        )}
      </div>

      {/* 4-Column Product Cards Grid - END TO END (Full-Width Edge-to-Edge) with Exact 15px Column Gap & Distinct Section Row Gap */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-[15px] gap-y-10 sm:gap-y-14 lg:gap-y-16 w-full items-start px-[7.5px]">
        {(gridProducts.length > 0 ? gridProducts : displayProducts).map((product, idx) => {
          const photo = (cardImages ?? (isThreeCardMode ? HOME_CARD_IMAGES : undefined))?.[product.slug];
          return (
            <div key={`${product.id}-${product.slug || idx}`} className="w-full">
              <ModernProductCard product={product} isFabricCard={isFabricCard}
                cardImage={isThreeCardMode && !photo?.includes("folded") ? undefined : photo}
                showFabricOnModel={!isThreeCardMode} fabricPhotosOnly={isThreeCardMode} />
            </div>
          );
        })}
      </div>

      {/* Centered VIEW ALL Button */}
      <div className="flex items-center justify-center mt-8 sm:mt-10 lg:mt-12 px-4">
        <Link
          href={colId ==="all" ?"/shop" : `/shop?category=${colId ||"formal_bespoke"}`}
          className="inline-flex items-center justify-center bg-black hover:bg-neutral-800 text-white text-xs sm:text-[13px] font-bold tracking-[0.22em] px-10 sm:px-14 py-3 sm:py-3.5 rounded-full transition-all duration-300 uppercase shadow-sm hover:shadow-md active:scale-98"
        >
          VIEW ALL
        </Link>
      </div>
    </section>
  );
}
