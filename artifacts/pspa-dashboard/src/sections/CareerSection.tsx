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
            <button
              type="button"
              onClick={() => setDrill("onCM")}
              className="text-left px-5 py-4 hover:bg-amber-100/40 dark:hover:bg-amber-900/30 transition"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                On CM
              </div>
              <div className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                {indicativeOnCM}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {pct(indicativeOnCM, primary.length)} of primary PPLs
              </div>
            </button>
            <button
              type="button"
              onClick={() => setDrill("cmSplit")}
              className="text-left px-5 py-4 hover:bg-amber-100/40 dark:hover:bg-amber-900/30 transition"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                CM1
              </div>
              <div className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                {INDICATIVE_CM1_COUNT}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {pct(INDICATIVE_CM1_COUNT, indicativeOnCM)} of CM cohort
              </div>
            </button>
            <button
              type="button"
              onClick={() => setDrill("cmSplit")}
              className="text-left px-5 py-4 hover:bg-amber-100/40 dark:hover:bg-amber-900/30 transition"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                CM2
              </div>
              <div className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                {INDICATIVE_CM2_COUNT}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {pct(INDICATIVE_CM2_COUNT, indicativeOnCM)} of CM cohort
              </div>
            </button>
          </div>
          <p className="px-5 py-3 border-t border-amber-200/70 dark:border-amber-900/40 text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed bg-amber-50/60 dark:bg-amber-950/30">
            Placeholder figures — upload a sheet flagging who is on CM (and their CM1 / CM2 tier)
            and these will populate with real names automatically.
          </p>
        </div>

        {/* PLs no platform card (real data) */}
        <button
          type="button"
          onClick={() => setDrill("noPlatform")}
          className="text-left rounded-lg border border-card-border bg-card p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all"
        >
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            PLs &gt;12mo with no platform
          </div>
          <div className="mt-2 text-4xl font-semibold tabular-nums text-foreground">
            {plsNoPlatform.length}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Project Leaders at PL level &gt;12mo with no platform assigned
          </div>
          <div className="mt-3 text-[10px] uppercase tracking-wider text-primary/80 font-semibold">
            Click to view names →
          </div>
        </button>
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
                {plsNoPlatform.map((p, i) => (
                  <tr
                    key={p.name}
                    className={`border-t border-card-border hover:bg-muted/30 transition-colors ${i % 2 === 1 ? "bg-muted/15" : ""}`}
                  >
                    <td className="py-3 px-5 font-semibold text-foreground">{p.name}</td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground border border-card-border">
                        {p.cohort}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      {p.cdx != null ? (
                        <>
                          {p.cdx} <span className="text-muted-foreground text-xs">mo</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                      {p.office}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground italic">
                      {p.platform?.trim() || "—"}
                    </td>
                    <td className="py-3 px-5 text-xs text-muted-foreground max-w-xs">
                      {p.availabilityComments || ""}
                    </td>
                  </tr>
                ))}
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
