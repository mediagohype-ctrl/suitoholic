import Image from "next/image";

const FABRIC_HOUSES = [
  {
    name: "BURGOYNE",
    tagline: "THE ORIGINAL LINEN",
    description:
      "Irish linen heritage since 1912, known for refined natural linen and timeless character.",
    italicDesc: false,
  },
  {
    name: "LUTHAI",
    tagline: "MASTERY IN FINE COTTON",
    description:
      "Specialists in superfine cotton, premium yarns and finely developed shirting fabrics.",
    italicDesc: false,
  },
  {
    name: "VERCELLI",
    tagline: "ITALIAN TEXTILE DESIGNING",
    description: "and premium cotton shirtings.",
    italicDesc: true,
  },
  {
    name: "SOKTAS",
    tagline: "LUXURY AT EVERY LEVEL",
    description:
      "A specialist in premium cotton and cotton-blend shirting, shaped by generations of textile expertise.",
    italicDesc: false,
  },
] as const;

export default function WorldsFinestFabricsIntro() {
  return (
    <section
      aria-label="World's Finest Fabrics Atelier Preface"
      className="relative w-full bg-store-canvas text-[#1C1B19] py-9 sm:py-11 px-4 sm:px-8 lg:px-[4%] overflow-hidden"
    >
      <div className="max-w-[1680px] mx-auto">
        {/* Headline + Gold Diamond Divider */}
        <div className="text-center">
          <h2 className="font-serif-luxury text-3xl sm:text-5xl lg:text-[clamp(3rem,4.1vw,4.5rem)] font-bold text-[#111111] tracking-[0.035em] uppercase leading-tight">
            WORLD&apos;S FINEST FABRICS
          </h2>
          <div className="mt-4 flex items-center justify-center gap-2 max-w-md mx-auto">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B68D4C]" />
            <span className="w-2 h-2 rotate-45 bg-[#B68D4C]" />
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B68D4C]" />
          </div>
        </div>

        {/* Subtitle */}
        <p className="mt-5 max-w-[66rem] mx-auto text-center font-serif text-base sm:text-xl lg:text-2xl leading-snug">
          We carry a hand-picked selection of the finest cloth like Linen, Cotton, Supima Cotton, and their blends as well. This come from some of the world&apos;s most renowned fabric houses.
        </p>

        {/* Mill Names Row */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm sm:gap-x-8 sm:text-xl lg:text-3xl font-serif-luxury font-bold tracking-wide text-[#111111]">
          <span>BURGOYNE</span>
          <span className="text-[#B68D4C] font-normal">|</span>
          <span>LUTHAI</span>
          <span className="text-[#B68D4C] font-normal">|</span>
          <span>VERCELLI</span>
          <span className="text-[#B68D4C] font-normal">|</span>
          <span>SOKTAS</span>
        </div>

        {/* 4 Mill Cards */}
        <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FABRIC_HOUSES.map((house) => (
            <div
              key={house.name}
              className="min-h-[300px] rounded-[24px] border border-[#cdbfaf] bg-[#fff8ef]/40 px-5 py-5 text-center flex flex-col items-center xl:min-h-[360px] xl:px-8"
            >
              <div className="flex h-28 flex-col items-center justify-center gap-1">
                {house.name !== "LUTHAI" && (
                  <Image
                    src={`/banners/fabric-mill-${house.name.toLowerCase()}.png`}
                    alt=""
                    width={96}
                    height={76}
                    className={house.name === "VERCELLI" ? "h-auto w-11" : "h-auto w-20"}
                  />
                )}
                <h3 className={`text-2xl font-bold tracking-[0.12em] xl:text-3xl ${house.name === "VERCELLI" ? "font-sans" : "font-serif-luxury"} ${house.name === "SOKTAS" ? "text-[#2a164e]" : ""}`}>
                  {house.name}
                </h3>
              </div>

              <div className="mt-3 mb-4 flex items-center justify-center gap-1.5 w-36">
                <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B68D4C]" />
                <span className="w-1.5 h-1.5 rotate-45 bg-[#B68D4C]" />
                <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B68D4C]" />
              </div>

              <p className="mb-4 font-serif-luxury text-sm font-bold uppercase tracking-[0.12em] xl:text-lg">
                {house.tagline}
              </p>

              <p
                className={`font-serif text-base leading-snug xl:text-xl ${
                  house.italicDesc ? "italic xl:text-2xl" : ""
                }`}
              >
                {house.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom Gold Atelier Illustration */}
        <div className="mt-5 flex items-center justify-center gap-6">
          <span className="h-[1px] w-24 sm:w-44 bg-gradient-to-r from-transparent to-[#B68D4C]/70" />
          <svg
            viewBox="0 0 180 84"
            className="w-28 sm:w-40 h-auto text-[#8A6530]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <ellipse cx="32" cy="38" rx="13" ry="20" />
            <ellipse cx="32" cy="38" rx="5" ry="8" />
            <line x1="32" y1="18" x2="116" y2="18" />
            <line x1="32" y1="58" x2="116" y2="58" />
            <path d="M 116 18 A 13 20 0 0 1 116 58" />
            <path d="M 38 58 C 55 69, 102 75, 142 66 L 152 54 C 122 58, 85 52, 54 44" />
            <ellipse cx="72" cy="48" rx="7" ry="2.5" />
            <ellipse cx="72" cy="60" rx="7" ry="2.5" />
            <line x1="66" y1="48" x2="66" y2="60" />
            <line x1="78" y1="48" x2="78" y2="60" />
            <path d="M 106 65 L 86 37 Q 82 30 89 28 Q 95 28 95 34" />
          </svg>
          <span className="h-[1px] w-24 sm:w-44 bg-gradient-to-l from-transparent to-[#B68D4C]/70" />
        </div>
      </div>
    </section>
  );
}
