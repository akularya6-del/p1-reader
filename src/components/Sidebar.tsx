import Link from 'next/link';
import { DocMeta } from '@/lib/mdx';
import { ThemeToggle } from './ThemeToggle';
import { BookOpen } from 'lucide-react';

export function Sidebar({ docs }: { docs: DocMeta[] }) {
  return (
    <aside className="w-72 hidden lg:flex flex-col h-screen sticky top-0 border-r border-sidebar-border bg-sidebar-bg/50 backdrop-blur-xl">
      <div className="p-6 flex items-center justify-between border-b border-sidebar-border">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="p-2 bg-foreground text-background rounded-lg group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5" suppressHydrationWarning />
          </div>
          <span className="font-semibold text-foreground tracking-tight">Research Library</span>
        </Link>
        <ThemeToggle />
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 custom-scrollbar">
        <div className="mb-4 px-2 text-xs font-semibold uppercase tracking-wider text-foreground opacity-50">
          Documents
        </div>
        <ul className="space-y-1">
          {docs.map((doc) => (
            <li key={doc.slug}>
              <Link
                href={`/${doc.slug}`}
                className="block px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-sidebar-border rounded-[var(--radius-chip)] transition-all duration-200"
              >
                {doc.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 text-xs text-foreground/40 border-t border-sidebar-border text-center">
        ⌘K for Command Palette
      </div>
    </aside>
  );
}
