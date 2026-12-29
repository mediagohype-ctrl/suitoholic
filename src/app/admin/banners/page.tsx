"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, PageHeader } from "@/components/admin/ui";
import { HERO_FABRIC_ITEMS } from "@/components/FabricHeroShowcaseBanner";
import { useCatalog, useContent, useSiteData } from "@/context/SiteDataProvider";
import { shopCategoryHref, shopCollections } from "@/data/shopCollections";

import { ImageField } from "@/components/admin/media";
import { TextField } from "@/components/admin/fields";
import { useToast } from "@/components/admin/feedback";
import { useAdminApi } from "@/lib/admin/api";
import { bannerContentKey, readBannerOverride, validBannerSource, type BannerOverride } from "@/content/bannerMedia";

type Banner = { id: string; label: string; href?: string } & (
  | { image: string }
  | { video: string; poster?: string }
);

export default function AdminBannersPage() {
  const { content } = useSiteData();
  const [saved, setSaved] = useState<Record<string, BannerOverride>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const { splitBanners } = useContent("homePage");
  const { video: homeVideo } = useContent("homeHero");
  const { video: atelierVideo } = useContent("atelierBanner");
  const { categories } = useCatalog();
  const stockHomeVideo = "/video/suitoholic-hero-v1.mp4";
  const usesStockVideo = !homeVideo || ["/video/Suitoholic%20Approved.mp4", "/video/Suitoholic Approved.mp4", "/video/Suitoholic_Approved.mp4", stockHomeVideo].includes(homeVideo);
  const atelier: Banner = { id: "atelier-editorial", label: "Atelier Editorial", video: atelierVideo || "/video/create_a_second_premium_shirt_video.mp4" };

  const pages: { name: string; href: string; banners: Banner[] }[] = [
    {
      name: "Home", href: "/", banners: [
        { id: "home-hero", label: "Main Hero", video: usesStockVideo ? stockHomeVideo : homeVideo, poster: usesStockVideo ? "/banners/suitoholic-hero-poster-v1.webp" : undefined },
        ...splitBanners.map((banner, index) => ({ id: `home-feature-${index}`, label: banner.titleLines.join(" "), image: banner.image })),
        atelier,
      ],
    },
    {
      name: "Shop", href: "/shop", banners: [
        { id: "shop-all", label: "Shop All", image: "/banners/shop-tailored-shirts-tea.png" },
        ...shopCollections.map(({ title, id, heroImage }) => ({ id: `shop-${id}`, label: title, href: shopCategoryHref(id), image: heroImage })),
        ...categories.filter(({ id }) => id !== "all" && !shopCollections.some((collection) => collection.id === id))
          .map(({ title, id, bgImage, image }) => ({
            id: `shop-${id}`,
            label: title,
            href: shopCategoryHref(id),
            image: shopCollections.find((collection) => (id === "formal_stripes" && collection.id === "stripe-cotton-shirts") || (id === "linen_collection" && collection.id === "executive-linen-shirts"))?.heroImage || bgImage || image || "/banners/shop_hero_banner_hd.jpg",
          })),
      ],
    },
    {
      name: "Custom Fit", href: "/custom-shirt", banners: [
        { id: "custom-fit-hero", label: "Main Hero", image: "/banners/custom_fit_atelier_hero.jpg" },
        { id: "custom-fit-freedom", label: "Freedom Collection", image: "/banners/shop_hero_banner_hd.jpg" },
        { id: "custom-fit-fabrics", label: "Exceptional Fabrics", image: "/banners/banner_exceptional_fabrics.jpg" },
        { id: "custom-fit-bespoke-experience", label: "Bespoke Experience", image: "/banners/banner_bespoke_experience.jpg" },
        { id: "custom-fit-elite-service", label: "Elite Service", image: "/banners/banner_elite_service.jpg" },
        atelier,
      ],
    },
    {
      name: "Fabrics", href: "/fabrics", banners: [
        { id: "fabrics-hero-finest", label: "World’s Finest Fabrics", image: "/banners/fabrics-finest-original.png" },
        ...HERO_FABRIC_ITEMS.map(({ id, title, image }) => ({ id: `fabrics-${id}`, label: title, image })),
      ],
    },
    {
      name: "About Us", href: "/about", banners: [
        { id: "about-hero", label: "Tailoring with Care and Precision", image: "/banners/tailoring-with-care-and-precision.png" },
        { id: "about-commitment", label: "Our Commitment", image: "/about_commitment_light_banner.jpg" },
      ],
    },
    { name: "Contact", href: "/contact", banners: [{ id: "contact-hero", label: "Main Hero", image: "/banners/contact-workshop-original.png" }] },
    { name: "Account", href: "/account", banners: [{ id: "account-sign-in", label: "Sign-in Banner", image: "/banners/outfit_hero_suit_light.jpg" }] },
  ];

  return (
    <>
      <PageHeader title="Banners" description="Edit storefront banner names and replace images or videos by page." />
      <div className="space-y-8">
        {pages.map(({ name, href, banners }) => (
          <section key={href} aria-label={name}>
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">{name}</h2>
              <Link href={href} className="text-sm font-medium underline underline-offset-4">View page</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {banners.map((banner) => {
                const cardId = `${href}:${banner.id}`;
                const override = saved[banner.id] ?? readBannerOverride(content[bannerContentKey(banner.id)]);
                const label = override.label || banner.label;
                const isVideo = "video" in banner;
                const defaultSource = isVideo ? banner.video : banner.image;
                const source = override.src || defaultSource;
                return (
                  <div key={cardId} className="overflow-hidden rounded-xl border border-black/10">
                    <figure>
                      <div className="aspect-[2/1] bg-black/5">
                        {isVideo ? (
                          <video aria-label={label} src={source} poster={source === defaultSource ? banner.poster : undefined} controls preload="none" playsInline className="size-full object-contain" />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={source} alt="" loading="lazy" className="size-full object-contain" />
                        )}
                      </div>
                      <figcaption className="flex items-center justify-between gap-3 px-4 py-3 text-sm font-semibold">
                        {banner.href ? <Link href={banner.href} className="underline underline-offset-4">{label}</Link> : label}
                        <Button size="sm" disabled={editing !== null} onClick={() => setEditing(cardId)} aria-label={`Edit ${label}`}>Edit</Button>
                      </figcaption>
                    </figure>
                    {editing === cardId && (
                      <BannerEditor
                        banner={banner}
                        label={label}
                        source={source}
                        onCancel={() => setEditing(null)}
                        onSave={(data) => {
                          setSaved((current) => ({ ...current, [banner.id]: data }));
                          setEditing(null);
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function BannerEditor({ banner, label, source, onCancel, onSave }: {
  banner: Banner;
  label: string;
  source: string;
  onCancel: () => void;
  onSave: (data: BannerOverride) => void;
}) {
  const request = useAdminApi();
  const toast = useToast();
  const [name, setName] = useState(label);
  const [media, setMedia] = useState(source);
  const [saving, setSaving] = useState(false);
  const isVideo = "video" in banner;
  const defaultSource = isVideo ? banner.video : banner.image;
  const mediaUrl = media.trim();
  const validMedia = mediaUrl === defaultSource || validBannerSource(mediaUrl);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !name.trim() || !validMedia) return;
    setSaving(true);
    const data = {
      label: name.trim() === banner.label ? undefined : name.trim(),
      src: mediaUrl === defaultSource ? undefined : mediaUrl,
    };
    try {
      await request(`/content/${bannerContentKey(banner.id)}`, { method: "PUT", body: { data } });
      toast.success("Banner saved");
      onSave(data);
    } catch (error) {
      toast.error(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 border-t border-black/10 p-4">
      {banner.id === "atelier-editorial" && <p className="text-sm">This video is shared across storefront pages.</p>}
      <fieldset disabled={saving} className="space-y-4">
        <TextField label="Banner name" hint="Shown in the admin panel." value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
        <ImageField
          label={isVideo ? "Banner video" : "Banner image"}
          kind={isVideo ? "video" : "image"}
          value={media}
          onChange={setMedia}
          error={media && !validMedia ? "Enter a site path or an HTTP(S) media URL." : undefined}
        />
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={saving} disabled={!name.trim() || !validMedia}>Save banner</Button>
        <Button type="button" variant="ghost" disabled={saving} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
