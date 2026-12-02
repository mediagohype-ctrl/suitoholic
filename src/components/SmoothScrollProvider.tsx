"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const isPopStateRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onPopState = () => {
      isPopStateRef.current = true;
    };
    window.addEventListener("popstate", onPopState);

    // Save scroll position for current route so Back button restores the exact section
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        try {
          sessionStorage.setItem(`suitoholic_scroll_${window.location.pathname}`, String(window.scrollY));
        } catch {}
      }, 100);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Respect reduced motion settings if user enabled it in system
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    // Initialize Lenis with luxurious ultra-smooth inertia damping
    const lenis = new Lenis({
      duration: 1.6,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.0,
    });

    lenisRef.current = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", onScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  // Restore saved scroll position on Back/Forward navigation, otherwise scroll to top
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isPopStateRef.current) {
      isPopStateRef.current = false;
      let savedY = 0;
      try {
        savedY = Number(sessionStorage.getItem(`suitoholic_scroll_${pathname}`) || 0);
      } catch {}
      if (savedY > 0) {
        const restore = () => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(savedY, { immediate: true });
          }
          window.scrollTo(0, savedY);
        };
        requestAnimationFrame(restore);
        setTimeout(restore, 120);
        return;
      }
    }

    // If there is no hash fragment in URL, instantly reset scroll to top
    if (!window.location.hash) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);

  return <>{children}</>;
}

