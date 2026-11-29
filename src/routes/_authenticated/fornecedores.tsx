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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmarExclusao } from "@/components/confirmar-exclusao";
import {
  excluirFornecedor, fornecedoresQuery, salvarFornecedor,
  type Fornecedor, type FornecedorInput,
} from "@/lib/fornecedores";

export const Route = createFileRoute("/_authenticated/fornecedores")({
  head: () => ({
    meta: [
      { title: "Fornecedores — Posto Fácil" },
      { name: "description", content: "Cadastro de fornecedores do posto." },
      { property: "og:title", content: "Fornecedores — Posto Fácil" },
      { property: "og:description", content: "Cadastro de fornecedores do posto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(fornecedoresQuery),
  component: Fornecedores,
});

const vazio: FornecedorInput = { nome: "", cnpj: "", telefone: "" };

function Fornecedores() {
  const { data } = useSuspenseQuery(fornecedoresQuery);
  const qc = useQueryClient();
  const [editando, setEditando] = useState<Fornecedor | null>(null);
  const [form, setForm] = useState<FornecedorInput | null>(null);
  const [excluindo, setExcluindo] = useState<Fornecedor | null>(null);

  const atualizar = () => {
    void qc.invalidateQueries({ queryKey: ["fornecedores"] });
    void qc.invalidateQueries({ queryKey: ["produtos"] });
  };

  const salvar = useMutation({
    mutationFn: (f: FornecedorInput) => salvarFornecedor(f, editando?.id_fornecedor),
    onSuccess: () => {
      toast.success(editando ? "Fornecedor atualizado." : "Fornecedor cadastrado.");
      setForm(null);
      atualizar();
    },
    onError: (e) => toast.error(e.message),
  });

  const excluir = useMutation({
    mutationFn: excluirFornecedor,
    onSuccess: () => { toast.success("Fornecedor excluído."); atualizar(); },
    onError: (e) => toast.error(e.message),
  });

  const abrir = (f: Fornecedor | null) => {
    setEditando(f);
    setForm(f ? { nome: f.nome, cnpj: f.cnpj, telefone: f.telefone } : vazio);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Fornecedores</h1>
        <Button onClick={() => abrir(null)}><Plus /> Novo fornecedor</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead className="w-28 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                    Nenhum fornecedor cadastrado.
                  </TableCell>
                </TableRow>
              ) : data.map((f) => (
                <TableRow key={f.id_fornecedor}>
                  <TableCell className="font-medium">{f.nome}</TableCell>
                  <TableCell>{f.cnpj}</TableCell>
                  <TableCell>{f.telefone}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => abrir(f)}><Pencil /></Button>
                    <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => setExcluindo(f)}><Trash2 className="text-destructive" /></Button>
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
            <DialogTitle>{editando ? "Editar fornecedor" : "Novo fornecedor"}</DialogTitle>
          </DialogHeader>
          {form && (
            <form
              className="space-y-4"
              onSubmit={(e) => { e.preventDefault(); salvar.mutate({
                nome: form.nome.trim(), cnpj: form.cnpj.trim(), telefone: form.telefone.trim(),
              }); }}
            >
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" required maxLength={18} placeholder="00.000.000/0000-00" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" required maxLength={20} placeholder="(00) 00000-0000" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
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
        descricao={`Deseja excluir o fornecedor "${excluindo?.nome ?? ""}"?`}
        onCancelar={() => setExcluindo(null)}
        onConfirmar={() => { if (excluindo) excluir.mutate(excluindo.id_fornecedor); setExcluindo(null); }}
      />
    </div>
  );
}
