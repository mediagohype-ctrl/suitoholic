"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { ProductItem } from "@/data/products";
import { useWishlist } from "@/context/WishlistProvider";
import { useCustomizer } from "@/context/CustomizerModalProvider";
import { getMatchingFullShirtImage } from "@/lib/matchingFullShirt";
import CatalogImage from "@/components/CatalogImage";
import ProductModelPreview, { getModelStripeStyle, productModelPhotos, useProductModelFabric } from "@/components/ProductModelPreview";

const modelPhotoName = /(?:^|[/_-])(?:model|on-model|armchair|garden|sofa|stool|character|pose)(?:[/_.-]|\d)|\/products\/burgundy-bespoke-cotton-/i;
const availableModelPairs: Readonly<Partial<Record<string, readonly [string, string]>>> = {
  "mustard-ochre-bengal-striped-twill-shirt": ["mustard-ochre-model-studio", "mustard-ochre-model-garden"],
  "pastel-pink-striped-jacquard-shirt": ["pastel-pink-jacquard-model-garden", "pastel-pink-jacquard-model-armchair"],
  "ice-blue-bengal-striped-twill-shirt": ["ice-blue-bengal-model-garden", "ice-blue-bengal-model-studio"],
};

function FabricCardModels({ product, fabricImage, front, alternate, showAlternate }: {
  product: ProductItem;
  fabricImage?: string;
  front?: string;
  alternate?: string;
  showAlternate: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    if (!frame.current || (front && alternate)) return;
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { rootMargin: "160px" });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [front, alternate]);

  const needsFabric = nearby && (!front || (showAlternate && !alternate));
  const { color, stripeColor } = useProductModelFabric(needsFabric ? product : undefined, needsFabric ? fabricImage : undefined);
  const fabric = [product.fabric, product.threadCount, product.name].filter(Boolean).join(" ");
  const stripeStyle = getModelStripeStyle(product);
  const poseIndex = product.id % productModelPhotos.length;
  const views = [front, alternate];

  return (
    <div ref={frame} className="absolute inset-0">
      {views.map((image, index) => (index === 0 || showAlternate) && (
        <div key={index} aria-hidden={index === 1 ? true : undefined}
          className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-in-out motion-reduce:transition-none ${index === 0 ? "scale-[1.06] group-hover:scale-[1.09]" : "opacity-0 starting:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:scale-[1.03]"}`}>
          {image ? (
            <CatalogImage src={image} alt={index === 0 ? product.name : ""}
              sizes="(max-width: 767px) 50vw, 25vw"
              className="absolute inset-0 size-full object-cover object-top" loading={index === 0 ? "lazy" : "eager"} />
          ) : nearby ? (
            <ProductModelPreview photo={productModelPhotos[(poseIndex + index) % productModelPhotos.length]}
              color={color} stripeColor={stripeColor} stripeStyle={stripeStyle} fabric={fabric} alt={index === 0 ? product.name : ""} />
          ) : index === 0 ? (
            <CatalogImage src={productModelPhotos[poseIndex].src} alt={product.name}
              sizes="(max-width: 767px) 50vw, 25vw" className="absolute inset-0 size-full object-cover" loading="lazy" />
          ) : null}
        </div>
      ))}
    </div>
  );
}

interface ModernProductCardProps {
  product: ProductItem;
  cardImage?: string;
  cardHoverImage?: string;
  showFabricOnModel?: boolean;
  fabricPhotosOnly?: boolean;
  isWideSpan?: boolean;
  isFabricCard?: boolean;
  onCardClick?: (product: ProductItem) => void;
  onCustomise?: (product: ProductItem) => void;
}

export default function ModernProductCard({
  product,
  cardImage,
  cardHoverImage,
  showFabricOnModel,
  fabricPhotosOnly,
  isWideSpan,
  isFabricCard,
  onCardClick,
  onCustomise,
}: ModernProductCardProps) {
  const { openCustomizer } = useCustomizer();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isSaved = isInWishlist(product.id);
  const [alternateRequested, setAlternateRequested] = useState(false);

  // Use gallery if available, or fallback to main image (clean any localhost URLs)
  const rawImages = (product.gallery && product.gallery.length > 0)
    ? product.gallery 
    : [product.image];
  const cleanImages = rawImages
    .filter((img): img is string => Boolean(img && typeof img === "string" && img.trim().length > 0))
    .map(img => img.replace(/^https?:\/\/(localhost|127\.0\.0\.1):4000\/?/i, "/"));

  // When isWideSpan is true, prefer the secondary lookbook image if available for dramatic editorial width
  const wideMainImage = !cardImage && isWideSpan && (getMatchingFullShirtImage(product) || cleanImages[1]);
  const isBeigeLinen =
    product.slug === "beige-textured-linen-cotton-shirt" ||
    (product.name || "").toLowerCase().includes("beige textured linen");
  const isRoyalBlueBengal = product.slug === "royal-blue-classic-bengal-stripe-twill-shirt";
  const isWineBengal =
    product.slug === "suitoholic-wine-purple-bengal-striped-twill-shirt" ||
    product.slug === "wine-purple-bengal-striped-twill-shirt" ||
    product.slug === "magenta-wine-royal-stripe";
  const isBabyPinkBengal =
    product.slug === "suitoholic-baby-pink-bengal-striped-twill-shirt" ||
    product.slug === "baby-pink-bengal-striped-twill-shirt";
  const isBeigeCreamBengal =
    product.slug === "suitoholic-beige-cream-bengal-striped-twill-shirt" ||
    product.slug === "beige-cream-bengal-striped-twill-shirt";
  const isBlackWhiteBengal =
    product.slug === "suitoholic-classic-black-white-bengal-striped-twill-shirt";
  const isSageGreenBengal =
    product.slug === "suitoholic-sage-green-bengal-striped-twill-shirt";
  const isForestGreenBengal =
    product.slug === "suitoholic-forest-green-bengal-striped-twill-shirt";
  const isCoralRedBengal =
    product.slug === "coral-red-bold-bengal-stripe-twill-shirt";
  const isCornflowerBlueBengal =
    product.slug === "suitoholic-cornflower-blue-bengal-striped-twill-shirt";
  const isLavenderPurpleBengal =
    product.slug === "suitoholic-lavender-purple-bengal-striped-twill-shirt";
  const isNavyBlueBengal =
    product.slug === "suitoholic-navy-blue-bengal-striped-twill-shirt";
  const isSkyBlueBengal =
    product.slug === "suitoholic-sky-blue-bengal-striped-twill-shirt";
  const baseImage = isBeigeLinen
    ? "/new_shirts/shirt_13.jpg"
    : isRoyalBlueBengal
      ? "/products/royal-blue-bengal-model-garden-v2.webp"
      : isWineBengal
        ? "/products/wine-bengal-model-sofa-v2.webp"
        : isBabyPinkBengal
          ? "/products/baby-pink-bengal-model-sofa-v2.webp"
          : isBeigeCreamBengal
            ? "/products/beige-cream-bengal-model-sofa-v2.webp"
            : isBlackWhiteBengal
              ? "/api/media/80/bw-bengal-sofa-v2.jpg"
              : isSageGreenBengal
                ? "/api/media/82/sage-green-bengal-armchair.jpg"
                : isForestGreenBengal
                  ? "/api/media/90/forest-green-bengal-armchair.jpg"
                  : isCoralRedBengal
                    ? "/api/media/94/coral-red-bengal-armchair.jpg"
                    : isCornflowerBlueBengal
                      ? "/api/media/98/cornflower-blue-bengal-armchair.jpg"
                      : isLavenderPurpleBengal
                        ? "/api/media/102/lavender-purple-bengal-armchair.jpg"
                        : isNavyBlueBengal
                          ? "/api/media/106/navy-blue-bengal-armchair.jpg"
                          : isSkyBlueBengal
                            ? "/api/media/110/sky-blue-bengal-armchair.jpg"
                            : (cleanImages[1] || cleanImages[0] || product.image || "/new_shirts/shirt_13.jpg");
  const hasModelInGallery = cleanImages.length > 1;
  const activeMainImage = (isRoyalBlueBengal || isWineBengal || isBabyPinkBengal || isBeigeCreamBengal || isBlackWhiteBengal || isSageGreenBengal || isForestGreenBengal || isCoralRedBengal || isCornflowerBlueBengal || isLavenderPurpleBengal || isNavyBlueBengal || isSkyBlueBengal || hasModelInGallery) ? baseImage : (cardImage || wideMainImage || baseImage);
  const hoverImage = cardHoverImage ?? (isRoyalBlueBengal
    ? "/products/royal-blue-bengal-model-sofa-v2.webp"
    : isWineBengal
      ? "/products/wine-bengal-model-garden-v2.webp"
      : isBabyPinkBengal
        ? "/products/baby-pink-bengal-model-garden-v2.webp"
        : isBeigeCreamBengal
          ? "/products/beige-cream-bengal-model-garden-v2.webp"
          : isBlackWhiteBengal
            ? "/api/media/81/bw-bengal-garden-v2.jpg"
            : isSageGreenBengal
              ? "/api/media/83/sage-green-bengal-garden.jpg"
              : isForestGreenBengal
                ? "/api/media/91/forest-green-bengal-garden.jpg"
                : isCoralRedBengal
                  ? "/api/media/95/coral-red-bengal-garden.jpg"
                  : isCornflowerBlueBengal
                    ? "/api/media/99/cornflower-blue-bengal-garden.jpg"
                    : isLavenderPurpleBengal
                      ? "/api/media/103/lavender-purple-bengal-garden.jpg"
                      : isNavyBlueBengal
                        ? "/api/media/107/navy-blue-bengal-garden.jpg"
                        : isSkyBlueBengal
                          ? "/api/media/111/sky-blue-bengal-garden.jpg"
                          : cleanImages[2]);
  const fabricPhoto = fabricPhotosOnly ? cardImage || product.image : undefined;
  const displayImage = isFabricCard
    ? (product.image || cleanImages[0] || "/new_shirts/shirt_13.jpg")
    : (fabricPhoto || activeMainImage);
  const isFoldedAsset = displayImage.includes("folded");
  const useFabricModels = showFabricOnModel && (product.category.startsWith("formal") || product.category === "fabrics");
  const localModelImages = availableModelPairs[product.slug.replace(/^suitoholic-/, "")]?.map((name) => `/products/${name}.webp`) ?? [];
  const modelImages = useFabricModels
    ? [...new Set([...localModelImages, activeMainImage, hoverImage, ...cleanImages]
      .filter((src): src is string => !!src && !src.includes("/customizer/") && modelPhotoName.test(src)))]
    : [];
  const imageAspect = (fabricPhotosOnly || useFabricModels || cardImage || isFoldedAsset) ? "aspect-[529/646]" : isWideSpan ? "aspect-[508/350]" : "aspect-[254/350]";
  const imageSizes = isWideSpan ? "(max-width: 767px) 100vw, 50vw" : "(max-width: 767px) 50vw, 25vw";

  const handleToggleSave = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Upper Rectangular Image Container - Full Column Width with 254:350 Aspect Ratio (or 508:350 for Wide Span) */}
      <div className={`relative w-full ${imageAspect} rounded-[22px] overflow-hidden bg-store-canvas`}>
        {/* Main Product Image Container */}
        <Link
          href={`/product/${product.slug}`}
          aria-label={useFabricModels ? product.name : undefined}
          prefetch={alternateRequested && !onCardClick ? null : false}
          onPointerEnter={() => setAlternateRequested(true)}
          onFocus={() => setAlternateRequested(true)}
          onClick={(e) => {
            if (onCardClick) {
              e.preventDefault();
              onCardClick(product);
            }
          }}
          className="group block relative w-full h-full overflow-hidden bg-store-canvas"
        >
          {useFabricModels ? (
            <FabricCardModels product={product} fabricImage={cardImage || product.image} front={modelImages[0]} alternate={modelImages[1]} showAlternate={alternateRequested} />
          ) : (
          <>
          {/* Default Image */}
          <CatalogImage
            src={displayImage}
            alt={product.name}
            sizes={imageSizes}
            className="absolute inset-0 w-full h-full object-cover object-top scale-[1.06] transition-all duration-700 ease-in-out group-hover:scale-[1.09]"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              if (img.src.includes(".png")) {
                img.src = img.src.replace(/\.png(\?.*)?$/i, ".jpg$1");
              } else if (!img.dataset.failed) {
                img.dataset.failed = "true";
                img.src = "/shirt_classic_white.jpg";
              }
            }}
          />
          {isFabricCard && (
            <>
              <div className="absolute bottom-11 left-3.5 z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-white shadow-lg overflow-hidden bg-[#E5D9CA] pointer-events-none">
                <CatalogImage
                  src={product.image || cleanImages[0] || "/new_shirts/shirt_13.jpg"}
                  alt={`${product.name} texture`}
                  sizes="120px"
                  className="w-full h-full object-cover object-center scale-[2.4]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="absolute bottom-3 left-3.5 z-10 bg-[#F4EDE2] text-[#1C1B19] text-[11px] font-medium tracking-[0.02em] px-2.5 py-0.5 pointer-events-none">
                Customisable
              </span>
            </>
          )}
          {!fabricPhotosOnly && !isFabricCard && alternateRequested && hoverImage && hoverImage !== displayImage && (
            <CatalogImage
              src={hoverImage}
              alt=""
              sizes={imageSizes}
              className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 scale-100 group-hover:scale-[1.03] transition-all duration-700 ease-in-out"
              loading="lazy"
              decoding="async"
            />
          )}
          </>
          )}
        </Link>

        {/* Top Right: Floating Outline Heart Wishlist Icon */}
        <button
          onClick={handleToggleSave}
          type="button"
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-20 p-1 transition-transform duration-200 hover:scale-115 active:scale-90 cursor-pointer"
        >
          <Heart
            size={19}
            strokeWidth={1.5}
            className={`drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)] transition-colors ${
              isSaved
                ? "text-red-500 fill-red-500"
                : "text-white fill-transparent stroke-white"
            }`}
          />
        </button>
      </div>

      {/* Lower Details Strip: Product Name & Price on Left, Plus Icon on Right */}
      <div className="mt-2.5 sm:mt-3 flex items-start justify-between gap-2 px-1 pb-2">
        {/* Left: Product Name & Price */}
        <div className="min-w-0 flex-1 space-y-1">
          <Link
            href={`/product/${product.slug}`}
            prefetch={false}
            onClick={(e) => {
              if (onCardClick) {
                e.preventDefault();
                onCardClick(product);
              }
            }}
            className="block"
          >
            <h3 
              title={product.name}
              className="font-sans font-bold text-[10.5px] sm:text-xs tracking-[0.16em] text-black uppercase truncate leading-snug"
            >
              {product.name}
            </h3>
          </Link>
          <div className="font-sans text-[10px] sm:text-[11px] font-medium text-[#666666] tracking-[0.08em] uppercase">
            RS. {product.rawPrice ? product.rawPrice.toLocaleString("en-IN") : product.price.replace("₹", "").trim()}
          </div>
        </div>

        {/* Right: Cart Button -> Opens Customizer Modal or triggers onCustomise */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (onCustomise) {
              onCustomise(product);
            } else {
              openCustomizer(product);
            }
          }}
          aria-label={`Customise ${product.name}`}
          title="Customise Shirt (7 Steps)"
          className="shrink-0 w-6 h-6 rounded-full border border-black/20 hover:border-black bg-white hover:bg-black text-black hover:text-white flex items-center justify-center transition-all duration-200 shadow-2xs hover:scale-110 active:scale-95 cursor-pointer mt-0.5"
        >
          <ShoppingBag size={12} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
