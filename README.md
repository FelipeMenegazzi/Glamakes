# Glamora Makes

Loja virtual de maquiagem, skincare e autocuidado, desenvolvida para facilitar pedidos pelo WhatsApp e dar autonomia à proprietária na gestão do catálogo.

**Site em produção:** [glamoramakes.pages.dev](https://glamoramakes.pages.dev/)

## Funcionalidades

- Catálogo responsivo com pesquisa, filtros e ordenação.
- Sacola de compras e geração do pedido pelo WhatsApp.
- Links para Instagram e TikTok.
- Vitrine de ofertas e preços promocionais.
- Cupons de desconto em reais ou porcentagem.
- Painel administrativo com autenticação e permissões no banco de dados.
- Cadastro, edição, arquivamento, exclusão e disponibilidade de produtos, gerenciamento de fotos e criação de categorias.

## Tecnologias

HTML, CSS, JavaScript, Supabase (PostgreSQL, Auth, Storage e Row Level Security) e Cloudflare Pages.

## Arquitetura

A interface pública consulta o catálogo do Supabase. O painel administrativo usa autenticação e regras de acesso no banco para restringir as operações de escrita à administradora. A compra é concluída via WhatsApp; não há processamento de pagamento no site.

## Segurança

A chave publicável do Supabase pode ser utilizada no navegador, desde que as políticas de acesso estejam configuradas. Nunca versione senhas, chaves secretas ou chaves `service_role`. As fotos e preços em produção são gerenciados no painel e não devem ser substituídos por dados de demonstração.

## Autor

Felipe Menegazzi — projeto de Engenharia de Software.
