import { getAllDocs } from "@/lib/mdx";
import { Sidebar } from "@/components/Sidebar";
import { CommandPalette } from "@/components/CommandPalette";

export default function ReadingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const docs = getAllDocs();

  return (
    <div className="fixed inset-0 bg-[#050508]">
      {/* Subtle atmospheric backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_50%,rgba(99,102,241,0.04)_0%,transparent_100%)]" />

      {/* Floating window — border-radius on all edges, gap shows the dark bg */}
      <div className="absolute inset-3 md:inset-5 lg:inset-8 bg-background rounded-[2.5rem] overflow-hidden flex z-10 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_40px_80px_rgba(0,0,0,0.9),0_0_80px_rgba(99,102,241,0.06)] border border-white/[0.05]">
        {/* Inner edge accent */}
        <div className="absolute inset-0 rounded-[2.5rem] pointer-events-none z-50 ring-inset ring-1 ring-white/[0.04]" />

        <Sidebar docs={docs} />
        <CommandPalette docs={docs} />

        <main
          id="scroll-container"
          className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar relative bg-background"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
