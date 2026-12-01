import { Skeleton } from "@/components/ui/Display";

/** Dashboard metric tile: a mono label, the number, a secondary figure and a caption. */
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
    <div className="flex min-h-[148px] flex-col rounded-xl border border-rule bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <span className="font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-mute">
          {label}
        </span>
        <span className="text-mute [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">
          {icon}
        </span>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        {loading ? (
          <Skeleton width={56} height={32} />
        ) : (
          <span className="text-[32px] font-normal leading-9 tracking-[-0.03em] text-ink tabular">
            {value === null ? "—" : value.toLocaleString("en-US")}
          </span>
        )}
        {!loading && delta && (
          <span className="text-[13px] leading-[18px] text-ink-2 tabular">{delta}</span>
        )}
      </div>

      <p className="mt-auto pt-3 text-[13px] leading-[18px] text-mute">{caption}</p>
    </div>
  );
}
