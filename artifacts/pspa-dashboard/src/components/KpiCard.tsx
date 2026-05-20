import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  onClick?: () => void;
  accent?: "default" | "amber" | "green" | "red" | "blue";
  className?: string;
  indicative?: boolean;
};

const accentMap = {
  default: "bg-card",
  amber: "bg-amber-50 dark:bg-amber-950/40",
  green: "bg-[hsl(159_60%_96%)] dark:bg-emerald-950/40",
  red: "bg-rose-50 dark:bg-rose-950/40",
  blue: "bg-[hsl(0_0%_97%)] dark:bg-sky-950/40",
};

export function KpiCard({
  label,
  value,
  sub,
  onClick,
  accent = "default",
  className,
  indicative,
}: Props) {
  const interactive = !!onClick;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      className={cn(
        "relative text-left rounded-lg border border-card-border p-4 shadow-xs transition-all w-full",
        accentMap[accent],
        interactive && "hover:shadow-md hover:-translate-y-0.5 cursor-pointer",
        !interactive && "cursor-default",
        indicative && "border-dashed border-amber-400/70",
        className,
      )}
    >
      {indicative && (
        <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-100 border border-amber-300/80">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Indicative · pending data
        </span>
      )}
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground pr-2">
        {label}
      </div>
      <div
        className={cn(
          "mt-2 text-3xl font-semibold tabular-nums",
          indicative ? "text-foreground/70 italic" : "text-foreground",
        )}
      >
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
      {interactive && (
        <div className="mt-2 text-[10px] uppercase tracking-wider text-primary/70 font-medium">
          Click to view names →
        </div>
      )}
    </button>
  );
}
