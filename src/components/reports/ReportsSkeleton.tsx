import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Page, PageHeader } from "@/components/layout";

// Shape of ReportsPage while the chunk or the first dashboard loads. Kept outside ReportsPage so
// App can show it as the Suspense fallback without pulling recharts into the main bundle.
export default function ReportsSkeleton() {
    return (
        <Page role="status">
            <PageHeader title="Reportes" subtitle="Cargando…" />
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
                <Skeleton className="col-span-full h-28 rounded-xl lg:col-span-2" />
                {Array.from({ length: 5 }, (_, i) => (
                    <Card key={i} size="sm">
                        <CardContent className="flex flex-col gap-2">
                            <Skeleton className="h-3 w-16" />
                            <Skeleton className="h-7 w-20" />
                        </CardContent>
                    </Card>
                ))}
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,30rem),1fr))] gap-4">
                {Array.from({ length: 3 }, (_, i) => (
                    <Card key={i} className={i === 2 ? "col-span-full min-w-0" : "min-w-0"}>
                        <CardHeader className="gap-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-3 w-56" />
                        </CardHeader>
                        <CardContent><Skeleton className="h-[260px] w-full" /></CardContent>
                    </Card>
                ))}
            </div>
        </Page>
    );
}
