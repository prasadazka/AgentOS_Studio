/**
 * A tool's category, as a quiet tag. Colour is kept for run states, so every
 * category looks the same; the name carries the meaning.
 */

/** "data_analysis" / "code-analysis" -> "Data Analysis" / "Code Analysis" */
export function prettyCategory(category: string): string {
  return category
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
    .replace(/\bGwdb\b/, "GWDB")
    .replace(/\bGcp\b/, "GCP")
    .replace(/\bIac\b/, "IaC")
    .replace(/\bCicd\b/, "CI/CD")
    .replace(/\bIo\b/, "I/O");
}

export default function CategoryPill({ category }: { category: string }) {
  if (!category) return null;
  return (
    <span className="inline-flex h-[22px] items-center whitespace-nowrap rounded-md bg-sunken px-2 text-[12px] leading-4 text-ink-2">
      {prettyCategory(category)}
    </span>
  );
}
