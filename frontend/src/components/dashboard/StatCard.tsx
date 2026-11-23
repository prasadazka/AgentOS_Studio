import { cn } from "@/lib/utils";

/** Dashboard metric tile: label, value, a secondary figure, and a caption. */
export default function StatCard({
  label,
  value,
  delta,
  caption,
  icon,
  loading = false,
}: {
  label: string;
  value: number | null;
  delta?: string;
  caption: string;
  icon: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="flex h-[180px] flex-col justify-between rounded-xl border border-[#EEF2F6] bg-white px-6 py-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <span className="text-[18px] font-medium leading-6 text-gray-900">
          {label}
        </span>
        <span className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white">
          {icon}
        </span>
      </div>

      <div className="flex items-baseline gap-2">
        <span
          className={cn(
            "text-[40px] font-bold leading-none text-gray-900",
            loading && "animate-pulse text-gray-300"
          )}
        >
          {loading || value === null ? "—" : value}
        </span>
        {!loading && delta && (
          <span className="text-sm font-semibold text-primary-600">{delta}</span>
        )}
      </div>

      <p className="text-sm leading-5 text-gray-500">{caption}</p>
    </div>
  );
}
