import { useEffect, useState } from "react";
import { useApiToken } from "../auth/authHelpers";
import { bffApi, type AuditFilters, type AuditPage as Page } from "../api/client";
import { AlertCircleIcon, ChevronLeftIcon, ChevronRightIcon, GlobeIcon, HistoryIcon, UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, Page as PageLayout, PageHeader } from "@/components/layout";

// ============================================================
//  Audit Page (Admin) — timeline of events stored by ms-audit
//  GET /api/v1/bff/audit/events  |  GET /api/v1/bff/audit/event-types
// ============================================================

const PAGE_SIZE = 25;

type BadgeVariant = "soft" | "secondary" | "warning" | "success" | "destructive";
const EVENTS: Record<string, { label: string; badge: BadgeVariant }> = {
    OrderCreated: { label: "Pedido creado", badge: "soft" },
    OrderUpdated: { label: "Pedido editado", badge: "secondary" },
    OrderAccepted: { label: "Aceptado", badge: "soft" },
    OrderPreparing: { label: "En preparación", badge: "warning" },
    OrderDispatched: { label: "Despachado", badge: "warning" },
    OrderDelivered: { label: "Entregado", badge: "success" },
    OrderCancelled: { label: "Cancelado", badge: "destructive" },
    OrderDeleted: { label: "Pedido eliminado", badge: "destructive" }
};

interface Form { user: string; type: string; orderId: string; from: string; to: string }
const EMPTY: Form = { user: "", type: "", orderId: "", from: "", to: "" };

// Date inputs are local calendar days; "hasta" includes the whole day.
function toFilters(form: Form, page: number): AuditFilters {
    const day = (value: string, plus = 0) => {
        const date = new Date(`${value}T00:00`);
        date.setDate(date.getDate() + plus);
        return date.toISOString();
    };
    return {
        user: form.user.trim() || undefined,
        type: form.type || undefined,
        orderId: form.orderId ? Number(form.orderId) : undefined,
        from: form.from ? day(form.from) : undefined,
        to: form.to ? day(form.to, 1) : undefined,
        page,
        size: PAGE_SIZE
    };
}

export default function AuditPage() {
    const getToken = useApiToken();
    const [form, setForm] = useState<Form>(EMPTY);
    const [query, setQuery] = useState<{ form: Form; page: number }>({ form: EMPTY, page: 0 });
    const [types, setTypes] = useState<string[]>([]);
    const [result, setResult] = useState<Page | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getToken().then(bffApi.auditEventTypes).then(setTypes).catch(() => { /* the filter falls back to "Todos" */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        let cancelled = false;
        getToken()
            .then(token => bffApi.auditEvents(token, toFilters(query.form, query.page)))
            .then(page => { if (!cancelled) { setResult(page); setError(null); } })
            .catch(err => { if (!cancelled) setError(String(err)); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query]);

    function run(next: { form: Form; page: number }) {
        setLoading(true);
        setQuery(next);
    }

    function search(next: Form) {
        setForm(next);
        run({ form: next, page: 0 });
    }

    const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm({ ...form, [key]: e.target.value });
    const total = result?.totalElements ?? 0;
    const first = query.page * PAGE_SIZE;

    return (
        <PageLayout>
            <PageHeader title="Auditoría" subtitle="Quién hizo qué, cuándo y desde dónde" />

            <Card className="mb-5">
                <CardContent>
                    <form className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] items-end gap-3"
                        onSubmit={(e) => { e.preventDefault(); search(form); }}>
                        <div className="grid gap-1.5">
                            <Label htmlFor="audit-user">Usuario</Label>
                            <Input id="audit-user" value={form.user} onChange={set("user")} placeholder="Nombre o ID" />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="audit-type">Tipo de evento</Label>
                            <NativeSelect id="audit-type" className="w-full" value={form.type} onChange={set("type")}>
                                <NativeSelectOption value="">Todos</NativeSelectOption>
                                {types.map(t => <NativeSelectOption key={t} value={t}>{EVENTS[t]?.label ?? t}</NativeSelectOption>)}
                            </NativeSelect>
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="audit-order">Pedido</Label>
                            <Input id="audit-order" type="number" min={1} value={form.orderId} onChange={set("orderId")} placeholder="#" />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="audit-from">Desde</Label>
                            <Input id="audit-from" type="date" value={form.from} onChange={set("from")} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="audit-to">Hasta</Label>
                            <Input id="audit-to" type="date" value={form.to} onChange={set("to")} />
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit">Filtrar</Button>
                            <Button type="button" variant="outline" onClick={() => search(EMPTY)}>Limpiar</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {error && <Alert variant="destructive" className="mb-4"><AlertCircleIcon /><AlertDescription>Error: {error}</AlertDescription></Alert>}
            {loading && !result ? (
                <Card role="status" className="py-0">
                    <span className="sr-only">Cargando eventos…</span>
                    <div className="divide-y">
                        {Array.from({ length: 8 }, (_, i) => (
                            <div key={i} className="grid gap-x-4 gap-y-2 px-4 py-3 sm:grid-cols-[11rem_1fr_auto] sm:items-center">
                                <Skeleton className="h-3 w-32" />
                                <div className="flex flex-col gap-2">
                                    <Skeleton className="h-5 w-40" />
                                    <Skeleton className="h-3 w-28" />
                                </div>
                                <Skeleton className="h-3 w-36" />
                            </div>
                        ))}
                    </div>
                </Card>
            ) : total === 0 ? (
                <EmptyState icon={<HistoryIcon />} title="No hay eventos para estos filtros" />
            ) : (
                <>
                    <p className="mb-3 text-sm text-muted-foreground tabular-nums">
                        {first + 1}–{Math.min(first + PAGE_SIZE, total)} de {total} eventos
                    </p>
                    <Card className={cn("py-0 transition-opacity", loading && "opacity-50")}>
                        <ol className="divide-y">
                            {result!.content.map(e => (
                                <li key={e.eventId} className="grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[11rem_1fr_auto] sm:items-center">
                                    <time dateTime={e.occurredAt} className="text-xs text-muted-foreground tabular-nums sm:row-span-2">
                                        {new Date(e.occurredAt).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "medium" })}
                                    </time>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant={EVENTS[e.eventType]?.badge ?? "secondary"}>
                                            {EVENTS[e.eventType]?.label ?? e.eventType}
                                        </Badge>
                                        {e.entityType === "ORDER" ? (
                                            <Button type="button" variant="link" size="xs" className="h-auto px-0" title="Ver trazabilidad del pedido"
                                                onClick={() => search({ ...EMPTY, orderId: e.entityId })}>
                                                Pedido #{e.entityId}
                                            </Button>
                                        ) : <span className="text-sm">{e.entityType} {e.entityId}</span>}
                                        {e.detail && <span className="text-xs text-muted-foreground">{e.detail}</span>}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs sm:col-start-2">
                                        <UserIcon className="size-3.5 text-muted-foreground" />
                                        <strong className="font-medium">{e.actorName ?? e.actorSubject ?? "Desconocido"}</strong>
                                        {e.actorRoles.length > 0 && <span className="text-muted-foreground"> · {e.actorRoles.join(", ")}</span>}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:justify-end"
                                        title={e.userAgent ?? undefined}>
                                        <GlobeIcon className="size-3.5" />
                                        {e.sourceIp ?? "IP desconocida"} · {e.sourceService ?? "—"}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </Card>
                    <div className="mt-4 flex justify-end gap-2">
                        <Button type="button" variant="outline" size="sm" disabled={query.page === 0 || loading}
                            onClick={() => run({ ...query, page: query.page - 1 })}><ChevronLeftIcon />Anterior</Button>
                        <Button type="button" variant="outline" size="sm"
                            disabled={first + PAGE_SIZE >= total || loading}
                            onClick={() => run({ ...query, page: query.page + 1 })}>Siguiente<ChevronRightIcon /></Button>
                    </div>
                </>
            )}
        </PageLayout>
    );
}
