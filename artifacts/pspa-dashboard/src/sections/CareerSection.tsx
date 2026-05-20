import { useMemo, useState } from "react";
import { PPLS, PPL, tier } from "@/data/pspa";
import { KpiCard } from "@/components/KpiCard";
import { DrillDialog } from "@/components/DrillDialog";
import { PplTable } from "@/components/PplTable";

type DrillKey = "noPlatform" | null;

export function CareerSection() {
  const [drill, setDrill] = useState<DrillKey>(null);

  const primary = useMemo(() => PPLS.filter((p) => p.isPrimary), []);

  // PPLs with >12 months tenure (CDX > 12) and no platform.
  // For PLs, "Platform" column should hold their platform assignment; empty/N/A means none.
  // For Partners/Principals, platform is the sector lead column ("PA Lead") on this sheet,
  // so we only apply the no-platform check to Project Leaders.
  const plsNoPlatform = useMemo(() => {
    return primary.filter((p) => {
      if (tier(p.jobTitle) !== "PL") return false;
      if ((p.cdx ?? 0) <= 12) return false;
      const plat = (p.platform || "").trim().toLowerCase();
      return plat === "" || plat === "n/a" || plat === "tbc";
    });
  }, [primary]);

  let drillTitle = "";
  let drillDesc = "";
  let drillRows: PPL[] = [];
  if (drill === "noPlatform") {
    drillTitle = "PLs with >12 months tenure and no platform";
    drillDesc = `${plsNoPlatform.length} PLs identified from the May 15, 2026 snapshot`;
    drillRows = plsNoPlatform;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <KpiCard
          label="On CM (Career Management)"
          value="—"
          sub="CM data not yet loaded — see note below"
        />
        <KpiCard
          label="CM1 vs CM2 split"
          value="—"
          sub="CM data not yet loaded — see note below"
        />
        <KpiCard
          label="PLs >12mo with no platform"
          value={plsNoPlatform.length}
          sub="Click to view names"
          accent="amber"
          onClick={() => setDrill("noPlatform")}
        />
      </div>

      <div className="rounded-lg border border-card-border bg-card p-5 shadow-xs">
        <h3 className="text-base font-semibold">PLs without a platform (tenure &gt; 12 months)</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Project Leaders who have been at PL level for more than 12 months (CDX &gt; 12) and have
          no platform assignment in the source sheet.
        </p>
        {plsNoPlatform.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">
            No PLs match this filter.
          </div>
        ) : (
          <PplTable
            rows={plsNoPlatform}
            columns={[
              { key: "name", label: "Name", render: (p) => <span className="font-medium">{p.name}</span> },
              { key: "cohort", label: "Cohort" },
              {
                key: "cdx",
                label: "Tenure (mo)",
                className: "text-right tabular-nums",
                render: (p) => p.cdx ?? "—",
              },
              { key: "office", label: "Office" },
              {
                key: "platform",
                label: "Platform",
                render: (p) => (
                  <span className="text-muted-foreground italic">
                    {p.platform?.trim() || "—"}
                  </span>
                ),
              },
              {
                key: "comments",
                label: "Comments",
                render: (p) => <span className="text-xs text-muted-foreground">{p.availabilityComments}</span>,
              },
            ]}
          />
        )}
      </div>

      <div className="rounded-lg border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 p-5">
        <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-100">
          Career Management (CM) data not yet provided
        </h4>
        <p className="text-xs mt-1 text-amber-900/80 dark:text-amber-200/80 leading-relaxed">
          The PSPA overview sheet doesn't include CM status (CM1 / CM2) or CM tenure. Once you
          share a sheet that flags who is currently on CM and their CM tier, this section will
          light up with the same drill-down behaviour as the others.
        </p>
      </div>

      <DrillDialog
        open={!!drill}
        onOpenChange={(o) => !o && setDrill(null)}
        title={drillTitle}
        description={drillDesc}
      >
        <PplTable
          rows={drillRows}
          columns={[
            { key: "name", label: "Name", render: (p) => <span className="font-medium">{p.name}</span> },
            { key: "cohort", label: "Cohort" },
            {
              key: "cdx",
              label: "Tenure (mo)",
              className: "text-right tabular-nums",
              render: (p) => p.cdx ?? "—",
            },
            { key: "office", label: "Office" },
            {
              key: "platform",
              label: "Platform",
              render: (p) => (
                <span className="text-muted-foreground italic">
                  {p.platform?.trim() || "—"}
                </span>
              ),
            },
          ]}
        />
      </DrillDialog>
    </div>
  );
}
