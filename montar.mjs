/**
 * Monta o site do manual. Sem nenhuma dependência: `node montar.mjs` lê `conteudo/`
 * e escreve as páginas prontas em `site/`. A Vercel roda isto a cada mudança.
 */
import fs from "node:fs";
import path from "node:path";

const RAIZ = import.meta.dirname;
const SAIDA = path.join(RAIZ, "site");
const sistema = JSON.parse(fs.readFileSync(path.join(RAIZ, "conteudo/do-sistema.json"), "utf8"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const apelido = (s) => semAcento(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Negrito, código e link. O texto é escapado ANTES: nada do conteúdo vira HTML. */
function linha(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*|#[^)\s]*)\)/g, (_, t, u) =>
      `<a href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);
}

function lista(linhas) {
  // Nível pelo recuo: 2 ou mais espaços = sublista do item anterior.
  const itens = [];
  for (const l of linhas) {
    const m = /^(\s*)(?:-|\d+\.)\s+(.*)$/.exec(l);
    if (m && m[1].length < 2) itens.push({ texto: m[2], filhos: [] });
    else if (itens.length) itens.at(-1).filhos.push(l.replace(/^\s{2,4}/, ""));
  }
  const ordenada = /^\s*\d+\./.test(linhas[0]);
  const corpo = itens.map((i) => {
    const sub = i.filhos.length ? (/^(-|\d+\.)\s/.test(i.filhos[0]) ? lista(i.filhos) : `<br>${i.filhos.map(linha).join("<br>")}`) : "";
    return `<li>${linha(i.texto)}${sub}</li>`;
  }).join("");
  const inicio = ordenada ? Number(/\d+/.exec(linhas[0])[0]) : 1;
  return ordenada ? `<ol${inicio > 1 ? ` start="${inicio}"` : ""}>${corpo}</ol>` : `<ul>${corpo}</ul>`;
}

function tabela(linhas) {
  const celulas = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const [cab, , ...resto] = linhas;
  return `<div class="tabela"><table><thead><tr>${celulas(cab).map((c) => `<th scope="col">${linha(c)}</th>`).join("")}</tr></thead><tbody>${resto
    .map((l) => `<tr>${celulas(l).map((c) => `<td>${linha(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

/** ":::conversa" vira balões; ":::funil" vira as etapas; ":::copiar" vira caixa com botão. */
function bloco(tipo, linhas) {
  if (tipo === "conversa")
    return `<div class="conversa">${linhas.filter((l) => l.trim()).map((l) => {
      const quem = l.startsWith("C:") ? "cliente" : "agente";
      return `<p class="${quem}"><span class="so-leitor">${quem === "cliente" ? "Cliente" : "Agente"}: </span>${linha(l.slice(2).trim())}</p>`;
    }).join("")}</div>`;
  if (tipo === "funil")
    return `<ol class="funil">${linhas.join(" ").split(">").map((e) => `<li>${linha(e.trim())}</li>`).join("")}</ol>`;
  if (tipo === "copiar")
    return `<div class="copiar"><button type="button" data-copiar>Copiar texto</button><pre>${esc(linhas.join("\n").trim())}</pre></div>`;
  return `<aside class="aviso">${markdown(linhas.join("\n")).html}</aside>`;
}

function markdown(texto) {
  const ls = texto.replace(/\r/g, "").split("\n");
  const saida = [];
  const titulos = [];
  const usados = new Map();
  for (let i = 0; i < ls.length; ) {
    const l = ls[i];
    if (!l.trim()) { i++; continue; }
    const especial = /^:::(\w+)/.exec(l);
    if (especial) {
      const dentro = [];
      for (i++; i < ls.length && ls[i].trim() !== ":::"; i++) dentro.push(ls[i]);
      i++;
      saida.push(bloco(especial[1], dentro));
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) {
      const n = Math.max(2, h[1].length);
      const base = apelido(h[2]);
      const vezes = usados.get(base) ?? 0;
      usados.set(base, vezes + 1);
      const id = vezes ? `${base}-${vezes + 1}` : base;
      titulos.push({ n, id, texto: h[2].replace(/\*\*/g, "") });
      saida.push(`<h${n} id="${id}">${linha(h[2])}</h${n}>`);
      i++;
      continue;
    }
    const juntar = (teste) => { const r = []; while (i < ls.length && ls[i].trim() && teste(ls[i])) r.push(ls[i++]); return r; };
    if (/^\|/.test(l)) { saida.push(tabela(juntar((x) => x.startsWith("|")))); continue; }
    if (/^\s*(-|\d+\.)\s/.test(l)) { saida.push(lista(juntar((x) => /^\s*(-|\d+\.)\s/.test(x) || /^\s{2,}/.test(x)))); continue; }
    const p = juntar((x) => !/^(#{1,4}\s|\||:::)/.test(x) && !/^\s*(-|\d+\.)\s/.test(x));
    saida.push(`<p>${p.map(linha).join("<br>")}</p>`);
  }
  return { html: saida.join("\n"), titulos };
}

const PAPEL = { viewer: "Todos", agent: "Atendente ou acima", manager: "Gerente ou acima", admin: "Só administrador" };
function telasDoGrupo(g) {
  return g.telas.map((t) => [
    `## ${t.nome}`,
    `${t.oQueE ?? t.resumo}`,
    `**Quem abre:** ${PAPEL[t.papel] ?? "Todos"}. **Endereço:** \`${t.href}\``,
    t.comoUsar ? `### Como usar\n\n${t.comoUsar.map((c, i) => `${i + 1}. ${c.replace(/\n/g, " ")}`).join("\n")}` : "",
    t.cuidados?.length ? `### Cuidados\n\n${t.cuidados.map((c) => `- ${c.replace(/\n/g, " ")}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n")).join("\n\n");
}

const ROTULO = { whatsapp: "Números de WhatsApp", pipelines: "Funis", agentes_ia: "Agentes de IA", chatbots: "Chatbots ligados", usuarios: "Usuários" };
function tabelaDePlanos() {
  const { planos, limites, recursos } = sistema.planos;
  const nomes = Object.entries(planos).sort((a, b) => a[1].ordem - b[1].ordem);
  const cab = `| | ${nomes.map(([, p]) => p.nome).join(" | ")} |\n|---|${nomes.map(() => "---").join("|")}|`;
  const num = limites.map((l) => `| ${ROTULO[l] ?? l} | ${nomes.map(([, p]) => p[l]).join(" | ")} |`);
  const rec = Object.values(recursos).map((r) => `| ${r.nome.replace(/\|/g, "/")} | ${nomes.map(([, p]) => (p.ordem >= planos[r.desde].ordem ? "Sim" : "Não")).join(" | ")} |`);
  return `## Limites\n\n${cab}\n${num.join("\n")}\n\n## Recursos\n\n${cab}\n${rec.join("\n")}`;
}

const arquivo = (nome) => {
  const t = fs.readFileSync(path.join(RAIZ, "conteudo", `${nome}.md`), "utf8");
  const m = /^# (.+)\n+([^\n#:|-][^\n]*)?\n?([\s\S]*)$/.exec(t);
  return { titulo: m[1], resumo: m[2] ?? "", corpo: m[3].replace("{{planos}}", tabelaDePlanos()).replaceAll("{{versao}}", sistema.versao) };
};
const guia = (id) => {
  const g = sistema.guias.find((x) => x.id === id);
  return { titulo: g.titulo, resumo: "", corpo: g.conteudo };
};

// O índice do manual. Página nova de texto = um arquivo em `conteudo/` e uma linha aqui.
const MENU = [
  { nome: "Comece aqui", paginas: [
    { url: "/", ...arquivo("comece-aqui"), menu: "O que é o ChatAI Online" },
    { url: "/para-quem-serve/", ...arquivo("para-quem-serve") },
    { url: "/primeiro-dia/", ...arquivo("primeiro-dia") },
  ] },
  { nome: "Automatizar por empresa", paginas: ["loja-virtual", "produto-digital", "barbearia-salao", "clinica", "restaurante", "servicos", "imobiliaria", "escritorio", "mensalidade"]
    .map((n) => ({ url: `/empresas/${n}/`, ...arquivo(`empresas/${n}`) })) },
  { nome: "Guias", paginas: sistema.guias.map((g) => ({ url: `/guias/${g.id}/`, ...guia(g.id) })) },
  { nome: "Todas as telas", paginas: sistema.grupos.map((g) => ({
    url: `/telas/${g.id}/`, titulo: `Telas: ${g.nome}`, menu: g.nome,
    resumo: `As ${g.telas.length} telas do grupo ${g.nome}, com o passo a passo e os cuidados de cada uma.`, corpo: telasDoGrupo(g),
  })) },
  { nome: "Por dentro do sistema", paginas: ["o-que-esta-ligado", "como-fizemos", "seguranca", "planos", "vender-e-implantar", "o-que-falta", "palavras"]
    .map((n) => ({ url: `/sistema/${n}/`, ...arquivo(`sistema/${n}`) })) },
];

fs.rmSync(SAIDA, { recursive: true, force: true });
fs.mkdirSync(SAIDA, { recursive: true });
const todas = MENU.flatMap((s) => s.paginas.map((p) => ({ ...p, secao: s.nome })));
const busca = [];
const nomeNoMenu = (p) => p.menu ?? p.titulo.split(":")[0];

todas.forEach((p, i) => {
  const { html, titulos } = markdown(p.corpo);
  const menu = MENU.map((s) => `<details${s.paginas.some((x) => x.url === p.url) ? " open" : ""}><summary>${esc(s.nome)}</summary><ul>${s.paginas
    .map((x) => `<li><a href="${x.url}"${x.url === p.url ? ' aria-current="page"' : ""}>${esc(nomeNoMenu(x))}</a></li>`).join("")}</ul></details>`).join("");
  const partes = titulos.filter((t) => t.n === 2);
  const indice = partes.length > 2 ? `<nav class="indice" aria-label="Nesta página"><p>Nesta página</p><ul>${partes.map((t) => `<li><a href="#${t.id}">${esc(t.texto)}</a></li>`).join("")}</ul></nav>` : "";
  const [antes, depois] = [todas[i - 1], todas[i + 1]];
  const pagina = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(p.titulo)} | Manual do ChatAI Online</title>
<link rel="icon" href="/logo.webp"><link rel="stylesheet" href="/estilo.css"><script src="/manual.js" defer></script></head>
<body><a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><button type="button" class="abrir-menu" aria-expanded="false" aria-controls="menu">Menu</button>
<a class="marca" href="/"><img src="/logo.webp" alt="" width="28" height="28">Manual do ChatAI Online</a>
<div class="busca"><input type="search" id="busca" placeholder="Buscar no manual" aria-label="Buscar no manual" autocomplete="off"><div id="resultados" role="region" aria-live="polite" hidden></div></div></header>
<div class="corpo"><nav id="menu" class="menu" aria-label="Capítulos">${menu}</nav>
<main id="conteudo"><h1>${esc(p.titulo)}</h1>${p.resumo ? `<p class="resumo">${linha(p.resumo)}</p>` : ""}${indice}${html}
<nav class="passar" aria-label="Continuar lendo">${antes ? `<a href="${antes.url}"><span>Anterior</span>${esc(nomeNoMenu(antes))}</a>` : "<span></span>"}${depois ? `<a class="proxima" href="${depois.url}"><span>Próxima</span>${esc(nomeNoMenu(depois))}</a>` : ""}</nav>
<footer>Versão do sistema: ${esc(sistema.versao)}</footer></main></div></body></html>`;
  const destino = path.join(SAIDA, p.url, "index.html");
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, pagina);

  // Um resultado de busca por subtítulo: quem procura "Radar" cai na tela, não no grupo.
  const pedacos = html.split(/(?=<h2 id=")/);
  for (const ped of pedacos) {
    const h = /^<h2 id="([^"]+)">(.*?)<\/h2>/.exec(ped);
    const limpo = ped.replace(/<h2.*?<\/h2>/, "").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
    if (!h && limpo.length < 40) continue;
    busca.push({ u: h ? `${p.url}#${h[1]}` : p.url, t: h ? h[2].replace(/<[^>]+>/g, "") : p.titulo, p: nomeNoMenu(p), x: limpo.slice(0, 1500) });
  }
});

fs.writeFileSync(path.join(SAIDA, "busca.json"), JSON.stringify(busca));
fs.writeFileSync(path.join(SAIDA, "robots.txt"), "User-agent: *\nDisallow: /\n");
for (const f of fs.readdirSync(path.join(RAIZ, "estatico"))) fs.copyFileSync(path.join(RAIZ, "estatico", f), path.join(SAIDA, f));

// Link interno quebrado reprova a montagem.
const existe = new Map(todas.map((p) => [p.url, fs.readFileSync(path.join(SAIDA, p.url, "index.html"), "utf8")]));
const quebrados = [];
for (const [url, html] of existe)
  for (const [, alvo] of html.matchAll(/href="(\/[^"]*|#[^"]*)"/g)) {
    const [pag, ancora] = alvo.split("#");
    if (/\.(css|webp)$/.test(pag)) continue;
    const destino = existe.get(pag || url);
    if (!destino || (ancora && !destino.includes(`id="${ancora}"`))) quebrados.push(`${url} -> ${alvo}`);
  }
if (quebrados.length) { console.error("Links quebrados:\n" + quebrados.join("\n")); process.exit(1); }
console.log(`${todas.length} páginas montadas em site/ (sistema ${sistema.versao}).`);
