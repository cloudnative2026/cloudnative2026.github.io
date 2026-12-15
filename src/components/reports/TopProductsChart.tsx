import { Bar, BarChart, LabelList, Tooltip, XAxis, YAxis } from "recharts";
import type { TopProduct } from "../../api/client";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { TableCell, TableRow } from "@/components/ui/table";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import { money } from "./format";

const config = { quantity: { label: "Unidades", color: "var(--chart-1)" } } satisfies ChartConfig;

// Units sold per product (cancelled orders excluded), largest first.
export default function TopProductsChart({ data, className }: { data: TopProduct[]; className?: string }) {
    const rows = data.map(p => ({ ...p, label: p.name ?? `Producto #${p.productId}` }));
    return (
        <ChartCard className={className} title="Productos más vendidos" description="Unidades vendidas en el período"
            empty={rows.length === 0 ? "Sin ventas en el período." : null} head={["Producto", "Unidades", "Ventas"]}
            rows={rows.map(p => (
                <TableRow key={p.productId}><TableCell>{p.label}</TableCell>
                    <TableCell className="text-right tabular-nums">{p.quantity}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(p.revenue)}</TableCell></TableRow>
            ))}>
            <ChartContainer config={config} className="aspect-auto w-full" style={{ height: rows.length * 44 + 16 }}>
                <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 40, left: 0, bottom: 8 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="label" width={140} tickLine={false} axisLine={false}
                        tick={{ fontSize: 13 }} />
                    <Tooltip content={({ active, payload }) => {
                        const p = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                        return <ChartTooltip active={active} title={p?.label ?? ""}
                            rows={p ? [["Unidades", String(p.quantity)], ["Ventas", money(p.revenue)]] : []} />;
                    }} />
                    <Bar dataKey="quantity" fill="var(--color-quantity)" radius={[0, 4, 4, 0]} maxBarSize={24}
                        isAnimationActive={false}>
                        <LabelList dataKey="quantity" position="right" className="fill-foreground" fontSize={13} />
                    </Bar>
                </BarChart>
            </ChartContainer>
        </ChartCard>
    );
}
