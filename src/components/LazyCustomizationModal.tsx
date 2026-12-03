"use client";

import dynamic from "next/dynamic";

const LazyCustomizationModal = dynamic(() => import("@/components/CustomizationModal"), {
  ssr: false,
  loading: () => (
    <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-black px-5 py-3 text-sm text-white">
      Loading shirt customizer…
    </div>
  ),
});

export default LazyCustomizationModal;
