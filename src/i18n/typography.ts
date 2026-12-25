// French sets a space before : ; ? ! » and after «: this keeps a line from breaking there. Commands stay as typed.
export function unbroken<T>(value: T): T {
  if (typeof value === "string") return value.replace(/ (?=[:;?!»](?:\s|$))/g, "\u00a0").replace(/« /g, "«\u00a0") as T;
  if (Array.isArray(value)) return value.map(unbroken) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, unbroken(v)])) as T;
  return value;
}
