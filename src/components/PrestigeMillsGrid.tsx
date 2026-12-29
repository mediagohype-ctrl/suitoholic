import Image from "next/image";

const partners = [
  { id: "burgoyne", label: "Burgoyne, Ireland, Estd. 1912", width: 270, height: 191 },
  { id: "luthai", label: "Luthāi, 100% Superfine Snow Cotton, Luthāi Supreme, Premium Fabrics", width: 315, height: 172 },
  { id: "vercelli", label: "Vercelli, Crafted in Italy", width: 235, height: 125 },
  { id: "soktas", label: "Söktaş", width: 190, height: 145 },
];

export default function PrestigeMillsGrid() {
  return (
    <section
      aria-labelledby="textile-partners-heading"
      className="w-full bg-store-canvas bg-[repeating-linear-gradient(90deg,#00000009_0_1px,transparent_1px_100px)] px-5 pt-12 pb-16 sm:px-[4.8%] lg:pt-16 lg:pb-28"
    >
      <div className="mx-auto max-w-[1680px]">
        <h2
          id="textile-partners-heading"
          className="text-center font-serif-luxury text-3xl font-bold uppercase leading-tight tracking-[0.035em] text-black sm:text-4xl lg:text-[clamp(2.5rem,3vw,3.5rem)]"
        >
          Our Esteemed Textile Partners
        </h2>
        <ul className="mt-9 grid gap-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-7 lg:mt-20 lg:gap-x-[3.8%] lg:gap-y-10">
          {partners.map(({ id, label, width, height }) => (
            <li
              key={id}
              className="grid min-h-44 place-items-center rounded-[30px] border-2 border-[#fffaf3]/80 bg-[#f7ecdf]/85 px-5 py-6 shadow-[0_2px_3px_#39291f1f] sm:aspect-[7/3] lg:py-8"
            >
              <Image
                src={`/banners/textile-partner-${id}.png`}
                alt={label}
                width={width}
                height={height}
                unoptimized
                className="h-auto max-w-[65%] sm:max-w-[56%]"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
