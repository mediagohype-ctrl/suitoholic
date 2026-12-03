// "SHOP BY CATEGORY" carousel (4 columns visible on desktop, scrollable track).
export interface ShopByCategoryItem {
  id?: number;
  slug?: string;
  title: string;
  image: string;
  href: string;
  price?: string;
}

export const shopByCategory = {
  heading: "OUR FAVOURITE",
  items: [
    {
      slug: "burgundy-bespoke-cotton-shirt",
      title: "BURGUNDY BESPOKE COTTON",
      image: "/products/burgundy-bespoke-cotton-studio.webp",
      href: "/product/burgundy-bespoke-cotton-shirt",
    },
    {
      slug: "royal-blue-classic-bengal-stripe-twill-shirt",
      title: "ROYAL STEEL BLUE STRIPE",
      image: "/products/royal-blue-bengal-model-studio-v2.webp",
      href: "/product/royal-blue-classic-bengal-stripe-twill-shirt",
    },
    {
      slug: "beige-textured-linen-cotton-shirt",
      title: "SAND BEIGE LINEN",
      image: "/products/beige-textured-linen-cotton-shirt-model.webp",
      href: "/product/beige-textured-linen-cotton-shirt",
    },
    {
      slug: "burgundy-bespoke-cotton-shirt",
      title: "BURGUNDY ? ROLL-UP SLEEVES",
      image: "/products/burgundy-bespoke-cotton-roll-up.webp",
      href: "/product/burgundy-bespoke-cotton-shirt",
    },
    {
      slug: "coral-red-bold-bengal-stripe-twill-shirt",
      title: "CORAL RED BENGAL STRIPE",
      image: "/products/coral-bengal-stripe-on-model.webp",
      href: "/product/coral-red-bold-bengal-stripe-twill-shirt",
    },
    {
      slug: "crisp-executive-white-twill-shirt",
      title: "CRISP EXECUTIVE WHITE",
      image: "/products/crisp-executive-white-twill-shirt-model.webp",
      href: "/product/crisp-executive-white-twill-shirt",
    },
    {
      slug: "burgundy-bespoke-cotton-shirt",
      title: "BURGUNDY ? MANDARIN COLLAR",
      image: "/products/burgundy-bespoke-cotton-mandarin.webp",
      href: "/product/burgundy-bespoke-cotton-shirt",
    },
    {
      slug: "suitoholic-pastel-pink-striped-jacquard-shirt",
      title: "PASTEL PINK JACQUARD",
      image: "/products/pastel-pink-jacquard-model-garden.webp",
      href: "/product/suitoholic-pastel-pink-striped-jacquard-shirt",
    },
    {
      slug: "suitoholic-forest-green-bengal-striped-twill-shirt",
      title: "FOREST GREEN BENGAL STRIPE",
      image: "/products/forest-green-bengal-model-armchair.webp",
      href: "/product/suitoholic-forest-green-bengal-striped-twill-shirt",
    },
    {
      slug: "burgundy-bespoke-cotton-shirt",
      title: "BURGUNDY ? STYLED WITH A TIE",
      image: "/products/burgundy-bespoke-cotton-tie.webp",
      href: "/product/burgundy-bespoke-cotton-shirt",
    },
    {
      slug: "suitoholic-ice-blue-bengal-striped-twill-shirt",
      title: "ICE BLUE BENGAL STRIPE",
      image: "/products/ice-blue-bengal-model-short-sleeve.webp",
      href: "/product/suitoholic-ice-blue-bengal-striped-twill-shirt",
    },
  ],
};
