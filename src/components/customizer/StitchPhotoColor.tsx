type RGB = readonly [number, number, number];
type StripeColors = readonly [coral: RGB, white: RGB];

// Stripe medians measured from the stitch references and Step 4 shirt photos.
const stitchPhotoColors = {
  hand: [[242, 135, 133], [248, 230, 229]],
  standard: [[240, 129, 127], [245, 228, 229]],
  "hand-seam": [[242, 135, 133], [250, 233, 233]],
  "standard-seam": [[237, 125, 123], [244, 231, 231]],
} satisfies Record<string, StripeColors>;

export type StitchPhoto = keyof typeof stitchPhotoColors;

function stepFourColors(fit: string, halfSleeve: boolean, buyNow: boolean): StripeColors {
  if (fit === "lean" && halfSleeve) {
    return buyNow ? [[244, 148, 145], [255, 235, 235]] : [[232, 141, 138], [251, 224, 224]];
  }
  if (fit === "lean" && !buyNow) return [[230, 129, 126], [253, 224, 223]];
  if (fit === "lean") return [[241, 141, 137], [251, 234, 232]];
  if (fit === "tummy") return [[242, 139, 136], [251, 233, 231]];
  return [[241, halfSleeve ? 139 : 140, 137], [251, halfSleeve ? 235 : 234, 232]];
}

function channelTable(coral: number, white: number, targetCoral: number, targetWhite: number) {
  return Array.from({ length: 256 }, (_, value) => {
    const mapped = value <= coral
      ? value * targetCoral / coral
      : value <= white
        ? targetCoral + (value - coral) * (targetWhite - targetCoral) / (white - coral)
        : targetWhite + (value - white);
    return (Math.min(255, mapped) / 255).toFixed(4);
  }).join(" ");
}

export function stitchPhotoFilter(id: string | undefined, photo: StitchPhoto) {
  return id ? `url("#${id}-${photo}")` : undefined;
}

export function StitchPhotoColor({ id, fit, halfSleeve, buyNow }: {
  id: string;
  fit: string;
  halfSleeve: boolean;
  buyNow: boolean;
}) {
  const [targetCoral, targetWhite] = stepFourColors(fit, halfSleeve, buyNow);
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0">
      {(Object.entries(stitchPhotoColors) as [StitchPhoto, StripeColors][]).map(([photo, [coral, white]]) => {
        const table = (channel: number) => channelTable(coral[channel], white[channel], targetCoral[channel], targetWhite[channel]);
        return (
          <filter key={photo} id={`${id}-${photo}`} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="table" tableValues={table(0)} />
              <feFuncG type="table" tableValues={table(1)} />
              <feFuncB type="table" tableValues={table(2)} />
            </feComponentTransfer>
          </filter>
        );
      })}
    </svg>
  );
}
