export type Attributes = Readonly<Record<string, string | number | undefined>>;

const XML_ESCAPES: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

function escapeXml(text: string): string {
  return text.replace(/[&<>"]/g, (char) => XML_ESCAPES[char] ?? char);
}

/** Two decimals keep the files small without visible rounding at any zoom level; only scales need more of them. */
export function num(value: number, decimals = 2): string {
  return Number(value.toFixed(decimals)).toString();
}

/** Path data and transforms are written as templates, where sums of fractions come out with all their digits. */
const DECIMALS: Readonly<Record<string, number>> = { d: 2, transform: 4 };
const LONG_NUMBER = /-?\d+\.\d{3,}(?:e-?\d+)?/g;

function attributeValue(key: string, value: string | number): string {
  if (typeof value === "number") return num(value);
  const decimals = DECIMALS[key];
  return escapeXml(
    decimals === undefined ? value : value.replace(LONG_NUMBER, (digits) => num(Number(digits), decimals)),
  );
}

function attributes(attrs: Attributes): string {
  return Object.entries(attrs)
    .filter((entry): entry is [string, string | number] => entry[1] !== undefined)
    .map(([key, value]) => ` ${key}="${attributeValue(key, value)}"`)
    .join("");
}

export function el(name: string, attrs: Attributes = {}, children: readonly string[] = []): string {
  return children.length === 0
    ? `<${name}${attributes(attrs)}/>`
    : `<${name}${attributes(attrs)}>${children.join("")}</${name}>`;
}

export function svgDocument(width: number, height: number, title: string, children: readonly string[]): string {
  return (
    el(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        viewBox: `0 0 ${width} ${height}`,
        width,
        height,
        role: "img",
        "aria-labelledby": "title",
      },
      [el("title", { id: "title" }, [escapeXml(title)]), ...children],
    ) + "\n"
  );
}
