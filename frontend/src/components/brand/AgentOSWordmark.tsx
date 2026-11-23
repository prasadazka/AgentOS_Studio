import AgentOSMark from "./AgentOSMark";
import { cn } from "@/lib/utils";

/** Mark + "Agent OS" lockup. Size is driven by the wordmark's font-size. */
export default function AgentOSWordmark({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <AgentOSMark tone="brand" className={cn("h-[0.8em] w-auto", markClassName)} />
      <span className="font-display font-medium leading-none tracking-[-0.02em] text-primary-500">
        Agent OS
      </span>
    </div>
  );
}
