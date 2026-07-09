import { getDocBySlug, getAllDocs } from "@/lib/mdx";
import { notFound } from "next/navigation";
import { MDXContent } from "@/components/MDXContent";
import { TableOfContents } from "@/components/TableOfContents";
import { ReadingProgress } from "@/components/ReadingProgress";
import { Clock, BookOpen, ArrowLeft } from "lucide-react";
import Link from "next/link";

export async function generateStaticParams() {
  const docs = getAllDocs();
  return docs.map((doc) => ({ slug: doc.slug }));
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) notFound();

  return (
    <>
      <ReadingProgress />

      {/* Ambient top glow inside the content pane */}
      <div
        className="absolute top-0 inset-x-0 h-80 pointer-events-none z-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 80% 100% at 50% 0%, rgba(99,102,241,0.07) 0%, transparent 100%)",
        }}
      />

      <div className="doc-page-enter relative z-10 flex gap-0 min-h-full px-8 lg:px-14 xl:px-20 pt-12 pb-48">

        {/* Main article */}
        <article className="flex-1 min-w-0 max-w-[68ch]">

          {/* Back */}
          <Link
            href="/"
            className="group inline-flex items-center gap-2 mb-14 text-[10.5px] tracking-[0.2em] uppercase text-foreground/25 hover:text-foreground/65 transition-colors duration-200"
          >
            <ArrowLeft
              className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform duration-200"
              suppressHydrationWarning
            />
            Library
          </Link>

          {/* Hero */}
          <div className="mb-14">
            {/* Section badge */}
            {doc.section === 'swarm' && (
              <div className="inline-flex items-center gap-1.5 mb-6 px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.18em] uppercase"
                style={{
                  background: 'rgba(251,191,36,0.1)',
                  border: '1px solid rgba(251,191,36,0.3)',
                  color: 'rgba(251,191,36,0.85)',
                }}>
                ✦ Monetization Swarm v5.2
              </div>
            )}

            <h1 className="doc-hero-title font-bold leading-[1.06] tracking-[-0.025em] mb-8"
              style={{ fontSize: "clamp(2.2rem, 4vw, 3.25rem)" }}>
              {doc.title}
            </h1>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-foreground/30">
                <Clock className={`w-3 h-3 ${doc.section === 'swarm' ? 'text-amber-400/50' : 'text-indigo-400/50'}`} suppressHydrationWarning />
                {doc.readingTime}
              </div>
              <span className="w-px h-3 bg-foreground/10" />
              <div className="flex items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-foreground/30">
                <BookOpen className={`w-3 h-3 ${doc.section === 'swarm' ? 'text-amber-400/50' : 'text-indigo-400/50'}`} suppressHydrationWarning />
                {doc.wordCount.toLocaleString()} words
              </div>
            </div>

            <div className={`mt-8 h-px`} style={{
              background: doc.section === 'swarm'
                ? 'linear-gradient(90deg, rgba(251,191,36,0.5) 0%, rgba(251,191,36,0.08) 50%, transparent 100%)'
                : 'linear-gradient(90deg, rgba(99,102,241,0.5) 0%, rgba(99,102,241,0.08) 50%, transparent 100%)'
            }} />
          </div>

          <MDXContent source={doc.content} />
        </article>

        {/* Right TOC */}
        <TableOfContents />
      </div>
    </>
  );
}
