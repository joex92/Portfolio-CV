import { useMemo } from 'react';
import { renderMarkdownToSafeHtml } from '../../lib/markdown';

interface MarkdownContentProps {
  markdown: string;
  className?: string;
}

/** Renders memoized, DOMPurify-sanitized GFM Markdown inside styled `.md-prose` typography. */
export function MarkdownContent({ markdown, className = '' }: MarkdownContentProps) {
  const html = useMemo(() => renderMarkdownToSafeHtml(markdown), [markdown]);
  if (!html) return null;

  return (
    <div
      className={`md-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
