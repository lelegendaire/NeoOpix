"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "neoopix_shop_cart_v1";

const CATEGORIES = [
  { id: "Tout", label: "Tout", desc: "L’ensemble du catalogue" },
  { id: "Vetements", label: "Vêtements", desc: "Hoodies, t-shirts & studio" },
  { id: "Packs", label: "Packs NeoPass", desc: "Cartes & bonus saison" },
  { id: "Edition", label: "Édition", desc: "Artbooks & affiches" },
  { id: "Accessoires", label: "Accessoires", desc: "Mugs, stickers & bureau" },
];

const PRODUITS = [
  {
    id: "p1",
    titre: "Hoodie NeoOpix Studio — Noir",
    cat: "Vetements",
    prix: 59,
    tag: "Drop 2026",
    desc: "Coton épais, broderie blanche minimaliste poitrine.",
    img: "/img/img-4.jpg",
    emoji: "🧥",
  },
  {
    id: "p2",
    titre: "Pack NeoPass — Saison 2",
    cat: "Packs",
    prix: 9,
    tag: "Digital",
    desc: "5 cartes à collectionner + 1 badge exclusif de saison.",
    img: "/img/img-2.jpg",
    emoji: "✦",
  },
  {
    id: "p3",
    titre: "Artbook — L’Archive Zéro",
    cat: "Edition",
    prix: 29,
    tag: "Édition",
    desc: "120 pages couleur, croquis et notes de production.",
    img: "/img/img-3.jpg",
    emoji: "📘",
  },
  {
    id: "p4",
    titre: "Affiche Eclipse Néon (A2)",
    cat: "Edition",
    prix: 19,
    tag: "Limitée",
    desc: "Impression mat 250g, tirage studio numéroté.",
    img: "/img/img-1.jpg",
    emoji: "🖼",
  },
  {
    id: "p5",
    titre: "T-shirt Nélopix Oversize",
    cat: "Vetements",
    prix: 32,
    tag: "Nouveau",
    desc: "Coupe ample, sérigraphie dos haute définition.",
    img: "/img/img-5.jpg",
    emoji: "👕",
  },
  {
    id: "p6",
    titre: "Pack Stickers Studio (x12)",
    cat: "Accessoires",
    prix: 12,
    tag: "Studio",
    desc: "Vinyle résistant, logos NeoOpix, Nélopix & Book.",
    img: "/img/img-6.jpg",
    emoji: "◈",
  },
];

const WIX_REPONSES = {
  livraison:
    "Les commandes physiques sont expédiées sous 2 à 5 jours ouvrés.\nLes packs NeoPass digitaux sont crédités sur votre profil après validation.",
  retours:
    "Vous disposez de 14 jours après réception pour retourner un article physique non porté dans son emballage d’origine.",
  packs:
    "Les Packs NeoPass donnent accès à des cartes à collectionner, des titres de profil et de l’XP bonus sur votre espace /profil.",
  suivi:
    "Retrouvez l’historique et le statut de vos achats dans la page Mes commandes (/commandes).",
};

function formatPrix(n) {
  return `${n.toFixed(2).replace(".", ",")} €`;
}

export default function Boutique() {
  const [vue, setVue] = useState("accueil");
  const [cat, setCat] = useState("Tout");
  const [recherche, setRecherche] = useState("");
  const [panier, setPanier] = useState([]);
  const [wixReponse, setWixReponse] = useState(
    "Bonjour, je suis Wix. Choisissez une question rapide ci-dessous pour obtenir une réponse."
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPanier(parsed);
      }
    } catch {}
  }, []);

  function savePanier(next) {
    setPanier(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  function ajouterAuPanier(produit) {
    const existe = panier.find((item) => item.id === produit.id);
    const next = existe
      ? panier.map((item) =>
          item.id === produit.id ? { ...item, qty: item.qty + 1 } : item
        )
      : [...panier, { ...produit, qty: 1 }];
    savePanier(next);
    setMessage(`"${produit.titre}" ajouté au panier.`);
  }

  function changerQuantite(id, delta) {
    const next = panier
      .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0);
    savePanier(next);
  }

  function viderPanier() {
    savePanier([]);
    setMessage("Panier vidé.");
  }

  const produitsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return PRODUITS.filter((p) => {
      const okCat = cat === "Tout" || p.cat === cat;
      const okSearch =
        !q ||
        p.titre.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q);
      return okCat && okSearch;
    });
  }, [cat, recherche]);

  const nbArticles = panier.reduce((acc, item) => acc + item.qty, 0);
  const totalPanier = panier.reduce((acc, item) => acc + item.prix * item.qty, 0);

  return (
    <main className="shop-shell">
      <div className="shop-header">
        <div className="shop-searchline">
          <input
            type="search"
            className="shop-search"
            placeholder="Rechercher un produit, un pack, une édition…"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              if (vue !== "accueil") setVue("accueil");
            }}
          />
          <button
            type="button"
            className="shop-searchbtn"
            aria-label="Voir le panier"
            onClick={() => setVue("panier")}
          >
            🛒
          </button>
        </div>

        <div className="shop-shortcuts" role="tablist" aria-label="Catégories boutique">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              className={`shop-chip ${cat === c.id ? "active" : ""}`}
              onClick={() => {
                setCat(c.id);
                setVue("accueil");
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {vue === "accueil" && (
        <>
          <section className="shop-hero">
            <div className="shop-hero-copy">
              <p className="shop-eyebrow">Boutique officielle · NeoOpix</p>
              <h1>Éditions & Drop 2026</h1>
              <p>
                Vêtements studio, artbooks, affiches numérotées et packs NeoPass.
              </p>
              <button
                type="button"
                className="shop-cta"
                onClick={() => ajouterAuPanier(PRODUITS[0])}
              >
                Ajouter le Hoodie — {formatPrix(PRODUITS[0].prix)}
              </button>
            </div>
            <div className="shop-hero-art">
              <img src="/img/img-4.jpg" alt="Sélection Boutique NeoOpix" />
            </div>
          </section>

          <section className="shop-section">
            <div className="shop-offer-grid">
              <div className="shop-offer">
                <b>Livraison studio</b>
                <span>Expédition suivie sous 2 à 5 jours ouvrés.</span>
              </div>
              <div className="shop-offer">
                <b>Packs NeoPass</b>
                <span>Cartes et badges synchronisés au profil.</span>
              </div>
              <div className="shop-offer">
                <b>Assistance Wix</b>
                <span>Réponses rapides sur les commandes et retours.</span>
              </div>
            </div>
          </section>

          <section className="shop-section">
            <div className="shop-section-head">
              <div>
                <h2>{cat === "Tout" ? "Catalogue" : CATEGORIES.find((x) => x.id === cat)?.label}</h2>
                <p className="shop-result-count">
                  {produitsFiltres.length} article(s) affiché(s)
                </p>
              </div>
              <button
                type="button"
                className="shop-link"
                onClick={() => setVue("panier")}
              >
                Panier ({nbArticles}) →
              </button>
            </div>

            {produitsFiltres.length ? (
              <div className="shop-product-grid">
                {produitsFiltres.map((p) => (
                  <article key={p.id} className="shop-product">
                    <div
                      className="shop-product-img"
                      onClick={() => ajouterAuPanier(p)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && ajouterAuPanier(p)}
                    >
                      <img src={p.img} alt={p.titre} />
                    </div>
                    <div className="shop-product-body">
                      <span className="shop-tag">{p.tag}</span>
                      <h3 className="shop-product-title">{p.titre}</h3>
                      <p className="shop-product-desc">{p.desc}</p>
                      <p className="shop-price">{formatPrix(p.prix)}</p>
                      <button
                        type="button"
                        className="shop-add"
                        onClick={() => ajouterAuPanier(p)}
                      >
                        Ajouter au panier
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="shop-empty">
                Aucun produit ne correspond à « {recherche} ».
              </div>
            )}
          </section>
        </>
      )}

      {vue === "categories" && (
        <section className="shop-section">
          <div className="shop-section-head">
            <div>
              <h2>Catégories</h2>
              <p>Parcourir par univers</p>
            </div>
          </div>
          <div className="shop-category-list">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="shop-category"
                onClick={() => {
                  setCat(c.id);
                  setVue("accueil");
                }}
              >
                <b>{c.label}</b>
                <span>{c.desc}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {vue === "panier" && (
        <section className="shop-section shop-panel">
          <div className="shop-section-head">
            <div>
              <h2>Mon panier ({nbArticles})</h2>
              <p>Enregistré en local sur cet appareil</p>
            </div>
            {panier.length > 0 && (
              <button type="button" className="shop-link" onClick={viderPanier}>
                Vider
              </button>
            )}
          </div>

          {panier.length ? (
            <>
              {panier.map((item) => (
                <div key={item.id} className="shop-cart-row">
                  <div>
                    <strong className="block">{item.titre}</strong>
                    <span className="text-xs text-zinc-400">
                      {formatPrix(item.prix)} l’unité
                    </span>
                  </div>
                  <div className="shop-qty">
                    <button
                      type="button"
                      aria-label={`Retirer un ${item.titre}`}
                      onClick={() => changerQuantite(item.id, -1)}
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Ajouter un ${item.titre}`}
                      onClick={() => changerQuantite(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                  <div className="shop-line-total font-bold">
                    {formatPrix(item.prix * item.qty)}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
                <div>
                  <span className="text-xs text-zinc-400 block">Total estimé</span>
                  <strong className="shop-price">{formatPrix(totalPanier)}</strong>
                </div>
                <button
                  type="button"
                  className="shop-cta mt-0"
                  onClick={() =>
                    setMessage(
                      "Commande de démonstration prête — branche ton prestataire de paiement (ex. Stripe) dans worker/index.js."
                    )
                  }
                >
                  Passer la commande
                </button>
              </div>
            </>
          ) : (
            <div className="shop-empty">
              Votre panier est vide.
              <div className="mt-3">
                <button type="button" className="bt m" onClick={() => setVue("accueil")}>
                  Voir le catalogue
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {vue === "wix" && (
        <section className="shop-section shop-wix shop-panel">
          <div className="shop-wix-head">
            <div className="shop-wix-logo">W</div>
            <div>
              <h2 className="f text-xl font-bold">Assistant Wix</h2>
              <p className="text-xs text-zinc-400">
                Aide rapide sur la Boutique NeoOpix
              </p>
            </div>
          </div>

          <div className="shop-wix-answer">{wixReponse}</div>

          <div className="shop-wix-quick">
            <button type="button" onClick={() => setWixReponse(WIX_REPONSES.livraison)}>
              Livraison
            </button>
            <button type="button" onClick={() => setWixReponse(WIX_REPONSES.retours)}>
              Retours & échanges
            </button>
            <button type="button" onClick={() => setWixReponse(WIX_REPONSES.packs)}>
              Packs NeoPass
            </button>
            <button type="button" onClick={() => setWixReponse(WIX_REPONSES.suivi)}>
              Suivre ma commande
            </button>
          </div>
        </section>
      )}

      {vue === "compte" && (
        <section className="shop-section shop-panel grid gap-4">
          <h2 className="f text-2xl font-bold">Espace client</h2>
          <p className="text-sm text-zinc-400">
            Accédez à vos commandes, votre parrainage ou votre profil NeoOpix.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="bt m" href="/commandes">Mes commandes</Link>
            <Link className="bt" href="/parrainage">Parrainage</Link>
            <Link className="bt" href="/profil">Mon profil</Link>
          </div>
        </section>
      )}

      {message && (
        <p role="status" className="text-sm text-center text-zinc-300 mt-5">
          {message}
        </p>
      )}

      <nav className="shop-bottom" aria-label="Navigation boutique">
        <button
          type="button"
          className={vue === "accueil" ? "active" : ""}
          onClick={() => setVue("accueil")}
        >
          <span className="shop-navicon">◈</span>
          <span>Accueil</span>
        </button>
        <button
          type="button"
          className={vue === "categories" ? "active" : ""}
          onClick={() => setVue("categories")}
        >
          <span className="shop-navicon">▤</span>
          <span>Catégories</span>
        </button>
        <button
          type="button"
          className={vue === "panier" ? "active" : ""}
          onClick={() => setVue("panier")}
        >
          <span className="shop-navicon">🛒</span>
          <span>Panier ({nbArticles})</span>
        </button>
        <button
          type="button"
          className={vue === "wix" ? "active" : ""}
          onClick={() => setVue("wix")}
        >
          <span className="shop-navicon">W</span>
          <span>Wix</span>
        </button>
        <button
          type="button"
          className={vue === "compte" ? "active" : ""}
          onClick={() => setVue("compte")}
        >
          <span className="shop-navicon">◎</span>
          <span>Compte</span>
        </button>
      </nav>
    </main>
  );
}