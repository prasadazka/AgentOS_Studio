/**
 * Category pill for the tools table.
 *
 * The mockup gives each category its own tint. There are 36 real categories and
 * only six pairs in the design, so the colour is picked by hashing the category
 * name — stable per category, and new categories get one for free.
 */

const PALETTE = [
  "bg-[#DBEAFE] text-[#1D4ED8]", // blue
  "bg-[#EEF2FF] text-[#4338CA]", // indigo
  "bg-[#CCFBF1] text-[#0F766E]", // teal
  "bg-[#FFEDD5] text-[#9A3412]", // orange
  "bg-[#F3E8FF] text-[#7E22CE]", // purple
  "bg-[#DCFCE7] text-[#166534]", // green
];

function paletteFor(category: string): string {
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

/** "data_analysis" / "code-analysis" -> "Data Analysis" / "Code Analysis" */
export function prettyCategory(category: string): string {
  return category
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function CategoryPill({ category }: { category: string }) {
  if (!category) return null;
  return (
    <span
      className={`inline-flex h-[23px] items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-semibold leading-[15px] ${paletteFor(
        category
      )}`}
    >
      {prettyCategory(category)}
    </span>
  );
}
