# Proxvi — protótipo

Protótipo navegável do Proxvi (gestão de trade marketing).

## Como abrir
Abra o arquivo `index.html` no navegador. Não precisa instalar nada.

## Publicar no GitHub Pages
1. Crie um repositório novo no GitHub e envie estes arquivos.
2. No repositório: Settings › Pages › Source: Deploy from a branch › main / (root) › Save.
3. Em 1 ou 2 minutos o endereço aparece no topo da mesma página.

## Nuvem (Supabase)
- Entrar com e-mail e senha usa o Supabase: os dados ficam salvos na nuvem e aparecem em todos os aparelhos.
- Os botões de demonstração (Gestor, Promotor...) continuam salvando só no navegador.
- Usuários novos: crie em Supabase › Authentication e ligue à agência na tabela `membros`.

## Estrutura
- `index.html` — o app completo, pronto para abrir.
- `src/` — o mesmo código separado por partes (para editar):
  `head.html` (estilos) + arquivos `.js`. Para montar o `index.html` de novo, junte
  `head.html` e os `.js` na ordem 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 7 e feche com
  `</script></body></html>`.

Via sistema Proxvi
