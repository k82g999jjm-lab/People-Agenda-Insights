import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LabelList,
} from "recharts";
import { PPLS, isArabicSpeaker, tier, PPL } from "@/data/pspa";
import { KpiCard } from "@/components/KpiCard";
import { DrillDialog } from "@/components/DrillDialog";
import { PplTable } from "@/components/PplTable";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TIERS = ["Partner", "Principal", "PL", "Consultant"] as const;
const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"];

type DrillKey =
  | { kind: "all" }
  | { kind: "tier"; tier: string }
  | { kind: "arabic" }
  | { kind: "arabic-tier"; tier: string }
  | null;

export function OverallSection() {
  const [mdpCount, setMdpCount] = useState<number>(13); // editable; default = # of Partners on the list
  const [drill, setDrill] = useState<DrillKey>(null);

  const primary = useMemo(() => PPLS.filter((p) => p.isPrimary), []);
  const secondary = useMemo(() => PPLS.filter((p) => !p.isPrimary), []);

  const byTier = useMemo(() => {
    const m: Record<string, PPL[]> = {};
    for (const t of TIERS) m[t] = [];
    for (const p of primary) {
      const t = tier(p.jobTitle);
      if (t in m) m[t].push(p);
    }
    return m;
  }, [primary]);

  const arabicByTier = useMemo(() => {
    const m: Record<string, PPL[]> = {};
    for (const t of TIERS) m[t] = byTier[t].filter(isArabicSpeaker);
    return m;
  }, [byTier]);

  const totalArabic = useMemo(() => primary.filter(isArabicSpeaker), [primary]);

  const cohortChart = TIERS.map((t, i) => ({
    name: t,
    total: byTier[t].length,
    arabic: arabicByTier[t].length,
    nonArabic: byTier[t].length - arabicByTier[t].length,
    fill: COLORS[i],
  }));

  const arabicPie = [
    { name: "Arabic speakers", value: totalArabic.length, fill: "hsl(var(--chart-1))" },
    {
      name: "Non-Arabic",
      value: primary.length - totalArabic.length,
      fill: "hsl(var(--muted))",
    },
  ];

  const ratio = mdpCount > 0 ? (primary.length / mdpCount).toFixed(1) : "—";

  let drillTitle = "";
  let drillDesc = "";
  let drillRows: PPL[] = [];
  if (drill?.kind === "all") {
    drillTitle = "All PSPA Primary PPLs";
    drillDesc = `${primary.length} people affiliated as primary`;
    drillRows = primary;
  } else if (drill?.kind === "tier") {
    drillTitle = `${drill.tier}s in PSPA`;
    drillDesc = `${byTier[drill.tier].length} ${drill.tier.toLowerCase()}${byTier[drill.tier].length === 1 ? "" : "s"}`;
    drillRows = byTier[drill.tier];
  } else if (drill?.kind === "arabic") {
    drillTitle = "Arabic speakers across PSPA";
    drillDesc = `${totalArabic.length} of ${primary.length} (${pct(totalArabic.length, primary.length)})`;
    drillRows = totalArabic;
  } else if (drill?.kind === "arabic-tier") {
    drillTitle = `Arabic-speaking ${drill.tier}s`;
    drillDesc = `${arabicByTier[drill.tier].length} of ${byTier[drill.tier].length} ${drill.tier.toLowerCase()}s`;
    drillRows = arabicByTier[drill.tier];
  }

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label="Total PPLs (Primary)"
          value={primary.length}
          sub={`+${secondary.length} as secondary PA`}
          onClick={() => setDrill({ kind: "all" })}
          accent="green"
        />
        <KpiCard
          label="Arabic speakers"
          value={`${totalArabic.length}`}
          sub={`${pct(totalArabic.length, primary.length)} of primary PPLs`}
          onClick={() => setDrill({ kind: "arabic" })}
          accent="amber"
        />
        <KpiCard
          label="MDPs : PPLs"
          value={`1 : ${ratio}`}
          sub={`${mdpCount} MDPs · ${primary.length} PPLs`}
        />
        <div className="rounded-lg border border-card-border bg-card p-4 shadow-xs">
          <Label htmlFor="mdp" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            MDP count (editable)
          </Label>
          <Input
            id="mdp"
            type="number"
            min={0}
            value={mdpCount}
            onChange={(e) => setMdpCount(Math.max(0, Number(e.target.value) || 0))}
            className="mt-2"
          />
          <div className="mt-1 text-xs text-muted-foreground">
            Update with the actual MDP count when ready.
          </div>
        </div>
      </div>

      {/* Cohort bar + arabic by cohort */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-card-border bg-card p-5 shadow-xs">
          <h3 className="text-base font-semibold">PPLs by cohort</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Each bar's full height is the cohort total; the dark green portion shows Arabic
            speakers within that cohort. Click a segment to view names.
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cohortChart}
                margin={{ top: 24, right: 10, left: 0, bottom: 0 }}
                barCategoryGap="30%"
              >
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--popover-border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(value: number, name: string) => [`${value} PPLs`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="arabic"
                  name="Arabic speakers"
                  stackId="cohort"
                  fill="hsl(var(--chart-1))"
                  cursor="pointer"
                  onClick={(d: any) => setDrill({ kind: "arabic-tier", tier: d.name })}
                >
                  <LabelList
                    dataKey="arabic"
                    position="center"
                    style={{ fill: "white", fontSize: 12, fontWeight: 700 }}
                    formatter={(v: number) => (v > 0 ? v : "")}
                  />
                </Bar>
                <Bar
                  dataKey="nonArabic"
                  name="Non-Arabic"
                  stackId="cohort"
                  fill="hsl(var(--chart-2))"
                  radius={[6, 6, 0, 0]}
                  cursor="pointer"
                  onClick={(d: any) => setDrill({ kind: "tier", tier: d.name })}
                >
                  <LabelList
                    dataKey="nonArabic"
                    position="center"
                    style={{ fill: "hsl(158 40% 15%)", fontSize: 12, fontWeight: 700 }}
                    formatter={(v: number) => (v > 0 ? v : "")}
                  />
                  <LabelList
                    dataKey="total"
                    position="top"
                    style={{ fill: "hsl(var(--foreground))", fontSize: 13, fontWeight: 700 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {TIERS.map((t) => (
              <button
                key={t}
                onClick={() => setDrill({ kind: "tier", tier: t })}
                className="rounded-md border border-card-border px-2 py-2 text-left hover-elevate"
              >
                <div className="font-medium">{t}</div>
                <div className="text-muted-foreground tabular-nums">
                  {byTier[t].length} total · {arabicByTier[t].length} Arabic
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-card-border bg-card p-5 shadow-xs">
          <h3 className="text-base font-semibold">Arabic speaker share</h3>
          <p className="text-xs text-muted-foreground mb-4">Across all PSPA primary PPLs.</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={arabicPie}
                  dataKey="value"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {arabicPie.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--popover-border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-center">
            <div className="text-3xl font-semibold tabular-nums">
              {pct(totalArabic.length, primary.length)}
            </div>
            <div className="text-xs text-muted-foreground">
              {totalArabic.length} of {primary.length} are Arabic speakers
            </div>
          </div>
        </div>
      </div>

      <DrillDialog
        open={!!drill}
        onOpenChange={(o) => !o && setDrill(null)}
        title={drillTitle}
        description={drillDesc}
      >
        <PplTable rows={drillRows} />
      </DrillDialog>
    </div>
  );
}

function pct(n: number, d: number) {
  if (d === 0) return "0%";
  return `${Math.round((n / d) * 100)}%`;
}
