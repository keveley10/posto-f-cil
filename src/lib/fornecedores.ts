import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";

export type Fornecedor = Tables<"fornecedor">;
export type FornecedorInput = Omit<TablesInsert<"fornecedor">, "id_fornecedor">;

export const fornecedoresQuery = queryOptions({
  queryKey: ["fornecedores"],
  queryFn: async () => {
    const { data, error } = await supabase.from("fornecedor").select("*").order("nome");
    if (error) throw new Error(error.message);
    return data;
  },
});

export const totalFornecedoresQuery = queryOptions({
  queryKey: ["fornecedores", "total"],
  queryFn: async () => {
    const { count, error } = await supabase
      .from("fornecedor")
      .select("*", { count: "exact", head: true });
    if (error) throw new Error(error.message);
    return count ?? 0;
  },
});

function mensagemErro(error: { code?: string; message: string }): string {
  if (error.code === "23505") return "Já existe um fornecedor com este CNPJ.";
  if (error.code === "23503") return "Este fornecedor possui produtos vinculados e não pode ser excluído.";
  return error.message;
}

export async function salvarFornecedor(input: FornecedorInput, id?: number) {
  const { error } = id
    ? await supabase.from("fornecedor").update(input).eq("id_fornecedor", id)
    : await supabase.from("fornecedor").insert(input);
  if (error) throw new Error(mensagemErro(error));
}

export async function excluirFornecedor(id: number) {
  const { error } = await supabase.from("fornecedor").delete().eq("id_fornecedor", id);
  if (error) throw new Error(mensagemErro(error));
}
