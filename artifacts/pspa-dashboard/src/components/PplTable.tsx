import { PPL } from "@/data/pspa";

type Col = { key: string; label: string; render?: (p: PPL) => React.ReactNode; className?: string };

export function PplTable({ rows, columns }: { rows: PPL[]; columns?: Col[] }) {
  const cols: Col[] = columns ?? [
    { key: "name", label: "Name", render: (p) => <span className="font-medium">{p.name}</span> },
    { key: "title", label: "Title", render: (p) => p.jobTitle },
    { key: "cohort", label: "Cohort", render: (p) => p.cohort },
    { key: "office", label: "Office", render: (p) => p.office },
    {
      key: "bb",
      label: "CD BB",
      className: "text-right tabular-nums",
      render: (p) => (p.cdBB == null ? "—" : `${Math.round(p.cdBB * 100)}%`),
    },
    {
      key: "comments",
      label: "Comments",
      render: (p) => <span className="text-muted-foreground text-xs">{p.availabilityComments}</span>,
    },
  ];

  if (rows.length === 0) {
    return <div className="text-sm text-muted-foreground py-8 text-center">No PPLs to show.</div>;
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
            {cols.map((c) => (
              <th key={c.key} className={`py-2 px-2 font-medium ${c.className ?? ""}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.name} className="border-b last:border-0 hover:bg-muted/40">
              {cols.map((c) => (
                <td key={c.key} className={`py-2 px-2 align-top ${c.className ?? ""}`}>
                  {c.render ? c.render(p) : (p as any)[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
