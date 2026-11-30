CREATE OR REPLACE FUNCTION public.acesso_autorizado()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users AS u
    WHERE u.id = (SELECT auth.uid())
      AND u.email_confirmed_at IS NOT NULL
      AND lower(u.email) IN ('gabrielmendeslopes@gmail.com', 'keveley10@gmail.com')
  );
$$;
REVOKE ALL ON FUNCTION public.acesso_autorizado() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.acesso_autorizado() TO authenticated, service_role;
COMMENT ON FUNCTION public.acesso_autorizado() IS 'Authorizes only the current authenticated user using the verified email stored by Auth; ignores caller-supplied email claims and user metadata.';
ALTER POLICY "Usuarios logados acessam fornecedor" ON public.fornecedor TO authenticated
USING ((SELECT public.acesso_autorizado()))
WITH CHECK ((SELECT public.acesso_autorizado()));
ALTER POLICY "Usuarios logados acessam produto" ON public.produto TO authenticated
USING ((SELECT public.acesso_autorizado()))
WITH CHECK ((SELECT public.acesso_autorizado()));