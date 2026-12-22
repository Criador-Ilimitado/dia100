# Página de vendas do Animaker Pro

Página estática que vende o Animaker Pro, o app para Windows que transforma uma ideia em filme animado.
No ar em https://criador-ilimitado.github.io/dia100/ (o endereço muda quando o repositório for renomeado).

Este repositório tem só a página. O app não está aqui.

## Ver no navegador

Na pasta do app (este repositório é a pasta `lp` dele):

```
npm run lp
```

Abre em http://localhost:4173/.

## Publicar uma mudança

A página é servida pelo GitHub Pages a partir do ramo `main`. Dentro da pasta `lp`:

```
git add -A
git commit -m "o que mudou"
git push
```

Em um ou dois minutos a mudança está no ar.

## O que você ajusta à mão

Tudo fica em `js/config.js`:

- `oferta.preco`, `precoDe`, `parcelas` e `garantiaDias`.
- `oferta.checkoutUrl`: o endereço do seu checkout. Enquanto for `#comprar`, os botões só levam até a oferta.
- `oferta.suporte`: e-mail ou endereço de suporte. Vazio não aparece.
- `endereco`: o endereço público. Depois de mudar, rode `node tools/lp-og.mjs`.

## O que é gerado

Os comandos abaixo rodam na pasta do app, não aqui.

| Comando | O que refaz |
|---|---|
| `node tools/lp-midia.mjs` | filmes da galeria, trecho do topo, capas, provas e os números em `js/config.js` |
| `node tools/lp-midia.mjs --estilos --so nenhum` | os sete clipes do seletor de estilos |
| `node tools/lp-kit.mjs` | as pranchas de "O que vem dentro" e `js/kit.js` |
| `node tools/lp-vitrine.mjs` | a vitrine e o editor de amostra |
| `node tools/lp-app.mjs --ia claude` | as quatro telas do app na demonstração, com uma história escrita pela IA |
| `node tools/lp-og.mjs` | a imagem de compartilhamento e o endereço nas metas |
| `node --test tools/lp-pagina.test.mjs tools/lp-app.test.mjs` | conferência da página no navegador |

Os filmes precisam existir em `saida/` antes (`node bin/animaker.mjs criar historias/<nome>.json`).

A página não promete resultado de canal, não tem depoimento e não mostra número que o motor não conta. Mantenha assim.
