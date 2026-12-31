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
