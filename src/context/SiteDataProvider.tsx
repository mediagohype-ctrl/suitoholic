"use client";

import React, { createContext, useContext, useMemo } from "react";
import { mergeContent } from "@/content/merge";
import { withStitchFinishStep } from "@/content/customizerSteps";
import { bannerContentKey, readBannerOverride } from "@/content/bannerMedia";
import { contentDefaults, type ContentKey, type ContentOf } from "@/content/registry";
import type { Category, CollectionCategory, ProductItem, SiteBundle } from "@/lib/types";

const SiteDataContext = createContext<SiteBundle | null>(null);
export const DETAIL_ONLY_GALLERY_SLUGS = new Set([
  "d-113-midnight-obsidian-satin-twill-shirt",
  "d-114-mocha-taupe-royal-twill-shirt",
  "d-112-deep-wine-satin-twill-shirt",
]);

export function SiteDataProvider({ value, children }: { value: SiteBundle; children: React.ReactNode }) {
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteBundle {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error("useSiteData must be used inside <SiteDataProvider>");
  return ctx;
}

/** Page copy for a section: the built-in defaults with any admin edits merged on top. */
export function useContent<K extends ContentKey>(key: K): ContentOf<K> {
  const { content } = useSiteData();
  const override = content[key];
  return useMemo(() => mergeContent(contentDefaults[key], key === "customizer" ? withStitchFinishStep(override) : override), [key, override]);
}

export function useSettings() {
  return useSiteData().settings;
}

export function useBannerMedia() {
  const { content } = useSiteData();
  return (id: string, fallback: string) => readBannerOverride(content[bannerContentKey(id)]).src || fallback;
}

export interface Catalog {
  products: ProductItem[];
  categories: Category[];
  /** Categories shown as homepage collection carousels, shaped for ModernCollectionSection. */
  homeCollections: CollectionCategory[];
  getProduct: (idOrSlug: string | number) => ProductItem | undefined;
  getCategory: (id: string) => Category | undefined;
}

export function useCatalog(): Catalog {
  const { products: rawProducts, categories } = useSiteData();
  const products = useMemo(() => {
    const seenIds = new Set<string | number>();
    const seenNames = new Set<string>();
    const seenImages = new Set<string>();
    return rawProducts.filter((p) => {
      if (!p) return false;
      const idKey = p.id ?? p.slug;
      const nKey = p.name ? p.name.trim().toLowerCase() : String(p.id);
      const iKey = p.image ? p.image.trim().toLowerCase() : "";
      if ((idKey && seenIds.has(idKey)) || seenNames.has(nKey) || (iKey && seenImages.has(iKey))) return false;
      if (idKey) seenIds.add(idKey);
      seenNames.add(nKey);
      if (iKey) seenImages.add(iKey);
      return true;
    }).map((product) => DETAIL_ONLY_GALLERY_SLUGS.has(product.slug)
      ? { ...product, gallery: [product.image] }
      : product);
  }, [rawProducts]);

  return useMemo(() => {
    const byKey = new Map(categories.map((c) => [c.id, c]));
    return {
      products,
      categories,
      homeCollections: categories
        .filter((c) => c.showOnHome)
        .map((c) => ({
          id: c.id || ("key" in c && typeof c.key === "string" ? c.key : c.id),
          title: c.homeTitle || c.title,
          subtitle: c.description || c.subtitle,
          tag: c.tag,
          bgImage: c.bgImage || c.image,
        })),
      getProduct: (idOrSlug) => {
        const query = String(idOrSlug).toLowerCase();
        return products.find(
          (p) =>
            String(p.id) === String(idOrSlug) ||
            p.slug === idOrSlug ||
            p.slug.toLowerCase() === query ||
            (p.tag && p.tag.toLowerCase() === query) ||
            (query.includes("soft-ivory") && p.slug.includes("soft-ivory")) ||
            (query.includes("0i8sbyx0") && p.slug.includes("soft-ivory"))
        );
      },
      getCategory: (id) => byKey.get(id),
    };
  }, [products, categories]);
}
