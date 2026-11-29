import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { SalesPoint } from "../../api/client";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { TableCell, TableRow } from "@/components/ui/table";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import { compact, money, shortDate } from "./format";

const config = { revenue: { label: "Ventas", color: "var(--chart-1)" } } satisfies ChartConfig;

// Daily revenue (cancelled orders excluded).
export default function SalesChart({ data }: { data: SalesPoint[] }) {
    const total = data.reduce((sum, d) => sum + d.revenue, 0);
    return (
        <ChartCard title="Ventas por día" description="Monto de pedidos no cancelados, por fecha de creación"
            empty={total === 0 ? "Sin ventas en el período." : null} head={["Fecha", "Pedidos", "Ventas"]}
            rows={data.map(d => (
                <TableRow key={d.date}><TableCell>{shortDate(d.date)}</TableCell>
                    <TableCell className="text-right tabular-nums">{d.orders}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(d.revenue)}</TableCell></TableRow>
            ))}>
            <ChartContainer config={config} className="aspect-auto h-[260px] w-full">
                <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickFormatter={shortDate} tickLine={false} axisLine={false} minTickGap={16} tickMargin={8} />
                    <YAxis tickFormatter={compact} tickLine={false} axisLine={false} width={48} />
                    <Tooltip content={({ active, payload }) => {
                        const point = payload?.[0]?.payload as SalesPoint | undefined;
                        return <ChartTooltip active={active} title={point ? shortDate(point.date) : ""}
                            rows={point ? [["Ventas", money(point.revenue)], ["Pedidos", String(point.orders)]] : []} />;
                    }} />
                    <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={24}
                        isAnimationActive={false} />
                </BarChart>
            </ChartContainer>
        </ChartCard>
    );
}
