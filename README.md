# Manual do ChatAI Online

Site do manual: como usar, para que empresas serve, como automatizar cada uma, o que está ligado ao sistema e como ele foi feito.

## Colocar no ar na Vercel

1. Entre em [vercel.com](https://vercel.com) com a sua conta do GitHub.
2. Clique em **Add New › Project** e escolha este repositório.
3. Não mude nenhuma configuração. Clique em **Deploy**.

A cada mudança aqui, a Vercel atualiza o site sozinha. O site pede para não aparecer no Google.

## Mudar um texto

| O que mudar | Onde |
|---|---|
| Páginas de empresa | `conteudo/empresas/` |
| Por dentro do sistema | `conteudo/sistema/` |
| As peças principais (agentes, funil…) | `conteudo/pecas/` |
| Começo do manual | `conteudo/comece-aqui.md`, `para-quem-serve.md`, `primeiro-dia.md` |
| Guias, marketing e telas | **Não edite aqui.** Vêm do CRM, em `conteudo/do-sistema.json` |

Pelo site do GitHub: abra o arquivo, clique no lápis, mude o texto e clique em **Commit changes**.

## Atualizar guias e telas com o sistema

Na pasta do CRM: `npx tsx scripts/exportar-manual.ts ../crm-manual-`

## Anotações

O que você escreve nas páginas fica só no seu navegador. Não vai para o GitHub nem para outro aparelho.

## Fotos das telas

Ficam em `fotos/`, tiradas do sistema com uma empresa de exemplo.

## Ver no computador

`node montar.mjs` cria as páginas em `site/`. Não precisa instalar nada além do Node 22.

## Cuidado

Não coloque senha, chave ou dado de cliente neste repositório.
