import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Package, Truck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { totalFornecedoresQuery } from "@/lib/fornecedores";
import { totalProdutosQuery } from "@/lib/produtos";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Início — Posto Fácil" },
      { name: "description", content: "Resumo de fornecedores e produtos do posto." },
      { property: "og:title", content: "Início — Posto Fácil" },
      { property: "og:description", content: "Resumo de fornecedores e produtos do posto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(totalFornecedoresQuery),
      context.queryClient.ensureQueryData(totalProdutosQuery),
    ]),
  component: Inicio,
});

function Inicio() {
  const { data: fornecedores } = useSuspenseQuery(totalFornecedoresQuery);
  const { data: produtos } = useSuspenseQuery(totalProdutosQuery);
  const cards = [
    { titulo: "Fornecedores cadastrados", valor: fornecedores, icone: Truck },
    { titulo: "Produtos cadastrados", valor: produtos, icone: Package },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Início</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Card key={c.titulo}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{c.titulo}</CardTitle>
              <c.icone className="size-5 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{c.valor}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
