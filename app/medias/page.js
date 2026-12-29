"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();

const ONGLETS = [
  { id: "accueil", label: "Accueil" },
  { id: "direct", label: "Direct" },
  { id: "emissions", label: "Émissions" },
  { id: "rechercher", label: "Rechercher" },
  { id: "prefs", label: "Préférences" },
];

const FILTRES = ["Tout", "Film", "Série", "Émission", "Livre"];

const CATALOGUE = [
  {
    id: "m1",
    titre: "Eclipse Néon",
    type: "Film",
    annee: 2026,
    duree: "2h 08",
    img: "/img/img-4.jpg",
    desc: "Thriller sci-fi dans un Paris nocturne saturé d’hologrammes.",
    tag: "Nouveau",
  },
  {
    id: "m2",
    titre: "Chroniques de Nélopix",
    type: "Série",
    annee: 2025,
    duree: "8 épisodes",
    img: "/img/img-2.jpg",
    desc: "Une équipe de créateurs tente de sauver un studio indépendant.",
    tag: "Exclusif",
  },
  {
    id: "m3",
    titre: "L’Archive Zéro",
    type: "Livre",
    annee: 2026,
    duree: "312 pages",
    img: "/img/img-3.jpg",
    desc: "Premier roman de la collection NeoOpix Book.",
    tag: "Book",
  },
  {
    id: "m4",
    titre: "Signal 404",
    type: "Film",
    annee: 2025,
    duree: "1h 44",
    img: "/img/img-1.jpg",
    desc: "Une fréquence pirate bouleverse le réseau mondial.",
    tag: "Sélection",
  },
  {
    id: "m5",
    titre: "Studio Live #12",
    type: "Émission",
    annee: 2026,
    duree: "52 min",
    img: "/img/img-5.jpg",
    desc: "Coulisses des productions NeoOpix et questions en direct.",
    tag: "Replay",
  },
  {
    id: "m6",
    titre: "Nocturne 2049",
    type: "Série",
    annee: 2026,
    duree: "6 épisodes",
    img: "/img/img-6.jpg",
    desc: "Enquête sonore au cœur d’une station orbitale.",
    tag: "Bientôt",
  },
];

function Icon({ id }) {
  const props = { viewBox: "0 0 24 24", "aria-hidden": true };
  if (id === "accueil") {
    return <svg {...props}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>;
  }
  if (id === "direct") {
    return <svg {...props}><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2" /></svg>;
  }
  if (id === "emissions") {
    return <svg {...props}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></svg>;
  }
  if (id === "rechercher") {
    return <svg {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
  }
  return <svg {...props}><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg>;
}

export default function Medias() {
  const { data: session } = auth.useSession();
  const [onglet, setOnglet] = useState("accueil");
  const [filtre, setFiltre] = useState("Tout");
  const [recherche, setRecherche] = useState("");
  const [profil, setProfil] = useState(null);
  const [message, setMessage] = useState("");
  const [prefs, setPrefs] = useState({ autoplay: true, hd: true, notifsLive: false });

  useEffect(() => {
    if (!session?.user.id) return;
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then(setProfil)
      .catch(() => {});
  }, [session?.user.id]);

  async function toggleListe(titre) {
    if (!session) return setMessage("Connectez-vous pour ajouter à votre liste.");
    setMessage("");
    const r = await fetch("/api/profile/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titre }),
    });
    if (!r.ok) return setMessage("Erreur lors de la mise à jour de la liste.");
    setProfil(await r.json());
  }

  async function marquerFait(item) {
    if (!session) return setMessage("Connectez-vous pour suivre votre progression.");
    setMessage("");
    const kind = item.type === "Livre" ? "Lu" : "Vu";
    const r = await fetch("/api/profile/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titre: item.titre, kind }),
    });
    if (!r.ok) return setMessage("Erreur lors de l’enregistrement.");
    setProfil(await r.json());
    setMessage(`"${item.titre}" marqué comme ${kind.toLowerCase()} (+10 XP si nouveau).`);
  }

  const listeFiltree = CATALOGUE.filter((item) => {
    const okType = filtre === "Tout" || item.type === filtre;
    const okSearch =
      !recherche.trim() ||
      item.titre.toLowerCase().includes(recherche.trim().toLowerCase()) ||
      item.desc.toLowerCase().includes(recherche.trim().toLowerCase());
    return okType && okSearch;
  });

  function renderCard(item) {
    const enListe = profil?.watchlist?.includes(item.titre);
    const kind = item.type === "Livre" ? "Lu" : "Vu";
    const fait = profil?.history?.some((h) => h.t === item.titre && h.k === kind);

    return (
      <article key={item.id} className="media-card">
        <div className="media-card-art">
          <img src={item.img} alt={item.titre} />
        </div>
        <div className="media-card-body">
          <span className="media-chip">{item.tag}</span>
          <h3>{item.titre}</h3>
          <p className="media-meta">
            {item.type} · {item.annee} · {item.duree}
          </p>
          <p className="text-sm text-zinc-400">{item.desc}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" className="bt m" onClick={() => marquerFait(item)}>
              {fait ? `${kind} ✓` : kind}
            </button>
            <button type="button" className="bt" onClick={() => toggleListe(item.titre)}>
              {enListe ? "Retirer" : "+ Liste"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <main className="media-shell">
      <div className="media-topline">
        <div className="media-brand">
          NOX<span>MÉDIAS</span>
        </div>
        <Link className="bt" href="/profil">
          Mon profil
        </Link>
      </div>

      <div className="media-tabs" role="tablist" aria-label="Sections médias">
        {ONGLETS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            className="media-tab"
            aria-selected={onglet === tab.id}
            onClick={() => setOnglet(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {onglet === "accueil" && (
        <>
          <section className="media-hero">
            <div className="media-hero-copy">
              <p className="media-kicker">À la une · NeoOpix Studios</p>
              <h1>Eclipse Néon</h1>
              <p className="text-zinc-300">
                Films, séries, émissions et créations originales réunies dans l’espace NOX Médias.
              </p>
              <div className="flex flex-wrap gap-3 mt-5">
                <button
                  type="button"
                  className="bt m"
                  onClick={() => marquerFait(CATALOGUE[0])}
                >
                  Regarder
                </button>
                <button
                  type="button"
                  className="bt"
                  onClick={() => toggleListe(CATALOGUE[0].titre)}
                >
                  {profil?.watchlist?.includes(CATALOGUE[0].titre)
                    ? "Dans ma liste"
                    : "+ Ma liste"}
                </button>
              </div>
            </div>
          </section>

          <section className="media-section">
            <div className="media-section-head">
              <h2>Sélection du moment</h2>
              <button
                type="button"
                className="media-kicker hover:text-white"
                onClick={() => setOnglet("emissions")}
              >
                Tout voir →
              </button>
            </div>
            <div className="media-grid">{CATALOGUE.slice(0, 6).map(renderCard)}</div>
          </section>
        </>
      )}

      {onglet === "direct" && (
        <section className="media-panel grid gap-4">
          <span className="media-live-indicator">Direct NOX</span>
          <h2 className="f text-2xl font-bold">Flux en direct</h2>
          <div className="media-video grid place-items-center text-zinc-400">
            Aucun direct en cours — revenez pour le prochain Studio Live.
          </div>
        </section>
      )}

      {onglet === "emissions" && (
        <section className="media-section">
          <div className="media-section-head">
            <h2>Catalogue</h2>
          </div>
          <div className="media-filter-row">
            {FILTRES.map((f) => (
              <button
                key={f}
                type="button"
                className={`media-filter ${filtre === f ? "active" : ""}`}
                onClick={() => setFiltre(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {listeFiltree.length ? (
            <div className="media-grid">{listeFiltree.map(renderCard)}</div>
          ) : (
            <div className="media-empty">Aucun média dans cette catégorie.</div>
          )}
        </section>
      )}

      {onglet === "rechercher" && (
        <section className="media-section">
          <input
            type="search"
            className="media-search"
            placeholder="Rechercher un film, une série, une émission, un livre…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <div className="media-filter-row">
            {FILTRES.map((f) => (
              <button
                key={f}
                type="button"
                className={`media-filter ${filtre === f ? "active" : ""}`}
                onClick={() => setFiltre(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {listeFiltree.length ? (
            <div className="media-grid">{listeFiltree.map(renderCard)}</div>
          ) : (
            <div className="media-empty">Aucun résultat pour « {recherche} ».</div>
          )}
        </section>
      )}

      {onglet === "prefs" && (
        <section className="media-panel">
          <h2 className="f text-2xl font-bold mb-4">Préférences Médias</h2>
          <label className="media-pref">
            <input
              type="checkbox"
              checked={prefs.autoplay}
              onChange={(e) => setPrefs({ ...prefs, autoplay: e.target.checked })}
            />
            Lecture automatique de la suite
          </label>
          <label className="media-pref">
            <input
              type="checkbox"
              checked={prefs.hd}
              onChange={(e) => setPrefs({ ...prefs, hd: e.target.checked })}
            />
            Qualité HD par défaut
          </label>
          <label className="media-pref">
            <input
              type="checkbox"
              checked={prefs.notifsLive}
              onChange={(e) => setPrefs({ ...prefs, notifsLive: e.target.checked })}
            />
            Alertes de début de direct
          </label>
        </section>
      )}

      {message && (
        <p role="status" className="text-sm text-center text-zinc-300 mt-6">
          {message}
        </p>
      )}

      <nav className="media-bottom" aria-label="Navigation médias">
        {ONGLETS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={onglet === tab.id ? "page" : undefined}
            onClick={() => setOnglet(tab.id)}
          >
            <Icon id={tab.id} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}