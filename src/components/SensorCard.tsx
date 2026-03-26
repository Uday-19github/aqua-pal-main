import { getSensorStatus } from "@/lib/sensor-data";
import { StatusBadge } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface SensorCardProps {
  title: string;
  value: number;
  unit: string;
  param: string;
  icon: LucideIcon;
  className?: string;
}

export function SensorCard({ title, value, unit, param, icon: Icon, className }: SensorCardProps) {
  const status = getSensorStatus(param, value);

  return (
    <div className={cn("glass-card rounded-xl p-5 transition-all duration-300 hover:shadow-[var(--shadow-elevated)] animate-fade-in", className)}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p className="text-2xl font-bold text-foreground">
        {value.toFixed(1)}
        <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>
      </p>
    </div>
  );
}
