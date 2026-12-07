import sanitizeHtml from "sanitize-html";

/** Allow-list sanitizer for editor-produced rich text. Runs on save AND render. */
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "h2", "h3", "h4", "blockquote", "ul", "ol", "li", "a", "hr", "code", "pre"],
    allowedAttributes: { a: ["href", "rel", "target"] },
    allowedSchemes: ["https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        const external = /^https:\/\//.test(href);
        const out: Record<string, string> = external ? { href, rel: "noopener noreferrer nofollow", target: "_blank" } : { href };
        return { tagName, attribs: out };
      },
    },
    disallowedTagsMode: "discard",
  });
}

export function plainText(input: string, max = 4000): string {
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim().slice(0, max);
}
