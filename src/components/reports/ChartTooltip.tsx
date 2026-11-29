// Hover card shared by the report charts: a title and label/value rows in text tokens.
export default function ChartTooltip({ active, title, rows }: {
    active?: boolean;
    title: string;
    rows: [string, string][];
}) {
    if (!active || rows.length === 0) return null;
    return (
        <div className="min-w-36 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
            <strong className="mb-1 block font-medium">{title}</strong>
            {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-mono font-medium tabular-nums">{value}</span>
                </div>
            ))}
        </div>
    );
}
