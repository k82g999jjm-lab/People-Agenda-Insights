import { useMemo, useState } from "react";
import { AFFILIATION_CANDIDATES, AffiliationCandidate } from "@/data/pspa";
import { KpiCard } from "@/components/KpiCard";
import { DrillDialog } from "@/components/DrillDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CandidateRow = AffiliationCandidate & { waitlistRank?: number };
type DrillKey = "pipeline" | "waitlist" | "toAffiliate" | "noAffiliation" | null;
type StatusKind = "affiliate" | "waitlist" | "no";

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

  // Group "ready to affiliate" by category for sectioned display
  const toAffiliateByCategory = useMemo(() => {
    const map = new Map<string, CandidateRow[]>();
    for (const c of groups.toAffiliate) {
      const key = simplifyCategory(c.category);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }
    return Array.from(map.entries());
  }, [groups.toAffiliate]);

  const filledNet = Math.min(openSlots, groups.toAffiliate.length);
  const remainingOpen = Math.max(0, openSlots - filledNet);

  let drillTitle = "";
  let drillDesc = "";
  let drillRows: CandidateRow[] = [];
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

      {/* Ready to affiliate — grouped by category */}
      <div className="space-y-4">
        {toAffiliateByCategory.map(([category, rows]) => (
          <CandidateCard
            key={category}
            title={`Ready to affiliate — ${category}`}
            rows={rows}
            defaultStatus="affiliate"
          />
        ))}
      </div>

      {/* Waitlist */}
      <CandidateCard
        title="Waitlist — in order"
        subtitle="Ordered queue if additional slots open or top picks decline."
        rows={groups.waitlist}
        showRank
        defaultStatus="waitlist"
      />

      <DrillDialog
        open={!!drill}
        onOpenChange={(o) => !o && setDrill(null)}
        title={drillTitle}
        description={drillDesc}
      >
        <CandidateCard
          rows={drillRows}
          showRank={drill === "waitlist"}
          flat
          defaultStatus={
            drill === "toAffiliate"
              ? "affiliate"
              : drill === "waitlist"
                ? "waitlist"
                : drill === "noAffiliation"
                  ? "no"
                  : undefined
          }
        />
      </DrillDialog>
    </div>
  );
}

function CandidateCard({
  title,
  subtitle,
  rows,
  showRank,
  defaultStatus,
  flat,
}: {
  title?: string;
  subtitle?: string;
  rows: CandidateRow[];
  showRank?: boolean;
  defaultStatus?: StatusKind;
  flat?: boolean;
}) {
  const wrapperClass = flat
    ? ""
    : "rounded-lg border border-card-border bg-card p-5 shadow-xs";

  return (
    <div className={wrapperClass}>
      {title && (
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
      )}
      {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      {rows.length === 0 ? (
        <div className="text-sm text-muted-foreground py-6 text-center">None.</div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                {showRank && <th className="py-2 pr-3 w-10">#</th>}
                <th className="py-2 pr-3">Candidate</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2 pr-3">CDX</th>
                <th className="py-2 pr-3">MDP exp.</th>
                <th className="py-2 pr-3">Avg score</th>
                <th className="py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={`${c.name}-${c.rank}`} className="border-b last:border-0">
                  {showRank && (
                    <td className="py-3 pr-3 text-base font-semibold tabular-nums text-muted-foreground">
                      {c.waitlistRank ?? c.rank}
                    </td>
                  )}
                  <td className="py-3 pr-3 font-semibold text-foreground leading-tight">
                    {c.name}
                  </td>
                  <td className="py-3 pr-3">
                    <LevelPill level={c.level} />
                  </td>
                  <td className="py-3 pr-3 tabular-nums">{c.cdx ?? "—"}</td>
                  <td className="py-3 pr-3 tabular-nums">
                    {c.exposure ?? "—"}{" "}
                    <span className="text-muted-foreground">MDPs</span>
                  </td>
                  <td className="py-3 pr-3 tabular-nums">
                    {c.avgScore?.toFixed(2) ?? "—"}
                  </td>
                  <td className="py-3 pr-3">
                    <StatusPill bucket={c.bucket} fallback={defaultStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted-foreground">
            Score: 1 = Top · 2 = Good · 3 = Unclear · 4 = Not suitable
          </p>
        </div>
      )}
    </div>
  );
}

function LevelPill({ level }: { level: string }) {
  const short = level.match(/Project Leader/i)
    ? "PL"
    : level.match(/Consultant/i)
      ? "C"
      : level.match(/Principal/i)
        ? "PR"
        : level.match(/Associate/i)
          ? "AD"
          : level.slice(0, 3).toUpperCase();
  const isPL = short === "PL";
  return (
    <span
      title={level}
      className={
        isPL
          ? "inline-flex items-center justify-center min-w-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 text-xs font-semibold text-emerald-900 dark:text-emerald-100 border border-emerald-300/70"
          : "inline-flex items-center justify-center min-w-8 rounded-full bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:text-amber-100 border border-amber-300/70"
      }
    >
      {short}
    </span>
  );
}

function StatusPill({ bucket, fallback }: { bucket: string; fallback?: StatusKind }) {
  let kind: StatusKind = fallback ?? "affiliate";
  let label = bucket;
  if (/affiliate/i.test(bucket)) {
    kind = "affiliate";
    label = "AFFILIATE";
  } else if (/waitlist/i.test(bucket)) {
    kind = "waitlist";
    const num = bucket.match(/\d+/)?.[0];
    label = num ? `WAITLIST · #${num}` : "WAITLIST";
  } else if (/no affiliation/i.test(bucket)) {
    kind = "no";
    label = "NO AFFILIATION";
  }

  const cls =
    kind === "affiliate"
      ? "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-100 border-emerald-300/70"
      : kind === "waitlist"
        ? "bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-100 border-amber-300/70"
        : "bg-rose-100 dark:bg-rose-900/50 text-rose-900 dark:text-rose-100 border-rose-300/70";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase border ${cls}`}
    >
      {label}
    </span>
  );
}

function simplifyCategory(full: string): string {
  // e.g. "Category 1: ≥3 MDP exposure + 2+ top ratings · High potentials"
  //   →  "Category 1 · High potentials"
  const m = full.match(/^(Category\s+\d+).*?·\s*(.*)$/);
  if (m) return `${m[1]} · ${m[2]}`;
  const m2 = full.match(/^(Category\s+\d+)/);
  return m2 ? m2[1] : full;
}
