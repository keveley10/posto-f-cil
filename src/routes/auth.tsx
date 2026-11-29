import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Fuel } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Entrar — Posto Fácil" },
      { name: "description", content: "Acesso ao sistema Posto Fácil." },
      { property: "og:title", content: "Entrar — Posto Fácil" },
      { property: "og:description", content: "Acesso ao sistema Posto Fácil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/" });
  },
  component: Entrar,
});

function Entrar() {
  const navigate = Route.useNavigate();
  const [carregando, setCarregando] = useState(false);

  const entrar = async () => {
    setCarregando(true);
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) {
      toast.error("Não foi possível entrar. Tente novamente.");
      setCarregando(false);
      return;
    }
    if (!r.redirected) void navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-lg bg-sidebar text-sidebar-foreground">
            <Fuel className="size-6" />
          </div>
          <CardTitle className="text-xl">Posto Fácil</CardTitle>
          <p className="text-sm text-muted-foreground">Entre para acessar o sistema.</p>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={entrar} disabled={carregando}>
            Entrar com Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
