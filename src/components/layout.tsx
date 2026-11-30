import { AlertCircleIcon, ChevronLeftIcon, ChevronRightIcon, Loader2Icon, SearchIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

// Shared page scaffolding: width, header and the loading / error / empty states.

export function Page({ className, ...props }: React.ComponentProps<"section">) {
    return <section className={cn("mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6", className)} {...props} />;
}

export function PageHeader({ title, subtitle, children }: {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    children?: React.ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
                {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </div>
    );
}

export function PageStatus({ error, children }: { error?: boolean; children: React.ReactNode }) {
    return (
        <div role={error ? "alert" : "status"}
            className={cn("flex flex-1 items-center justify-center gap-2 p-12 text-sm",
                error ? "text-destructive" : "text-muted-foreground")}>
            {error ? <AlertCircleIcon className="size-4" /> : <Loader2Icon className="size-4 animate-spin" />}
            <span>{children}</span>
        </div>
    );
}

// Placeholder for a table while its rows load; the top bar stands in for the TableHeader.
export function TableSkeleton({ columns, rows = 6 }: { columns: number; rows?: number }) {
    return (
        <Card role="status" className="gap-0 py-0">
            <span className="sr-only">Cargando…</span>
            <div className="h-10 border-b bg-muted/50" />
            <div className="divide-y">
                {Array.from({ length: rows }, (_, r) => (
                    <div key={r} className="flex items-center gap-6 px-4 py-3.5">
                        {Array.from({ length: columns }, (_, c) => <Skeleton key={c} className="h-4 flex-1" />)}
                    </div>
                ))}
            </div>
        </Card>
    );
}

// Client-side pager for lists that are already loaded; hidden when everything fits on one page.
export function Pagination({ page, pageSize, total, noun, onChange }: {
    page: number;
    pageSize: number;
    total: number;
    noun: string;
    onChange: (page: number) => void;
}) {
    const first = page * pageSize;
    if (total <= pageSize) return null;
    return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground tabular-nums">
                {first + 1}–{Math.min(first + pageSize, total)} de {total} {noun}
            </p>
            <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" disabled={page === 0}
                    onClick={() => onChange(page - 1)}><ChevronLeftIcon />Anterior</Button>
                <Button type="button" variant="outline" size="sm" disabled={first + pageSize >= total}
                    onClick={() => onChange(page + 1)}>Siguiente<ChevronRightIcon /></Button>
            </div>
        </div>
    );
}

export function SearchInput({ className, ...props }: React.ComponentProps<"input">) {
    return (
        <div className={cn("relative", className)}>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" className="pl-8" {...props} />
        </div>
    );
}

export function ActionError({ message, onDismiss }: { message: string; onDismiss: () => void }) {
    return (
        <Alert variant="destructive" className="mb-4">
            <AlertCircleIcon />
            <AlertDescription>{message}</AlertDescription>
            <AlertAction>
                <Button type="button" variant="ghost" size="icon-xs" aria-label="Cerrar" onClick={onDismiss}><XIcon /></Button>
            </AlertAction>
        </Alert>
    );
}

export function EmptyState({ icon, title, titleAs: Title = "h2", children }: {
    icon?: React.ReactNode;
    title: React.ReactNode;
    titleAs?: "h1" | "h2"; // h1 when the empty state is the whole page
    children?: React.ReactNode;
}) {
    return (
        <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                {icon && <div className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-6">{icon}</div>}
                <Title className="text-lg font-semibold">{title}</Title>
                {children}
            </CardContent>
        </Card>
    );
}
