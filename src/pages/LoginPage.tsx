import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../auth/msalConfig";
import { PackageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function MicrosoftLogo({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 96 96" aria-hidden="true" className={className}>
            <path fill="#f25022" d="M0 0h46v46H0z" />
            <path fill="#7fba00" d="M50 0h46v46H50z" />
            <path fill="#00a4ef" d="M0 50h46v46H0z" />
            <path fill="#ffb900" d="M50 50h46v46H50z" />
        </svg>
    );
}

// ============================================================
//  Login Page
//  Shown to unauthenticated users.
//  Uses loginRedirect — no popups, no block_nested_popups error.
// ============================================================

export default function LoginPage() {
    const { instance } = useMsal();

    function handleLogin() {
        // loginRedirect navigates the whole page to Microsoft's
        // login portal. On success, Microsoft redirects back to
        // redirectUri and handleRedirectPromise() (in main.tsx)
        // picks up the auth code automatically.
        instance.loginRedirect(loginRequest).catch(console.error);
    }

    return (
        <main className="relative flex min-h-svh items-center justify-center overflow-hidden p-6">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_50%_-10%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent)]" />
            <Card className="relative w-full max-w-sm shadow-xl shadow-primary/5">
                <CardHeader className="items-center gap-3 pt-4 text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                        <PackageIcon className="size-6" />
                    </div>
                    <CardTitle className="text-2xl font-semibold tracking-tight">Pedidos360</CardTitle>
                    <CardDescription>
                        Inicia sesión con tu cuenta de la organización para continuar.
                    </CardDescription>
                </CardHeader>
                <CardContent className="pb-2">
                    <Button type="button" variant="outline" size="lg" className="h-10 w-full gap-3" onClick={handleLogin}>
                        <MicrosoftLogo className="size-4" />
                        Iniciar sesión con Microsoft
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
}
