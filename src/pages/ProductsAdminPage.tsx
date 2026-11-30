import { useEffect, useState } from "react";
import { useApiToken } from "../auth/authHelpers";
import { catalogApi, type Product, type ProductRequest } from "../api/client";
import { AlertCircleIcon, PencilIcon, PlusIcon, SearchXIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ActionError, EmptyState, Page, PageHeader, PageStatus, Pagination, SearchInput, TableSkeleton } from "@/components/layout";
import ConfirmDelete from "@/components/ConfirmDelete";

// ============================================================
//  Products Admin Page — Admin only
//  Lists all products with edit (PUT) and delete (DELETE).
// ============================================================

const PAGE_SIZE = 10;

const EMPTY_FORM: ProductRequest = {
    name: "",
    description: "",
    price: 0,
    stock: 0,
    imageUrl: "",
    active: true
};

export default function ProductsAdminPage() {
    const getToken = useApiToken();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [active, setActive] = useState("");

    // null = create mode, number = edit mode (product id)
    const [editingId, setEditingId] = useState<number | null | "new">(null);
    const [form, setForm] = useState<ProductRequest>(EMPTY_FORM);

    useEffect(() => {
        let cancelled = false;
        async function loadProducts() {
            try {
                const data = await catalogApi.getAll(await getToken());
                if (!cancelled) setProducts(data);
            } catch (err) {
                if (!cancelled) setError(String(err));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        loadProducts();
        return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function openCreate() {
        setForm(EMPTY_FORM);
        setEditingId("new");
    }

    function openEdit(p: Product) {
        setForm({
            name: p.name,
            description: p.description ?? "",
            price: p.price,
            stock: p.stock,
            imageUrl: p.imageUrl ?? "",
            active: p.active
        });
        setEditingId(p.id);
    }

    function closeModal() {
        setEditingId(null);
        setSaveError(null);
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked
                : type === "number" ? Number(value)
                : value
        }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setSaveError(null);
        try {
            const token = await getToken();
            if (editingId === "new") {
                const created = await catalogApi.create(token, form);
                setProducts((prev) => [...prev, created]);
            } else if (editingId !== null) {
                const updated = await catalogApi.update(token, editingId, form);
                setProducts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
            }
            closeModal();
        } catch (err) {
            setSaveError(`No se pudo guardar: ${err}`);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: number) {
        setConfirmId(null);
        setActionError(null);
        try {
            const token = await getToken();
            await catalogApi.delete(token, id);
            setProducts((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
            setActionError(`No se pudo eliminar: ${err}`);
        }
    }

    if (loading) return <Page><PageHeader title="Productos" subtitle="Cargando…" /><TableSkeleton columns={6} /></Page>;
    if (error) return <PageStatus error>Error: {error}</PageStatus>;

    const term = search.trim().toLowerCase();
    const visible = products.filter((p) => (!active || String(p.active) === active)
        && (!term || String(p.id) === term || p.name.toLowerCase().includes(term)));
    // Clamped so deleting the last product of the last page falls back to the previous one.
    const current = Math.min(page, Math.max(0, Math.ceil(visible.length / PAGE_SIZE) - 1));
    const first = current * PAGE_SIZE;

    return (
        <Page>
            <PageHeader title="Productos" subtitle={`${products.length} productos en el catálogo`}>
                <Button type="button" onClick={openCreate}>
                    <PlusIcon />Nuevo producto
                </Button>
            </PageHeader>

            {actionError && <ActionError message={actionError} onDismiss={() => setActionError(null)} />}
            <div className="mb-4 flex flex-wrap gap-2">
                <SearchInput className="min-w-48 flex-1 sm:max-w-xs" value={search} aria-label="Buscar productos"
                    placeholder="Nombre o #" onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
                <NativeSelect value={active} aria-label="Filtrar por estado"
                    onChange={(e) => { setActive(e.target.value); setPage(0); }}>
                    <NativeSelectOption value="">Todos los estados</NativeSelectOption>
                    <NativeSelectOption value="true">Activo</NativeSelectOption>
                    <NativeSelectOption value="false">Inactivo</NativeSelectOption>
                </NativeSelect>
            </div>
            {visible.length === 0 ? <EmptyState icon={<SearchXIcon />}
                title={products.length === 0 ? "Aún no hay productos" : "No hay productos para estos filtros"} /> : <>
            <Card className="py-0">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="pl-4">#</TableHead>
                            <TableHead>Nombre</TableHead>
                            <TableHead className="text-right">Precio</TableHead>
                            <TableHead className="text-right">Stock</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="pr-4 text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {visible.slice(first, first + PAGE_SIZE).map((p) => (
                            <TableRow key={p.id}>
                                <TableCell className="pl-4 text-muted-foreground tabular-nums">{p.id}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-3 font-medium">
                                        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                                            {p.imageUrl ? <img src={p.imageUrl} alt="" className="size-full object-cover" />
                                                : <span aria-hidden="true" className="text-sm font-semibold text-muted-foreground/60">{p.name.charAt(0)}</span>}
                                        </div>
                                        {p.name}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right tabular-nums">${Number(p.price).toFixed(2)}</TableCell>
                                <TableCell className="text-right tabular-nums">{p.stock}</TableCell>
                                <TableCell>{p.active ? <Badge variant="success">Activo</Badge> : <Badge variant="secondary">Inactivo</Badge>}</TableCell>
                                <TableCell className="pr-4">
                                    <div className="flex justify-end gap-2">
                                        <Button type="button" variant="outline" size="sm" onClick={() => openEdit(p)}>
                                            <PencilIcon />Editar
                                        </Button>
                                        <Button type="button" variant="destructive" size="sm" onClick={() => setConfirmId(p.id)}>
                                            <Trash2Icon />Eliminar
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
            <Pagination page={current} pageSize={PAGE_SIZE} total={visible.length} noun="productos" onChange={setPage} />
            </>}

            <Dialog open={editingId !== null} onOpenChange={(open) => { if (!open) closeModal(); }}>
                <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
                    <DialogHeader>
                        <DialogTitle>{editingId === "new" ? "Nuevo producto" : `Editar producto #${editingId}`}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="product-name">Nombre</Label>
                            <Input id="product-name" name="name" required maxLength={200}
                                value={form.name} onChange={handleChange} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="product-description">Descripción</Label>
                            <Textarea id="product-description" name="description" rows={3} maxLength={4000}
                                value={form.description} onChange={handleChange} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="product-price">Precio</Label>
                                <Input id="product-price" name="price" type="number" min={0} step={0.01} required
                                    value={form.price} onChange={handleChange} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="product-stock">Stock</Label>
                                <Input id="product-stock" name="stock" type="number" min={0} required
                                    value={form.stock} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="product-image">URL de imagen</Label>
                            <Input id="product-image" name="imageUrl" type="url" maxLength={2048}
                                value={form.imageUrl} onChange={handleChange} />
                        </div>
                        <Label className="w-fit cursor-pointer font-normal">
                            <input name="active" type="checkbox" checked={form.active} onChange={handleChange}
                                className="size-4 accent-primary" />
                            Activo
                        </Label>
                        {saveError && <Alert variant="destructive">
                            <AlertCircleIcon /><AlertDescription>{saveError}</AlertDescription>
                        </Alert>}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeModal}>Cancelar</Button>
                            <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <ConfirmDelete title={confirmId === null ? null : `¿Eliminar el producto #${confirmId}?`}
                onConfirm={() => { if (confirmId !== null) void handleDelete(confirmId); }}
                onCancel={() => setConfirmId(null)} />
        </Page>
    );
}
