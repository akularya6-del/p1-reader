import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import React from "react";

const mdxComponents = {
  // Suppress h1 — the page header already shows the title
  h1: () => null,
  h2: (props: any) => <h2 className="scroll-m-24" id={generateId(props.children)} {...props} />,
  h3: (props: any) => <h3 className="scroll-m-24" id={generateId(props.children)} {...props} />,
};

function generateId(children: React.ReactNode) {
  if (typeof children === "string") {
    return children.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
  }
  return "";
}

/** @type {import('rehype-pretty-code').Options} */
const options = {
  theme: "github-dark",
  keepBackground: false,
};

export function MDXContent({ source }: { source: string }) {
  return (
    <div className="prose prose-lg dark:prose-invert max-w-none">
      <MDXRemote
        source={source}
        components={mdxComponents}
        options={{
          mdxOptions: {
            format: 'md',
            rehypePlugins: [[rehypePrettyCode, options]],
          },
        }}
      />
    </div>
  );
}
