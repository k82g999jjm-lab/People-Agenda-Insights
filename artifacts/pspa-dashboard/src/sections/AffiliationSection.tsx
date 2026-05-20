import { useMemo, useState } from "react";
import { AFFILIATION_CANDIDATES, AffiliationCandidate } from "@/data/pspa";
import { KpiCard } from "@/components/KpiCard";
import { DrillDialog } from "@/components/DrillDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type DrillKey = "pipeline" | "waitlist" | "toAffiliate" | "noAffiliation" | null;

export function AffiliationSection() {
  const [openSlots, setOpenSlots] = useState<number>(3);
  const [drill, setDrill] = useState<DrillKey>(null);

  const groups = useMemo(() => {
    const all = AFFILIATION_CANDIDATES;
    const toAffiliate = all.filter((c) => /affiliate/i.test(c.bucket));
    const waitlist = all
      .filter((c) => /waitlist/i.test(c.bucket))
      .map((c) => ({ ...c, waitlistRank: parseInt(c.bucket.replace(/\D+/g, ""), 10) }))
      .sort((a, b) => (a.waitlistRank || 999) - (b.waitlistRank || 999));
    const noAffiliation = all.filter((c) => /no affiliation/i.test(c.bucket));
    return { all, toAffiliate, waitlist, noAffiliation };
  }, []);

  const filledNet = Math.min(openSlots, groups.toAffiliate.length);
  const remainingOpen = Math.max(0, openSlots - filledNet);

  let drillTitle = "";
  let drillDesc = "";
  let drillRows: (AffiliationCandidate & { waitlistRank?: number })[] = [];
  if (drill === "pipeline") {
    drillTitle = "Full PL affiliation pipeline";
    drillDesc = `${groups.all.length} candidates evaluated in May 2026 round`;
    drillRows = groups.all;
  } else if (drill === "waitlist") {
    drillTitle = "Waitlist (in rank order)";
    drillDesc = `${groups.waitlist.length} candidates currently on the waitlist`;
    drillRows = groups.waitlist;
  } else if (drill === "toAffiliate") {
    drillTitle = "Recommended to affiliate to PSPA";
    drillDesc = `${groups.toAffiliate.length} top candidates from May 2026 review`;
    drillRows = groups.toAffiliate;
  } else if (drill === "noAffiliation") {
    drillTitle = "Not recommended for affiliation";
    drillDesc = `${groups.noAffiliation.length} candidates`;
    drillRows = groups.noAffiliation;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-card-border bg-card p-4 shadow-xs">
          <Label htmlFor="slots" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Open affiliation slots
          </Label>
          <Input
            id="slots"
            type="number"
            min={0}
            value={openSlots}
            onChange={(e) => setOpenSlots(Math.max(0, Number(e.target.value) || 0))}
            className="mt-2"
          />
          <div className="mt-1 text-xs text-muted-foreground">
            {remainingOpen > 0
              ? `${remainingOpen} still unfilled after top picks`
              : "All slots can be filled from top picks"}
          </div>
        </div>

        <KpiCard
          label="In pipeline"
          value={groups.all.length}
          sub="Candidates evaluated in this round"
          accent="blue"
          onClick={() => setDrill("pipeline")}
        />
        <KpiCard
          label="Recommended to affiliate"
          value={groups.toAffiliate.length}
          sub="Top picks from May 2026 review"
          accent="green"
          onClick={() => setDrill("toAffiliate")}
        />
        <KpiCard
          label="On waitlist"
          value={groups.waitlist.length}
          sub="Click to view rank order"
          accent="amber"
          onClick={() => setDrill("waitlist")}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-card-border bg-card p-5 shadow-xs">
          <h3 className="text-base font-semibold">Recommended to affiliate</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Top-rated candidates with ≥3 MDP exposure and multiple top votes.
          </p>
          <CandidateList rows={groups.toAffiliate} />
        </div>

        <div className="rounded-lg border border-card-border bg-card p-5 shadow-xs">
          <h3 className="text-base font-semibold">Waitlist (in order)</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Ordered queue if additional slots open or top picks decline.
          </p>
          <CandidateList rows={groups.waitlist} showRank />
        </div>
      </div>

      <DrillDialog
        open={!!drill}
        onOpenChange={(o) => !o && setDrill(null)}
        title={drillTitle}
        description={drillDesc}
      >
        <CandidateList rows={drillRows} showRank={drill === "waitlist"} full />
      </DrillDialog>
    </div>
  );
}

function CandidateList({
  rows,
  showRank,
  full,
}: {
  rows: (AffiliationCandidate & { waitlistRank?: number })[];
  showRank?: boolean;
  full?: boolean;
}) {
  if (rows.length === 0) {
    return <div className="text-sm text-muted-foreground py-6 text-center">None.</div>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-wide text-muted-foreground">
          <tr className="border-b text-left">
            {showRank && <th className="py-2 px-2">#</th>}
            <th className="py-2 px-2">Name</th>
            <th className="py-2 px-2">Level</th>
            <th className="py-2 px-2 text-right">CDX</th>
            <th className="py-2 px-2 text-right">Exposure</th>
            <th className="py-2 px-2 text-right">Avg score</th>
            {full && <th className="py-2 px-2">Bucket</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.name} className="border-b last:border-0 hover:bg-muted/40">
              {showRank && (
                <td className="py-2 px-2 font-semibold tabular-nums">
                  {c.waitlistRank ?? "—"}
                </td>
              )}
              <td className="py-2 px-2 font-medium">{c.name}</td>
              <td className="py-2 px-2">{c.level}</td>
              <td className="py-2 px-2 text-right tabular-nums">{c.cdx ?? "—"}</td>
              <td className="py-2 px-2 text-right tabular-nums">{c.exposure ?? "—"} MDPs</td>
              <td className="py-2 px-2 text-right tabular-nums">{c.avgScore?.toFixed(2) ?? "—"}</td>
              {full && (
                <td className="py-2 px-2 text-xs text-muted-foreground">{c.bucket}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
