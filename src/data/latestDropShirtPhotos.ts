// Full-shirt assets for the homepage Latest Drop in the live and built-in catalogs.
const latestDropShirtPhotoSlugs = new Set([
  "d-116-pastel-lavender-mist-bespoke-shirt",
  "d-120-imperial-royal-plum-bespoke-shirt",
  "d-121-desert-khaki-bespoke-twill-shirt",
  "d-122-warm-apricot-sienna-bespoke-shirt",
  "d-125-frost-ice-lilac-bespoke-shirt",
  "d-124-mineral-sage-slate-bespoke-shirt",
  "d-123-glacial-ice-blue-bespoke-shirt",
  "lsp-378-13-arctic-frost-ice-blue-bespoke-shirt",
  "lsp-029-37-deep-ink-indigo-bespoke-shirt",
  "lsp-014-09-shadow-abyss-navy-bespoke-shirt",
  "lsp-014-07-lilac-whisper-bespoke-shirt",
  "crisp-executive-white-twill-shirt",
  "royal-steel-blue-sovereign-shirt",
  "sky-blue-royal-twill-dress-shirt",
  "pure-white-pinpoint-oxford-shirt",
  "lsp495-01-pure-white-bespoke-twill-shirt",
  "lsp014-13-deep-petrol-navy-bespoke-shirt",
  "b96004-pure-white-micro-dobby-bespoke-shirt",
  "lsp-s01-01-signature-royal-oxford-white-shirt",
  "l5-23-02-r-sandstone-oatmeal-bespoke-shirt",
  "lsp-378-02-midnight-obsidian-black-bespoke-shirt",
  "lsp-014-08-royal-midnight-navy-bespoke-shirt",
  "lsp-014-18-classic-steel-navy-bespoke-shirt",
  "lsp-23-07-pastel-blush-pink-bespoke-shirt",
  "lsp-016-2-pristine-white-giza-poplin-shirt",
  "lsp-014-02-carbon-onyx-black-bespoke-shirt",
  "lsp-378-32-blossom-blush-bespoke-shirt",
  "lsp-014-14-deep-wine-burgundy-bespoke-shirt",
  "beige-textured-linen-cotton-shirt",
  "dark-chocolate-brown-satin-twill-shirt",
  "imperial-charcoal-executive-twill-shirt",
  "pure-white-executive-pinpoint-oxford-shirt",
]);

export function getLatestDropShirtPhoto(slug: string | undefined) {
  const productSlug = slug?.replace(/^suitoholic-/, "");
  if (!productSlug || !latestDropShirtPhotoSlugs.has(productSlug)) return undefined;
  return `/customizer/latest-drop/${productSlug}.webp`;
}
