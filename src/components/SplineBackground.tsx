"use client";

import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), { ssr: false });

export function SplineBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <Spline
        scene="/bg.spline"
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
