"use client";

import dynamic from "next/dynamic";
import type { DocMeta } from "@/lib/mdx";

const DocCarousel = dynamic(() => import("./DocCarousel"), { ssr: false });

export function CarouselLoader({ docs }: { docs: DocMeta[] }) {
  return <DocCarousel docs={docs} />;
}
