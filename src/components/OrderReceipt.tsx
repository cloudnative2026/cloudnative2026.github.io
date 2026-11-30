import { useEffect, useRef, useState } from "react";
import { ordersApi, type Receipt } from "../api/client";
import { useApiToken } from "../auth/authHelpers";
import { AlertCircleIcon, DownloadIcon, Loader2Icon, PrinterIcon, XIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function OrderReceipt({ orderId, onClose }: { orderId: number; onClose: () => void }) {
    const getToken = useApiToken();
    const [receipt, setReceipt] = useState<Receipt | null>(null);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const frame = useRef<HTMLIFrameElement>(null);
    useEffect(() => {
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout>;
        let polls = 0;
        async function poll(request: boolean) {
            try {
                const token = await getToken();
                if (cancelled) return;
                const result = request ? await ordersApi.requestReceipt(token, orderId) : await ordersApi.getReceipt(token, orderId);
                if (cancelled) return;
                setReceipt(result);
                if (result.status === "FAILED") setError("No pudimos generar la boleta de este pedido.");
                else if (result.status === "PENDING") {
                    if (++polls >= 60) setError("La boleta sigue pendiente. Puedes consultar nuevamente en unos momentos.");
                    else timer = setTimeout(() => { void poll(false); }, 2000);
                }
            } catch {
                if (!cancelled) setError("No pudimos consultar la boleta. Inténtalo nuevamente.");
            }
        }
        void poll(true);
        return () => { cancelled = true; clearTimeout(timer); };
    // Token retrieval uses the current MSAL account; polling is scoped to this selected order.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId, attempt]);

    // OrdersPage remounts this component with key={orderId} when selection changes.
    // A retry resets its state in the user event, before starting a new polling effect.
    function retry() {
        setReceipt(null);
        setError("");
        setAttempt(n => n + 1);
    }

    function download() {
        if (!receipt?.html) return;
        const url = URL.createObjectURL(new Blob([receipt.html], { type: "text/html;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `boleta-${receipt.number}.html`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return <Card role="region" className="mt-6" aria-labelledby="receipt-heading">
        <CardHeader className="border-b">
            <CardTitle id="receipt-heading" className="text-lg">Boleta del pedido #{orderId}</CardTitle>
            <CardDescription>Comprobante con el detalle y los precios de tu pedido.</CardDescription>
            <CardAction>
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Cerrar" onClick={onClose}><XIcon /></Button>
            </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            {error ? <Alert variant="destructive">
                    <AlertCircleIcon />
                    <AlertDescription className="flex flex-col items-start gap-3">
                        <p>{error}</p>
                        <Button type="button" onClick={retry}>Volver a consultar</Button>
                    </AlertDescription>
                </Alert>
                : receipt?.status !== "READY" ? <p role="status" className="flex items-center gap-2 py-6 text-muted-foreground">
                    <Loader2Icon className="size-4 animate-spin" />Estamos preparando tu boleta. Aparecerá aquí automáticamente…</p>
                : <><div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success">Disponible · {receipt.number}</Badge>
                    <div className="ml-auto flex flex-wrap gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={download}><DownloadIcon />Descargar boleta</Button>
                        <Button type="button" size="sm" onClick={() => frame.current?.contentWindow?.print()}><PrinterIcon />Imprimir / guardar PDF</Button>
                    </div>
                </div><iframe ref={frame} title={`Boleta del pedido ${orderId}`} srcDoc={receipt.html ?? ""}
                    sandbox="allow-same-origin allow-modals" className="h-[36rem] w-full rounded-lg border bg-white" /></>}
        </CardContent>
    </Card>;
}
