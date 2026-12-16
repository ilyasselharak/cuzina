/** Markdown-lite used by guides, categories and products: blank-line paragraphs, "## " headings. */
export function RichText({ text, as: Heading = "h2" }: { text: string; as?: "h2" | "h3" }) {
  return text
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((b, i) => (b.startsWith("## ") ? <Heading key={i}>{b.slice(3)}</Heading> : <p key={i}>{b}</p>));
}
