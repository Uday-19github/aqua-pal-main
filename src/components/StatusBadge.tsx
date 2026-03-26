import { SensorStatus } from "@/lib/sensor-data";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: SensorStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize",
        status === "safe" && "bg-success/15 text-success",
        status === "warning" && "bg-warning/15 text-warning",
        status === "critical" && "bg-critical/15 text-critical",
        className
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          status === "safe" && "bg-success",
          status === "warning" && "bg-warning animate-pulse",
          status === "critical" && "bg-critical animate-pulse"
        )}
      />
      {status}
    </span>
  );
}
