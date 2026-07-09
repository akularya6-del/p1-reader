import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

// Markdown files live in content/ inside this Next.js project
const DOCS_DIRECTORY = path.join(process.cwd(), 'content');

export type DocMeta = {
  slug: string;
  title: string;
  excerpt?: string;
  readingTime: string;
  wordCount: number;
  section: 'synthesis' | 'swarm';
};

export type Doc = DocMeta & {
  content: string;
};

function calculateReadingStats(content: string) {
  const wordCount = content.trim().split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 225); // Average 225 words per minute
  return {
    wordCount,
    readingTime: `${readingTime} min read`,
  };
}

// Format filename into a human-readable title if not provided in frontmatter
function formatTitleFromSlug(slug: string) {
  // Remove starting numbers like "00_" or "01_"
  const cleanSlug = slug.replace(/^\d+_/, '');
  // Replace underscores and hyphens with spaces
  return cleanSlug.replace(/[-_]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
}

export function getAllDocs(): DocMeta[] {
  const filenames = fs.readdirSync(DOCS_DIRECTORY);

  const docs = filenames
    .filter((filename) => filename.endsWith('.md'))
    .map((filename) => {
      const slug = filename.replace(/\.md$/, '');
      const fullPath = path.join(DOCS_DIRECTORY, filename);
      const fileContents = fs.readFileSync(fullPath, 'utf8');

      const { data, content } = matter(fileContents);
      const stats = calculateReadingStats(content);

      return {
        slug,
        title: data.title || formatTitleFromSlug(slug),
        excerpt: data.excerpt || content.slice(0, 150) + '...',
        readingTime: stats.readingTime,
        wordCount: stats.wordCount,
        section: (parseInt(slug.slice(0, 2), 10) >= 7 ? 'swarm' : 'synthesis') as 'synthesis' | 'swarm',
      };
    });

  // Sort docs by original filename (which starts with numbers 00_, 01_, etc)
  return docs.sort((a, b) => (a.slug > b.slug ? 1 : -1));
}

export function getDocBySlug(slug: string): Doc | null {
  try {
    const fullPath = path.join(DOCS_DIRECTORY, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, 'utf8');

    const { data, content } = matter(fileContents);
    const stats = calculateReadingStats(content);

    return {
      slug,
      title: data.title || formatTitleFromSlug(slug),
      excerpt: data.excerpt || content.slice(0, 150) + '...',
      readingTime: stats.readingTime,
      wordCount: stats.wordCount,
      section: (parseInt(slug.slice(0, 2), 10) >= 7 ? 'swarm' : 'synthesis') as 'synthesis' | 'swarm',
      content,
    };
  } catch (e) {
    return null;
  }
}
