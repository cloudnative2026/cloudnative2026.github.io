import { ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Frame shared by the report charts: title, the chart (or an empty message) and a collapsible data table.
export default function ChartCard({ title, description, empty, head, rows, children, className }: {
    className?: string;
    title: string;
    description: string;
    empty: string | null;
    head: [string, string, string];
    rows: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <Card className={cn("min-w-0", className)}>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
                {empty ? <p className="py-12 text-center text-sm text-muted-foreground">{empty}</p> : children}
                <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-1 text-xs text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                        <ChevronRightIcon className="size-3.5 transition-transform group-open:rotate-90" />Ver tabla
                    </summary>
                    <Table className="mt-2 text-xs">
                        <TableHeader><TableRow>
                            <TableHead>{head[0]}</TableHead>
                            <TableHead className="text-right">{head[1]}</TableHead>
                            <TableHead className="text-right">{head[2]}</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>{rows}</TableBody>
                    </Table>
                </details>
            </CardContent>
        </Card>
    );
}
