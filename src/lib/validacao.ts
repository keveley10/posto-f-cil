import { z } from "zod";

const obrigatorio = (campo: string, max: number) =>
  z.string().trim().min(1, `Informe ${campo}.`).max(max, `${campo} deve ter no máximo ${max} caracteres.`);

export const fornecedorSchema = z.object({
  nome: obrigatorio("o nome", 100),
  cnpj: obrigatorio("o CNPJ", 18).refine(
    (v) => v.replace(/\D/g, "").length === 14,
    "CNPJ inválido: deve ter 14 dígitos.",
  ),
  telefone: obrigatorio("o telefone", 20).refine(
    (v) => { const d = v.replace(/\D/g, "").length; return d >= 10 && d <= 11; },
    "Telefone inválido: deve ter 10 ou 11 dígitos com DDD.",
  ),
});

export const produtoSchema = z.object({
  nome: obrigatorio("o nome", 100),
  tipo: obrigatorio("o tipo", 50),
  preco: z.string().trim().min(1, "Informe o preço.")
    .transform(Number)
    .refine((v) => Number.isFinite(v) && v > 0, "O preço deve ser maior que zero.")
    .refine((v) => Math.round(v * 100) === Number((v * 100).toFixed(6)), "O preço deve ter no máximo 2 casas decimais."),
  estoque: z.string().trim().min(1, "Informe o estoque.")
    .transform(Number)
    .refine((v) => Number.isInteger(v) && v >= 0, "O estoque deve ser um número inteiro igual ou maior que zero."),
  id_fornecedor: z.string().min(1, "Selecione um fornecedor.").transform(Number)
    .refine((v) => Number.isInteger(v) && v > 0, "Selecione um fornecedor."),
});

/** Valida e devolve os dados limpos, ou lança erro com a primeira mensagem. */
export function validar<S extends z.ZodType>(schema: S, dados: unknown): z.output<S> {
  const r = schema.safeParse(dados);
  if (!r.success) throw new Error(r.error.issues[0]?.message ?? "Dados inválidos.");
  return r.data;
}
