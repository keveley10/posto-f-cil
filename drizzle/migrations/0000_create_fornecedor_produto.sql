CREATE TABLE public.fornecedor (
  id_fornecedor bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  cnpj varchar(18) NOT NULL UNIQUE,
  telefone varchar(20) NOT NULL
);
CREATE TABLE public.produto (
  id_produto bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  tipo text NOT NULL,
  preco numeric(10,2) NOT NULL CHECK (preco >= 0),
  estoque integer NOT NULL DEFAULT 0 CHECK (estoque >= 0),
  id_fornecedor bigint NOT NULL REFERENCES public.fornecedor(id_fornecedor) ON DELETE RESTRICT
);
CREATE INDEX produto_id_fornecedor_idx ON public.produto(id_fornecedor);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fornecedor, public.produto TO anon, authenticated;
GRANT ALL ON public.fornecedor, public.produto TO service_role;
ALTER TABLE public.fornecedor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produto ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Acesso total fornecedor" ON public.fornecedor FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acesso total produto" ON public.produto FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);