import Image from "next/image";
import { Diamond, Layers3, Scissors } from "lucide-react";
import { getStitchDetailPhoto, STITCH_LABEL, type StitchFinish } from "@/lib/stitch";
import { stitchPhotoFilter } from "./StitchPhotoColor";

const finishes = ["hand", "standard"] as const;
export const BURGUNDY_STITCH_PHOTOS: Record<StitchFinish, string> = {
  hand: "/customizer/stitch/burgundy-hand.webp",
  standard: "/customizer/stitch/burgundy-standard.webp",
};
const benefits = [
  { icon: Scissors, title: "Signature Hand-Stitch", detail: "Refined, tonal dot detailing" },
  { icon: Diamond, title: "Premium Look", detail: "Adds a bespoke, handcrafted touch" },
  { icon: Layers3, title: "Across Key Areas", detail: "Collar, cuff, placket & shoulder" },
];

export function StitchPreview({ finish, showFabricReference, colorFilterId, photos }: {
  finish: StitchFinish;
  showFabricReference: boolean;
  colorFilterId?: string;
  photos?: Record<StitchFinish, string>;
}) {
  return (
    <figure className="w-full max-w-[560px] lg:max-w-[clamp(300px,calc((100dvh-245px)*723/640),560px)]">
      <div className="relative isolate aspect-[723/640] overflow-hidden rounded-2xl border border-white">
        {finishes.map((option) => (
          <Image
            key={option}
            src={photos?.[option] ?? getStitchDetailPhoto(option)}
            alt={finish === option ? `${STITCH_LABEL[option]} details on the collar, cuff, placket and shoulder` : ""}
            aria-hidden={finish !== option}
            fill
            sizes="(max-width: 640px) 95vw, 560px"
            className={`object-cover mix-blend-plus-lighter transition-opacity duration-300 motion-reduce:transition-none ${finish === option ? "opacity-100" : "opacity-0"}`}
            loading="eager"
            unoptimized
            style={{ filter: stitchPhotoFilter(colorFilterId, option) }}
          />
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 rounded-xl bg-[#24201e] px-4 py-2 text-[10px] font-bold uppercase tracking-wide text-white sm:rounded-full">
        <span>{STITCH_LABEL[finish]} Detail View</span>
        <span className="text-[#f0bc87]">Collar · Cuff · Placket · Shoulder</span>
      </figcaption>
      {showFabricReference && <p className="mt-1.5 text-center text-xs text-[#725542]">Stitch detail shown on Coral Red Bengal Stripe.</p>}
    </figure>
  );
}

export function StitchOptions({ finish, options, onChange, price, colorFilterId, photos }: {
  finish: StitchFinish;
  options: readonly StitchFinish[];
  onChange: (finish: StitchFinish) => void;
  price: string;
  colorFilterId?: string;
  photos?: Record<StitchFinish, string>;
}) {
  return (
    <div className="space-y-2 py-1.5">
      {options.includes("hand") && <div className="grid grid-cols-3 divide-x divide-[#e3cdbb] border-y border-[#e3cdbb] py-2 text-center">
        {benefits.map(({ icon: Icon, title, detail }) => (
          <div key={title} className="px-1.5 sm:px-3">
            <Icon aria-hidden="true" className="mx-auto mb-1 text-[#a66032]" size={21} />
            <p className="text-[11px] font-bold leading-tight sm:text-sm">{title}</p>
            <p className="mt-1 font-serif-luxury text-[11px] italic leading-tight sm:text-sm">{detail}</p>
          </div>
        ))}
      </div>}
      <fieldset className="space-y-2">
        <legend className="sr-only">Choose a stitch finish</legend>
        {finishes.filter((option) => options.includes(option)).map((option) => (
          <label key={option} className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2 sm:gap-3 sm:px-4 ${finish === option ? "border-[#b87851] bg-[#fff8ef]" : "border-[#e9d8c7] bg-[#fffaf4]/50"}`}>
            <input
              type="radio"
              name="bespoke-stitch-finish"
              value={option}
              checked={finish === option}
              onChange={() => onChange(option)}
              className="size-5 shrink-0 accent-[#8f2630]"
            />
            <span className="flex-1">
              <span className={`block text-sm font-extrabold leading-tight sm:text-base ${finish === option ? "text-[#751322]" : "text-[#24150e]"}`}>
                {option === "hand" ? "Convert to Hand-Stitch Shirt" : "Keep Standard Stitch"}
              </span>
              <span className="mt-0.5 block font-serif-luxury text-xs sm:text-sm">
                {option === "hand" ? "Upgrade to our signature hand-stitch finish." : "Continue with a regular machine stitch finish."}
              </span>
            </span>
            {option === "hand" && <span className="shrink-0 border-l border-[#d4aa91] pl-2 text-sm font-extrabold text-[#751322] sm:pl-3 sm:text-lg">+{price}</span>}
          </label>
        ))}
      </fieldset>
      <div className="grid grid-cols-[3fr_2fr] items-center gap-2 rounded-2xl border border-[#e9d8c7] p-2 sm:gap-3">
        <div className="relative isolate aspect-[1.85] overflow-hidden rounded-lg lg:aspect-auto lg:h-[clamp(76px,calc(100dvh-580px),108px)]">
          {finishes.map((option) => (
            <Image
              key={option}
              src={photos?.[option] ?? `/customizer/stitch/${option}-seam-refined.webp`}
              alt={finish !== option ? "" : option === "hand" ? "Close-up of spaced hand-stitch dots" : "Close-up of fine machine stitch dashes"}
              aria-hidden={finish !== option}
              fill
              sizes="(max-width: 640px) 55vw, 280px"
              loading="eager"
              className={`object-cover mix-blend-plus-lighter transition-opacity duration-300 motion-reduce:transition-none ${finish === option ? "opacity-100" : "opacity-0"}`}
              style={{ filter: stitchPhotoFilter(colorFilterId, `${option}-seam`) }}
              unoptimized
            />
          ))}
        </div>
        <div className="border-l border-[#d4aa91] pl-2 sm:pl-3">
          <p className="text-xs font-extrabold sm:text-sm">{STITCH_LABEL[finish]} Close-up</p>
          <p className="font-serif-luxury text-[11px] sm:text-xs">
            {finish === "hand" ? `Spaced ${photos ? "tonal" : "coral"} pick-stitch dots.` : "Closely spaced machine stitches."}
          </p>
        </div>
      </div>
    </div>
  );
}
