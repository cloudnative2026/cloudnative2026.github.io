import { Link } from "react-router-dom";
import { SearchXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Page } from "@/components/layout";

export default function NotFoundPage() {
    return (
        <Page>
            <EmptyState icon={<SearchXIcon />} titleAs="h1" title="Página no encontrada">
                <p className="text-sm text-muted-foreground">La página que buscas no existe.</p>
                <Button asChild><Link to="/catalog">Ir al catálogo</Link></Button>
            </EmptyState>
        </Page>
    );
}
