import { Link } from "react-router-dom";
import { useCart } from "../cart/useCart";
import { useEffect, useState } from "react";
import { useApiToken } from "../auth/authHelpers";
import { catalogApi, type Product } from "../api/client";
import { PackageIcon, ShoppingCartIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, Page, PageHeader, PageStatus } from "@/components/layout";
import Stepper from "@/components/Stepper";

// ============================================================
//  Catalog Page — visible to all authenticated users
//  GET /api/catalog/products
// ============================================================

export default function CatalogPage() {
    const getToken = useApiToken();
    const cart = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            try {
                const token = await getToken();
                const data = await catalogApi.getAll(token);
                if (!cancelled) setProducts(data);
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

    if (loading) return (
        <Page role="status">
            <PageHeader title="Catálogo" subtitle="Cargando productos…" />
            <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
                {Array.from({ length: 8 }, (_, i) => (
                    <Card key={i} className="gap-0 py-0">
                        <Skeleton className="aspect-[4/3] rounded-none" />
                        <div className="flex flex-col gap-3 p-4">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-full" />
                            <div className="flex items-center justify-between pt-2">
                                <Skeleton className="h-6 w-16" />
                                <Skeleton className="h-5 w-16 rounded-full" />
                            </div>
                            <Skeleton className="mt-1 h-8 w-full" />
                        </div>
                    </Card>
                ))}
            </div>
        </Page>
    );
    if (error) return <PageStatus error>Error: {error}</PageStatus>;
    if (products.length === 0) return <Page><EmptyState icon={<PackageIcon />} title="No hay productos disponibles." /></Page>;

    const cartCount = cart.items.reduce((total, i) => total + i.quantity, 0);

    return (
        <Page>
            <PageHeader title="Catálogo" subtitle={`${products.length} productos`}>
                {cartCount > 0 && (
                    <Button asChild>
                        <Link to="/cart"><ShoppingCartIcon />Ver carrito ({cartCount})</Link>
                    </Button>
                )}
            </PageHeader>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
                {products.map((p) => {
                    const inCart = cart.items.find(i => i.product.id === p.id)?.quantity ?? 0;
                    const max = Math.min(p.stock, 100000);
                    const available = p.active && p.stock > 0;
                    const cartFull = cart.items.length >= 100 && inCart === 0;
                    return (
                        <Card key={p.id} className={cn("group gap-0 py-0 transition-shadow hover:shadow-md", !available && "opacity-60")}>
                            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted">
                                {p.imageUrl
                                    ? <img src={p.imageUrl} alt={p.name} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                                    : <span aria-hidden="true" className="text-4xl font-semibold text-muted-foreground/60">{p.name.charAt(0)}</span>}
                            </div>
                            <div className="flex flex-1 flex-col gap-2 p-4">
                                <h3 className="font-medium leading-snug">{p.name}</h3>
                                {p.description && <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>}
                                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                                    <span className="text-lg font-semibold tabular-nums">${Number(p.price).toFixed(2)}</span>
                                    {!p.active ? <Badge variant="secondary">No disponible</Badge>
                                        : p.stock < 1 ? <Badge variant="destructive">Agotado</Badge>
                                        : p.stock <= 5 ? <Badge variant="warning">Quedan {p.stock}</Badge>
                                        : <Badge variant="success">En stock</Badge>}
                                </div>
                                {inCart > 0 ? (
                                    <div className="flex items-center gap-3 pt-1">
                                        <Stepper value={inCart} max={max} label={`Cantidad de ${p.name}`}
                                            onSet={n => cart.quantity(p.id, n)} onIncrement={() => cart.add(p)} />
                                        <span className="text-sm text-muted-foreground">en el carrito</span>
                                    </div>
                                ) : (
                                    <Button type="button" variant={available ? "default" : "secondary"} className="mt-1 w-full" disabled={!available || cartFull} onClick={() => cart.add(p)}>
                                        {available ? "Agregar al carrito" : "No disponible"}
                                    </Button>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </Page>
    );
}
