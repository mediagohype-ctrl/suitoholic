"use client";

import { useIsClient } from "@/lib/useIsClient";
import { readBrowserJson } from "@/lib/browser-storage";
import React, { useState, useEffect, useRef } from "react";
import Link from"next/link";
import SignOutButton from "@/components/SignOutButton";
import Image from"next/image";
import { usePathname } from"next/navigation";
import { ArrowRight, Search, User, ShoppingBag, Menu, X, ChevronDown, Heart, Package, MapPin, LogOut, LogIn } from"lucide-react";
import { useContent } from"@/context/SiteDataProvider";
import { useCart } from"@/context/CartProvider";
import { useWishlist } from"@/context/WishlistProvider";
import CartDrawer from"@/components/CartDrawer";
import SearchModal from"@/components/SearchModal";
import DeliveryLocationDialog, { DELIVERY_LOCATION_KEY, lookupPinPlace, type DeliveryLocation } from "@/components/DeliveryLocationDialog";
import type { SavedAddress } from "@/app/saved-addresses/page";
import ShopCollectionsOverview from "@/components/ShopCollectionsOverview";
import { shopCategoryHref, shopCollections } from "@/data/shopCollections";
import { ACCOUNT_LINK_GROUPS } from "@/data/accountLinks";

interface HeaderProps {
  /** Legacy tab id ("shop","custom-fit","fabrics","about") forcing the highlighted link. */
  activeTab?: string;
  /** Overrides the live bag count (normally read from the bag). */
  cartCount?: number;
  /** Force solid opaque background (essential when pages have dark hero banners) */
  forceSolid?: boolean;
  /** Theme for navbar links/icons: "dark" (default) or "white" */
  navTheme?: "dark" | "black" | "white";
}

const TAB_PATHS: Record<string, string> = {
  shop:"/shop","custom-fit":"/custom-shirt",
  fabrics:"/fabrics",
  about:"/about",
  contact:"/contact",
};

const emptySubscribe = () => () => {};

export default function Header({ activeTab, cartCount, navTheme = "dark" }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocation>();
  const [resolvedLocation, setResolvedLocation] = useState<DeliveryLocation>();
  const [visible, setVisible] = useState(true);
  const isClient = useIsClient();
  const pathname = usePathname();
  const c = useContent("header");
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const bagCount = isClient ? (cartCount ?? itemCount) : (cartCount ?? 0);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; isLoggedIn: boolean } | null>(null);
  const savedAddresses = currentUser
    ? readBrowserJson<SavedAddress[]>("suitoholic_saved_addresses")
    : null;
  const deliveryAddress = Array.isArray(savedAddresses)
    ? savedAddresses.find((address) => address?.isDefault) ?? savedAddresses[0]
    : undefined;
  const location = selectedLocation ?? (isClient ? readBrowserJson<DeliveryLocation>(DELIVERY_LOCATION_KEY) : null) ?? deliveryAddress;
  const locationPin = location?.pincode;
  const locationCity = location?.city?.trim() || (resolvedLocation?.pincode === locationPin ? resolvedLocation?.city : undefined);
  const deliveryLocation = [locationCity, locationPin].filter(Boolean).join(" ");

  useEffect(() => {
    if (!locationPin || locationCity) return;
    const request = new AbortController();
    void lookupPinPlace(locationPin, request.signal).then((city) => {
      if (city && !request.signal.aborted) setResolvedLocation({ city, pincode: locationPin });
    });
    return () => request.abort();
  }, [locationPin, locationCity]);
  const [isShopMenuOpen, setIsShopMenuOpen] = useState(false);
  const [previousPathname, setPreviousPathname] = useState(pathname);
  const shopDisclosureRef = useRef<HTMLButtonElement>(null);
  const shopMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setIsShopMenuOpen(false);
  }

  const closeShopMenu = () => {
    if (shopMenuTimeoutRef.current) clearTimeout(shopMenuTimeoutRef.current);
    setIsShopMenuOpen(false);
  };

  const handleMenuEnter = () => {
    if (shopMenuTimeoutRef.current) clearTimeout(shopMenuTimeoutRef.current);
    setIsShopMenuOpen(true);
  };

  const handleMenuLeave = () => {
    if (shopMenuTimeoutRef.current) clearTimeout(shopMenuTimeoutRef.current);
    shopMenuTimeoutRef.current = setTimeout(() => {
      setIsShopMenuOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (shopMenuTimeoutRef.current) clearTimeout(shopMenuTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const syncUser = () => {
      try {
        const stored = localStorage.getItem("suitoholic_client_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.isLoggedIn) {
            setCurrentUser(parsed);
            return;
          }
        }
        setCurrentUser(null);
      } catch {
        setCurrentUser(null);
      }
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("suitoholic_auth_change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("suitoholic_auth_change", syncUser);
    };
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem("suitoholic_client_user");
      window.dispatchEvent(new Event("suitoholic_auth_change"));
    } catch {}
    setCurrentUser(null);
    window.location.href ="/account";
  };

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Hide navbar on scroll down, reveal on scroll up
      if (currentScrollY > 80 && currentScrollY > lastScrollY) {
        setVisible(false);
      } else {
        setVisible(true);
      }

      setIsScrolled(currentScrollY > 60);
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Highlight the link for the explicit tab, or the one whose path matches the current route
  const isLightText = navTheme === "white" && !isScrolled;
  const activePath = activeTab !== undefined ? TAB_PATHS[activeTab] ??"" : pathname ??"";
  const useBoldDesktopNav = activePath === TAB_PATHS["custom-fit"] || activePath === TAB_PATHS.about;
  const inactiveDesktopLinkColor = isLightText 
    ? "text-white/80 hover:text-white" 
    : navTheme === "black" ? "text-black" : (useBoldDesktopNav ? "text-neutral-900" : "text-[#666666]");
  const isActive = (href: string) =>
    !href.includes("#") && href !=="/" && (activePath === href || activePath.startsWith(`${href}/`));

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 w-full z-50 transition-transform duration-300 ease-in-out ${
          visible ?"translate-y-0" :"-translate-y-full"
        } bg-transparent`}
      >
      {/* Top Announcement Bar */}
      <div className="hidden sm:block bg-[#000000] text-[#FFFFFF] border-b border-[#222222] py-1.5 px-4 sm:px-8 text-[10px] font-medium tracking-[0.18em] uppercase z-50 relative shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span>{c.announcementWelcome}</span>
            <span className="text-[#666666]">|</span>
            <span className="text-[#CCCCCC]">{c.announcementTagline}</span>
          </div>
          <div className="flex items-center space-x-4 text-[#CCCCCC]">
            {c.topLinks.map((link, i) => (
              <React.Fragment key={`${link.href}-${i}`}>
                {i > 0 && <span className="text-[#666666]">|</span>}
                <Link href={link.href} className="hover:text-white transition-colors">{link.label}</Link>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-transparent bg-transparent transition-all duration-300">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-2 px-4 py-1.5 sm:px-8 sm:py-2 lg:px-6 xl:px-8">

          {/* Mobile: Hamburger Button (Left) */}
          <div className="flex items-center lg:hidden z-10 w-8">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-1 ${isLightText ? "text-white hover:text-white/80" : "text-[#1F1C18] hover:text-[#9E774C]"} transition-colors focus:outline-none cursor-pointer`}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
            </button>
          </div>

          {/* Brand Logo & Tagline (Centered on Mobile, Left-aligned on Desktop) */}
          <div className="z-10 flex flex-1 items-center justify-center gap-2 lg:flex-none lg:justify-start lg:gap-3 lg:pl-3 xl:gap-5 xl:pl-6">
            <Link href="/" className="flex items-center group py-0.5">
              <Image
                src={c.logo}
                alt={c.logoAlt}
                unoptimized={/^https?:/.test(c.logo)}
                width={280}
                height={220}
                priority
                className={`h-10 sm:h-12 lg:h-[52px] w-auto object-contain transition-all duration-200 group-hover:opacity-85 ${isLightText ? "brightness-0 invert" : ""}`}
              />
            </Link>
            <button
              type="button"
              onClick={() => setLocationOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={locationOpen}
              aria-label={deliveryLocation ? `Change delivery location from ${deliveryLocation}` : "Choose delivery location"}
              className={`flex shrink-0 items-center gap-2 rounded px-1 py-1 transition-opacity hover:opacity-75 ${isLightText ? "text-white" : "text-[#1F1C18]"}`}
            >
              <MapPin size={21} strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden max-w-32 text-left leading-tight lg:block xl:max-w-40">
                <span className="block text-xs opacity-80">Deliver to</span>
                <span className="block truncate text-sm font-bold">{deliveryLocation || "Set location"}</span>
              </span>
            </button>
          </div>

          {/* Desktop Navigation Links (Center) */}
          <nav className={`hidden lg:flex items-center gap-4 xl:gap-8 font-sans text-[11px] tracking-[0.2em] uppercase ${useBoldDesktopNav ? "font-bold" : "font-semibold"}`}>
            {c.navLinks.filter((link) => !link.href?.includes("custom") && !link.label?.toLowerCase().includes("custom")).map((link, i) => {
              const isShop = link.href ==="/shop" || link.label.toLowerCase() ==="shop";
              const active = isActive(link.href);

              if (isShop) {
                return (
                  <div
                    key={`${link.href}-${i}`}
                    className="py-2"
                    onMouseEnter={handleMenuEnter}
                    onMouseLeave={handleMenuLeave}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) closeShopMenu();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape" && isShopMenuOpen) {
                        event.preventDefault();
                        closeShopMenu();
                        shopDisclosureRef.current?.focus();
                      }
                    }}
                  >
                    <div className={`relative flex items-center pb-1 ${
                      active || isShopMenuOpen
                        ? (isLightText ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-white" : "text-black after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-black")
                        : `${inactiveDesktopLinkColor} ${isLightText ? "hover:text-white" : "hover:text-black"}`
                    }`}>
                      <Link href={link.href} onClick={closeShopMenu} className="leading-none">
                        {link.label}
                      </Link>
                      <button
                        ref={shopDisclosureRef}
                        type="button"
                        aria-label="Shop categories"
                        aria-controls="desktop-shop-menu"
                        aria-expanded={isShopMenuOpen}
                        onClick={() => {
                          if (isShopMenuOpen) closeShopMenu();
                          else handleMenuEnter();
                        }}
                        className="cursor-pointer py-0.5 pl-2"
                      >
                        <ChevronDown
                          size={14}
                          aria-hidden="true"
                          className={`transition-transform duration-200 ${isShopMenuOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>

                    <div
                      id="desktop-shop-menu"
                      inert={!isShopMenuOpen}
                      className={`absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain border-y border-black/10 bg-white text-black shadow-[0_24px_45px_rgba(0,0,0,0.1)] transition-opacity duration-150 ${
                        isShopMenuOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
                      }`}
                    >
                      <div className="mx-auto grid max-w-[1720px] grid-cols-[clamp(11rem,16vw,17rem)_minmax(0,1fr)] gap-4 py-5 pr-2 pl-5 xl:gap-6 xl:py-6 xl:pl-8">
                        <nav aria-label="Shop collections" className="flex flex-col py-3 text-[clamp(0.75rem,1vw,1rem)] font-semibold leading-snug tracking-[0.12em] xl:py-8">
                          <Link
                            href="/shop"
                            onClick={closeShopMenu}
                            className="border-b border-black/10 py-3 pb-5 font-bold hover:text-[#765737] xl:pb-6"
                          >
                            Shop All
                          </Link>
                          <ul className="pt-2">
                            {shopCollections.map(({ id, title }) => (
                              <li key={id}>
                                <Link
                                  href={shopCategoryHref(id)}
                                  onClick={closeShopMenu}
                                  className="block py-[clamp(0.6rem,1.15vw,1.25rem)] hover:text-[#765737]"
                                >
                                  {title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </nav>
                        <ShopCollectionsOverview onSelect={closeShopMenu} />
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={`${link.href}-${i}`}
                  href={link.href}
                  onMouseEnter={closeShopMenu}
                  className={`transition-colors duration-200 pb-1 relative ${
                    active
                      ? (isLightText ? "text-white after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-white" : "text-[#000000] after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#000000]")
                      : `${inactiveDesktopLinkColor} ${isLightText ? "hover:text-white" : "hover:text-black"}`
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Header Right Icons */}
          <div className={`flex items-center space-x-2 sm:space-x-3.5 ${isLightText ? "text-white" : "text-[#000000]"} z-10`}>
            {/* Search Button */}
            <button
              onClick={() => setSearchModalOpen(true)}
              className="p-1 hover:text-[#726254] transition-colors cursor-pointer"
              aria-label="Search Collection"
            >
              <Search size={18} strokeWidth={1.75} />
            </button>

            {/* Wishlist Link (Opens Full Page) */}
            <Link
              href="/wishlist"
              className="relative p-1 hover:text-[#726254] transition-colors cursor-pointer"
              aria-label={`Wishlist, ${wishlistCount} saved items`}
            >
              <Heart size={18} strokeWidth={1.75} className={wishlistCount > 0 ? (isLightText ? "fill-white text-white" : "fill-black text-black") : ""} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-4 h-4 px-0.5 bg-[#8C7355] text-white text-[8.5px] font-sans font-bold rounded-full flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Client Concierge / Account Dropdown (Flipkart style) */}
            <div className="relative group py-1.5">
              <Link
                href="/account"
                className="flex items-center gap-2 p-1 transition-opacity hover:opacity-75"
                aria-label="Account & Wishlist"
              >
                <User size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden text-left leading-tight lg:block">
                  <span className="block max-w-32 truncate text-xs opacity-80">Hello, {currentUser?.name?.trim().split(/\s+/)[0] || "Guest"}</span>
                  <span className="flex items-center gap-1 whitespace-nowrap text-sm font-bold">
                    Account &amp; Wishlist <ChevronDown size={14} aria-hidden="true" />
                  </span>
                </span>
              </Link>

              <div className="invisible absolute top-full right-0 z-50 pt-2 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="max-h-[calc(100dvh-7rem)] w-[min(420px,calc(100vw-4.5rem))] overflow-y-auto rounded-2xl border border-[#b49a78] bg-store-canvas text-left text-[#211b16] shadow-[0_14px_36px_#39291f33]">
                  <div className="grid grid-cols-2 gap-2 border-b border-[#b49a78]/60 px-4 py-4 sm:gap-3 sm:px-5">
                    <Link href="/account" className="grid place-items-center rounded-full border border-black bg-black px-2 py-3 text-center text-xs font-bold uppercase tracking-wider text-white hover:bg-[#30261e]">
                      My Account
                    </Link>
                    {currentUser ? (
                      <SignOutButton onSignOut={handleLogout} className="flex items-center justify-center gap-2 rounded-full border border-black px-2 py-3 text-xs font-bold uppercase tracking-wider hover:bg-black/5">
                        <LogOut size={16} aria-hidden="true" /> Sign Out
                      </SignOutButton>
                    ) : (
                      <Link href="/account" className="flex items-center justify-center gap-2 rounded-full border border-black px-2 py-3 text-xs font-bold uppercase tracking-wider hover:bg-black/5">
                        <LogIn size={16} aria-hidden="true" /> Sign In
                      </Link>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-4 p-4 sm:gap-x-5 sm:p-5">
                    {ACCOUNT_LINK_GROUPS.map(({ title, links }) => (
                      <div key={title}>
                        <h3 className="border-b border-[#b49a78]/65 pb-2 font-serif-luxury text-sm font-bold uppercase tracking-wide">{title}</h3>
                        <ul className="mt-1">
                          {links.map(([label, href]) => (
                            <li key={label}>
                              <Link href={href} className="block rounded px-1 py-1.5 text-xs text-[#3d3228] hover:bg-[#b49a78]/20 hover:text-black sm:text-sm">
                                {label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Shopping Bag Link (Opens Full Page) */}
            <Link
              href="/cart"
              className="relative p-1 hover:text-[#726254] transition-colors cursor-pointer"
              aria-label={`Shopping bag, ${bagCount} items`}
              suppressHydrationWarning
            >
              <ShoppingBag size={18} strokeWidth={1.75} />
              <span
                className={`absolute -top-1 -right-1.5 min-w-4 h-4 px-0.5 ${isLightText ? "bg-white text-black" : "bg-[#000000] text-white"} text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs`}
                suppressHydrationWarning
              >
                {bagCount > 99 ?"99+" : bagCount}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain bg-white border-b border-gray-200 px-6 py-5 space-y-4 shadow-xl animate-in slide-in-from-top-4 duration-200">
          {c.navLinks.map((link, i) => {
            const isShop = link.href ==="/shop" || link.label.toLowerCase() ==="shop";
            if (isShop) {
              return (
                <div key={`${link.href}-${i}`} className="border-b border-[#DAC2AB]/60 pb-2">
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-bold tracking-[0.2em] uppercase py-2 text-[#1F1C18]"
                  >
                    {link.mobileLabel || link.label}
                  </Link>
                  <div className="space-y-1 pt-1 pl-3 font-sans text-[11px] font-semibold tracking-[0.12em] uppercase">
                    <Link
                      href="/shop"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1 font-bold text-[#14110E]"
                    >
                      • ALL PRODUCTS
                    </Link>
                    {shopCollections.map(({ id, title }) => (
                      <Link
                        key={id}
                        href={shopCategoryHref(id)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-1 text-[#6E5D4F] hover:text-[#14110E]"
                      >
                        {title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={`${link.href}-${i}`}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-xs font-bold tracking-[0.2em] uppercase py-2 ${
                  i < c.navLinks.length - 1 ?"border-b border-[#DAC2AB]/60" :""
                } ${link.highlight ?"text-[#8A6E48]" :"text-[#1F1C18]"}`}
              >
                {link.mobileLabel || link.label}
              </Link>
            );
          })}

          {/* Mobile: Your Account (Flipkart Style Marked Options) */}
          <div className="pt-3 border-t border-[#DAC2AB]/60">
            <div className="text-[10px] font-bold tracking-[0.2em] text-[#8C7355] uppercase mb-2">
              Your Account {currentUser ? `• ${currentUser.name}` :""}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2 rounded-lg bg-[#FAF8F5] border border-[#E5E3DD] text-[#1F1C18]"
              >
                <User size={14} className="shrink-0" />
                <span className="truncate">My Profile</span>
              </Link>
              <Link
                href="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2 rounded-lg bg-[#FAF8F5] border border-[#E5E3DD] text-[#1F1C18]"
              >
                <Package size={14} className="shrink-0" />
                <span className="truncate">Orders</span>
              </Link>
              <Link
                href="/saved-addresses"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2 rounded-lg bg-[#FAF8F5] border border-[#E5E3DD] text-[#1F1C18]"
              >
                <MapPin size={14} className="shrink-0" />
                <span className="truncate">Addresses</span>
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2 rounded-lg bg-[#FAF8F5] border border-[#E5E3DD] text-[#1F1C18]"
              >
                <Heart size={14} className="shrink-0" />
                <span className="truncate">Wishlist {wishlistCount > 0 ? `(${wishlistCount})` :""}</span>
              </Link>
            </div>
            {currentUser ? (
              <SignOutButton
                onSignOut={handleLogout}
                className="mt-2 w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-red-50 text-red-600 text-xs font-semibold"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </SignOutButton>
            ) : (
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-black text-white text-xs font-semibold uppercase tracking-wider"
              >
                <LogIn size={14} />
                <span>Log In / Sign Up</span>
              </Link>
            )}
          </div>

          <div className="pt-2 border-t border-[#DAC2AB]/60 flex justify-between text-[10px] tracking-wider text-[#5C5247] uppercase">
            {c.topLinks.map((link, i) => (
              <Link key={`${link.href}-${i}`} href={link.href} onClick={() => setMobileMenuOpen(false)} className="hover:text-[#1F1C18] transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>

    {/* Slide-over Mini Cart Drawer */}
    <CartDrawer />

    {/* Global Live Search Overlay */}
    <SearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />
    {locationOpen && (
      <DeliveryLocationDialog
        addresses={Array.isArray(savedAddresses) ? savedAddresses : []}
        location={location}
        onClose={() => setLocationOpen(false)}
        onSelect={(nextLocation) => {
          setSelectedLocation(nextLocation);
          try {
            window.localStorage.setItem(DELIVERY_LOCATION_KEY, JSON.stringify(nextLocation));
          } catch {
            // The selection remains available for this render when storage is blocked.
          }
          setLocationOpen(false);
        }}
      />
    )}
  </>
  );
}
