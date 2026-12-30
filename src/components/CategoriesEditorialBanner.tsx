"use client";

import React, { useRef, useEffect } from "react";

export default function CategoriesEditorialBanner() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const mediaWrapperRef = useRef<HTMLDivElement>(null);

  // Scroll-driven expansion & parallax effect matching AtelierEditorialBanner
  useEffect(() => {
    let animationFrameId: number;
    let isRunning = false;
    let currentProgress = 0;
    let targetProgress = 0;
    let currentParallaxY = -5;
    let targetParallaxY = -5;

    const applyTransforms = (progress: number, parallaxY: number) => {
      const isDesktop = window.innerWidth >= 768;
      const sX = isDesktop ? 0.28 + progress * 0.72 : 1.0;
      const sY = isDesktop ? 0.65 + progress * 0.35 : 1.0;
      const invX = 1 / sX;
      const invY = 1 / sY;

      if (frameRef.current) {
        frameRef.current.style.transform = `scaleX(${sX.toFixed(4)}) scaleY(${sY.toFixed(4)}) translateZ(0)`;
      }
      if (innerRef.current) {
        innerRef.current.style.transform = `scaleX(${invX.toFixed(4)}) scaleY(${invY.toFixed(4)}) translateZ(0)`;
      }
      if (mediaWrapperRef.current) {
        // Follow the frame's top edge as it expands so it doesn't clip the model's head.
        const frameInset = (1 - sY) * 50;
        const mediaOffset = parallaxY + frameInset / 1.2;
        mediaWrapperRef.current.style.transform = `translate3d(0, ${mediaOffset.toFixed(2)}%, 0)`;
      }
    };

    const updateLoop = () => {
      currentProgress += (targetProgress - currentProgress) * 0.12;
      currentParallaxY += (targetParallaxY - currentParallaxY) * 0.12;

      applyTransforms(currentProgress, currentParallaxY);

      if (
        Math.abs(targetProgress - currentProgress) > 0.0005 ||
        Math.abs(targetParallaxY - currentParallaxY) > 0.01
      ) {
        animationFrameId = requestAnimationFrame(updateLoop);
      } else {
        currentProgress = targetProgress;
        currentParallaxY = targetParallaxY;
        applyTransforms(currentProgress, currentParallaxY);
        isRunning = false;
      }
    };

    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalDist = windowHeight + rect.height;
      const currentPos = windowHeight - rect.top;
      const rawProgress = Math.max(0, Math.min(1, currentPos / totalDist));

      if (rawProgress < 0.35) {
        targetProgress = rawProgress / 0.35;
      } else if (rawProgress <= 0.65) {
        targetProgress = 1;
      } else {
        targetProgress = Math.max(0, 1 - (rawProgress - 0.65) / 0.35);
      }

      targetParallaxY = -5 + rawProgress * 10;

      if (!isRunning) {
        isRunning = true;
        animationFrameId = requestAnimationFrame(updateLoop);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full py-8 md:py-16 overflow-x-clip flex items-center justify-center bg-transparent"
    >
      <div
        ref={frameRef}
        className="relative w-full h-[65vh] md:h-[100vh] overflow-hidden bg-store-canvas will-change-transform origin-center"
        style={{
          transform: "scaleX(0.28) scaleY(0.65) translateZ(0)",
        }}
      >
        <div
          ref={innerRef}
          className="relative w-full h-full will-change-transform origin-center overflow-hidden"
          style={{
            transform: "scaleX(3.5714) scaleY(1.5385) translateZ(0)",
          }}
        >
          <div
            ref={mediaWrapperRef}
            className="absolute inset-x-0 -top-[10%] w-full h-[120%] will-change-transform"
          >
            <img
              src="/banners/categories-editorial-headroom.webp"
              alt="Suitoholic Editorial Collection"
              className="w-full h-full object-cover object-[66%_top]"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
