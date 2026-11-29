import { AlertCircleIcon, Loader2Icon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
