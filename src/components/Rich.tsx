// The dictionaries mark keys, commands and settings with backticks: keys (`Super + T`) are set as <kbd>, the rest as <code>.
const isKey = (s: string) => /^(Super|Ctrl|Alt|Maj|Shift|Espace|Space|Print|Impr|F\d)/.test(s);

export function Rich({ children }: { children: string }) {
  return children.split(/`([^`]+)`/).map((part, i) => (i % 2 === 0 ? part : isKey(part) ? <kbd key={i}>{part}</kbd> : <code key={i}>{part}</code>));
}
