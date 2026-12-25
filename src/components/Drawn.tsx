// A drawing from src/draw/ (our own markup and dictionaries), placed in the page as it is.
export function Drawn({ html, className, as: Tag = "div" }: { html: string; className?: string; as?: "div" | "span" }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
