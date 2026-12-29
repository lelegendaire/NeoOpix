"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();
const STORAGE_KEY = "neoopix_game_v1";

const ONGLETS = [
  { id: "accueil", label: "Accueil", icon: "◈" },
  { id: "catalogue", label: "Jeux", icon: "▶" },
  { id: "memory", label: "Memory", icon: "❖" },
  { id: "collection", label: "Cartes", icon: "✦" },
  { id: "quetes", label: "Quêtes", icon: "◎" },
];

const JEUX = [
  {
    id: "g1",
    titre: "Néon Memory",
    tag: "Arcade",
    accent: "#d24fe6",
    icon: "❖",
    desc: "Retrouve les paires de symboles NeoOpix en un minimum de coups.",
    action: "memory",
  },
  {
    id: "g2",
    titre: "Archives NeoPass",
    tag: "Collection",
    accent: "#2b3fd6",
    icon: "✦",
    desc: "Consulte tes cartes débloquées et tes titres équipables.",
    action: "collection",
  },
  {
    id: "g3",
    titre: "Défis du Studio",
    tag: "Quêtes",
    accent: "#2fb7a8",
    icon: "◎",
    desc: "Suis tes objectifs hebdomadaires liés à Nélopix et Book.",
    action: "quetes",
  },
];

const SYMBOLES = ["◈", "✦", "❖", "◎", "▲", "●"];

function creerPlateau() {
  const deck = [...SYMBOLES, ...SYMBOLES].map((symbole, idx) => ({
    id: `${idx}-${symbole}`,
    symbole,
    revelee: false,
    trouvee: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function Game() {
  const { data: session } = auth.useSession();
  const [onglet, setOnglet] = useState("accueil");
  const [recherche, setRecherche] = useState("");
  const [filtreTag, setFiltreTag] = useState("Tout");
  const [profil, setProfil] = useState(null);

  const [cartes, setCartes] = useState(() => creerPlateau());
  const [selection, setSelection] = useState([]);
  const [coups, setCoups] = useState(0);
  const [verrou, setVerrou] = useState(false);
  const [xpLocal, setXpLocal] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.xpLocal === "number") setXpLocal(parsed.xpLocal);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!session?.user.id) return;
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then(setProfil)
      .catch(() => {});
  }, [session?.user.id]);

  const toutesTrouvees = cartes.every((c) => c.trouvee);

  function resetMemory() {
    setCartes(creerPlateau());
    setSelection([]);
    setCoups(0);
    setVerrou(false);
  }

  function retournerCarte(index) {
    if (verrou) return;
    const cible = cartes[index];
    if (!cible || cible.revelee || cible.trouvee) return;

    const nextCartes = cartes.map((c, i) => (i === index ? { ...c, revelee: true } : c));
    const nextSel = [...selection, index];
    setCartes(nextCartes);
    setSelection(nextSel);

    if (nextSel.length === 2) {
      const [a, b] = nextSel;
      setCoups((n) => n + 1);
      setVerrou(true);

      if (nextCartes[a].symbole === nextCartes[b].symbole) {
        const updated = nextCartes.map((c, i) =>
          i === a || i === b ? { ...c, trouvee: true } : c
        );
        setCartes(updated);
        setSelection([]);
        setVerrou(false);

        if (updated.every((c) => c.trouvee)) {
          setXpLocal((prev) => {
            const nextXp = prev + 25;
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify({ xpLocal: nextXp }));
            } catch {}
            return nextXp;
          });
        }
      } else {
        setTimeout(() => {
          setCartes((curr) =>
            curr.map((c, i) => (i === a || i === b ? { ...c, revelee: false } : c))
          );
          setSelection([]);
          setVerrou(false);
        }, 650);
      }
    }
  }

  const jeuxFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return JEUX.filter((j) => {
      const okTag = filtreTag === "Tout" || j.tag === filtreTag;
      const okSearch =
        !q || j.titre.toLowerCase().includes(q) || j.desc.toLowerCase().includes(q);
      return okTag && okSearch;
    });
  }, [filtreTag, recherche]);

  const xpBase = profil?.xp ?? 0;
  const xpTotal = xpBase + xpLocal;
  const niveau = Math.floor(xpTotal / 100) + 1;

  return (
    <main className="ng-shell">
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <p className="ng-kicker">NeoOpix Game</p>
          <h1 className="f text-3xl font-black">Arcade & NeoPass</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="ng-status">Niv. {niveau} · {xpTotal} XP</span>
          <Link className="bt" href="/profil">Profil</Link>
        </div>
      </div>

      <nav className="ng-bottom-nav" aria-label="Sections Game">
        {ONGLETS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={onglet === tab.id ? "active" : ""}
            onClick={() => setOnglet(tab.id)}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="ng-content">
        {onglet === "accueil" && (
          <>
            <section className="ng-welcome">
              <div>
                <p className="ng-kicker">Saison en cours</p>
                <h2 className="f text-3xl font-black mt-1">Jouer, collecter, progresser</h2>
                <p className="text-zinc-300 mt-2 max-w-xl">
                  Lance une partie de Memory, retrouve tes cartes et prépare tes packs.
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <button type="button" className="bt m" onClick={() => setOnglet("memory")}>
                    Jouer au Memory
                  </button>
                  <button type="button" className="bt" onClick={() => setOnglet("collection")}>
                    Voir ma collection
                  </button>
                </div>
              </div>
              <div className="ng-welcome-icon" aria-hidden="true">❖</div>
            </section>

            <section className="ng-section">
              <div className="ng-section-head">
                <h3>Modes disponibles</h3>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {JEUX.map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    className="ng-card text-left"
                    onClick={() => setOnglet(j.action)}
                  >
                    <div className="ng-art" style={{ "--ng-accent": j.accent }}>
                      <small>{j.tag}</small>
                      <span>{j.icon}</span>
                    </div>
                    <div className="p-4">
                      <h4 className="f font-bold text-lg">{j.titre}</h4>
                      <p className="text-xs text-zinc-400 mt-1">{j.desc}</p>
                      <span className="ng-link">Ouvrir →</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {onglet === "catalogue" && (
          <section className="grid gap-4">
            <input
              type="search"
              className="ng-search"
              placeholder="Rechercher un mode ou un défi…"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {["Tout", "Arcade", "Collection", "Quêtes"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`ng-filter ${filtreTag === tag ? "active" : ""}`}
                  onClick={() => setFiltreTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {jeuxFiltres.map((j) => (
                <article key={j.id} className="ng-card">
                  <div className="ng-art" style={{ "--ng-accent": j.accent }}>
                    <small>{j.tag}</small>
                    <span>{j.icon}</span>
                  </div>
                  <div className="p-4">
                    <h3 className="f font-bold text-lg">{j.titre}</h3>
                    <p className="text-xs text-zinc-400 mt-1">{j.desc}</p>
                    <button
                      type="button"
                      className="bt m mt-3"
                      onClick={() => setOnglet(j.action)}
                    >
                      Lancer
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {onglet === "memory" && (
          <section className="pn grid gap-4 max-w-xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="f text-2xl font-bold">Néon Memory</h2>
                <p className="text-xs text-zinc-400">
                  Coups : {coups} · Bonus session : +{xpLocal} XP
                </p>
              </div>
              <button type="button" className="bt" onClick={resetMemory}>
                Nouvelle partie
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {cartes.map((c, idx) => {
                const visible = c.revelee || c.trouvee;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="ng-memory-tile"
                    onClick={() => retournerCarte(idx)}
                    aria-label={visible ? `Carte ${c.symbole}` : "Carte cachée"}
                  >
                    {visible ? c.symbole : "?"}
                  </button>
                );
              })}
            </div>

            {toutesTrouvees && (
              <p className="text-sm text-emerald-300 text-center font-semibold">
                Partie terminée en {coups} coups (+25 XP en aperçu local).
              </p>
            )}
          </section>
        )}

        {onglet === "collection" && (
          <section className="pn grid gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="f text-2xl font-bold">Collection & Packs</h2>
              <span className="text-xs text-zinc-400">
                {profil?.packs ?? 0} pack(s) · {(profil?.cards || []).length} carte(s)
              </span>
            </div>
            {(profil?.cards || []).length ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {profil.cards.map((carte, i) => (
                  <div key={i} className="cd holo border-white/30 bg-zinc-900">
                    <span className="text-xs text-zinc-400">#{i + 1}</span>
                    <strong className="f text-base">{String(carte)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ng-empty">
                <b>Aucune carte enregistrée</b>
                <span>Connecte-toi sur /profil ou ouvre un pack pour remplir ta collection.</span>
              </div>
            )}
          </section>
        )}

        {onglet === "quetes" && (
          <section className="pn grid gap-3">
            <h2 className="f text-2xl font-bold">Quêtes actives</h2>
            <div className="ng-feature-card justify-between">
              <div>
                <strong className="f block">Terminer une partie de Néon Memory</strong>
                <span className="text-xs text-zinc-400">Récompense : +25 XP (aperçu local)</span>
              </div>
              <span className="ng-status">{toutesTrouvees ? "Validée" : "En cours"}</span>
            </div>
            <div className="ng-feature-card justify-between">
              <div>
                <strong className="f block">Ajouter une œuvre à ta liste Médias</strong>
                <span className="text-xs text-zinc-400">
                  Actuel : {(profil?.watchlist || []).length} titre(s)
                </span>
              </div>
              <Link className="bt" href="/medias">Aller à Médias</Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}