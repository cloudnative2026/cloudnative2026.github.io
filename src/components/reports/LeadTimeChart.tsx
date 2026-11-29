import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import type { LeadTimePoint } from "../../api/client";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { TableCell, TableRow } from "@/components/ui/table";
import ChartCard from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import { hours, shortDate } from "./format";

const config = { averageHours: { label: "Promedio", color: "var(--chart-1)" } } satisfies ChartConfig;

// Average hours from creation to delivery, by delivery day. Days without deliveries leave a gap.
export default function LeadTimeChart({ data }: { data: LeadTimePoint[] }) {
    const delivered = data.some(d => d.averageHours !== null);
    return (
        <ChartCard title="Lead time promedio" description="Horas desde la creación hasta la entrega, por fecha de entrega"
            empty={delivered ? null : "Sin entregas en el período."} head={["Fecha", "Entregados", "Promedio"]}
            rows={data.map(d => (
                <TableRow key={d.date}><TableCell>{shortDate(d.date)}</TableCell>
                    <TableCell className="text-right tabular-nums">{d.deliveredOrders}</TableCell>
                    <TableCell className="text-right tabular-nums">{hours(d.averageHours)}</TableCell></TableRow>
            ))}>
            <ChartContainer config={config} className="aspect-auto h-[260px] w-full">
                <LineChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickFormatter={shortDate} tickLine={false} axisLine={false} minTickGap={16} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} width={48} unit=" h" />
                    <Tooltip content={({ active, payload }) => {
                        const point = payload?.[0]?.payload as LeadTimePoint | undefined;
                        return <ChartTooltip active={active} title={point ? shortDate(point.date) : ""}
                            rows={point ? [["Promedio", hours(point.averageHours)],
                                ["Entregados", String(point.deliveredOrders)]] : []} />;
                    }} />
                    <Line type="monotone" dataKey="averageHours" stroke="var(--color-averageHours)" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round" isAnimationActive={false}
                        dot={{ r: 4, fill: "var(--color-averageHours)", stroke: "var(--card)", strokeWidth: 2 }}
                        activeDot={{ r: 6, fill: "var(--color-averageHours)", stroke: "var(--card)", strokeWidth: 2 }} />
                </LineChart>
            </ChartContainer>
        </ChartCard>
    );
}
