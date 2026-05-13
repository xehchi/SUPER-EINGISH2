// English heading component:
// - Forces UPPERCASE
// - If the text ends with punctuation, keeps it on the right side (LTR layout)
//   e.g. "Hello!" stays "HELLO!" — the "!" is rendered to the right of the word.
import { ReactNode } from "react";

interface Props {
  children: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
}

export default function EnHeader({ children, className = "", as = "h2" }: Props) {
  const Tag = as as any;
  const text = (children || "").trim();
  // Split trailing punctuation
  const m = text.match(/^(.*?)([!?.…]+)?$/);
  const main = (m?.[1] ?? text).toUpperCase();
  const punct = m?.[2] ?? "";
  return (
    <Tag dir="ltr" className={`text-center font-extrabold tracking-wide ${className}`}>
      <span>{main}</span>
      {punct && <span className="ml-1">{punct}</span>}
    </Tag>
  );
}
