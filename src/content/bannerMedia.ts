export type BannerOverride = { label?: string; src?: string };

export const bannerContentKey = (id: string) => `banner-${id}`;

export function validBannerSource(source: string) {
  if (/[\\\s]/.test(source)) return false;
  if (source.startsWith("/") && !source.startsWith("//")) return true;
  try {
    return ["http:", "https:"].includes(new URL(source).protocol);
  } catch {
    return false;
  }
}

export function readBannerOverride(value: unknown): BannerOverride {
  if (!value || typeof value !== "object") return {};
  const { label, src } = value as BannerOverride;
  return {
    label: typeof label === "string" ? label.trim() : undefined,
    src: typeof src === "string" && validBannerSource(src) ? src : undefined,
  };
}
