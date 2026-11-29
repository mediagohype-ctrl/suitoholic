import { EXECUTIVE_STRIPED_CARD_IMAGES } from "./homeCardImages";

const builtInStripedSlugs = new Set([
  "navy-blue-fine-pinstripe-formal-shirt",
  "sage-mint-sartorial-stripe-shirt",
]);

export function getExecutiveStripedShirtPhoto(slug: string | undefined) {
  const productSlug = slug?.replace(/^suitoholic-/, "");
  if (!productSlug || productSlug === "coral-red-bold-bengal-stripe-twill-shirt") return undefined;

  const prefixedSlug = `suitoholic-${productSlug}`;
  const photoSlug = Object.hasOwn(EXECUTIVE_STRIPED_CARD_IMAGES, prefixedSlug)
    ? prefixedSlug
    : productSlug;

  if (Object.hasOwn(EXECUTIVE_STRIPED_CARD_IMAGES, photoSlug) || builtInStripedSlugs.has(photoSlug)) {
    return `/customizer/executive-striped/${photoSlug}.webp`;
  }
}
