"use client";

import { motion, useSpring, useMotionValue } from "framer-motion";
import { useEffect } from "react";

export function ReadingProgress() {
  const scrollYProgress = useMotionValue(0);

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const container = document.getElementById("scroll-container");
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight > clientHeight) {
        scrollYProgress.set(scrollTop / (scrollHeight - clientHeight));
      } else {
        scrollYProgress.set(0);
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener("scroll", handleScroll);
  }, [scrollYProgress]);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] origin-left z-50"
      style={{
        scaleX,
        background: "linear-gradient(90deg, #6366f1 0%, #8b5cf6 55%, #a78bfa 100%)",
        boxShadow: "0 0 12px 1px rgba(139, 92, 246, 0.55)",
      }}
    />
  );
}
