# Posto Fácil

:::writing{variant="standard" id="73921"}
Quero desenvolver uma aplicação web chamada Posto Fácil, para gerenciamento simples de fornecedores e produtos de um posto de gasolina.

Utilize o modo Agent para criar diretamente a aplicação, incluindo as telas e funcionalidades. Não quero apenas um protótipo ou uma descrição das telas.

**Visual:**
- Interface profissional e simples.
- Menu lateral.
- Cores azul-marinho, azul e branco.
- Textos totalmente em português.
- Tabelas organizadas e formulários simples.
- Aparência de um sistema administrativo empresarial.

**Telas:**

1. Início:
- Quantidade de fornecedores cadastrados.
- Quantidade de produtos cadastrados.

2. Fornecedores:
- Listagem de fornecedores.
- Cadastro, edição e exclusão.
- Campos: nome, CNPJ e telefone.

3. Produtos:
- Listagem de produtos.
- Cadastro, edição e exclusão.
- Campos: nome, tipo, preço, estoque e fornecedor.
- O fornecedor deve ser selecionado entre os fornecedores cadastrados.

**Banco de dados:**

A aplicação utilizará Supabase com PostgreSQL.

Existem duas tabelas:
- Fornecedor: id_fornecedor, nome, cnpj e telefone.
- Produto: id_produto, nome, tipo, preco, estoque e id_fornecedor.

Relacionamento:
Um fornecedor pode fornecer zero ou vários produtos. Cada produto pertence obrigatoriamente a um fornecedor.

**Requisitos:**
- Implementar as operações CRUD.
- Preparar integração com Supabase.
- Não utilizar dados fictícios como substitutos do banco real.
- Não adicionar funcionalidades desnecessárias.
- Organizar o código para facilitar manutenção e entendimento.

Comece criando a aplicação completa, com navegação entre as três telas. Depois verificaremos a integração com o Supabase.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/72609ea1-a1f4-59d6-b80f-7beda7b242e3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
