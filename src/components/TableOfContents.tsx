"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";

interface Heading {
  id: string;
  text: string;
  level: number;
}

export function TableOfContents() {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const elements = Array.from(document.querySelectorAll("article h2, article h3"))
        .filter((el) => el.id)
        .map((el) => ({
          id: el.id,
          text: el.textContent || "",
          level: Number(el.tagName.charAt(1)),
        }));

      setHeadings(elements);

      const container = document.getElementById("scroll-container");

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => { if (e.isIntersecting) setActiveId(e.target.id); });
        },
        { root: container, rootMargin: "0px 0px -72% 0px" }
      );

      elements.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });

      return () => observer.disconnect();
    }, 150);

    return () => clearTimeout(timer);
  }, []);

  if (headings.length === 0) {
    return <div className="hidden xl:block w-56 shrink-0 pl-14" />;
  }

  return (
    <nav className="hidden xl:block w-56 shrink-0 pl-14 pt-1 sticky top-12 self-start max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar">
      <p className="text-[9.5px] font-semibold tracking-[0.25em] uppercase text-foreground/20 mb-5">
        Contents
      </p>

      <ul className="relative space-y-px">
        {/* Rail */}
        <div className="absolute left-0 top-0 bottom-0 w-px bg-foreground/[0.06]" />

        {headings.map((h) => {
          const active = activeId === h.id;
          return (
            <li key={h.id} className={clsx("relative", h.level === 3 && "pl-3")}>
              {active && (
                <span
                  className="absolute left-0 top-0 bottom-0 w-px rounded-full"
                  style={{
                    background: "linear-gradient(180deg, #6366f1, #8b5cf6)",
                    boxShadow: "0 0 8px 1px rgba(99,102,241,0.5)",
                  }}
                />
              )}
              <a
                href={`#${h.id}`}
                className={clsx(
                  "block pl-4 py-[4.5px] text-[12px] leading-snug truncate transition-all duration-200",
                  active
                    ? "text-indigo-300 font-medium"
                    : "text-foreground/30 hover:text-foreground/60",
                  h.level === 3 && "text-[11px]"
                )}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
