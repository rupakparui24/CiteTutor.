import { Card, CardContent } from "@/components/ui/card";

export function StatsGrid({
  stats,
}: {
  stats: { label: string; value: string | number; hint: string }[];
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((item) => (
        <Card key={item.label}>
          <CardContent className="space-y-2 p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
            <p className="text-3xl font-semibold text-foreground">{item.value}</p>
            <p className="text-sm text-slate-600">{item.hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
