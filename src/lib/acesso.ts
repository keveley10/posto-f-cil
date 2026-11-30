import { supabase } from "@/integrations/supabase/client";

// The database is the authority; browser email/storage is never a permission source.
export async function verificarAcesso(): Promise<boolean> {
  const { data, error } = await supabase.rpc("acesso_autorizado");
  if (error) throw new Error("Não foi possível verificar sua permissão. Tente novamente.");
  return data === true;
}