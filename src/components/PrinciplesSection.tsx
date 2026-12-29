import Image from "next/image";

const principles = [
  {
    number: "01",
    title: "Measured Personally",
    description: "Up to 30 individual anatomical measurements help us understand posture, movement, and the details that make a garment feel natural.",
  },
  {
    number: "02",
    title: "Crafted By Experience",
    description: "Our tailoring team brings 18–32 years of experience across cutting, fitting, finishing, and garment repair.",
  },
  {
    number: "03",
    title: "Natural Materials",
    description: "We focus on 100% natural fabrics, with organic and fair-trade materials wherever possible.",
  },
];

export default function PrinciplesSection() {
  return (
    <section
      aria-labelledby="about-principles-heading"
      className="w-full overflow-hidden bg-store-canvas text-[#20150e]"
    >
      <div className="mx-auto grid max-w-[1920px] items-center lg:grid-cols-[1.04fr_1fr]">
        <div className="px-5 py-10 sm:px-8 sm:py-12 lg:pr-6 lg:pl-[clamp(3rem,5.8vw,7rem)] xl:py-16">
          <div aria-hidden="true" className="mb-6 h-0.5 w-20 bg-[#956a27]" />
          <h2 id="about-principles-heading" className="font-serif-luxury text-3xl font-bold uppercase leading-tight sm:text-4xl xl:text-5xl">
            Principles That Guide <em className="font-normal">Every Garment</em>
          </h2>
          <ol className="mt-5 divide-y divide-[#c4ab8a] sm:mt-8">
            {principles.map(({ number, title, description }) => (
              <li key={number} className="grid grid-cols-[auto_1fr] items-start gap-4 py-5 sm:gap-7 sm:py-8">
                <span aria-hidden="true" className="border-r border-[#bb935e] pr-4 font-serif-luxury text-3xl font-bold italic leading-tight text-[#805315] sm:pr-7 sm:text-4xl">
                  {number}
                </span>
                <div>
                  <h3 className="font-serif-luxury text-xl font-bold leading-tight sm:text-2xl xl:text-3xl">{title}</h3>
                  <p className="mt-2 max-w-[65ch] text-base leading-relaxed xl:text-lg">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative aspect-[940/1080] w-full overflow-hidden lg:[mask-image:linear-gradient(to_right,transparent,black_5%)]">
          <Image
            src="/banners/about-principles-tailor.png"
            alt="A Suitoholic tailor marking dark fabric with chalk at his workbench."
            width={1920}
            height={1080}
            unoptimized
            className="absolute top-0 right-0 h-auto w-[204.2553%] max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
