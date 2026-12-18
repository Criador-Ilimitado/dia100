# Página de vendas do Dia 100

Página estática que vende o kit Dia 100. No ar em https://criador-ilimitado.github.io/dia100/

Este repositório tem só a página. O kit não está aqui.

## Vitrine pública

Na raiz do kit, execute `node tools/lp-vitrine.mjs`. O comando atualiza a vitrine local completa e copia para a página os quadros de todos os modelos, os nomes dos estilos e nove exemplos editáveis. Confira em `#vitrine` os dois enquadramentos, a troca do desenho do protagonista e o link de edição. Mantenha os arquivos do produto e a pasta de saída fora do repositório público.

O comparativo silencioso em media/elenco.mp4 usa as mesmas cinco ações nos seis desenhos. Os desenhos são selecionados pelo campo boneco. O acabamento do vídeo é escolhido no campo estilo.

## Ver no navegador

```
npm run lp
```

Abre em http://localhost:4173/ (rodando na pasta do kit; este repositório é a pasta `lp` dele).

## Publicar uma mudança

A página é servida pelo GitHub Pages a partir do ramo `main`. Depois de mexer, dentro da pasta `lp`:

```
git add -A
git commit -m "o que mudou"
git push
```

Em um ou dois minutos a mudança está no ar.

## O que você ajusta à mão

Tudo fica em `js/config.js`:

- `oferta.preco`, `precoDe`, `parcelas` e `garantiaDias`.
- `oferta.checkoutUrl`: o endereço do seu checkout. Enquanto for `#comprar`, os botões só rolam até a oferta.
- `oferta.suporte`: e-mail ou endereço de suporte. Vazio não aparece.

Se a página for para um domínio próprio, troque no `index.html` os endereços de `og:url`, `og:image`, `twitter:image` e `canonical`.

## O que é gerado pelo motor

Nada de mídia é editado à mão. Depois de mexer nos filmes, no catálogo ou nas vozes, rode de novo:

Os comandos abaixo rodam na pasta do kit, não aqui.

| Comando | O que refaz |
|---|---|
| `node tools/lp-midia.mjs` | filmes da galeria, trecho do topo, capas, provas do kit, imagem de compartilhamento e os números em `js/config.js` |
| `node tools/lp-midia.mjs --estilos --so nenhum` | os sete clipes do seletor de estilos |
| `node tools/lp-kit.mjs` | as pranchas do carrossel "O que vem na mochila" (desenhos e amostras de som) e `js/kit.js` |

Os filmes precisam existir em `saida/` antes (`node bin/dia100.mjs criar historias/<nome>.json`).

A página não promete resultado de canal, não tem depoimento e não mostra número que o motor não conta. Mantenha assim.
