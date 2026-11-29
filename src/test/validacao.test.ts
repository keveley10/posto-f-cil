import { describe, expect, it } from "vitest";
import { fornecedorSchema, produtoSchema, validar } from "@/lib/validacao";

const prod = { nome: "Gasolina", tipo: "Combustível", preco: "5.99", estoque: "10", id_fornecedor: "1" };
const forn = { nome: "Distribuidora", cnpj: "12.345.678/0001-90", telefone: "(11) 98765-4321" };

describe("validação", () => {
  it("aceita produto válido", () => expect(validar(produtoSchema, prod).preco).toBe(5.99));
  it("recusa campo só com espaços", () => expect(() => validar(produtoSchema, { ...prod, nome: "  " })).toThrow("Informe o nome."));
  it("recusa preço zero ou negativo", () => {
    expect(() => validar(produtoSchema, { ...prod, preco: "0" })).toThrow();
    expect(() => validar(produtoSchema, { ...prod, preco: "-1" })).toThrow();
  });
  it("recusa estoque fracionado ou negativo", () => {
    expect(() => validar(produtoSchema, { ...prod, estoque: "1.5" })).toThrow();
    expect(() => validar(produtoSchema, { ...prod, estoque: "-2" })).toThrow();
  });
  it("exige fornecedor", () => expect(() => validar(produtoSchema, { ...prod, id_fornecedor: "" })).toThrow("Selecione um fornecedor."));
  it("aceita fornecedor válido e recusa CNPJ curto", () => {
    expect(validar(fornecedorSchema, forn).nome).toBe("Distribuidora");
    expect(() => validar(fornecedorSchema, { ...forn, cnpj: "123" })).toThrow("CNPJ inválido");
  });
});
