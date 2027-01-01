const menu = document.getElementById("menu");
const abrir = document.querySelector(".abrir-menu");
abrir.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  abrir.setAttribute("aria-expanded", String(aberto));
});

for (const b of document.querySelectorAll("[data-copiar]"))
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.nextElementSibling.textContent);
      b.textContent = "Copiado";
    } catch {
      b.textContent = "Não consegui copiar. Selecione o texto abaixo.";
    }
    setTimeout(() => (b.textContent = "Copiar texto"), 2500);
  });

const campo = document.getElementById("busca");
const caixa = document.getElementById("resultados");
const limpo = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let dados;
const carregar = () => (dados ??= fetch("/busca.json").then((r) => r.json()).then((l) => l.map((d) => ({ ...d, lt: limpo(d.t), lx: limpo(d.x) }))));
campo.addEventListener("focus", carregar, { once: true });
campo.addEventListener("input", async () => {
  const palavras = limpo(campo.value).split(/\s+/).filter((p) => p.length > 1);
  if (!palavras.length) return void (caixa.hidden = true);
  const lista = (await carregar())
    .map((d) => ({ d, nota: palavras.every((p) => d.lt.includes(p) || d.lx.includes(p)) ? palavras.reduce((n, p) => n + (d.lt.includes(p) ? 5 : 0) + 1, 0) : 0 }))
    .filter((r) => r.nota)
    .sort((a, b) => b.nota - a.nota)
    .slice(0, 12);
  caixa.replaceChildren(
    ...lista.map(({ d }) => {
      const a = document.createElement("a");
      a.href = d.u;
      a.append(d.p === d.t ? d.t : `${d.p}: ${d.t}`);
      const s = document.createElement("small");
      const i = Math.max(0, d.lx.indexOf(palavras[0]) - 40);
      s.textContent = `${i ? "…" : ""}${d.x.slice(i, i + 130)}…`;
      a.append(s);
      return a;
    }),
  );
  if (!lista.length) {
    const p = document.createElement("p");
    p.textContent = "Nada encontrado. Tente outra palavra, como “funil” ou “Pix”.";
    caixa.append(p);
  }
  caixa.hidden = false;
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") caixa.hidden = true; });
document.addEventListener("click", (e) => { if (!e.target.closest(".busca") || e.target.closest("#resultados a")) caixa.hidden = true; });

// ---- Anotações e páginas lidas: só neste navegador ----
const ler = (k, vazio) => { try { return JSON.parse(localStorage.getItem(k)) ?? vazio; } catch { return vazio; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const aqui = document.body.dataset.url;
const marcarLidas = () => {
  const lidas = ler("manual.lidas", {});
  for (const a of document.querySelectorAll("a[data-pagina]")) a.classList.toggle("lida", Boolean(lidas[a.dataset.pagina]));
  const placar = document.getElementById("andamento");
  if (placar) {
    const links = [...document.querySelectorAll(".sumario a[data-pagina]")];
    const n = links.filter((a) => lidas[a.dataset.pagina]).length;
    placar.hidden = n === 0;
    placar.textContent = `Você já leu ${n} de ${links.length} páginas.`;
  }
};
marcarLidas();
const atual = document.querySelector(".menu a[aria-current]");
if (atual) menu.scrollTop = atual.offsetTop - menu.clientHeight / 2;
const aba = document.querySelector(".divisorias a[aria-current]");
if (aba) aba.parentElement.scrollLeft = aba.offsetLeft - 16;

const nota = document.getElementById("nota");
if (nota) {
  const aviso = document.getElementById("nota-salva");
  nota.value = ler("manual.notas", {})[aqui]?.texto ?? "";
  let espera;
  nota.addEventListener("input", () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      const notas = ler("manual.notas", {});
      if (nota.value.trim()) notas[aqui] = { titulo: nota.closest("section").dataset.titulo, texto: nota.value };
      else delete notas[aqui];
      aviso.textContent = gravar("manual.notas", notas) ? "Salvo neste aparelho" : "Este navegador não deixou salvar. Copie o texto.";
    }, 400);
  });
  const lida = document.getElementById("lida");
  lida.checked = Boolean(ler("manual.lidas", {})[aqui]);
  lida.addEventListener("change", () => {
    const lidas = ler("manual.lidas", {});
    if (lida.checked) lidas[aqui] = 1;
    else delete lidas[aqui];
    gravar("manual.lidas", lidas);
    marcarLidas();
  });
}

const lugar = document.getElementById("todas-as-notas");
if (lugar) {
  const notas = Object.entries(ler("manual.notas", {}));
  if (notas.length) {
    lugar.replaceChildren(...notas.map(([url, n]) => {
      const caixa = document.createElement("article");
      const h = document.createElement("h2");
      const a = document.createElement("a");
      a.href = url;
      a.textContent = n.titulo;
      h.append(a);
      const p = document.createElement("p");
      p.textContent = n.texto;
      caixa.append(h, p);
      return caixa;
    }));
    document.querySelector(".acoes-das-notas").hidden = false;
    const botao = document.getElementById("copiar-notas");
    botao.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(notas.map(([, n]) => `${n.titulo}\n${n.texto}`).join("\n\n"));
        botao.textContent = "Copiado";
      } catch {
        botao.textContent = "Não consegui copiar. Selecione o texto acima.";
      }
    });
  }
}
