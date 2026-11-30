import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useIsAdmin, useApiToken } from "../auth/authHelpers";
import { ordersApi, type Order } from "../api/client";
import OrderReceipt from "../components/OrderReceipt";
import { ChevronRightIcon, FileTextIcon, MailWarningIcon, ReceiptIcon, SearchXIcon, Trash2Icon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ActionError, EmptyState, Page, PageHeader, PageStatus, Pagination, SearchInput, TableSkeleton } from "@/components/layout";
import ConfirmDelete from "@/components/ConfirmDelete";

// ============================================================
//  Orders Page — all orders for Admin, own orders otherwise
//  GET /api/v1/orders  |  PATCH /{id}/status  |  DELETE /{id}
// ============================================================

const PAGE_SIZE = 10;

const TRANSITIONS: Record<string, string[]> = {
    CREADO: ["ACEPTADO", "CANCELADO"], ACEPTADO: ["EN_PREPARACION", "CANCELADO"],
    EN_PREPARACION: ["DESPACHADO"], DESPACHADO: ["ENTREGADO"], ENTREGADO: [], CANCELADO: []
};

const STATUS: Record<string, { label: string; badge: "soft" | "warning" | "success" | "destructive" }> = {
    CREADO: { label: "Creado", badge: "soft" },
    ACEPTADO: { label: "Aceptado", badge: "soft" },
    EN_PREPARACION: { label: "En preparación", badge: "warning" },
    DESPACHADO: { label: "Despachado", badge: "warning" },
    ENTREGADO: { label: "Entregado", badge: "success" },
    CANCELADO: { label: "Cancelado", badge: "destructive" }
};

export default function OrdersPage() {
    const getToken = useApiToken();
    const isAdmin = useIsAdmin();
    const [receiptOrderId, setReceiptOrderId] = useState<number | null>(null);
    const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const token = await getToken();
                // This only fills missing contact data for the token owner, never other customers.
                try {
                    const contact = await ordersApi.syncNotificationContact(token);
                    if (!cancelled) setEmailAvailable(contact.emailAvailable);
                } catch { /* Contact synchronization must not prevent loading orders. */ }
                const data = await ordersApi.getAll(token);
                if (!cancelled) setOrders(data);
            } catch (err) {
                if (!cancelled) setError(String(err));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function handleStatusChange(id: number, status: string) {
        setUpdatingId(id);
        setActionError(null);
        try {
            const token = await getToken();
            const updated = await ordersApi.updateStatus(token, id, status);
            setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
        } catch (err) {
            setActionError(`No se pudo actualizar el estado: ${err}`);
        } finally {
            setUpdatingId(null);
        }
    }

    async function handleDelete(id: number) {
        setConfirmId(null);
        setUpdatingId(id);
        setActionError(null);
        try {
            const token = await getToken();
            await ordersApi.delete(token, id);
            setOrders((prev) => prev.filter((o) => o.id !== id));
            if (receiptOrderId === id) setReceiptOrderId(null);
        } catch (err) {
            setActionError(`No se pudo eliminar el pedido: ${err}`);
        } finally {
            setUpdatingId(null);
        }
    }

    if (loading) return <Page>
        <PageHeader title={isAdmin ? "Todos los pedidos" : "Mis pedidos"} subtitle="Cargando…" />
        <TableSkeleton columns={isAdmin ? 8 : 6} />
    </Page>;
    if (error) return <PageStatus error>Error: {error}</PageStatus>;

    const term = search.trim().toLowerCase();
    const visible = orders.filter((o) => (!status || o.status === status) && (!term
        || `#${o.id}`.includes(term)
        || (isAdmin && String(o.customerId).includes(term))
        || o.items.some((i) => i.product?.name.toLowerCase().includes(term))));
    // Clamped so deleting the last order of the last page falls back to the previous one.
    const current = Math.min(page, Math.max(0, Math.ceil(visible.length / PAGE_SIZE) - 1));
    const first = current * PAGE_SIZE;

    return (
        <Page>
            <PageHeader title={isAdmin ? "Todos los pedidos" : "Mis pedidos"}
                subtitle={`${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"}`} />
            {emailAvailable === false && <Alert role="status" className="mb-4">
                <MailWarningIcon />
                <AlertDescription>
                    Tu cuenta no proporciona un correo para los avisos de estado. Puedes seguir consultando tus pedidos aquí.
                </AlertDescription>
            </Alert>}
            {actionError && <ActionError message={actionError} onDismiss={() => setActionError(null)} />}
            {orders.length === 0 ? (
                <EmptyState icon={<ReceiptIcon />} title="Aún no hay pedidos">
                    <Button asChild className="mt-2"><Link to="/catalog">Ir al catálogo</Link></Button>
                </EmptyState>
            ) : (
                <>
                <div className="mb-4 flex flex-wrap gap-2">
                    <SearchInput className="min-w-48 flex-1 sm:max-w-xs" value={search} aria-label="Buscar pedidos"
                        placeholder={isAdmin ? "Pedido, cliente o producto" : "Pedido o producto"}
                        onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
                    <NativeSelect value={status} aria-label="Filtrar por estado"
                        onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
                        <NativeSelectOption value="">Todos los estados</NativeSelectOption>
                        {Object.entries(STATUS).map(([s, { label }]) => <NativeSelectOption key={s} value={s}>{label}</NativeSelectOption>)}
                    </NativeSelect>
                </div>
                {visible.length === 0 ? <EmptyState icon={<SearchXIcon />} title="No hay pedidos para estos filtros" /> : <>
                <Card className="py-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead className="pl-4">Pedido</TableHead>
                                {isAdmin && <TableHead>Cliente</TableHead>}
                                <TableHead>Estado</TableHead>
                                <TableHead>Productos</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead>Boleta</TableHead>
                                {isAdmin && <TableHead className="pr-4 text-right">Acciones</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {visible.slice(first, first + PAGE_SIZE).map((o) => (
                                <TableRow key={o.id} className={cn("align-top", updatingId === o.id && "opacity-50")}
                                    data-state={receiptOrderId === o.id ? "selected" : undefined}>
                                    <TableCell className="pl-4 font-medium tabular-nums">#{o.id}</TableCell>
                                    {isAdmin && <TableCell className="text-muted-foreground tabular-nums">{o.customerId}</TableCell>}
                                    <TableCell>
                                        {isAdmin ? <NativeSelect
                                            size="sm"
                                            value={o.status}
                                            disabled={updatingId === o.id || !TRANSITIONS[o.status]?.length}
                                            onChange={(e) => handleStatusChange(o.id, e.target.value)}
                                            aria-label={`Estado del pedido #${o.id}`}
                                            className="min-w-36"
                                        >
                                            {[o.status, ...(TRANSITIONS[o.status] ?? [])].map((s) => (
                                                <NativeSelectOption key={s} value={s}>{STATUS[s]?.label ?? s}</NativeSelectOption>
                                            ))}
                                        </NativeSelect> : <Badge variant={STATUS[o.status]?.badge ?? "secondary"}>{STATUS[o.status]?.label ?? o.status}</Badge>}
                                    </TableCell>
                                    <TableCell>
                                        <details className="group">
                                            <summary className="flex cursor-pointer list-none items-center gap-1 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                                                <ChevronRightIcon className="size-3.5 transition-transform group-open:rotate-90" />
                                                {o.items.reduce((n, i) => n + i.quantity, 0)} unidades
                                            </summary>
                                            <ul className="mt-2 flex min-w-48 flex-col gap-1 text-xs">
                                                {o.items.map(i => <li key={i.productId} className="flex justify-between gap-4">
                                                    <span>{i.product?.name ?? `Producto #${i.productId}`}</span>
                                                    <span className="text-muted-foreground tabular-nums">{i.quantity} × ${Number(i.unitPrice).toFixed(2)}</span>
                                                </li>)}
                                            </ul>
                                        </details>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground tabular-nums">{new Date(o.createdAt).toLocaleDateString("es-CL")}</TableCell>
                                    <TableCell className="text-right font-semibold tabular-nums">${o.totalAmount.toFixed(2)}</TableCell>
                                    <TableCell><Button type="button" size="sm"
                                        variant={receiptOrderId === o.id ? "secondary" : "outline"}
                                        disabled={updatingId === o.id}
                                        onClick={() => setReceiptOrderId(o.id)}>
                                        <FileTextIcon />
                                        {receiptOrderId === o.id ? "Boleta seleccionada" : "Generar / ver boleta"}
                                    </Button></TableCell>
                                    {isAdmin && <TableCell className="pr-4 text-right">
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            disabled={updatingId === o.id}
                                            onClick={() => setConfirmId(o.id)}
                                        >
                                            <Trash2Icon />Eliminar
                                        </Button>
                                    </TableCell>}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
                <Pagination page={current} pageSize={PAGE_SIZE} total={visible.length} noun="pedidos" onChange={setPage} />
                </>}
                </>
            )}
            {receiptOrderId !== null && <OrderReceipt key={receiptOrderId} orderId={receiptOrderId}
                onClose={() => setReceiptOrderId(null)} />}
            <ConfirmDelete title={confirmId === null ? null : `¿Eliminar el pedido #${confirmId}?`}
                onConfirm={() => { if (confirmId !== null) void handleDelete(confirmId); }}
                onCancel={() => setConfirmId(null)} />
        </Page>
    );
}
