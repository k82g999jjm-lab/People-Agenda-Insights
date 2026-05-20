import { useState } from "react";
import { OverallSection } from "@/sections/OverallSection";
import { StaffingSection } from "@/sections/StaffingSection";
import { AffiliationSection } from "@/sections/AffiliationSection";
import { CareerSection } from "@/sections/CareerSection";
import { DATA_AS_OF } from "@/data/pspa";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overall", label: "Overall" },
  { id: "staffing", label: "Staffing & Billability" },
  { id: "affiliation", label: "Affiliation" },
  { id: "career", label: "Career Outlook" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function Dashboard() {
  const [tab, setTab] = useState<TabId>("overall");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-sidebar text-sidebar-foreground">
        <div className="max-w-[1400px] mx-auto px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/60">
              BCG · Middle East · Public Sector
            </div>
            <h1 className="text-2xl font-semibold mt-1">PSPA PPL Dashboard</h1>
            <p className="text-sm text-sidebar-foreground/70 mt-0.5">
              Status of Partners, Principals and Project Leaders affiliated to the Public Sector
              Practice Area.
            </p>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/60">
              Data snapshot
            </div>
            <div className="text-sm font-medium mt-1">{DATA_AS_OF}</div>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-6">
          <nav className="flex gap-1 -mb-px overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  tab === t.id
                    ? "border-sidebar-primary text-sidebar-primary-foreground bg-sidebar-primary/15"
                    : "border-transparent text-sidebar-foreground/70 hover:text-sidebar-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8">
        {tab === "overall" && <OverallSection />}
        {tab === "staffing" && <StaffingSection />}
        {tab === "affiliation" && <AffiliationSection />}
        {tab === "career" && <CareerSection />}
      </main>

      <footer className="border-t mt-12">
        <div className="max-w-[1400px] mx-auto px-6 py-4 text-xs text-muted-foreground">
          Source: PSPA PPL Overview ({DATA_AS_OF}) · PL Affiliation Results — May 2026 round.
        </div>
      </footer>
    </div>
  );
}
