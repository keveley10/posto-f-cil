import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Produto = Tables<"produto"> & { fornecedor: { nome: string } | null };
export type ProdutoInput = Omit<TablesInsert<"produto">, "id_produto">;

export const produtosQuery = queryOptions({
  queryKey: ["produtos"],
  queryFn: async (): Promise<Produto[]> => {
    const { data, error } = await supabase
      .from("produto")
      .select("*, fornecedor(nome)")
      .order("nome");
    if (error) throw new Error(error.message);
    return data;
  },
});

export const totalProdutosQuery = queryOptions({
  queryKey: ["produtos", "total"],
  queryFn: async () => {
    const { count, error } = await supabase
      .from("produto")
      .select("*", { count: "exact", head: true });
    if (error) throw new Error(error.message);
    return count ?? 0;
  },
});

export async function salvarProduto(input: ProdutoInput, id?: number) {
  const { error } = id
    ? await supabase.from("produto").update(input).eq("id_produto", id)
    : await supabase.from("produto").insert(input);
  if (error) throw new Error(error.message);
}

export async function excluirProduto(id: number) {
  const { error } = await supabase.from("produto").delete().eq("id_produto", id);
  if (error) throw new Error(error.message);
}

export const formatarPreco = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
