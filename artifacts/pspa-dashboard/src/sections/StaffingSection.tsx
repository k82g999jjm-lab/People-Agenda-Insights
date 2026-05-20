import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";
import {
  PPLS,
  WEEK_LABELS,
  isOnBeachThisWeek,
  isOnLoA,
  isLoASoon,
  availableInNext2Weeks,
  PPL,
} from "@/data/pspa";
import { KpiCard } from "@/components/KpiCard";
import { DrillDialog } from "@/components/DrillDialog";
import { PplTable } from "@/components/PplTable";

const LEAVE_RX = /\b(leave|loa|sabbatical|maternity|paternity)\b/i;
const HOLIDAY_RX = /\b(eid|public holiday|holiday)\b/i;
const AVAIL_RX = /\bavailable\b/i;

function fmtWeek(iso: string) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  return { day: String(day), month };
}

const BUCKETS = [
  { label: "0–20%", min: 0, max: 0.2 },
  { label: "20–40%", min: 0.2, max: 0.4 },
  { label: "40–60%", min: 0.4, max: 0.6 },
  { label: "60–80%", min: 0.6, max: 0.8 },
  { label: "80–100%+", min: 0.8, max: 999 },
];

type DrillKey =
  | { kind: "beach" }
  | { kind: "soon" }
  | { kind: "loa" }
  | { kind: "loa-soon" }
  | { kind: "bucket"; label: string }
  | { kind: "week"; weekIdx: number; mode: "leave" | "available" }
  | null;

export function StaffingSection() {
  const [drill, setDrill] = useState<DrillKey>(null);

  const primary = useMemo(() => PPLS.filter((p) => p.isPrimary), []);

  const beach = useMemo(() => primary.filter(isOnBeachThisWeek), [primary]);
  const upcoming = useMemo(() => primary.filter(availableInNext2Weeks), [primary]);
  const loa = useMemo(() => primary.filter(isOnLoA), [primary]);
  const loaSoon = useMemo(() => primary.filter(isLoASoon), [primary]);

  const weekly = useMemo(() => {
    return WEEK_LABELS.map((iso, i) => {
      const onLeave: PPL[] = [];
      const onHoliday: PPL[] = [];
      const available: PPL[] = [];
      for (const p of primary) {
        const v = (p.weeks[i] || "").trim();
        if (HOLIDAY_RX.test(v)) onHoliday.push(p);
        else if (LEAVE_RX.test(v)) onLeave.push(p);
        else if (AVAIL_RX.test(v)) available.push(p);
      }
      const holiday = onHoliday.length > 0 ? onHoliday[0].weeks[i].trim() : null;
      return { iso, ...fmtWeek(iso), onLeave, available, onHoliday, holiday };
    });
  }, [primary]);

  const bbBuckets = useMemo(() => {
    const counts = BUCKETS.map((b) => ({ label: b.label, people: [] as PPL[] }));
    for (const p of primary) {
      const v = p.cdBB;
      if (v == null) continue;
      const idx = BUCKETS.findIndex((b) => v >= b.min && v < b.max);
      if (idx >= 0) counts[idx].people.push(p);
      else if (v >= 0.8) counts[counts.length - 1].people.push(p);
    }
    return counts;
  }, [primary]);

  const chartData = bbBuckets.map((b) => ({ name: b.label, count: b.people.length }));

  let drillTitle = "";
  let drillDesc = "";
  let drillRows: PPL[] = [];
  let extra: React.ReactNode = null;

  if (drill?.kind === "beach") {
    drillTitle = `On the beach — week of ${WEEK_LABELS[0]}`;
    drillDesc = `${beach.length} PPLs without staffing this week`;
    drillRows = beach;
  } else if (drill?.kind === "soon") {
    drillTitle = `Available in the next 2 weeks`;
    drillDesc = `${upcoming.length} PPLs flagged "available" in weeks of ${WEEK_LABELS[1]} or ${WEEK_LABELS[2]}`;
    drillRows = upcoming;
    extra = (
      <p className="text-xs text-muted-foreground mb-2">
        Based on the weekly availability columns in the source sheet. Upload a refreshed sheet to update.
      </p>
    );
  } else if (drill?.kind === "loa") {
    drillTitle = "Currently on Leave of Absence";
    drillDesc = `${loa.length} PPLs on LoA this week`;
    drillRows = loa;
  } else if (drill?.kind === "loa-soon") {
    drillTitle = "On LoA in the next 4 weeks";
    drillDesc = `${loaSoon.length} PPLs scheduled for LoA`;
    drillRows = loaSoon;
  } else if (drill?.kind === "bucket") {
    drillTitle = `CD Billability ${drill.label}`;
    const bucket = bbBuckets.find((b) => b.label === drill.label);
    drillRows = bucket?.people ?? [];
    drillDesc = `${drillRows.length} PPLs with CD BB in this range`;
  } else if (drill?.kind === "week") {
    const w = weekly[drill.weekIdx];
    drillRows = drill.mode === "leave" ? w.onLeave : w.available;
    drillTitle =
      drill.mode === "leave"
        ? `On leave — week of ${w.day} ${w.month}`
        : `Available — week of ${w.day} ${w.month}`;
    drillDesc = `${drillRows.length} PPLs`;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label="On the beach (this week)"
          value={beach.length}
          sub={`Week of ${WEEK_LABELS[0]}`}
          accent={beach.length > 5 ? "red" : "amber"}
          onClick={() => setDrill({ kind: "beach" })}
        />
        <KpiCard
          label="Available next 2 weeks"
          value={upcoming.length}
          sub="Flagged 'available' in upcoming weeks"
          accent="blue"
          onClick={() => setDrill({ kind: "soon" })}
        />
        <KpiCard
          label="On LoA now"
          value={loa.length}
          sub="Leave / Mat / Pat / FlexLeave"
          onClick={() => setDrill({ kind: "loa" })}
        />
        <KpiCard
          label="On LoA soon"
          value={loaSoon.length}
          sub="In the next 4-week window"
          accent="amber"
          onClick={() => setDrill({ kind: "loa-soon" })}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-card-border bg-card p-5 shadow-xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Availability snapshot — next {weekly.length} weeks
          </h3>
          <div className="mt-4">
            <div className="grid grid-cols-[1fr_1.2fr_1fr] gap-x-2 pb-2 border-b text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <div>Week of</div>
              <div>On leave</div>
              <div>Available</div>
            </div>
            {weekly.map((w, i) => {
              const isHoliday = w.onHoliday.length === primary.length && w.onHoliday.length > 0;
              return (
                <div
                  key={w.iso}
                  className="grid grid-cols-[1fr_1.2fr_1fr] items-center gap-x-2 py-3 border-b last:border-0"
                >
                  <div>
                    <div className="text-lg font-semibold leading-tight">{w.day}</div>
                    <div className="text-xs text-muted-foreground leading-tight">{w.month}</div>
                  </div>
                  {isHoliday ? (
                    <div className="col-span-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 dark:bg-rose-900/50 px-3 py-1 text-xs font-semibold text-rose-900 dark:text-rose-100 border border-rose-300/70">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        Public holiday · {w.holiday} (all {w.onHoliday.length} PPLs off)
                      </span>
                    </div>
                  ) : (
                    <>
                      <div>
                        {w.onLeave.length > 0 ? (
                          <button
                            onClick={() => setDrill({ kind: "week", weekIdx: i, mode: "leave" })}
                            className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/50 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-200 dark:hover:bg-amber-900/70 transition"
                          >
                            {w.onLeave.length} PPL{w.onLeave.length === 1 ? "" : "s"}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">0</span>
                        )}
                      </div>
                      <div>
                        {w.available.length > 0 ? (
                          <button
                            onClick={() => setDrill({ kind: "week", weekIdx: i, mode: "available" })}
                            className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-3 py-1 text-xs font-semibold text-emerald-900 dark:text-emerald-100 hover:bg-emerald-200 dark:hover:bg-emerald-900/70 transition"
                          >
                            {w.available.length} PPL{w.available.length === 1 ? "" : "s"}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
            Counts read directly from the weekly columns in the source sheet ("leave" / "available"
            / "Eid"). Cells marked with a project, "tbc" or "50" are treated as staffed and excluded.
          </p>
        </div>

        <div className="lg:col-span-3 rounded-lg border border-card-border bg-card p-5 shadow-xs">
        <h3 className="text-base font-semibold">Billability distribution (CD BB)</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Number of PPLs in each billability range. Click a bar to see names.
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--popover-border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar
                dataKey="count"
                radius={[6, 6, 0, 0]}
                cursor="pointer"
                onClick={(d: any) => setDrill({ kind: "bucket", label: d.name })}
              >
                <LabelList
                  dataKey="count"
                  position="top"
                  style={{ fill: "hsl(var(--foreground))", fontSize: 13, fontWeight: 600 }}
                />
                {chartData.map((d, i) => {
                  // Low billability = warmer red, high = BCG green
                  const colors = [
                    "hsl(0 72% 48%)",
                    "hsl(18 85% 52%)",
                    "hsl(38 92% 52%)",
                    "hsl(152 70% 38%)",
                    "hsl(159 100% 18%)",
                  ];
                  return <Cell key={i} fill={colors[i]} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        </div>
      </div>

      <DrillDialog
        open={!!drill}
        onOpenChange={(o) => !o && setDrill(null)}
        title={drillTitle}
        description={drillDesc}
      >
        {extra}
        <PplTable rows={drillRows} />
      </DrillDialog>
    </div>
  );
}
