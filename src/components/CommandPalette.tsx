"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { FileText, Search } from "lucide-react";
import { DocMeta } from "@/lib/mdx";
import clsx from "clsx";

export function CommandPalette({ docs }: { docs: DocMeta[] }) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Global Command Menu"
      className={clsx(
        "fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-background/50 backdrop-blur-sm",
        !open && "hidden"
      )}
    >
      <div className="w-full max-w-xl mx-4 overflow-hidden bg-background border border-sidebar-border rounded-xl shadow-2xl flex flex-col">
        <div className="flex items-center px-4 border-b border-sidebar-border/50">
          <Search className="w-5 h-5 text-foreground/50 mr-2 shrink-0" suppressHydrationWarning />
          <Command.Input
            placeholder="Search research documents..."
            className="w-full py-4 text-base bg-transparent outline-none text-foreground placeholder:text-foreground/40"
          />
        </div>
        <Command.List className="max-h-[300px] overflow-y-auto p-2 custom-scrollbar">
          <Command.Empty className="py-6 text-center text-sm text-foreground/50">
            No results found.
          </Command.Empty>

          <Command.Group heading="Documents" className="px-2 py-1.5 text-xs font-semibold text-foreground/40 uppercase tracking-wider">
            {docs.map((doc) => (
              <Command.Item
                key={doc.slug}
                value={doc.title}
                onSelect={() => {
                  setOpen(false);
                  router.push(`/${doc.slug}`);
                }}
                className="flex items-center px-3 py-2 mt-1 text-sm rounded-md cursor-pointer text-foreground/80 aria-selected:bg-sidebar-border aria-selected:text-foreground transition-colors"
              >
                <FileText className="w-4 h-4 mr-3 opacity-50" suppressHydrationWarning />
                {doc.title}
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </div>
    </Command.Dialog>
  );
}
