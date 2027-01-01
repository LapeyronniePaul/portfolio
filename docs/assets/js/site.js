/* Petites aides d'affichage. Tu n'as normalement pas besoin de modifier ce fichier. */
{
  const tous = (s, d = document) => [...d.querySelectorAll(s)];

  // Photo absente : un cadre « Photo à venir » prend sa place (ou rien, selon _config.yml)
  const montrer = document.body.dataset.photos !== "false";
  const manque = (img) => {
    if (!montrer && img.closest(".prose")) {
      const br = img.nextElementSibling, em = br?.nextElementSibling;
      if (br?.tagName === "BR" && em?.tagName === "EM") { br.remove(); em.remove(); } // sa légende aussi
      return img.remove();
    }
    const cadre = document.createElement("span");
    cadre.className = "a-venir";
    const b = document.createElement("b");
    b.textContent = "Photo à venir";
    cadre.append(b);
    if (img.alt) { const s = document.createElement("span"); s.textContent = img.alt; cadre.append(s); }
    img.replaceWith(cadre);
  };
  tous("main img").forEach((img) => {
    if (img.complete && !img.naturalWidth) manque(img);
    else img.addEventListener("error", () => manque(img), { once: true });
  });

  // Tableaux larges : ils défilent sur téléphone au lieu de déborder
  tous(".prose table, .idees table").forEach((t) => {
    const cadre = document.createElement("div");
    cadre.className = "defile";
    t.replaceWith(cadre);
    cadre.append(t);
    if (!t.tHead?.textContent.trim()) t.tHead?.remove();
  });

  // Passages encore à compléter : surlignés
  tous(".prose code").forEach((c) => { if (/^\[(À|Hypothèse)/.test(c.textContent)) c.className = "exemple"; });

  // Sommaire automatique des pages de projet
  const nav = document.querySelector(".sommaire nav");
  if (nav) {
    const titres = tous(".prose h1[id], .prose h2[id]");
    if (titres.length < 3) nav.closest("details").remove();
    else {
      titres.forEach((t) => {
        const a = document.createElement("a");
        a.href = "#" + t.id;
        a.textContent = t.textContent.replace(/ ([?!:;»])/g, "\u00a0$1");
        if (t.tagName === "H1") a.className = "partie";
        nav.append(a);
      });
      if (matchMedia("(max-width: 960px)").matches) nav.closest("details").open = false;
      const suivre = () => {
        const vu = titres.filter((t) => t.getBoundingClientRect().top < 140).pop();
        nav.querySelectorAll("a").forEach((a, i) => a.toggleAttribute("aria-current", titres[i] === vu));
      };
      addEventListener("scroll", suivre, { passive: true });
      suivre();
    }
  }

  // Boutons de tri (à partir de six projets)
  const tri = document.getElementById("tri");
  tri?.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    tous("button", tri).forEach((x) => x.setAttribute("aria-pressed", x === b));
    tous(".grille li").forEach((li) => { li.hidden = b !== tri.firstElementChild && !li.dataset.cat.split("|").includes(b.textContent); });
  });

  // Schémas écrits en « mermaid » dans le Markdown
  const schemas = tous("pre > code.language-mermaid, .language-mermaid pre code");
  if (schemas.length) {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js";
    s.onload = async () => {
      mermaid.initialize({ startOnLoad: false, theme: "base", themeVariables: { fontFamily: "Space Grotesk, system-ui, sans-serif", primaryColor: "#ffffff", primaryBorderColor: "#15161b", primaryTextColor: "#15161b", lineColor: "#e5391a" } });
      for (const [i, c] of schemas.entries()) {
        try {
          const { svg } = await mermaid.render("schema" + i, c.textContent);
          const d = document.createElement("div");
          d.className = "schema";
          d.innerHTML = svg;
          (c.closest("div.language-mermaid") || c.closest("pre")).replaceWith(d);
        } catch { /* le texte du schéma reste affiché */ }
      }
    };
    document.head.append(s);
  }
}
