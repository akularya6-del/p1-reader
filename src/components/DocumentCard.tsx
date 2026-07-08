"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { Clock, FileText, ChevronRight } from "lucide-react";
import { DocMeta } from "@/lib/mdx";

export function DocumentCard({ doc }: { doc: DocMeta }) {
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [10, -10]), { stiffness: 400, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-10, 10]), { stiffness: 400, damping: 30 });

  const glareX = useSpring(useTransform(mouseX, [0, 1], [0, 100]), { stiffness: 400, damping: 30 });
  const glareY = useSpring(useTransform(mouseY, [0, 1], [0, 100]), { stiffness: 400, damping: 30 });

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    mouseX.set((clientX - left) / width);
    mouseY.set((clientY - top) / height);
  }

  function handleMouseLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
  }

  return (
    <Link href={`/${doc.slug}`} className="block [perspective:1400px] h-full">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative h-full p-6 rounded-[var(--radius-card)] border border-sidebar-border/60 bg-sidebar-bg/40 backdrop-blur-md transition-colors duration-500 hover:bg-sidebar-bg/80 shadow-xl shadow-black/10 hover:shadow-black/30 hover:border-accent/20"
      >
        {/* Glare overlay */}
        <motion.div
          suppressHydrationWarning
          className="absolute inset-0 z-0 rounded-[var(--radius-card)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(99,102,241,0.12) 0%, transparent 65%)`
          }}
        />

        {/* Edge glow on hover */}
        <div className="absolute inset-0 rounded-[var(--radius-card)] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none ring-1 ring-accent/20 ring-inset" />

        {/* Content */}
        <div
          className="relative z-10 flex flex-col h-full transform-gpu transition-transform duration-500 group-hover:[transform:translateZ(32px)]"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="p-2.5 rounded-[var(--radius-chip)] bg-background border border-sidebar-border shadow-sm group-hover:scale-110 group-hover:text-accent group-hover:border-accent/30 transition-all duration-500 text-foreground/70">
              <FileText className="w-5 h-5" suppressHydrationWarning />
            </div>
            <ChevronRight className="w-5 h-5 text-foreground/20 group-hover:text-accent group-hover:translate-x-1 transition-all duration-500" suppressHydrationWarning />
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-foreground mb-3 line-clamp-2">
            {doc.title}
          </h2>

          <p className="text-foreground/60 text-sm mb-6 line-clamp-3 flex-1">
            {doc.excerpt}
          </p>

          <div className="flex items-center space-x-4 text-xs font-medium text-foreground/40 pt-4 border-t border-sidebar-border/40">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5" suppressHydrationWarning />
              <span>{doc.readingTime}</span>
            </div>
            <div className="flex items-center space-x-1.5 before:content-['·'] before:mr-3 before:opacity-40">
              <span>{doc.wordCount.toLocaleString()} words</span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
