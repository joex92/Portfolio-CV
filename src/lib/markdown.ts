import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  gfm: true,
  breaks: true,
});

// Enforce safe external link attributes after DOMPurify sanitization
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.hasAttribute('href')) {
    const href = node.getAttribute('href') || '';
    if (/^https?:\/\//i.test(href)) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }
  }
});

/** Parses GFM Markdown with `marked` and sanitizes the HTML output with `DOMPurify` to prevent XSS. */
export function renderMarkdownToSafeHtml(markdown: string): string {
  if (!markdown || !markdown.trim()) return '';
  const rawHtml = marked.parse(markdown, { async: false });
  return DOMPurify.sanitize(typeof rawHtml === 'string' ? rawHtml : '', {
    USE_PROFILES: { html: true },
  });
}
