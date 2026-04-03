"use client";

import { useMemo } from "react";
import DOMPurify from "dompurify";

type PostContentProps = {
  html: string;
};

export default function PostContent({ html }: PostContentProps) {
  const clean = useMemo(() => {
    if (typeof window === "undefined") return html;
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: [
        "p", "br", "strong", "em", "u", "s", "h1", "h2", "h3", "h4",
        "ul", "ol", "li", "a", "img", "blockquote", "code", "pre",
        "span", "div", "hr",
      ],
      ALLOWED_ATTR: ["href", "src", "alt", "class", "style", "target", "rel"],
    });
  }, [html]);

  return (
    <div
      className="tiptap-content text-foreground"
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
