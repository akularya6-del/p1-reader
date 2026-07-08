"use client";

import * as React from "react";
import dynamic from "next/dynamic";

const CardCarousel3D = dynamic(
  () => import("./CardCarousel3D").then((m) => m.CardCarousel3D),
  { ssr: false }
);

export function BackgroundGradient() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Deep dark base */}
      <div className="absolute inset-0 bg-[#050508]" />
      {/* R3F carousel visible in the gap around the floating window */}
      <div className="absolute inset-0 opacity-80">
        <CardCarousel3D />
      </div>
      {/* Subtle radial vignette to frame the window */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,transparent_40%,rgba(0,0,0,0.7)_100%)]" />
    </div>
  );
}
