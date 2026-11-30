import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { verificarAcesso } from "@/lib/acesso";

describe("Permissões de acesso", () => {
  beforeEach(() => rpc.mockReset());

  it("permite apenas quando o banco confirma a autorização", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await verificarAcesso()).toBe(true);
    expect(rpc).toHaveBeenCalledWith("acesso_autorizado");
  });

  it("nega outras contas Google quando o banco recusa", async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await verificarAcesso()).toBe(false);
  });

  it("não libera acesso sem confirmação explícita", async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    expect(await verificarAcesso()).toBe(false);
  });

  it("falha fechada quando não consegue verificar a permissão", async () => {
    rpc.mockResolvedValue({ data: true, error: { message: "Falha" } });
    await expect(verificarAcesso()).rejects.toThrow("Não foi possível verificar sua permissão");
  });
});