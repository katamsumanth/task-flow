import { Card, CardContent } from "@/components/ui/card";
import type { TaskStats } from "@/lib/taskStats";

interface StatsOverviewProps {
  stats: TaskStats;
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const items = [
    { id: "total", label: "Total tasks", value: String(stats.total) },
    { id: "pending", label: "Pending", value: String(stats.byStatus.Pending) },
    { id: "in-progress", label: "In Progress", value: String(stats.byStatus["In Progress"]) },
    { id: "completed", label: "Completed", value: String(stats.byStatus.Completed) },
    { id: "overdue", label: "Overdue", value: String(stats.overdue) },
    { id: "completion", label: "Completion", value: `${stats.completionPercent}%` },
  ];

  return (
    <section aria-label="Dashboard statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-6">
      {items.map((item) => (
        <Card key={item.id} className="rounded-2xl border-border/70 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p data-testid={`stat-${item.id}`} className="mt-1 text-2xl font-bold text-primary">
              {item.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
