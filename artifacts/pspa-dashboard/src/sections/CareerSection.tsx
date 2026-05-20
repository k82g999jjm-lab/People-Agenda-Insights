import { useMemo, useState } from "react";
import { PPLS, PPL, tier } from "@/data/pspa";
import { KpiCard } from "@/components/KpiCard";
import { DrillDialog } from "@/components/DrillDialog";
import { PplTable } from "@/components/PplTable";

type DrillKey = "noPlatform" | "onCM" | "cmSplit" | null;

// INDICATIVE / PLACEHOLDER DATA — replace once CM tracking sheet is provided.
// Picked at ~15% of primary PPLs to give a realistic-feeling shape, deterministic.
const INDICATIVE_CM_NAMES = [
  "Indicative PPL A",
  "Indicative PPL B",
  "Indicative PPL C",
  "Indicative PPL D",
  "Indicative PPL E",
  "Indicative PPL F",
  "Indicative PPL G",
  "Indicative PPL H",
  "Indicative PPL I",
  "Indicative PPL J",
  "Indicative PPL K",
  "Indicative PPL L",
];
const INDICATIVE_CM1_COUNT = 7;
const INDICATIVE_CM2_COUNT = 5;

export function CareerSection() {
  const [drill, setDrill] = useState<DrillKey>(null);

  const primary = useMemo(() => PPLS.filter((p) => p.isPrimary), []);

  const plsNoPlatform = useMemo(() => {
    return primary.filter((p) => {
      if (tier(p.jobTitle) !== "PL") return false;
      if ((p.cdx ?? 0) <= 12) return false;
      const plat = (p.platform || "").trim().toLowerCase();
      return plat === "" || plat === "n/a" || plat === "tbc";
    });
  }, [primary]);

  const indicativeOnCM = INDICATIVE_CM1_COUNT + INDICATIVE_CM2_COUNT;

  let drillTitle = "";
  let drillDesc = "";
  let drillContent: React.ReactNode = null;

  if (drill === "noPlatform") {
    drillTitle = "PLs with >12 months tenure and no platform";
    drillDesc = `${plsNoPlatform.length} PLs identified from the May 15, 2026 snapshot`;
    drillContent = <PplTable rows={plsNoPlatform} columns={plColumns} />;
  } else if (drill === "onCM" || drill === "cmSplit") {
    drillTitle =
      drill === "onCM"
        ? "PPLs currently on CM (indicative)"
        : "CM1 vs CM2 split (indicative)";
    drillDesc =
      "Placeholder names shown while the CM tracking sheet is pending. Real names will replace these once the source is uploaded.";
    drillContent = <IndicativeCmTable />;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Combined Career Management card (indicative) */}
        <div className="lg:col-span-2 rounded-lg border border-dashed border-amber-400/70 bg-amber-50/40 dark:bg-amber-950/20 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Career Management
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-100 border border-amber-300/80">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Indicative · pending data
            </span>
          </div>
          <div className="grid grid-cols-3 divide-x divide-amber-200/70 dark:divide-amber-900/40 mt-3">
            <CmCell
              label="On CM"
              count={indicativeOnCM}
              total={primary.length}
              denomLabel="of primary PPLs"
              onClick={() => setDrill("onCM")}
            />
            <CmCell
              label="CM1"
              count={INDICATIVE_CM1_COUNT}
              total={indicativeOnCM}
              denomLabel="of CM cohort"
              onClick={() => setDrill("cmSplit")}
            />
            <CmCell
              label="CM2"
              count={INDICATIVE_CM2_COUNT}
              total={indicativeOnCM}
              denomLabel="of CM cohort"
              onClick={() => setDrill("cmSplit")}
            />
          </div>
          <p className="px-5 py-3 border-t border-amber-200/70 dark:border-amber-900/40 text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed bg-amber-50/60 dark:bg-amber-950/30">
            Placeholder figures — upload a sheet flagging who is on CM (and their CM1 / CM2 tier)
            and these will populate with real names automatically.
          </p>
        </div>

        {/* PLs no platform card (real data) */}
        <PlNoPlatformCard
          rows={plsNoPlatform}
          totalPLs={primary.filter((p) => tier(p.jobTitle) === "PL").length}
          onClick={() => setDrill("noPlatform")}
        />
      </div>

      <div className="rounded-lg border border-card-border bg-card shadow-xs overflow-hidden">
        <div className="p-5 pb-3">
          <div className="flex items-baseline justify-between gap-3 flex-wrap">
            <h3 className="text-base font-semibold">
              PLs without a platform{" "}
              <span className="text-muted-foreground font-normal">(tenure &gt; 12 months)</span>
            </h3>
            <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold tabular-nums text-secondary-foreground">
              {plsNoPlatform.length} PLs
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Project Leaders at PL level for more than 12 months (CDX &gt; 12) with no platform
            assignment in the source sheet.
          </p>
        </div>
        {plsNoPlatform.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8 text-center border-t">
            No PLs match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/60 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="text-left font-semibold py-2.5 px-5">Name</th>
                  <th className="text-left font-semibold py-2.5 px-3">Cohort</th>
                  <th className="text-right font-semibold py-2.5 px-3">Tenure</th>
                  <th className="text-left font-semibold py-2.5 px-3">Office</th>
                  <th className="text-left font-semibold py-2.5 px-3">Platform</th>
                  <th className="text-left font-semibold py-2.5 px-5">Comments</th>
                </tr>
              </thead>
              <tbody>
                {plsNoPlatform.map((p, i) => {
                  const tenure = p.cdx ?? null;
                  const tenureTone =
                    tenure == null
                      ? "text-muted-foreground"
                      : tenure >= 24
                        ? "text-rose-700 dark:text-rose-300"
                        : tenure >= 18
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-foreground";
                  const comment = (p.availabilityComments || "").trim();
                  const m = comment.match(/^(\d{3,5})\s*:\s*(.*)$/);
                  const reqCode = m?.[1] ?? null;
                  const reqText = m?.[2] ?? comment;
                  return (
                    <tr
                      key={p.name}
                      className={`border-t border-card-border hover:bg-muted/30 transition-colors ${i % 2 === 1 ? "bg-muted/15" : ""}`}
                    >
                      <td className="py-3 px-5 font-semibold text-foreground">{p.name}</td>
                      <td className="py-3 px-3">
                        <CohortPill cohort={p.cohort} />
                      </td>
                      <td className="py-3 px-3 text-right">
                        {tenure != null ? (
                          <span className={`inline-flex items-baseline gap-1 tabular-nums ${tenureTone}`}>
                            <span className="font-semibold text-sm">{tenure}</span>
                            <span className="text-[11px] text-muted-foreground">mo</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center rounded border border-card-border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {p.office}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-sm">
                        {p.platform?.trim() ? (
                          <span className="text-foreground">{p.platform.trim()}</span>
                        ) : (
                          <span className="text-muted-foreground/70">— none —</span>
                        )}
                      </td>
                      <td className="py-3 px-5 text-xs max-w-xs">
                        {comment ? (
                          <span className="inline-flex items-baseline gap-2">
                            {reqCode && (
                              <span className="inline-flex items-center rounded bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-semibold tabular-nums tracking-wide">
                                #{reqCode}
                              </span>
                            )}
                            <span className="text-foreground/80">{reqText}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground/60">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DrillDialog
        open={!!drill}
        onOpenChange={(o) => !o && setDrill(null)}
        title={drillTitle}
        description={drillDesc}
      >
        {drillContent}
      </DrillDialog>
    </div>
  );
}

function IndicativeCmTable() {
  const rows = INDICATIVE_CM_NAMES.slice(0, INDICATIVE_CM1_COUNT + INDICATIVE_CM2_COUNT).map(
    (name, i) => ({
      name,
      tier: i < INDICATIVE_CM1_COUNT ? "CM1" : "CM2",
      months: 3 + (i % 9),
    }),
  );
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-wide text-muted-foreground">
          <tr className="border-b text-left">
            <th className="py-2 px-2">Name</th>
            <th className="py-2 px-2">CM tier</th>
            <th className="py-2 px-2 text-right">Months on CM</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b last:border-0">
              <td className="py-2 px-2 italic text-muted-foreground">{r.name}</td>
              <td className="py-2 px-2">
                <span
                  className={
                    r.tier === "CM1"
                      ? "rounded-full bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 text-xs"
                      : "rounded-full bg-rose-100 dark:bg-rose-900/60 px-2 py-0.5 text-xs"
                  }
                >
                  {r.tier}
                </span>
              </td>
              <td className="py-2 px-2 text-right tabular-nums">{r.months}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-amber-900 dark:text-amber-200">
        Names and tenures are placeholders. Upload the CM sheet to replace them.
      </p>
    </div>
  );
}

const plColumns = [
  { key: "name", label: "Name", render: (p: PPL) => <span className="font-medium">{p.name}</span> },
  { key: "cohort", label: "Cohort", render: (p: PPL) => p.cohort },
  {
    key: "cdx",
    label: "Tenure (mo)",
    className: "text-right tabular-nums",
    render: (p: PPL) => p.cdx ?? "—",
  },
  { key: "office", label: "Office", render: (p: PPL) => p.office },
  {
    key: "platform",
    label: "Platform",
    render: (p: PPL) => (
      <span className="text-muted-foreground italic">{p.platform?.trim() || "—"}</span>
    ),
  },
  {
    key: "comments",
    label: "Comments",
    render: (p: PPL) => (
      <span className="text-xs text-muted-foreground">{p.availabilityComments}</span>
    ),
  },
];

function pct(n: number, d: number) {
  if (d === 0) return "0%";
  return `${Math.round((n / d) * 100)}%`;
}

function CohortPill({ cohort }: { cohort: string }) {
  const map: Record<string, string> = {
    PL1: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-900/60",
    PL2: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900/60",
    PL3: "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-900/60",
  };
  const cls =
    map[cohort] ??
    "bg-secondary text-secondary-foreground border-card-border";
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold border ${cls}`}
    >
      {cohort}
    </span>
  );
}

function CmCell({
  label,
  count,
  total,
  denomLabel,
  onClick,
}: {
  label: string;
  count: number;
  total: number;
  denomLabel: string;
  onClick: () => void;
}) {
  const share = total === 0 ? 0 : Math.round((count / total) * 100);
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left px-5 py-4 hover:bg-amber-100/40 dark:hover:bg-amber-900/30 transition"
    >
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums text-foreground leading-none">
          {count}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">/ {total}</span>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full bg-amber-200/60 dark:bg-amber-900/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-amber-500 dark:bg-amber-400 transition-[width] duration-500"
            style={{ width: `${share}%` }}
          />
        </div>
        <span className="text-xs font-semibold tabular-nums text-amber-900 dark:text-amber-200 min-w-[2.5rem] text-right">
          {share}%
        </span>
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">{denomLabel}</div>
    </button>
  );
}

function PlNoPlatformCard({
  rows,
  totalPLs,
  onClick,
}: {
  rows: PPL[];
  totalPLs: number;
  onClick: () => void;
}) {
  const cohortCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of rows) m.set(p.cohort, (m.get(p.cohort) ?? 0) + 1);
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [rows]);

  const share = totalPLs === 0 ? 0 : Math.round((rows.length / totalPLs) * 100);
  const cohortShades = ["bg-rose-500", "bg-rose-400", "bg-rose-300"];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left rounded-lg border border-card-border bg-card shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          PLs without a platform
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          Watchlist
        </span>
      </div>

      {/* Hero metric */}
      <div className="px-5 pt-4 flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-semibold tabular-nums text-foreground leading-none">
            {rows.length}
          </span>
          <span className="text-sm text-muted-foreground tabular-nums">of {totalPLs}</span>
        </div>
        <span className="inline-flex items-center rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 px-2 py-1 text-sm font-semibold tabular-nums text-rose-700 dark:text-rose-300">
          {share}%
        </span>
      </div>
      <div className="px-5 pt-1 text-xs text-muted-foreground">
        PL-level, tenured 12+ months, no platform assigned
      </div>

      {/* Cohort breakdown */}
      {cohortCounts.length > 0 && (
        <div className="mx-5 mt-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            By cohort
          </div>
          <div className="flex h-2 rounded-full overflow-hidden bg-muted">
            {cohortCounts.map(([cohort, n], i) => (
              <div
                key={cohort}
                className={cohortShades[i % cohortShades.length]}
                style={{ width: `${(n / rows.length) * 100}%` }}
                title={`${cohort}: ${n}`}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {cohortCounts.map(([cohort, n], i) => (
              <div key={cohort} className="flex items-center gap-1.5 text-xs">
                <span
                  className={`h-2 w-2 rounded-sm ${cohortShades[i % cohortShades.length]}`}
                />
                <span className="text-muted-foreground">{cohort}</span>
                <span className="font-semibold tabular-nums text-foreground">{n}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto px-5 pt-4 pb-4 text-[10px] uppercase tracking-wider text-primary font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
        View names <span>→</span>
      </div>
    </button>
  );
}
