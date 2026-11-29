import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmarExclusao } from "@/components/confirmar-exclusao";
import { fornecedoresQuery } from "@/lib/fornecedores";
import { produtoSchema, validar } from "@/lib/validacao";
import { excluirProduto, formatarPreco, produtosQuery, salvarProduto, type Produto } from "@/lib/produtos";

export const Route = createFileRoute("/_authenticated/produtos")({
  head: () => ({
    meta: [
      { title: "Produtos — Posto Fácil" },
      { name: "description", content: "Cadastro de produtos do posto." },
      { property: "og:title", content: "Produtos — Posto Fácil" },
      { property: "og:description", content: "Cadastro de produtos do posto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(produtosQuery),
      context.queryClient.ensureQueryData(fornecedoresQuery),
    ]),
  component: Produtos,
});

type Form = { nome: string; tipo: string; preco: string; estoque: string; id_fornecedor: string };
const vazio: Form = { nome: "", tipo: "", preco: "", estoque: "0", id_fornecedor: "" };

function Produtos() {
  const { data } = useSuspenseQuery(produtosQuery);
  const { data: fornecedores } = useSuspenseQuery(fornecedoresQuery);
  const qc = useQueryClient();
  const [editando, setEditando] = useState<Produto | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [excluindo, setExcluindo] = useState<Produto | null>(null);

  const atualizar = () => void qc.invalidateQueries({ queryKey: ["produtos"] });

  const salvar = useMutation({
    mutationFn: async (f: Form) => {
      const dados = validar(produtoSchema, f);
      if (!fornecedores.some((x) => x.id_fornecedor === dados.id_fornecedor)) {
        throw new Error("Selecione um fornecedor existente.");
      }
      return salvarProduto(dados, editando?.id_produto);
    },
    onSuccess: () => {
      toast.success(editando ? "Produto atualizado." : "Produto cadastrado.");
      setForm(null);
      atualizar();
    },
    onError: (e) => toast.error(e.message),
  });

  const excluir = useMutation({
    mutationFn: excluirProduto,
    onSuccess: () => { toast.success("Produto excluído."); atualizar(); },
    onError: (e) => toast.error(e.message),
  });

  const abrir = (p: Produto | null) => {
    if (!p && fornecedores.length === 0) {
      toast.error("Cadastre um fornecedor antes de cadastrar produtos.");
      return;
    }
    setEditando(p);
    setForm(p ? {
      nome: p.nome, tipo: p.tipo, preco: String(p.preco), estoque: String(p.estoque), id_fornecedor: String(p.id_fornecedor),
    } : vazio);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <Button onClick={() => abrir(null)}><Plus /> Novo produto</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Preço</TableHead>
                <TableHead className="text-right">Estoque</TableHead>
                <TableHead>Fornecedor</TableHead>
                <TableHead className="w-28 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    Nenhum produto cadastrado.
                  </TableCell>
                </TableRow>
              ) : data.map((p) => (
                <TableRow key={p.id_produto}>
                  <TableCell className="font-medium">{p.nome}</TableCell>
                  <TableCell>{p.tipo}</TableCell>
                  <TableCell className="text-right">{formatarPreco(p.preco)}</TableCell>
                  <TableCell className="text-right">{p.estoque}</TableCell>
                  <TableCell>{p.fornecedor?.nome}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => abrir(p)}><Pencil /></Button>
                    <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => setExcluindo(p)}><Trash2 className="text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={form !== null} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editando ? "Editar produto" : "Novo produto"}</DialogTitle>
          </DialogHeader>
          {form && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                salvar.mutate(form);
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Input id="tipo" required placeholder="Ex.: Combustível, Lubrificante" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="preco">Preço (R$)</Label>
                  <Input id="preco" type="number" required min={0} step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estoque">Estoque</Label>
                  <Input id="estoque" type="number" required min={0} step={1} value={form.estoque} onChange={(e) => setForm({ ...form, estoque: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fornecedor">Fornecedor</Label>
                <Select value={form.id_fornecedor} onValueChange={(v) => setForm({ ...form, id_fornecedor: v })}>
                  <SelectTrigger id="fornecedor"><SelectValue placeholder="Selecione o fornecedor" /></SelectTrigger>
                  <SelectContent>
                    {fornecedores.map((f) => (
                      <SelectItem key={f.id_fornecedor} value={String(f.id_fornecedor)}>{f.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForm(null)}>Cancelar</Button>
                <Button type="submit" disabled={salvar.isPending}>Salvar</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmarExclusao
        aberto={excluindo !== null}
        descricao={`Deseja excluir o produto "${excluindo?.nome ?? ""}"?`}
        onCancelar={() => setExcluindo(null)}
        onConfirmar={() => { if (excluindo) excluir.mutate(excluindo.id_produto); setExcluindo(null); }}
      />
    </div>
  );
}
