import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  onClick?: () => void;
  accent?: "default" | "amber" | "green" | "red" | "blue";
  className?: string;
};

const accentMap = {
  default: "bg-card",
  amber: "bg-amber-50 dark:bg-amber-950/40",
  green: "bg-emerald-50 dark:bg-emerald-950/40",
  red: "bg-rose-50 dark:bg-rose-950/40",
  blue: "bg-sky-50 dark:bg-sky-950/40",
};

export function KpiCard({ label, value, sub, onClick, accent = "default", className }: Props) {
  const interactive = !!onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      className={cn(
        "text-left rounded-lg border border-card-border p-4 shadow-xs transition-all w-full",
        accentMap[accent],
        interactive && "hover:shadow-md hover:-translate-y-0.5 cursor-pointer",
        !interactive && "cursor-default",
        className,
      )}
    >
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 text-3xl font-semibold text-foreground tabular-nums">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
      {interactive && (
        <div className="mt-2 text-[10px] uppercase tracking-wider text-primary/70 font-medium">
          Click to view names →
        </div>
      )}
    </button>
  );
}
