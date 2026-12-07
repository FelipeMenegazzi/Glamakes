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
- Cadastro, edição, arquivamento, exclusão e disponibilidade de produtos.
- Gerenciamento de categorias, incluindo edição em massa e categoria protegida Sem categoria.
- Até seis fotos por produto, com escolha de capa e galeria navegável.
- Navegação administrativa separada em Produtos, Categorias, Cupons e Estatísticas.
- Estatísticas de visitas e páginas visualizadas pelo Cloudflare Web Analytics.
- Indicadores comerciais: cliques nos produtos, adições à sacola, cliques para pedidos via WhatsApp, cupons e origem dos acessos, mediante consentimento.
- Filtros de período (hoje, 7 e 30 dias) e rankings de produtos.
- Links de divulgação com `utm_source` para Instagram, TikTok e WhatsApp; origens não identificadas agrupadas em Outros.

## Tecnologias

HTML, CSS, JavaScript, Supabase (PostgreSQL, Auth, Storage e Row Level Security) e Cloudflare Pages / Web Analytics.

## Arquitetura

A interface pública consulta o catálogo do Supabase. O painel administrativo usa autenticação e regras de acesso no banco para restringir as operações de escrita à administradora. A compra é concluída via WhatsApp; não há processamento de pagamento no site.

## Estatísticas e infraestrutura

A Edge Function `glamora-web-stats` consulta o Cloudflare por meio de credenciais mantidas exclusivamente nos secrets do Supabase (`CF_ANALYTICS_TOKEN` e `CF_ACCOUNT_ID`). A leitura requer sessão administrativa válida. As interações comerciais são agregadas no Supabase, sem nomes ou identificadores de clientes. Cliques no WhatsApp não representam vendas concluídas. O histórico dos testes comerciais foi zerado em 07/12/2026 e a consulta de tráfego do painel considera apenas dados a partir da reinicialização.

O repositório contém os arquivos da interface publicados no Cloudflare Pages. Banco, políticas de acesso, dados de produção, fotos enviadas pelo painel e configuração da Edge Function são mantidos no Supabase; o código do site não substitui nem exporta esses dados. A publicação do site é realizada pelo upload da versão de distribuição ao Cloudflare Pages.

## Segurança

A chave publicável do Supabase pode ser utilizada no navegador, desde que as políticas de acesso estejam configuradas. Nunca versione senhas, chaves secretas ou chaves `service_role`. As fotos e preços em produção são gerenciados no painel e não devem ser substituídos por dados de demonstração.

## Autor

Felipe Menegazzi — projeto de Engenharia de Software.
