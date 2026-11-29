DROP POLICY "Acesso total fornecedor" ON public.fornecedor;
DROP POLICY "Acesso total produto" ON public.produto;
REVOKE ALL ON public.fornecedor, public.produto FROM anon;
CREATE POLICY "Usuarios logados acessam fornecedor" ON public.fornecedor FOR ALL TO authenticated
  USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuarios logados acessam produto" ON public.produto FOR ALL TO authenticated
  USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);