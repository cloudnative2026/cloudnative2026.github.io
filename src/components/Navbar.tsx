import { NavLink } from "react-router-dom";
import { useMsal } from "@azure/msal-react";
import { LogOutIcon, PackageIcon, ShoppingCartIcon } from "lucide-react";
import { useIsAdmin } from "../auth/authHelpers";
import { useCart } from "../cart/useCart";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
    DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

// ============================================================
//  Navbar — shown to all authenticated users.
//  Admin-only links are rendered only when role = Admin.
// ============================================================

const linkClass = ({ isActive }: { isActive: boolean }) => cn(
    "inline-flex h-8 shrink-0 items-center rounded-lg px-3 text-sm font-medium transition-colors",
    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
);

function initials(name: string) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

export default function Navbar() {
    const { instance, accounts } = useMsal();
    const isAdmin = useIsAdmin();
    const cart = useCart();
    const account = accounts[0];
    const count = cart.items.reduce((total, i) => total + i.quantity, 0);
    const name = account ? account.name ?? account.username : "";

    function handleLogout() {
        instance.logoutPopup().catch(console.error);
    }

    return (
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/70">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6">
                <NavLink to="/catalog" className="flex items-center gap-2 font-semibold tracking-tight">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <PackageIcon className="size-4" />
                    </span>
                    Pedidos360
                </NavLink>

                <nav className="order-last -mx-1 w-full overflow-x-auto md:order-none md:mx-0 md:w-auto">
                    <ul className="flex items-center gap-1 px-1 md:px-0">
                        <li><NavLink to="/catalog" className={linkClass}>Catálogo</NavLink></li>
                        {!isAdmin && <li><NavLink to="/orders" className={linkClass}>Mis pedidos</NavLink></li>}
                        {isAdmin && (
                            <>
                                <li><NavLink to="/admin/products" className={linkClass}>Productos</NavLink></li>
                                <li><NavLink to="/admin/orders" className={linkClass}>Pedidos</NavLink></li>
                                <li><NavLink to="/reports" className={linkClass}>Reportes</NavLink></li>
                                <li><NavLink to="/audit" className={linkClass}>Auditoría</NavLink></li>
                            </>
                        )}
                    </ul>
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    <NavLink to="/cart" aria-label={`Carrito, ${count} productos`}
                        className={({ isActive }) => cn(linkClass({ isActive }), "relative gap-2 px-2.5")}>
                        <ShoppingCartIcon className="size-4" />
                        <span className="hidden sm:inline">Carrito</span>
                        {count > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">
                                {count}
                            </span>
                        )}
                    </NavLink>
                    {account && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-9 gap-2 px-1.5" aria-label="Cuenta">
                                    <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground ring-1 ring-border">
                                        {initials(name)}
                                    </span>
                                    <span className="hidden max-w-40 truncate text-sm lg:inline">{name}</span>
                                    {isAdmin && <Badge variant="soft">Admin</Badge>}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel className="flex flex-col gap-0.5">
                                    <span className="truncate font-medium text-foreground">{name}</span>
                                    {account.username && <span className="truncate text-xs font-normal">{account.username}</span>}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onSelect={handleLogout}>
                                    <LogOutIcon /> Cerrar sesión
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                    {!account && (
                        <Button type="button" variant="outline" size="sm" onClick={handleLogout}>Cerrar sesión</Button>
                    )}
                </div>
            </div>
        </header>
    );
}
