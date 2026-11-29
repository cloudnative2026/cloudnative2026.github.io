import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApiToken } from "../auth/authHelpers";
import { API_BASE_URL } from "../auth/msalConfig";
import { BellIcon } from "lucide-react";

// ============================================================
//  Avisos en pantalla enviados por ms-notifications (SSE).
//  Se usa fetch y no EventSource porque EventSource no permite
//  enviar el header Authorization.
// ============================================================

interface Notification {
    content: string;
}

export default function NotificationToasts() {
    const getToken = useApiToken();
    const [toasts, setToasts] = useState<{ id: number; content: string }[]>([]);

    useEffect(() => {
        const controller = new AbortController();
        let nextId = 0;

        function show({ content }: Notification) {
            const id = nextId++;
            setToasts((prev) => [...prev, { id, content }]);
            setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 8000);
        }

        async function listen() {
            while (!controller.signal.aborted) {
                try {
                    const res = await fetch(`${API_BASE_URL}/api/v1/notifications/stream`, {
                        headers: { Authorization: `Bearer ${await getToken()}` },
                        signal: controller.signal
                    });
                    if (!res.ok || !res.body) throw new Error(`${res.status}`);
                    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
                    let buffer = "";
                    for (;;) {
                        const { value, done } = await reader.read();
                        if (done) break;
                        // Cada evento SSE termina con una línea en blanco.
                        const events = (buffer + value).split("\n\n");
                        buffer = events.pop()!;
                        for (const event of events) {
                            const data = event.split("\n").filter((l) => l.startsWith("data:"))
                                .map((l) => l.slice(5)).join("\n");
                            if (data) show(JSON.parse(data));
                        }
                    }
                    // El servidor cierra tras cada aviso o al expirar: reconectar al tiro.
                    continue;
                } catch (err) {
                    if (controller.signal.aborted) return;
                    console.warn("Notificaciones desconectadas:", err);
                }
                // Esperar antes de reintentar tras un error.
                await new Promise((resolve) => setTimeout(resolve, 3000));
            }
        }

        listen();
        return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
            {toasts.map((t) => (
                <div key={t.id} role="status"
                    className="pointer-events-auto flex items-start gap-3 rounded-xl border bg-popover p-3 text-sm text-popover-foreground shadow-lg animate-in fade-in-0 slide-in-from-bottom-2">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <BellIcon className="size-3.5" />
                    </span>
                    <div className="flex flex-1 flex-col gap-1">
                        <span>{t.content}</span>
                        <Link to="/orders" className="w-fit font-medium text-primary underline-offset-4 hover:underline">Ver pedidos</Link>
                    </div>
                </div>
            ))}
        </div>
    );
}
