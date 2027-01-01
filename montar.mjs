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
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s:.,)]|$)/g, "$1<em>$2</em>")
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

const FOTOS = path.join(RAIZ, "fotos");
/** Foto da tela; sem o arquivo, a página sai sem ela em vez de quebrar. */
function foto(nome, legenda) {
  if (!fs.existsSync(path.join(FOTOS, `${nome}.webp`))) return "";
  return `<figure><a href="/fotos/${nome}.webp" target="_blank" rel="noopener" aria-label="Abrir a foto em tamanho grande"><img src="/fotos/${nome}.webp" alt="${esc(legenda)}" width="1360" height="850" loading="lazy"></a><figcaption>${esc(legenda)}</figcaption></figure>`;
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
    const img = /^!\[([^\]]*)\]\(foto:([\w-]+)\)$/.exec(l.trim());
    if (img) { saida.push(foto(img[2], img[1])); i++; continue; }
    if (/^>\s/.test(l)) {
      const q = [];
      while (i < ls.length && /^>/.test(ls[i])) q.push(ls[i++].replace(/^>\s?/, ""));
      saida.push(bloco("copiar", q));
      continue;
    }
    const juntar = (teste) => { const r = []; while (i < ls.length && ls[i].trim() && teste(ls[i])) r.push(ls[i++]); return r; };
    if (/^\|/.test(l)) { saida.push(tabela(juntar((x) => x.startsWith("|")))); continue; }
    if (/^\s*(-|\d+\.)\s/.test(l)) { saida.push(lista(juntar((x) => /^\s*(-|\d+\.)\s/.test(x) || /^\s{2,}/.test(x)))); continue; }
    const p = juntar((x) => !/^(#{1,4}\s|\||:::|>\s|!\[)/.test(x) && !/^\s*(-|\d+\.)\s/.test(x));
    saida.push(`<p>${p.map(linha).join("<br>")}</p>`);
  }
  return { html: saida.join("\n"), titulos };
}

const PAPEL = { viewer: "Todos", agent: "Atendente ou acima", manager: "Gerente ou acima", admin: "Só administrador" };
const SEM_FOTO = new Map(JSON.parse(fs.readFileSync(path.join(RAIZ, "conteudo/telas-sem-foto.json"), "utf8")).map((t) => [t.id, t.por]));
const AVISO_SEM_FOTO = {
  404: "Esta tela só aparece quando o plano ou o recurso está ligado para a empresa. Na empresa de exemplo ela está desligada, por isso não há foto.",
  403: "Esta tela é de quem administra a plataforma. O cliente não a vê.",
};
const slugDaTela = (href) => href.replace(/^\/app\//, "").replace(/\//g, "-");
const idDaFoto = (href) => href.replace(/^\/app\//, "").replace(/\//g, "_");
function paginaDaTela(t) {
  return {
    url: `/telas/${slugDaTela(t.href)}/`,
    titulo: t.nome,
    resumo: "",
    corpo: [
      t.oQueE ?? t.resumo,
      `**Quem abre:** ${PAPEL[t.papel] ?? "Todos"}. **Endereço no sistema:** \`${t.href}\``,
      SEM_FOTO.has(idDaFoto(t.href)) ? `:::aviso\n${AVISO_SEM_FOTO[SEM_FOTO.get(idDaFoto(t.href))]}\n:::` : `![A tela ${t.nome}](foto:${idDaFoto(t.href)})`,
      t.comoUsar ? `## Como usar\n\n${t.comoUsar.map((c, i) => `${i + 1}. ${c.replace(/\n/g, " ")}`).join("\n")}` : "",
      t.cuidados?.length ? `## Cuidados\n\n${t.cuidados.map((c) => `- ${c.replace(/\n/g, " ")}`).join("\n")}` : "",
    ].filter(Boolean).join("\n\n"),
  };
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
  return { titulo: g.titulo.replace(/^Marketing: (.)/, (_, c) => c.toUpperCase()), resumo: "", corpo: /^## /m.test(g.conteudo) ? g.conteudo : g.conteudo.replace(/^### /gm, "## ") };
};

// A estratégia de cada ramo mora num guia só (o assistente lê); aqui ela vai também para a página do ramo.
const RAMOS = new Map(sistema.guias.find((g) => g.id === "marketing-por-ramo").conteudo.split(/^### /m).slice(1)
  .map((b) => [b.slice(0, b.indexOf("\n")).trim(), b.slice(b.indexOf("\n")).trim()]));
const MARKETING_DO_RAMO = {
  "loja-virtual": ["Loja virtual"], "produto-digital": ["Curso, infoproduto e afiliado"],
  "barbearia-salao": ["Salão, cabeleireira, manicure e estética", "Barbearia"], clinica: ["Clínica e consultório"],
  restaurante: ["Restaurante, padaria e delivery"], servicos: ["Prestador de serviço"], imobiliaria: ["Imobiliária e corretor"],
  escritorio: ["Escritório de contabilidade, advocacia e agência"], mensalidade: ["Academia, escola e mensalidade"],
};
const empresa = (n) => {
  const p = arquivo(`empresas/${n}`);
  const marketing = MARKETING_DO_RAMO[n].map((r) => {
    if (!RAMOS.has(r)) throw new Error(`Ramo sem marketing: ${r}`);
    return `${MARKETING_DO_RAMO[n].length > 1 ? `### ${r}\n\n` : ""}${RAMOS.get(r)}`;
  });
  return { url: `/empresas/${n}/`, ...p, corpo: `${p.corpo.trim()}\n\n## Marketing para este ramo\n\n${marketing.join("\n\n")}\n\nO passo a passo está no [Plano de 30 dias](/marketing/plano-30-dias/).` };
};

const ehMarketing = (g) => g.id.startsWith("marketing-");
// O sumário. Página nova de texto = um arquivo em `conteudo/` e uma linha aqui.
const MENU = [
  { id: "comeco", nome: "Comece aqui", paginas: [
    { url: "/comece-aqui/", ...arquivo("comece-aqui"), menu: "O que é o ChatAI Online" },
    { url: "/para-quem-serve/", ...arquivo("para-quem-serve") },
    { url: "/primeiro-dia/", ...arquivo("primeiro-dia") },
  ] },
  { id: "pecas", nome: "As peças principais", paginas: ["agentes", "chatbots", "conhecimento", "funil", "conversas", "agenda", "conexoes", "retomar-e-cobrar", "ajuda"]
    .map((n) => ({ url: `/pecas/${n}/`, ...arquivo(`pecas/${n}`) })) },
  { id: "empresas", nome: "Automatizar por empresa", paginas: Object.keys(MARKETING_DO_RAMO).map(empresa) },
  { id: "marketing", nome: "Marketing", paginas: [
    { url: "/marketing/mapa/", ...arquivo("marketing-mapa"), menu: "O mapa" },
    ...sistema.guias.filter(ehMarketing).map((g) => ({ url: `/marketing/${g.id.slice(10)}/`, ...guia(g.id) })),
  ] },
  { id: "guias", nome: "Guias", paginas: sistema.guias.filter((g) => !ehMarketing(g)).map((g) => ({ url: `/guias/${g.id}/`, ...guia(g.id) })) },
  { id: "telas", nome: "Todas as telas", grupos: sistema.grupos.map((g) => ({ nome: g.nome, paginas: g.telas.map(paginaDaTela) })) },
  { id: "dentro", nome: "Por dentro", paginas: ["o-que-esta-ligado", "como-fizemos", "seguranca", "planos", "vender-e-implantar", "o-que-falta", "palavras"]
    .map((n) => ({ url: `/sistema/${n}/`, ...arquivo(`sistema/${n}`) })) },
];
for (const s of MENU) {
  s.paginas ??= s.grupos.flatMap((g) => g.paginas.map((p) => ({ ...p, grupo: g.nome })));
  s.paginas.forEach((p) => { p.secao = s; });
}

fs.rmSync(SAIDA, { recursive: true, force: true });
fs.mkdirSync(SAIDA, { recursive: true });
const todas = MENU.flatMap((s) => s.paginas);
const busca = [];
const nomeNoMenu = (p) => p.menu ?? p.titulo.split(":")[0];

const itens = (ps, atual) => `<ul>${ps.map((x) => `<li><a href="${x.url}" data-pagina="${x.url}"${x.url === atual ? ' aria-current="page"' : ""}>${esc(nomeNoMenu(x))}</a></li>`).join("")}</ul>`;
const sumario = (secao, atual) => MENU.map((s) => `<details class="s-${s.id}"${s === secao ? " open" : ""}><summary>${esc(s.nome)}</summary>${s.grupos
  ? s.grupos.map((g) => `<details class="grupo"${g.paginas.some((x) => x.url === atual) ? " open" : ""}><summary>${esc(g.nome)}</summary>${itens(g.paginas, atual)}</details>`).join("")
  : itens(s.paginas, atual)}</details>`).join("") + `<a class="link-notas" href="/anotacoes/"${atual === "/anotacoes/" ? ' aria-current="page"' : ""}>Minhas anotações</a>`;
const divisorias = (secao) => `<nav class="divisorias" aria-label="Divisórias">${MENU.map((s) => `<a class="s-${s.id}" href="${s.paginas[0].url}"${s === secao ? ' aria-current="true"' : ""}>${esc(s.nome)}</a>`).join("")}</nav>`;

/** A moldura do caderno: sumário à esquerda, folha no meio, divisórias na borda. */
function folha({ url, titulo, secao, miolo }) {
  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(titulo)} | Manual do ChatAI Online</title>
<link rel="icon" href="/logo.webp"><link rel="stylesheet" href="/estilo.css"><script src="/manual.js" defer></script></head>
<body class="s-${secao?.id ?? "capa"}" data-url="${url}"><a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><button type="button" class="abrir-menu" aria-expanded="false" aria-controls="menu">Sumário</button>
<a class="marca" href="/"><img src="/logo.webp" alt="" width="28" height="28">Manual do ChatAI Online</a>
<div class="busca"><input type="search" id="busca" placeholder="Buscar: agentes, Pix, salão" aria-label="Buscar no manual" autocomplete="off"><div id="resultados" role="region" aria-live="polite" hidden></div></div></header>
<div class="corpo"><nav id="menu" class="menu" aria-label="Sumário">${sumario(secao, url)}</nav>
<div class="mesa">${divisorias(secao)}<main id="conteudo">${miolo}<footer>Versão do sistema: ${esc(sistema.versao)}</footer></main></div></div></body></html>`;
  const destino = path.join(SAIDA, url, "index.html");
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html);
}

// A primeira folha: o sumário inteiro, com o que já foi lido.
folha({ url: "/", titulo: "Sumário", miolo: `<h1>Manual do ChatAI Online</h1>
<p class="resumo">Como usar cada parte, montar o atendimento de cada tipo de empresa e trazer clientes.</p>
<p class="andamento" id="andamento" hidden></p>
<div class="sumario">${MENU.map((s) => `<section class="s-${s.id}"><h2><a href="${s.paginas[0].url}">${esc(s.nome)}</a></h2>${s.grupos
  ? `<ul>${s.grupos.map((g) => `<li><details><summary>${esc(g.nome)} <span>${g.paginas.length} telas</span></summary>${itens(g.paginas)}</details></li>`).join("")}</ul>` : itens(s.paginas)}</section>`).join("")}</div>` });

folha({ url: "/anotacoes/", titulo: "Minhas anotações", miolo: `<h1>Minhas anotações</h1>
<p class="resumo">Tudo o que você escreveu no fim das páginas, junto.</p>
<div id="todas-as-notas"><p>Você ainda não escreveu nada. Abra uma página e use as linhas do final.</p></div>
<div class="acoes-das-notas" hidden><button type="button" id="copiar-notas">Copiar tudo</button></div>
<aside class="aviso"><p>As anotações ficam só neste aparelho e neste navegador. Para guardar em outro lugar, use "Copiar tudo".</p></aside>` });

todas.forEach((p, i) => {
  const { html, titulos } = markdown(p.corpo);
  const partes = titulos.filter((t) => t.n === 2);
  const indice = partes.length > 2 ? `<nav class="indice" aria-label="Nesta página"><p>Nesta página</p><ul>${partes.map((t) => `<li><a href="#${t.id}">${esc(t.texto)}</a></li>`).join("")}</ul></nav>` : "";
  const [antes, depois] = [todas[i - 1], todas[i + 1]];
  folha({ url: p.url, titulo: p.titulo, secao: p.secao, miolo: `<p class="onde"><a href="${p.secao.paginas[0].url}">${esc(p.secao.nome)}</a>${p.grupo ? `, ${esc(p.grupo)}` : ""}</p>
<h1>${esc(p.titulo)}</h1>${p.resumo ? `<p class="resumo">${linha(p.resumo)}</p>` : ""}${indice}${html}
<section class="notas" data-titulo="${esc(p.titulo)}"><h2><label for="nota">Minhas anotações</label></h2>
<textarea id="nota" rows="4" placeholder="Escreva aqui o que quer lembrar desta página"></textarea>
<div><label class="lida"><input type="checkbox" id="lida"> Já li esta página</label><span id="nota-salva" role="status"></span></div></section>
<nav class="passar" aria-label="Continuar lendo">${antes ? `<a href="${antes.url}"><span>Anterior</span>${esc(nomeNoMenu(antes))}</a>` : "<span></span>"}${depois ? `<a class="proxima" href="${depois.url}"><span>Próxima</span>${esc(nomeNoMenu(depois))}</a>` : ""}</nav>` });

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
if (fs.existsSync(FOTOS)) fs.cpSync(FOTOS, path.join(SAIDA, "fotos"), { recursive: true });
for (const f of fs.readdirSync(path.join(RAIZ, "estatico"))) fs.copyFileSync(path.join(RAIZ, "estatico", f), path.join(SAIDA, f));

// Link interno quebrado reprova a montagem.
const existe = new Map([...todas, { url: "/" }, { url: "/anotacoes/" }].map((p) => [p.url, fs.readFileSync(path.join(SAIDA, p.url, "index.html"), "utf8")]));
const quebrados = [];
for (const [url, html] of existe)
  for (const [, alvo] of html.matchAll(/href="(\/[^"]*|#[^"]*)"/g)) {
    const [pag, ancora] = alvo.split("#");
    if (/\.(css|webp)$/.test(pag)) continue;
    const destino = existe.get(pag || url);
    if (!destino || (ancora && !destino.includes(`id="${ancora}"`))) quebrados.push(`${url} -> ${alvo}`);
  }
if (quebrados.length) { console.error("Links quebrados:\n" + quebrados.join("\n")); process.exit(1); }
console.log(`${existe.size} páginas montadas em site/ (sistema ${sistema.versao}).`);
