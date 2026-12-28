import Image from "next/image";
import Link from "next/link";

const links = [
  { label: "Start your custom fit", href: "/custom-shirt", position: "left-[10.2%] top-[58.4%] h-[8.8%] w-[34.9%] rounded-full" },
  { label: "Shop Plain Formal Shirts", href: "/shop?category=plain-formal-shirts", position: "left-[3.1%] top-[75.4%] h-[19.4%] w-[23.4%] rounded-[1.6vw]" },
  { label: "Shop Striped Shirts", href: "/shop?category=stripe-cotton-shirts", position: "left-[27.3%] top-[75.4%] h-[19.4%] w-[22.7%] rounded-[1.6vw]" },
  { label: "Shop Linen Shirts", href: "/shop?category=executive-linen-shirts", position: "left-[50.5%] top-[75.4%] h-[19.4%] w-[22.5%] rounded-[1.6vw]" },
  { label: "Shop Hand-Stitched Shirts", href: "/shop?category=handcrafted-shirts", position: "left-[73.5%] top-[75.4%] h-[19.4%] w-[23.7%] rounded-[1.6vw]" },
];

export default function MadeToMeasureBanner() {
  return (
    <section id="fabrics" aria-label="Made-to-Measure" className="w-full scroll-mt-28 bg-store-canvas">
      <div className="relative w-full">
        <Image
          src="/banners/custom-fit-seven-steps-full-width.webp"
          alt="Made-to-Measure. Your Body, Your Fit in Just Seven Simple Steps. Measure, Select, Customize, Perfect Fit."
          width={1671}
          height={941}
          className="block h-auto w-full"
          unoptimized
        />
        {links.map(({ label, href, position }) => (
          <Link
            key={href}
            href={href}
            aria-label={label}
            className={`absolute hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#850d32] ${position}`}
          />
        ))}
      </div>
    </section>
  );
}
