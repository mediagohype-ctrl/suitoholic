"use client";

import React, { useState, useEffect } from "react";
import Link from"next/link";
import { useParams, useRouter } from"next/navigation";
import Header from"@/components/Header";
import Footer from"@/components/Footer";
import YouMayAlsoLikeSection from "@/components/YouMayAlsoLikeSection";
import ModernProductCard from"@/components/ModernProductCard";
import { useCart } from"@/context/CartProvider";
import { DETAIL_ONLY_GALLERY_SLUGS, useCatalog, useContent, useSiteData } from "@/context/SiteDataProvider";
import { useWishlist } from"@/context/WishlistProvider";
import { fillTemplate } from"@/content/merge";
import type { CustomFit, ProductItem } from"@/lib/types";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Heart,
  Star,
  ShoppingBag,
  Scissors,
  ShieldCheck,
  RefreshCw,
  Check,
  Sparkles,
  Layers,
  Share2,
  Truck,
  type LucideIcon,
} from"lucide-react";
import CustomizationModal from "@/components/LazyCustomizationModal";
import CommonAtelierShowcase from "@/components/CommonAtelierShowcase";
import CatalogImage from "@/components/CatalogImage";
import ProductModelPreview, { getFabricBackground, getModelStripeStyle, productModelPhotos, useProductModelFabric } from "@/components/ProductModelPreview";
import WovenStripePortrait, { wovenStripePortraits } from "@/components/WovenStripePortrait";
import { getMatchingFullShirtImage } from "@/lib/matchingFullShirt";
import { EXECUTIVE_STRIPED_CARD_IMAGES, LATEST_DROP_CARD_IMAGES } from "@/data/homeCardImages";
import { allProducts, burgundyBespokeCottonShirt } from "@/data/products";
import { getShopCollectionId } from "@/data/shopCollections";

const plainShirtFabricPhotos: Readonly<Partial<Record<string, string>>> = {
  "burgundy-bespoke-cotton-shirt": "/new_shirts/shirt_12.jpg",
  "crisp-executive-white-twill-shirt": "/api/media/53/d-115-suitoholic-crisp-white-royal-twill.jpg",
  "imperial-charcoal-executive-twill-shirt": "/new_shirts/shirt_8.jpg",
  "pure-white-executive-pinpoint-oxford-shirt": "/api/media/65/suitoholic-pure-white-pinpoint-oxford.jpg",
  "pure-white-pinpoint-oxford-shirt": "/api/media/65/suitoholic-pure-white-pinpoint-oxford.jpg",
  "soft-ivory-white-egyptian-cotton-shirt": "/new_shirts/shirt_10.jpg",
};

const mineralSageModelPhotos = [
  "/products/mineral-sage-model-studio.webp",
  "/products/mineral-sage-model-armchair.webp",
  "/products/mineral-sage-model-garden.webp",
  "/products/mineral-sage-model-short-sleeve.webp",
];

const portraitPoses = ["studio", "armchair", "garden", "short-sleeve"];
const getDedicatedPortraits = (prefix: string) => portraitPoses.map((pose) => `/products/${prefix}-model-${pose}.webp`);
const dedicatedFabricPortraits: Readonly<Partial<Record<string, readonly string[]>>> = {
  [burgundyBespokeCottonShirt.slug]: burgundyBespokeCottonShirt.gallery,
  "royal-blue-classic-bengal-stripe-twill-shirt": [
    "/products/royal-blue-bengal-model-sofa-v2.webp",
    "/products/royal-blue-bengal-model-garden-v2.webp",
    "/products/royal-blue-bengal-model-studio-v2.webp",
    "/products/royal-blue-bengal-model-armchair-v2.webp",
  ],
  "wine-purple-bengal-striped-twill-shirt": [
    "/products/wine-bengal-model-sofa-v2.webp",
    "/products/wine-bengal-model-garden-v2.webp",
    "/products/wine-bengal-model-studio-v2.webp",
    "/products/wine-bengal-model-armchair-v2.webp",
  ],
  "magenta-wine-royal-stripe": [
    "/products/wine-bengal-model-sofa-v2.webp",
    "/products/wine-bengal-model-garden-v2.webp",
    "/products/wine-bengal-model-studio-v2.webp",
    "/products/wine-bengal-model-armchair-v2.webp",
  ],
  "baby-pink-bengal-striped-twill-shirt": [
    "/products/baby-pink-bengal-model-sofa-v2.webp",
    "/products/baby-pink-bengal-model-garden-v2.webp",
    "/products/baby-pink-bengal-model-studio-v2.webp",
    "/products/baby-pink-bengal-model-armchair-v2.webp",
  ],
  "d-124-mineral-sage-slate-bespoke-shirt": mineralSageModelPhotos,
  "pastel-pink-striped-jacquard-shirt": getDedicatedPortraits("pastel-pink-jacquard"),
  "beige-cream-bengal-striped-twill-shirt": [
    "/products/beige-cream-bengal-model-sofa-v2.webp",
    "/products/beige-cream-bengal-model-garden-v2.webp",
    "/products/beige-cream-bengal-model-studio-v2.webp",
    "/products/beige-cream-bengal-model-armchair-v2.webp",
  ],
  "ice-blue-bengal-striped-twill-shirt": getDedicatedPortraits("ice-blue-bengal"),
};

// Icon keys usable in the productPage.badges content
const BADGE_ICONS: Record<string, LucideIcon> = {
  shield: ShieldCheck,
  scissors: Scissors,
  refresh: RefreshCw,
  sparkles: Sparkles,
  check: Check,
  star: Star,
  layers: Layers,
};

/** True for pale swatches that need a dark check mark. */
const isLightHex = (hex: string) => {
  const h = hex.replace("#","");
  const full = h.length === 3 ? h.split("").map((x) => x + x).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return false;
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 186;
};

const triggerConfetti = () => {
  void import("canvas-confetti").then(({ default: confetti }) => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.7 },
    });
  }).catch(() => {
    // Keep the add-to-cart flow available if the animation chunk fails to load.
  });
};

export default function ProductDetailPage() {
  const params = useParams();
  const idOrSlug = params?.id as string;
  const { products, homeCollections, getProduct } = useCatalog();
  const { products: backendProducts } = useSiteData();
  const c = useContent("productPage");
  const { addItem, busy } = useCart();
  const router = useRouter();

  const activeProduct = getProduct(idOrSlug);
  const latestDrop = homeCollections.find(({ id }) => id !== "trousers" && id !== "tshirts");
  const isLatestDrop = latestDrop && activeProduct?.category === latestDrop.id;
  const isExecutiveStriped = activeProduct?.category === "formal_stripes";
  const modelFabric = (isLatestDrop || isExecutiveStriped) && activeProduct
    ? [activeProduct.fabric, activeProduct.threadCount, activeProduct.name].filter(Boolean).join(" ")
    : undefined;
  const modelStripeStyle = isExecutiveStriped && activeProduct ? getModelStripeStyle(activeProduct) : undefined;
  const fabricPhoto = modelFabric && activeProduct
    ? (isLatestDrop ? LATEST_DROP_CARD_IMAGES[activeProduct.slug] : undefined) ?? activeProduct.gallery?.find((image) => image?.trim())
    : undefined;
  const { color: modelColor, stripeColor } = useProductModelFabric(activeProduct, fabricPhoto);
  const [photoSelection, setPhotoSelection] = useState({ productSlug: "", index: 0 });
  const selectedImageIndex = photoSelection.productSlug === activeProduct?.slug ? photoSelection.index : 0;

  const selectedSize = 38;
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isWishlisted = activeProduct ? isInWishlist(activeProduct.id) : false;
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastError, setToastError] = useState<boolean>(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState<boolean>(false);
  const [buyNowMode, setBuyNowMode] = useState<boolean>(false);

  // Guarantee product page always lands at the very top on load / navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "auto";
    }
    const lenis = (window as unknown as { __lenis?: { scrollTo: (target: number, opts?: { immediate?: boolean }) => void } }).__lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [idOrSlug]);

  if (!activeProduct) {
    return (
      <div className="min-h-screen flex flex-col bg-store-canvas text-black antialiased relative overflow-x-clip selection:bg-black selection:text-white">
        <Header activeTab="shop" />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-44 pb-20 space-y-5">
          <h1 className="font-serif-luxury text-2xl sm:text-3xl uppercase tracking-wider">{c.notFoundTitle}</h1>
          <Link
            href="/shop"
            className="inline-flex items-center space-x-2 bg-black hover:bg-neutral-800 text-white px-8 py-3.5 rounded-full text-xs font-bold tracking-[0.16em] uppercase transition-all shadow-sm"
          >
            <span>{c.notFoundCta}</span>
            <ArrowRight size={14} />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const colorways = activeProduct.colorways ?? [];
  const hasDetailOnlyGallery = DETAIL_ONLY_GALLERY_SLUGS.has(activeProduct.slug);
  const uploadedGallery = hasDetailOnlyGallery
    ? backendProducts.find(({ id }) => id === activeProduct.id)?.gallery
    : activeProduct.gallery;
  const hasUploadedGallery = (uploadedGallery?.length ?? 0) > 1;
  const isSageBengal = /^(suitoholic-)?sage-green-bengal-striped-twill-shirt$/.test(activeProduct.slug);
  const matchingFull = isSageBengal ? "" : getMatchingFullShirtImage(activeProduct);
  const isCoralProduct = false;
  const studioModelPhoto = "";
  const armchairModelPhoto = "";
  const matchingPortraitPrefixes: Partial<Record<string, string>> = {};
  const matchingPortraitPrefix = matchingPortraitPrefixes[activeProduct.slug];
  const referenceModelPhoto = isSageBengal
    ? "/products/suitoholic-sage-green-bengal-striped-twill-shirt-model.webp"
    : activeProduct.slug === "crisp-executive-white-twill-shirt" || activeProduct.slug === "beige-textured-linen-cotton-shirt"
      ? `/products/${activeProduct.slug}-model.webp`
      : "";
  const matchingModelPhotos = matchingPortraitPrefix
    ? ["sofa", "garden", "studio", "armchair"].map((pose) => `/products/${matchingPortraitPrefix}-model-${pose}.webp`)
    : activeProduct.slug === "soft-ivory-white-egyptian-cotton-shirt"
      ? [1, 2, 3, 4].map((number) => `/generated/soft_ivory_models/character_${number}_soft_ivory.jpg`)
      : [];
  const excludedCoralGalleryPhotos = [
    "/customizer/shirt_model_coral_stripe.png",
    "/new_shirts/shirt_14.jpg",
    "/customizer/coral-step5-wide/cutaway-classic-reference-matched.webp",
  ];
  const onModelPhoto = isCoralProduct
    ? "/products/coral-bengal-stripe-on-model.webp"
    : activeProduct.slug === "soft-ivory-white-egyptian-cotton-shirt"
    ? "/generated/soft_ivory_models/character_1_soft_ivory.jpg"
    : "";
  const productPhotos = [...new Set([
    isExecutiveStriped ? EXECUTIVE_STRIPED_CARD_IMAGES[activeProduct.slug] : "",
    onModelPhoto,
    ...matchingModelPhotos,
    referenceModelPhoto,
    ...(uploadedGallery ?? []),
    studioModelPhoto,
    armchairModelPhoto,
    activeProduct.image,
    hasUploadedGallery ? "" : matchingFull,
  ].filter((image): image is string => Boolean(image)).map((image) => {
    const path = image.trim().replace(/^https?:\/\/(localhost|127\.0\.0\.1):4000\/?/i, "/");
    return path === "/products/coral-bengal-stripe-model-garden.webp"
      ? "/products/coral-bengal-stripe-model-garden-v2.webp"
      : path;
  }).filter((path) => path && !(isCoralProduct && excludedCoralGalleryPhotos.includes(path))
    && !(isSageBengal && path === "/customizer/shirt_model_sage.png")))];
  const modelProductSlug = activeProduct.slug.replace(/^suitoholic-/, "");
  const fabricModelPhotos = isCoralProduct
    ? [studioModelPhoto, armchairModelPhoto, "/products/coral-bengal-stripe-model-garden-v2.webp", "/products/coral-bengal-stripe-model-curly.webp"]
    : dedicatedFabricPortraits[modelProductSlug] ?? matchingModelPhotos;
  const wovenPortraits = !fabricModelPhotos.length && !hasUploadedGallery && modelStripeStyle === "bengal"
    ? wovenStripePortraits
    : undefined;
  const fabricCloseup = getShopCollectionId(activeProduct) === "plain-formal-shirts"
    ? (plainShirtFabricPhotos[modelProductSlug] ??
      allProducts.find(({ slug }) => slug === modelProductSlug)?.image ??
      activeProduct.image)
      ?.trim()
      .replace(/^https?:\/\/(localhost|127\.0\.0\.1):4000\/?/i, "/")
    : undefined;
  const mainModelPhoto = hasDetailOnlyGallery
    ? uploadedGallery?.find((photo) => photo && photo !== activeProduct.image)
    : undefined;
  const gallery = [...new Set([
    ...(mainModelPhoto ? [mainModelPhoto] : []),
    ...(fabricCloseup ? [fabricCloseup] : []),
    productPhotos[0] ?? "/shirt_classic_white.jpg",
    ...(hasUploadedGallery ? [] : fabricModelPhotos.length ? fabricModelPhotos : (wovenPortraits ?? productModelPhotos).map(({ src }) => src)),
    ...productPhotos.slice(1),
  ])];
  const selectedImage = gallery[selectedImageIndex] ?? gallery[0];
  const selectedWoven = wovenPortraits?.find(({ src }) => src === selectedImage);
  const selectedModel = productModelPhotos.find(({ src }) => src === selectedImage);
  const modelPattern = getFabricBackground(activeProduct, modelColor, 1, stripeColor);
  const discount = activeProduct.compareAtPrice && activeProduct.rawPrice > 0
    ? Math.max(0, Math.round(100 * (1 - activeProduct.rawPrice / activeProduct.compareAtPrice)))
    : 0;
  const selectedColor = colorways.find((colorway) => colorway.productSlug === activeProduct.slug);
  const outOfStock = activeProduct.stock === 0;
  const lowStock = typeof activeProduct.stock ==="number" && activeProduct.stock > 0 && activeProduct.stock <= 5;

  const showToast = (message: string, isError = false, ms = 5000) => {
    setToastMessage(message);
    setToastError(isError);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), ms);
  };

  const handleOpenCustomizer = (buyNow: boolean) => {
    if (outOfStock) return;
    setBuyNowMode(buyNow);
    setIsCustomizerOpen(true);
  };

  const handleShareProduct = async () => {
    const url = new URL(`/product/${activeProduct.slug}`, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: activeProduct.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("Product link copied");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        showToast("Could not share this product", true);
      }
    }
  };

  const handleConfirmCustomization = async (customFit: CustomFit, chosenProduct?: { id?: number | string; name?: string } | null) => {
    const targetProduct = (chosenProduct && chosenProduct.id) ? (products.find((p) => p.id === chosenProduct.id) || activeProduct) : activeProduct;
    try {
      await addItem({
        productId: targetProduct.id,
        quantity: 1,
        size: String(customFit.chestSize),
        customization: customFit,
      });
    } catch (err) {
      setIsCustomizerOpen(false);
      showToast((err as Error).message, true);
      return;
    }
    setIsCustomizerOpen(false);
    triggerConfetti();
    if (buyNowMode) {
      router.push("/checkout");
      return;
    }
    showToast(
      fillTemplate(c.addedToBagTemplate, {
        name: targetProduct.name,
        details: `CHEST ${customFit.chestSize}" • ${customFit.bodyFit.toUpperCase()} FIT • BESPOKE CUSTOMIZED`,
      }),
    );
  };

  const handleAddToOutfit = async (item: ProductItem) => {
    try {
      await addItem({ productId: item.id, quantity: 1, size: String(selectedSize) });
      showToast(fillTemplate(c.addedToOutfitTemplate, { name: item.name }), false, 3500);
      triggerConfetti();
    } catch (err) {
      showToast((err as Error).message, true);
    }
  };

  const completeLookItems = products
    .filter((p) => p.id !== activeProduct.id && p.category !== activeProduct.category)
    .slice(0, 4);
  const moreColorways = products
    .filter((p) => p.category === activeProduct.category && p.id !== activeProduct.id)
    .slice(0, 8);
  const macroProducts = products
    .filter((p) => p.category ==="formal_stripes")
    .slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-store-canvas text-black antialiased relative overflow-x-clip selection:bg-black selection:text-white">
      {/* Header */}
      <Header activeTab="shop" />

      {/* Main Studio Content */}
      <div className="relative flex-1 w-full">
        <main className="relative z-10 mx-auto w-full max-w-[1800px] space-y-4 px-4 pb-8 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:px-12 lg:pt-32">

          {/* Top Bar Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/shop?category=${activeProduct.category}`}
              className="inline-flex items-center gap-2 py-2 text-xs font-semibold tracking-wide text-neutral-600 hover:text-black"
            >
              <ArrowLeft size={15} />
              <span>{c.backLabel}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">

            {/* LEFT COLUMN: Visual Showcase Gallery (Sticky on desktop while right details scroll) */}
            <div className={"grid min-w-0 items-start gap-4 lg:sticky lg:top-28 lg:grid-cols-[120px_minmax(0,1fr)] xl:grid-cols-[145px_minmax(0,1fr)]"}>

              {/* Main Display Box */}
              <div
                className="relative aspect-[8/11] w-full max-w-[min(600px,59.64svh)] justify-self-center overflow-hidden lg:col-start-2 lg:row-start-1"
              >
                <div
                  key={selectedImage}
                  className="absolute inset-0 [transform-origin:var(--zoom-x,50%)_var(--zoom-y,50%)] data-[zoomed=true]:cursor-zoom-in data-[zoomed=true]:scale-[2.25] motion-safe:transition-transform motion-safe:duration-150"
                  onPointerMove={(event) => {
                    if (event.pointerType !== "mouse") return;
                    const layer = event.currentTarget;
                    const frame = layer.parentElement?.getBoundingClientRect();
                    if (!frame) return;

                    const x = Math.min(100, Math.max(0, (event.clientX - frame.left) / frame.width * 100));
                    const y = Math.min(100, Math.max(0, (event.clientY - frame.top) / frame.height * 100));
                    layer.style.setProperty("--zoom-x", `${x}%`);
                    layer.style.setProperty("--zoom-y", `${y}%`);
                    layer.dataset.zoomed = "true";
                  }}
                  onPointerLeave={(event) => {
                    delete event.currentTarget.dataset.zoomed;
                  }}
                  onLoadCapture={(event) => {
                    const layer = event.currentTarget;
                    if (layer.dataset.loaded || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                    layer.dataset.loaded = "true";
                    layer.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
                  }}
                >
                  {selectedWoven ? (
                    <figure className="size-full">
                      <WovenStripePortrait photo={selectedWoven} color={modelColor}
                        alt={`${activeProduct.name} fabric preview · ${selectedWoven.label}`} />
                    </figure>
                  ) : selectedModel ? (
                    <figure className="size-full">
                      <ProductModelPreview
                        photo={selectedModel}
                        color={modelColor}
                        pattern={modelPattern}
                        fabric={modelFabric}
                        stripeStyle={modelStripeStyle}
                        stripeColor={stripeColor}
                        alt={selectedModel.label + " · " + (modelColor ? activeProduct.name + " color preview" : "fit reference")}
                      />
                    </figure>
                  ) : <CatalogImage
                    src={selectedImage}
                    alt={selectedImage === armchairModelPhoto ? `${activeProduct.name} worn with rolled sleeves by a model in an armchair` : selectedImage === studioModelPhoto ? `${activeProduct.name} with a band collar, worn by a seated studio model` : selectedImage === onModelPhoto ? `${activeProduct.name} worn by a seated model` : selectedImage.includes("coral-bengal-stripe-model-garden") ? `${activeProduct.name} worn by model at an outdoor garden party` : activeProduct.name}
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    className="block size-full object-cover"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      if (!target.dataset.retried) {
                        target.dataset.retried = "1";
                        if (target.src.endsWith(".png")) target.src = target.src.replace(/\.png$/i, ".jpg");
                        else if (target.src.endsWith(".jpg")) target.src = target.src.replace(/\.jpg$/i, ".png");
                        else target.src = "/shirt_classic_white.jpg";
                      } else {
                        target.src = "/shirt_classic_white.jpg";
                      }
                    }}
                  />}
                </div>

                {(selectedWoven || selectedModel) && (
                  <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-xs text-white">
                    {selectedWoven || modelColor ? "Color preview" : "Fit reference"}
                  </span>
                )}

                {/* Wishlist Button */}
                <button
                  onClick={() => activeProduct && toggleWishlist(activeProduct.id)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md flex items-center justify-center text-white transition-all shadow-md cursor-pointer z-10"
                  aria-label="Add to wishlist"
                >
                  <Heart
                    size={18}
                    className={isWishlisted ?"fill-[#E04B4B] text-[#E04B4B]" :"text-white"}
                  />
                </button>
                {activeProduct.customizable && (
                  <span className="absolute bottom-4 left-4 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800">
                    Customisable
                  </span>
                )}
              </div>

              {/* Thumbnail Strip */}
              <div key={activeProduct.slug} role="group" aria-label="Product photos" data-lenis-prevent tabIndex={0} className="flex gap-3 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:col-start-1 lg:row-start-1 lg:max-h-[min(82svh,820px)] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-y-contain">
                {gallery.map((imgUrl, idx) => {
                  const model = productModelPhotos.find(({ src }) => src === imgUrl);
                  const woven = wovenPortraits?.find(({ src }) => src === imgUrl);
                  return (
                  <button
                    key={imgUrl}
                    type="button"
                    aria-label={imgUrl === fabricCloseup ? "Show fabric close-up" : woven ? "Show model preview · " + woven.label : model ? "Show model preview · " + model.label : imgUrl === armchairModelPhoto ? "Show shirt on model in armchair" : imgUrl === studioModelPhoto ? "Show shirt on seated studio model" : imgUrl === onModelPhoto ? "Show shirt on model" : imgUrl.includes("coral-bengal-stripe-model-garden") ? "Show shirt on garden party model" : `Show product photo ${idx + 1} of ${gallery.length}`}
                    aria-pressed={selectedImageIndex === idx}
                    onClick={() => setPhotoSelection({ productSlug: activeProduct.slug, index: idx })}
                    className={`relative aspect-[4/5] w-16 shrink-0 cursor-pointer overflow-hidden border bg-[#f7f6f3] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 lg:w-full ${selectedImageIndex === idx
                      ?"border-black ring-1 ring-black"
                      :"border-[#E5E3DD] opacity-75 hover:opacity-100"
                      }`}
                  >
                    {woven ? <WovenStripePortrait photo={woven} color={modelColor} alt="" thumbnail /> : model ? <ProductModelPreview photo={model} color={modelColor} pattern={modelPattern} fabric={modelFabric} stripeStyle={modelStripeStyle} stripeColor={stripeColor} alt="" thumbnail /> : <CatalogImage
                      src={imgUrl}
                      alt=""
                      sizes="112px"
                      className="h-full w-full object-contain"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        if (!target.dataset.retried) {
                          target.dataset.retried = "1";
                          if (target.src.endsWith(".png")) target.src = target.src.replace(/\.png$/i, ".jpg");
                          else if (target.src.endsWith(".jpg")) target.src = target.src.replace(/\.jpg$/i, ".png");
                          else target.src = "/shirt_classic_white.jpg";
                        } else {
                          target.src = "/shirt_classic_white.jpg";
                        }
                      }}
                    />}
                  </button>
                  );
                })}
              </div>

              {/* Visual Assurance Badges Strip */}
              <div className="col-span-full grid grid-cols-3 gap-2.5 pt-1 text-center">
                {c.badges.map((badge, i) => {
                  const Icon = BADGE_ICONS[badge.icon] ?? ShieldCheck;
                  return (
                    <div key={i} className="bg-white border border-[#E5E3DD] rounded-2xl p-3 shadow-sm">
                      <Icon size={18} className="mx-auto text-black mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider block text-black">{badge.title}</span>
                      <span className="text-[9px] text-[#666666] block">{badge.subtitle}</span>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* RIGHT COLUMN: Interactive Product Specs, Swatches & Action Buttons */}
            <div className="min-w-0 space-y-5 rounded-[24px] border border-[#E5E3DD] bg-white p-5 shadow-sm sm:rounded-[32px] sm:p-7">

              {/* Brand Title & Price */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h1 className="font-serif-luxury text-xl font-normal uppercase leading-tight tracking-tight text-black sm:text-2xl lg:text-[28px]">{activeProduct.name}</h1>
                  <button type="button" onClick={handleShareProduct} aria-label="Share product" className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200">
                    <Share2 size={17} />
                  </button>
                </div>

                {/* Price Display */}
                <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-[#E5E3DD] pt-3.5">
                  <span className="font-sans text-2xl sm:text-3xl font-bold text-black tracking-tight">
                    {activeProduct.price}
                  </span>
                  {activeProduct.compareAtPrice ? (
                    <span className="text-sm text-[#888888] line-through">
                      {activeProduct.price.replace(/[\d,.]+/, Number(activeProduct.compareAtPrice).toLocaleString("en-IN"))}
                    </span>
                  ) : null}
                  {discount > 0 && <span className="text-sm font-semibold text-[#29493d]">{discount}% Off</span>}
                </div>

                {/* Green Dashed Coupon Offer Box */}
                {activeProduct.rawPrice > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof navigator !== "undefined" && navigator.clipboard) {
                        void navigator.clipboard.writeText("WELCOME10");
                      }
                      showToast("Coupon WELCOME10 copied! Apply at checkout for 10% off.");
                    }}
                    className="mt-3 w-full flex items-center justify-between border border-dashed border-[#1B8A4B] bg-[#F4FBF6] hover:bg-[#EAF7EE] px-3.5 py-2.5 text-left transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#1B8A4B]">
                      <span className="inline-flex items-center justify-center rounded border border-[#1B8A4B] px-1 text-[10px] font-bold">
                        %
                      </span>
                      <span>
                        Get this as low as{" "}
                        <strong>
                          ₹{Math.round(activeProduct.rawPrice * 0.9).toLocaleString("en-IN")}
                        </strong>{" "}
                        <span className="text-[11px] opacity-80">(Code: WELCOME10)</span>
                      </span>
                    </span>
                    <ArrowRight size={14} className="text-[#1B8A4B] shrink-0" />
                  </button>
                )}

                <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-600">
                  <span className="inline-flex size-4 items-center justify-center rounded-full border border-neutral-400 text-[10px] font-semibold">
                    i
                  </span>
                  <span>Final Price inclusive of all taxes</span>
                </p>

                {/* Style / Color Variants (Similar shirts in different colors) */}
                {(() => {
                  const sameCategory = (products || []).filter(
                    (p) =>
                      p.image &&
                      p.slug !== activeProduct.slug &&
                      p.category === activeProduct.category
                  );
                  const styleItems = [activeProduct, ...sameCategory.slice(0, 3)];
                  if (styleItems.length <= 1) return null;
                  return (
                    <div className="mt-4">
                      <p className="text-sm font-bold text-black mb-2.5">
                        Style : <span className="font-semibold">{selectedColor?.name || activeProduct.name}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {styleItems.map((item) => {
                          const isCurrent = item.slug === activeProduct.slug;
                          return (
                            <Link
                              key={item.slug}
                              href={`/product/${item.slug}`}
                              title={item.name}
                              className={`relative w-16 h-20 overflow-hidden bg-white transition-all ${
                                isCurrent
                                  ? "border-2 border-black p-0.5 shadow-xs"
                                  : "border border-[#E5E3DD] hover:border-black/60"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover object-top"
                              />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
                {(outOfStock || lowStock) && (
                  <p className={`mt-2 text-[11px] font-bold uppercase tracking-wider ${outOfStock ?"text-red-600" :"text-[#666666]"}`}>
                    {outOfStock ? c.outOfStockLabel : fillTemplate(c.lowStockTemplate, { stock: activeProduct.stock ?? 0 })}
                  </p>
                )}
              </div>

              <div className="space-y-3 border-t border-[#E5E3DD] pt-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleOpenCustomizer(false)}
                    disabled={outOfStock || busy}
                    className="flex min-h-[58px] flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-full bg-black px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <div className="flex items-center space-x-2.5">
                      <ShoppingBag size={16} />
                      <span>{outOfStock ? c.outOfStockLabel : c.addToBagLabel}</span>
                    </div>
                    {activeProduct.customizable && (
                      <span className="flex flex-col items-end gap-0.5 whitespace-nowrap text-[10px] tracking-wide text-white/70">
                        <span>{c.addToBagHint}</span>
                        <span className="normal-case">Customisable</span>
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenCustomizer(true)}
                    disabled={outOfStock || busy}
                    className="flex min-h-[58px] flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-full bg-black px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>{c.buyNowLabel}</span>
                    {activeProduct.customizable && (
                      <span className="flex flex-col items-end gap-0.5 whitespace-nowrap text-[10px] tracking-wide text-white/70">
                        <span>{c.buyNowHint || c.addToBagHint}</span>
                        <span className="normal-case">Customisable</span>
                      </span>
                    )}
                  </button>
                </div>

                {/* Toast Notification */}
                {toastVisible && (
                  <div
                    role="status"
                    className={`${toastError ?"bg-red-600" :"bg-black"} text-white p-3.5 rounded-full text-center text-xs font-bold tracking-wider animate-in slide-in-from-top-2 duration-300 shadow-lg flex flex-wrap items-center justify-center gap-2`}
                  >
                    {toastError ? <AlertCircle size={16} /> : <Check size={16} />}
                    <span>{toastMessage}</span>
                    {!toastError && (
                      <Link href="/cart" className="underline underline-offset-2 hover:text-white/80">
                        {c.viewBagLabel}
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {/* VISUAL COLORWAY / FABRIC SWATCH SELECTOR */}
              {false && colorways.length > 0 && (
                <div className="space-y-2.5 border-t border-[#E5E3DD] pt-3.5">
                  <h2 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-black">{selectedColor ? `Style · ${selectedColor?.name}` : c.colorwaysLabel}</h2>

                  <div className="flex flex-wrap items-center gap-3">
                    {colorways.map((cw, idx) => {
                      const target = getProduct(cw.productSlug);
                      const isSelected = target?.slug === activeProduct?.slug;
                      const swatchColor = isSelected ? modelColor : undefined;
                      const swatchPattern = isSelected && target ? getFabricBackground(target, swatchColor, 10, stripeColor) : undefined;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (target) {
                              setPhotoSelection({ productSlug: target.slug, index: 0 });
                              router.replace(`/product/${target.slug}`, { scroll: false });
                            }
                          }}
                          type="button"
                          aria-pressed={isSelected}
                          disabled={!target}
                          className={`relative grid size-9 place-items-center overflow-hidden rounded-full border-2 shadow-sm transition-all disabled:cursor-default ${isSelected
                            ?"scale-110 border-black ring-2 ring-black"
                            :"border-[#E5E3DD] opacity-80 hover:opacity-100"
                            }`}
                          style={{ backgroundColor: swatchColor || "#eee7dd", backgroundImage: swatchPattern }}
                          title={cw.name}
                          aria-label={cw.name}
                        >
                          {!swatchColor && target?.image && (
                            <CatalogImage src={target.image} alt="" sizes="36px" className="absolute inset-0 size-full object-cover" />
                          )}
                          {isSelected && (
                            <Check size={14} className={isLightHex(swatchColor ?? "#eee7dd") ?"relative text-black" :"relative text-white"} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="overflow-hidden border border-[#E5E3DD] bg-[#F5F5F5] text-center text-xs">
                <div className="grid grid-cols-2">
                  <div className="grid justify-items-center gap-2 p-4">
                    <div className="grid size-9 place-items-center rounded-full bg-white shadow-2xs">
                      <RefreshCw size={16} />
                    </div>
                    <span className="font-semibold underline underline-offset-2 leading-snug">
                      7-Day Return &amp; Exchange
                      <br />
                      <span className="font-normal text-[11px] text-neutral-600">for wrong items or size issues</span>
                    </span>
                  </div>
                  <div className="grid justify-items-center gap-2 p-4">
                    <div className="grid size-9 place-items-center rounded-full bg-white shadow-2xs">
                      <Truck size={16} />
                    </div>
                    <span className="font-semibold">Free Delivery</span>
                  </div>
                </div>
                <div className="bg-[#E5E5E5] py-2.5 text-xs font-semibold text-black">
                  Get it delivered in 7–15 business days
                </div>
              </div>

              {activeProduct.customizable && (
                <section className="border border-[#E5E3DD] bg-white p-4" aria-label="Variant">
                  <h2 className="mb-3 text-base font-bold text-black">Variant</h2>
                  <div className="border border-black bg-white px-4 py-2.5 text-center text-sm font-medium text-black">
                    Customisable
                  </div>
                </section>
              )}

              {/* Product Information & Description Card */}
              <section className="border border-[#E5E3DD] bg-white p-4 sm:p-5">
                <h2 className="mb-3 text-base font-bold text-black">Product Information</h2>
                <dl className="divide-y divide-[#E5E3DD] text-sm">
                  {[
                    ["Brand", "Suitoholic"],
                    ["Country Of Origin", "India"],
                    ["Ideal For", "Men"],
                    ["Fabric", activeProduct.fabric || "100% Egyptian Cotton"],
                    ["Product Details", activeProduct.name],
                    ["Type", "Shirt"],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-3 py-2.5">
                      <dt className="text-[#555555]">{label}</dt>
                      <dd className="font-semibold text-black">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 border-t border-black pt-4">
                  <h3 className="mb-3 text-base font-bold text-black">Product Description</h3>
                  <details className="group text-sm text-[#222222]">
                    <summary className="list-none cursor-pointer">
                      <ul className="list-disc pl-5 space-y-2 leading-relaxed">
                        <li>
                          <strong>Premium Fabric:</strong> {activeProduct.description || "Crafted from superfine natural fibers, offering exceptional softness, superior breathability, and all-day comfort."}
                        </li>
                        <li>
                          <strong>Stylish Design:</strong> Experience the perfect combination of luxury, comfort, and timeless style with this precision-tailored piece.
                        </li>
                      </ul>
                      <div className="mt-3 flex justify-end">
                        <span className="text-xs font-semibold underline underline-offset-4 text-black group-open:hidden">
                          Read More ⌄
                        </span>
                      </div>
                    </summary>
                    <ul className="list-disc pl-5 space-y-2 leading-relaxed mt-2">
                      <li>
                        <strong>Comfortable Fit:</strong> Designed to suit every body type, available in Slim/Lean Fit, Regular Fit, and Comfort Fit options.
                      </li>
                      <li>
                        <strong>Versatile Occasion:</strong> Ideal for the office, business meetings, formal events, or special occasions with unmatched quality.
                      </li>
                      <li>
                        <strong>Quality Craftsmanship:</strong> Available in Regular, Tall, and Extra Tall length options for ideal sleeve and shirt length.
                      </li>
                    </ul>
                    <div className="mt-3 flex justify-end">
                      <span
                        onClick={(e) => {
                          const details = e.currentTarget.closest("details");
                          if (details) details.open = false;
                        }}
                        className="cursor-pointer text-xs font-semibold underline underline-offset-4 text-black"
                      >
                        Read Less ^
                      </span>
                    </div>
                  </details>
                </div>
              </section>

            </div>

          </div>

        </main>

        {/* SECTION 2: BEST SELLERS / EXECUTIVE STRIPES (END TO END FULL WIDTH) */}
        <div className="w-full py-8 sm:py-12 border-t border-[#E5E3DD]">
          <div className="text-center max-w-4xl mx-auto px-4 mb-6 sm:mb-8">
            <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-black tracking-[0.14em] uppercase leading-tight">
              {c.macroTitle || "BEST SELLERS"}
            </h2>
          </div>

          {/* 4-Column Product Cards Grid - END TO END (5px gap from screen) with Exact 2px Gap between cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px] w-full items-start px-[5px]">
            {(macroProducts.length >= 4 ? macroProducts : products.slice(0, 4)).map((item) => (
              <div key={item.id} className="w-full">
                <ModernProductCard product={item} />
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 3: "COMPLETE THE LOOK" E-COMMERCE OUTFIT GRID (END TO END FULL WIDTH) */}
        {completeLookItems.length > 0 && (
          <div className="w-full py-8 sm:py-12 border-t border-[#E5E3DD]">
            <div className="text-center max-w-4xl mx-auto px-4 mb-6 sm:mb-8">
              <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-black tracking-[0.14em] uppercase leading-tight">
                {c.completeLookTitle}
              </h2>
            </div>

            {/* 4-Column Product Cards Grid - END TO END (5px gap from screen) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px] w-full items-start px-[5px]">
              {completeLookItems.map((item) => (
                <div key={item.id} className="w-full">
                  <ModernProductCard product={item} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 4: DISCOVER OTHER BESPOKE COLORWAYS (END TO END FULL WIDTH) */}
        {moreColorways.length > 0 && (
          <div className="w-full py-8 sm:py-12 border-t border-[#E5E3DD]">
            <div className="w-full px-[5px] sm:px-3 mb-6 sm:mb-8 flex justify-between items-end gap-3">
              <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[38px] font-bold text-black tracking-[0.14em] uppercase leading-tight">
                {c.moreTitle || "MORE BESPOKE SHIRT COLORWAYS"}
              </h2>
              <Link href="/shop" className="text-xs font-bold tracking-widest text-black hover:text-[#666666] uppercase flex items-center gap-1 shrink-0 transition-colors">
                <span>{c.viewAllLabel}</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* 4-Column Product Cards Grid - END TO END (5px gap from screen) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-[2px] w-full items-start px-[5px]">
              {moreColorways.map((p) => (
                <div key={p.id} className="w-full">
                  <ModernProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 5: YOU MAY ALSO LIKE (FULL SCREEN WIDTH CONTINUOUS SLOW AUTOPLAY CAROUSEL) */}
        <YouMayAlsoLikeSection
          products={products}
          currentProductId={activeProduct.id}
        />
      </div>

      {/* Common Atelier Showcase: Video Banner, Shop By Fabrics & Customer Testimonials */}
      <CommonAtelierShowcase />

      {/* Comprehensive Luxury E-Commerce Footer */}
      <Footer />

      {/* 7-Step Bespoke Customization Popup Modal */}
      {isCustomizerOpen && (
        <CustomizationModal
          isOpen={isCustomizerOpen}
          buyNow={buyNowMode}
          onClose={() => setIsCustomizerOpen(false)}
          productName={activeProduct.name}
          product={{
            ...activeProduct,
            image: hasDetailOnlyGallery || selectedModel ? activeProduct.image : selectedImage,
          }}
          initialChestSize={selectedSize}
          fabricPreviewImage={activeProduct.image}
          submitting={busy}
          onConfirmCustomization={handleConfirmCustomization}
        />
      )}
    </div>
  );
}
