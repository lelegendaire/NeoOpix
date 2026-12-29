"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();
const STORAGE_KEY = "neoopix_book_v1";

const LIVRES = [
  {
    id: "b1",
    titre: "L’Archive Zéro",
    auteur: "Studio NeoOpix",
    genre: "Sci-Fi",
    langue: "FR",
    pages: 6,
    c1: "#2b3fd6",
    c2: "#0c1424",
    badge: "NOUVEAU",
    icon: "◈",
    resume: "Premier tome de la collection Book : un signal ressurgit dans les archives du studio.",
    planches: [
      { a: "#1d2f52", b: "#60a5fa", texte: "Chapitre 1 — Le dossier n’aurait jamais dû exister." },
      { a: "#231f49", b: "#d24fe6", texte: "Sous la pluie de minuit, la clé magnétique s’allume." },
      { a: "#102836", b: "#2fb7a8", texte: "Trois coordonnées apparaissent sur l’écran de secours." },
    ],
  },
  {
    id: "b2",
    titre: "Nélopix : Origines",
    auteur: "Pôle Édition",
    genre: "Chronique",
    langue: "FR",
    pages: 4,
    c1: "#6d28d9",
    c2: "#121829",
    badge: "EXCLUSIF",
    icon: "✦",
    resume: "Les carnets de création, notes de cadrage et récits autour du lancement.",
    planches: [
      { a: "#2d1b4e", b: "#f5e642", texte: "Note #01 — Garder le contraste franc, jamais fade." },
      { a: "#18243b", b: "#38bdf8", texte: "Croquis de scène : le toit face au périphérique." },
      { a: "#2a1627", b: "#fb7185", texte: "Fin de l’acte d’ouverture." },
    ],
  },
  {
    id: "b3",
    titre: "Signal 404 (Roman)",
    auteur: "N. Moreau",
    genre: "Thriller",
    langue: "FR",
    pages: 5,
    c1: "#0f766e",
    c2: "#0b1724",
    badge: "SÉLECTION",
    icon: "❖",
    resume: "Une radio fantôme diffuse les épisodes d’une saison jamais tournée.",
    planches: [
      { a: "#0d2b2d", b: "#2fb7a8", texte: "Fréquence 404.0 MHz — Réception stable." },
      { a: "#1a2036", b: "#a78bfa", texte: "Chaque auditeur entend une fin différente." },
      { a: "#291d14", b: "#e0792f", texte: "L’émetteur se trouve dans l’immeuble d’en face." },
    ],
  },
];

export default function Book() {
  const { data: session } = auth.useSession();
  const [vue, setVue] = useState("accueil");
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [genre, setGenre] = useState("Tous");
  const [favoris, setFavoris] = useState([]);
  const [progression, setProgression] = useState({});
  const [lecteur, setLecteur] = useState(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [modeLecture, setModeLecture] = useState("normal");
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data.favoris)) setFavoris(data.favoris);
        if (data.progression && typeof data.progression === "object") {
          setProgression(data.progression);
        }
      }
    } catch {}
  }, []);

  function sauvegarderLocal(nextFav, nextProg) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ favoris: nextFav, progression: nextProg })
      );
    } catch {}
  }

  function toggleFavori(id) {
    const next = favoris.includes(id) ? favoris.filter((x) => x !== id) : [...favoris, id];
    setFavoris(next);
    sauvegarderLocal(next, progression);
  }

  function ouvrirLivre(livre) {
    const savedPage = progression[livre.id] || 0;
    setLecteur(livre);
    setPageIdx(Math.min(savedPage, livre.planches.length - 1));
    setZoom(1);
    setMenuOuvert(false);
  }

  function changerPage(nextIdx) {
    if (!lecteur) return;
    const clamped = Math.max(0, Math.min(lecteur.planches.length - 1, nextIdx));
    setPageIdx(clamped);
    const nextProg = { ...progression, [lecteur.id]: clamped };
    setProgression(nextProg);
    sauvegarderLocal(favoris, nextProg);
  }

  async function marquerLu(livre) {
    setMessage("");
    const nextProg = { ...progression, [livre.id]: livre.planches.length - 1 };
    setProgression(nextProg);
    sauvegarderLocal(favoris, nextProg);

    if (!session) {
      setMessage(`"${livre.titre}" marqué comme lu en local.`);
      return;
    }

    const r = await fetch("/api/profile/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titre: livre.titre, kind: "Lu" }),
    });
    if (!r.ok) {
      setMessage("Progression locale enregistrée (synchro profil impossible).");
      return;
    }
    setMessage(`"${livre.titre}" synchronisé dans l’historique du profil (+10 XP si nouveau).`);
  }

  const livresFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return LIVRES.filter((l) => {
      const okGenre = genre === "Tous" || l.genre === genre;
      const okSearch =
        !q ||
        l.titre.toLowerCase().includes(q) ||
        l.auteur.toLowerCase().includes(q) ||
        l.resume.toLowerCase().includes(q);
      const okFav = vue !== "favoris" || favoris.includes(l.id);
      return okGenre && okSearch && okFav;
    });
  }, [recherche, genre, vue, favoris]);

  const planche = lecteur?.planches[pageIdx];
  const livresTermines = LIVRES.filter(
    (l) => (progression[l.id] ?? 0) >= l.planches.length - 1
  ).length;

  function renderCarte(livre) {
    const p = Math.round((((progression[livre.id] ?? 0) + 1) / livre.planches.length) * 100);
    const estFav = favoris.includes(livre.id);
    return (
      <article key={livre.id} className="bk-card">
        <button
          type="button"
          className="bk-cover-button"
          onClick={() => ouvrirLivre(livre)}
        >
          <div className="bk-cover" style={{ "--c1": livre.c1, "--c2": livre.c2 }}>
            <span className="bk-cover-kicker">{livre.badge}</span>
            <div>
              <small>{livre.auteur}</small>
              <strong>{livre.titre}</strong>
            </div>
            <i>{livre.icon}</i>
          </div>
        </button>

        <div className="bk-card-info">
          <div className="flex items-center justify-between gap-2">
            <span className="bk-tag">{livre.genre}</span>
            <span className="bk-lang">{livre.langue}</span>
          </div>
          <h3>{livre.titre}</h3>
          <p>{livre.pages} pages · {p}%</p>
          <div className="bk-progress">
            <i style={{ width: `${p}%` }} />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button type="button" className="bk-link text-xs" onClick={() => ouvrirLivre(livre)}>
              Lire
            </button>
            <button
              type="button"
              className="text-xs text-zinc-300 underline"
              onClick={() => toggleFavori(livre.id)}
            >
              {estFav ? "Retirer" : "Favori"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="bk-shell">
      <header className="bk-top">
        <div className="bk-brand">
          NEOOPIX<span>BOOK</span>
        </div>

        <div id="bk-menu" className="bk-top-actions">
          <button
            type="button"
            aria-label="Rechercher"
            onClick={() => setVue("catalogue")}
          >
            ⌕
          </button>
          <button
            type="button"
            aria-expanded={menuOuvert}
            aria-label="Menu Book"
            onClick={() => setMenuOuvert((v) => !v)}
          >
            ≡
          </button>

          <div className={`bk-drawer ${menuOuvert ? "open" : ""}`}>
            <p className="bk-menu-title">Navigation</p>
            <button type="button" onClick={() => { setVue("accueil"); setMenuOuvert(false); }}>
              <span>◈</span> Accueil
            </button>
            <button type="button" onClick={() => { setVue("catalogue"); setMenuOuvert(false); }}>
              <span>▤</span> Catalogue
            </button>
            <button type="button" onClick={() => { setVue("favoris"); setMenuOuvert(false); }}>
              <span>★</span> Favoris ({favoris.length})
            </button>
            <button type="button" onClick={() => { setVue("stats"); setMenuOuvert(false); }}>
              <span>◔</span> Statistiques
            </button>
            <hr />
            <Link className="block px-2 py-2 text-sm text-[#ffc900]" href="/profil">
              Retour au profil →
            </Link>
          </div>
        </div>
      </header>

      <div className="bk-content">
        {vue === "accueil" && (
          <>
            <section className="bk-hero">
              <div>
                <span className="bk-eyebrow">ÉDITION NUMÉRIQUE</span>
                <h1>
                  Lire sans <em>limites</em>
                </h1>
                <p>
                  Romans, carnets de studio et planches illustrées NeoOpix, avec reprise de
                  lecture et synchronisation du profil.
                </p>
                <button
                  type="button"
                  className="bk-primary"
                  onClick={() => ouvrirLivre(LIVRES[0])}
                >
                  Continuer la lecture <span>→</span>
                </button>
              </div>

              <div className="bk-hero-stack" aria-hidden="true">
                {LIVRES.map((l) => (
                  <div
                    key={l.id}
                    className="bk-cover"
                    style={{ "--c1": l.c1, "--c2": l.c2 }}
                  >
                    <span className="bk-cover-kicker">{l.badge}</span>
                    <strong>{l.titre}</strong>
                    <i>{l.icon}</i>
                  </div>
                ))}
              </div>
            </section>

            <section className="bk-section">
              <div className="bk-section-head">
                <div>
                  <span>CATALOGUE</span>
                  <h2>À découvrir</h2>
                </div>
                <button type="button" onClick={() => setVue("catalogue")}>
                  Tout voir →
                </button>
              </div>
              <div className="bk-grid">{LIVRES.map(renderCarte)}</div>
            </section>

            <section className="bk-feature">
              <div>
                <span>SYNCHRO PROFIL</span>
                <h2>Compteur de lectures actif</h2>
                <p>
                  Valide un ouvrage dans le lecteur pour l’ajouter à ton historique et gagner de
                  l’XP sur ton compte NeoOpix.
                </p>
              </div>
              <div className="bk-feature-icon" aria-hidden="true">
                ✦
              </div>
            </section>
          </>
        )}

        {(vue === "catalogue" || vue === "favoris") && (
          <section>
            <div className="bk-page-title">
              <span>BIBLIOTHÈQUE</span>
              <h1>{vue === "favoris" ? "Mes favoris" : "Catalogue Book"}</h1>
              <p>Filtre par genre ou cherche un titre.</p>
            </div>

            <div className="bk-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Rechercher un livre, un auteur…"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
              />
            </div>

            <div className="bk-filters">
              <select value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="Tous">Tous les genres</option>
                <option value="Sci-Fi">Sci-Fi</option>
                <option value="Chronique">Chronique</option>
                <option value="Thriller">Thriller</option>
              </select>
            </div>

            <div className="bk-grid">
              {livresFiltres.length ? (
                livresFiltres.map(renderCarte)
              ) : (
                <div className="bk-empty">
                  <b>Aucun ouvrage trouvé</b>
                  <span>Modifie ta recherche ou tes favoris.</span>
                </div>
              )}
            </div>
          </section>
        )}

        {vue === "stats" && (
          <section>
            <div className="bk-page-title">
              <span>SUIVI</span>
              <h1>Statistiques de lecture</h1>
            </div>

            <div className="bk-stats">
              <div>
                <b>{LIVRES.length}</b>
                <span>OUVRAGES</span>
              </div>
              <div>
                <b>{favoris.length}</b>
                <span>FAVORIS</span>
              </div>
              <div>
                <b>{livresTermines}</b>
                <span>TERMINÉS</span>
              </div>
            </div>

            <div className="bk-notice-list">
              {LIVRES.map((l) => (
                <article key={l.id}>
                  <strong>{l.titre}</strong>
                  <p>{l.resume}</p>
                  <small>
                    Planche {(progression[l.id] ?? 0) + 1} / {l.planches.length}
                  </small>
                  <button
                    type="button"
                    className="bk-link text-sm mt-2"
                    onClick={() => ouvrirLivre(l)}
                  >
                    Ouvrir dans le lecteur →
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {message && (
          <p role="status" className="text-sm text-center text-[#ffc900] mt-6">
            {message}
          </p>
        )}
      </div>

      {lecteur && planche && (
        <div className="bk-reader" role="dialog" aria-modal="true" aria-label={lecteur.titre}>
          <header>
            <b>{lecteur.titre}</b>
            <div>
              <button type="button" onClick={() => marquerLu(lecteur)}>
                Marquer lu
              </button>
              <button type="button" onClick={() => setLecteur(null)}>
                Fermer
              </button>
            </div>
          </header>

          <div className="bk-reader-tools">
            <button
              type="button"
              className={modeLecture === "normal" ? "on" : ""}
              onClick={() => setModeLecture("normal")}
            >
              Normal
            </button>
            <button
              type="button"
              className={modeLecture === "sepia" ? "on" : ""}
              onClick={() => setModeLecture("sepia")}
            >
              Sépia
            </button>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}>
              -
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}>
              +
            </button>
          </div>

          <div className="bk-reader-stage">
            <button
              type="button"
              className="bk-reader-hit left"
              aria-label="Page précédente"
              onClick={() => changerPage(pageIdx - 1)}
            >
              ‹
            </button>

            <div
              className="bk-comic-sheet"
              style={{
                transform: `scale(${zoom})`,
                filter: modeLecture === "sepia" ? "sepia(0.35)" : "none",
              }}
            >
              <div className="bk-comic-top">
                <span>NEOOPIX BOOK</span>
                <span>PAGE {pageIdx + 1} / {lecteur.planches.length}</span>
              </div>

              <div className="bk-comic-art">
                <div
                  className="bk-comic-panel panel-a"
                  style={{ "--scene-a": planche.a, "--scene-b": planche.b }}
                >
                  <div className="bk-silhouette" />
                  <small>{planche.texte}</small>
                </div>
                <div
                  className="bk-comic-panel panel-b"
                  style={{ "--scene-a": planche.a, "--scene-b": planche.b }}
                >
                  <div className="bk-orb" />
                  <small>{lecteur.titre}</small>
                </div>
                <div
                  className="bk-comic-panel panel-c"
                  style={{ "--scene-a": planche.a, "--scene-b": planche.b }}
                >
                  <div className="bk-city" />
                  <small>{lecteur.auteur}</small>
                </div>
              </div>

              <div className="bk-comic-footer">
                <span>{lecteur.genre}</span>
                <span>{lecteur.langue}</span>
              </div>
            </div>

            <button
              type="button"
              className="bk-reader-hit right"
              aria-label="Page suivante"
              onClick={() => changerPage(pageIdx + 1)}
            >
              ›
            </button>
          </div>

          <footer>
            <div className="bk-reader-thumbs">
              {lecteur.planches.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={idx === pageIdx ? "active" : ""}
                  onClick={() => changerPage(idx)}
                >
                  <small>P.{idx + 1}</small>
                </button>
              ))}
            </div>
            <div className="bk-reader-controls">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => changerPage(pageIdx - 1)}
              >
                Précédent
              </button>
              <span>{pageIdx + 1} / {lecteur.planches.length}</span>
              <button
                type="button"
                disabled={pageIdx === lecteur.planches.length - 1}
                onClick={() => changerPage(pageIdx + 1)}
              >
                Suivant
              </button>
            </div>
          </footer>
        </div>
      )}

      <nav className="bk-bottom" aria-label="Navigation Book">
        <button type="button" className={vue === "accueil" ? "active" : ""} onClick={() => setVue("accueil")}>
          <span>◈</span>
          Accueil
        </button>
        <button type="button" className={vue === "catalogue" ? "active" : ""} onClick={() => setVue("catalogue")}>
          <span>▤</span>
          Catalogue
        </button>
        <button type="button" className={vue === "favoris" ? "active" : ""} onClick={() => setVue("favoris")}>
          <span>★</span>
          Favoris
        </button>
        <button type="button" className={vue === "stats" ? "active" : ""} onClick={() => setVue("stats")}>
          <span>◔</span>
          Stats
        </button>
      </nav>
    </div>
  );
}