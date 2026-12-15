import { useEffect, useState } from "react";
import { useApiToken } from "../auth/authHelpers";
import { bffApi, type Dashboard } from "../api/client";
import SalesChart from "../components/reports/SalesChart";
import LeadTimeChart from "../components/reports/LeadTimeChart";
import TopProductsChart from "../components/reports/TopProductsChart";
import ReportsSkeleton from "../components/reports/ReportsSkeleton";
import { hours, money } from "../components/reports/format";
import { AlertCircleIcon, RefreshCwIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Page, PageHeader, PageStatus } from "@/components/layout";

// ============================================================
//  Reports Page (Admin) — KPIs fed by Kafka through ms-report
//  GET /api/v1/bff/reports/dashboard, refreshed every 30 s
// ============================================================

const RANGES = [7, 30, 90];
const REFRESH_MS = 30_000;

// Whole local days: from the start of (today - days + 1) to the start of tomorrow.
function range(days: number) {
    const to = new Date();
    to.setHours(0, 0, 0, 0);
    to.setDate(to.getDate() + 1);
    const from = new Date(to);
    from.setDate(from.getDate() - days);
    return { from: from.toISOString(), to: to.toISOString() };
}

export default function ReportsPage() {
    const getToken = useApiToken();
    const [days, setDays] = useState(30);
    const [data, setData] = useState<Dashboard | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        let cancelled = false;
        async function load() {
            try {
                const { from, to } = range(days);
                const dashboard = await bffApi.dashboard(await getToken(), from, to);
                if (!cancelled) { setData(dashboard); setError(null); }
            } catch (err) {
                if (!cancelled) setError(String(err));
            }
        }
        load();
        const timer = setInterval(load, REFRESH_MS);
        return () => { cancelled = true; clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [days, reload]);

    if (!data && error) return <PageStatus error>Error: {error}</PageStatus>;
    if (!data) return <ReportsSkeleton />;
    const k = data.kpis;

    const kpis: [string, string][] = [
        ["Pedidos", String(k.orders)],
        ["Ticket promedio", money(k.averageTicket)],
        ["Lead time promedio", hours(k.averageLeadTimeHours)],
        ["Entregados", String(k.deliveredOrders)],
        ["Cancelados", String(k.cancelledOrders)]
    ];

    return (
        <Page>
            <PageHeader title="Reportes"
                subtitle={`Actualizado ${new Date(data.generatedAt).toLocaleTimeString("es-CL")} · se actualiza cada 30 s`}>
                <ToggleGroup type="single" variant="outline" size="sm" value={String(days)} aria-label="Período"
                    onValueChange={(v) => { if (v) setDays(Number(v)); }}>
                    {RANGES.map(d => <ToggleGroupItem key={d} value={String(d)} className="px-3"
                        aria-label={`Últimos ${d} días`}>{d} días</ToggleGroupItem>)}
                </ToggleGroup>
                <Button type="button" variant="outline" size="sm" onClick={() => setReload(n => n + 1)}>
                    <RefreshCwIcon />Actualizar
                </Button>
            </PageHeader>
            {error && <Alert variant="destructive" className="mb-4">
                <AlertCircleIcon /><AlertDescription>No se pudo actualizar: {error}</AlertDescription>
            </Alert>}

            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
                <Card className="col-span-full justify-center bg-primary text-primary-foreground ring-0 lg:col-span-2">
                    <CardContent className="flex flex-col gap-1">
                        <span className="text-sm text-primary-foreground/80">Ventas</span>
                        <span className="text-3xl font-semibold tracking-tight tabular-nums">{money(k.revenue)}</span>
                        <span className="text-xs text-primary-foreground/70">Últimos {days} días</span>
                    </CardContent>
                </Card>
                {kpis.map(([label, value]) => (
                    <Card key={label} size="sm">
                        <CardContent className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground">{label}</span>
                            <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,30rem),1fr))] gap-4">
                <SalesChart data={data.sales} />
                <LeadTimeChart data={data.leadTime} />
                {/* Full row, as wide as the two charts above. */}
                <TopProductsChart data={data.topProducts} className="col-span-full" />
            </div>
        </Page>
    );
}
