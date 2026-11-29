import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMsal } from "@azure/msal-react";
import { useCart } from "../cart/useCart";
import { useApiToken } from "../auth/authHelpers";
import { ordersApi, type Order } from "../api/client";
import { AlertCircleIcon, ArrowLeftIcon, CheckIcon, ShoppingCartIcon, Trash2Icon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EmptyState, Page, PageHeader } from "@/components/layout";
import Stepper from "@/components/Stepper";

// The backend needs a positive int customerId; derive a stable one from the
// Entra object id (FNV-1a, 31 bits). Ownership is enforced from the JWT, not this.
function customerIdFrom(userId: string) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < userId.length; i++) {
        hash ^= userId.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 1) || 1;
}

export default function CartPage() {
    const cart = useCart();
    const getToken = useApiToken();
    const { accounts } = useMsal();
    const busy = useRef(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [order, setOrder] = useState<Order | null>(null);
    const total = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);

    async function checkout() {
        if (busy.current || !cart.items.length) return;
        busy.current = true; setSaving(true); setError("");
        try {
            const created = await ordersApi.create(await getToken(), {
                customerId: customerIdFrom(accounts[0].localAccountId),
                items: cart.items.map(i => ({ productId: i.product.id, quantity: i.quantity }))
            });
            cart.clear(); setOrder(created);
        } catch (err) { setError(String(err)); }
        finally { busy.current = false; setSaving(false); }
    }

    if (order) return (
        <Page className="max-w-xl">
            <EmptyState titleAs="h1" icon={<CheckIcon />} title="¡Pedido realizado!">
                <p role="status" className="text-sm text-muted-foreground">Tu pedido <strong className="text-foreground">#{order.id}</strong> por <strong className="text-foreground">${order.totalAmount.toFixed(2)}</strong> fue creado.
                    Te avisaremos cuando cambie su estado.</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <Button asChild><Link to="/orders">Ver mis pedidos</Link></Button>
                    <Button asChild variant="outline"><Link to="/catalog">Seguir comprando</Link></Button>
                </div>
            </EmptyState>
        </Page>
    );

    if (!cart.items.length) return (
        <Page className="max-w-xl">
            <EmptyState titleAs="h1" icon={<ShoppingCartIcon />} title="Tu carrito está vacío">
                <p className="text-sm text-muted-foreground">Agrega productos desde el catálogo para hacer un pedido.</p>
                <Button asChild className="mt-2"><Link to="/catalog">Ir al catálogo</Link></Button>
            </EmptyState>
        </Page>
    );

    return (
        <Page>
            <PageHeader title="Carrito" subtitle={`${count} ${count === 1 ? "producto" : "productos"}`}>
                <Button asChild variant="ghost"><Link to="/catalog"><ArrowLeftIcon />Seguir comprando</Link></Button>
            </PageHeader>
            {error && <Alert variant="destructive" className="mb-4"><AlertCircleIcon /><AlertDescription>{error}</AlertDescription></Alert>}
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
                <Card className="py-0">
                    <ul className="divide-y">
                        {cart.items.map(({ product, quantity }) => {
                            const max = Math.min(product.stock, 100000);
                            return (
                                <li key={product.id} className="flex flex-wrap items-center gap-4 p-4">
                                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                                        {product.imageUrl
                                            ? <img src={product.imageUrl} alt="" className="size-full object-cover" />
                                            : <span aria-hidden="true" className="text-xl font-semibold text-muted-foreground/60">{product.name.charAt(0)}</span>}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate font-medium">{product.name}</h3>
                                        <p className="text-sm text-muted-foreground tabular-nums">${product.price.toFixed(2)} c/u</p>
                                        <Button type="button" variant="link" size="xs" className="h-auto px-0 text-muted-foreground hover:text-destructive"
                                            disabled={saving} onClick={() => cart.quantity(product.id, 0)}>
                                            <Trash2Icon />Quitar
                                        </Button>
                                    </div>
                                    <Stepper value={quantity} max={max} label={`Cantidad de ${product.name}`} disabled={saving} minOne
                                        onSet={n => cart.quantity(product.id, n)} onIncrement={() => cart.quantity(product.id, quantity + 1)} />
                                    <span className="w-24 text-right font-semibold tabular-nums">${(product.price * quantity).toFixed(2)}</span>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
                <Card className="lg:sticky lg:top-20">
                    <CardHeader><CardTitle>Resumen</CardTitle></CardHeader>
                    <CardContent className="flex flex-col gap-3 text-sm">
                        <div className="flex justify-between text-muted-foreground">
                            <span>Subtotal ({count})</span>
                            <span className="tabular-nums">${total.toFixed(2)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-base font-semibold">
                            <span>Total estimado</span>
                            <span className="tabular-nums">${total.toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">El precio final se calcula al confirmar el pedido.</p>
                    </CardContent>
                    <CardFooter>
                        <Button type="button" size="lg" className="h-10 w-full" disabled={saving} onClick={checkout}>
                            {saving ? "Enviando pedido…" : "Hacer pedido"}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </Page>
    );
}
