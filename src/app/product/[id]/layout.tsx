import type { Metadata } from "next";
import { getSiteBundle } from "@/lib/site-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const { products } = await getSiteBundle();
    const product = products.find(
      (p) => p.slug === id || String(p.id) === String(id)
    );

    if (!product) {
      return {
        title: "Bespoke Shirt",
      };
    }

    const title = product.name;
    const description =
      product.subtitle ||
      product.description ||
      `Shop ${product.name} — custom tailored to your exact measurements at Suitoholic™.`;
    const image = product.image || "/banners/shop-tailored-shirts-tea.png";

    return {
      title,
      description,
      openGraph: {
        title: `${title} | Suitoholic™`,
        description,
        images: [{ url: image, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Suitoholic™`,
        description,
        images: [image],
      },
    };
  } catch {
    return {
      title: "Bespoke Shirt",
    };
  }
}

export default function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
