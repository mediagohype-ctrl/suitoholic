import React from "react";

export default function StudioBackground() {
  return (
    <div 
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-store-canvas"
      aria-hidden="true"
    >
      {/* Base BLUORNG Warm Alabaster Canvas */}
      <div className="absolute inset-0 bg-store-canvas" />
    </div>
  );
}


