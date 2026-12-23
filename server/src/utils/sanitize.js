import xss from 'xss';

/**
 * Sanitize user-supplied HTML/markdown before rendering it anywhere.
 * We whitelist a small set of tags/attributes for rich content (blogs, posts).
 */
const options = {
  whiteList: {
    a: ['href', 'title', 'target', 'rel'],
    b: [],
    strong: [],
    i: [],
    em: [],
    u: [],
    s: [],
    code: [],
    pre: [],
    blockquote: [],
    ul: [],
    ol: [],
    li: [],
    p: [],
    br: [],
    h1: [],
    h2: [],
    h3: [],
    h4: [],
    img: ['src', 'alt', 'title'],
    table: [],
    thead: [],
    tbody: [],
    tr: [],
    th: [],
    td: [],
    span: [],
    div: [],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
};

export function sanitizeHtml(html) {
  if (html === null || html === undefined) return '';
  return xss(String(html), options);
}

/** Strip all tags, returning plain text (useful for excerpts/search). */
export function stripHtml(html) {
  return String(html || '').replace(/<[^>]*>/g, '');
}

export default { sanitizeHtml, stripHtml };
