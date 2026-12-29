"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();
const STORAGE_POSTS = "neoopix_comm_posts_v1";
const STORAGE_VOTES = "neoopix_comm_votes_v1";

const RUBRIQUES = ["Tout", "Annonces", "Créations", "Débats", "Événements"];

const POSTS_INITIAUX = [
  {
    id: "c1",
    auteur: "Studio NeoOpix",
    couleur: "#2b3fd6",
    rubrique: "Annonces",
    date: "Il y a 2h",
    titre: "Notes de fin d’année — Nélopix & Book",
    texte:
      "Merci pour vos retours sur la saison en cours. Les prochains chapitres et masters arrivent dès janvier.",
    likes: 24,
  },
  {
    id: "c2",
    auteur: "N. Moreau",
    couleur: "#d24fe6",
    rubrique: "Créations",
    date: "Hier",
    titre: "Palette néon sur Eclipse Néon",
    texte:
      "J’ai testé un contraste plus franc sur les reflets de pluie : le rendu gagne en lisibilité sur mobile.",
    likes: 15,
  },
  {
    id: "c3",
    auteur: "Pôle Édition",
    couleur: "#2fb7a8",
    rubrique: "Événements",
    date: "Cette semaine",
    titre: "Session Q&A après l’avant-première",
    texte:
      "Déposez vos questions sur la mise en scène et l’univers de L’Archive Zéro.",
    likes: 19,
  },
];

const SONDAGES_INITIAUX = [
  {
    id: "s1",
    question: "Quel format veux-tu en priorité pour le prochain drop ?",
    options: [
      { id: "a", label: "Épisode spécial Nélopix", voix: 42 },
      { id: "b", label: "Chapitre illustré Book", voix: 31 },
      { id: "c", label: "Pack cartes NeoPass", voix: 27 },
    ],
  },
];

export default function Communaute() {
  const { data: session } = auth.useSession();
  const [profil, setProfil] = useState(null);
  const [rubrique, setRubrique] = useState("Tout");
  const [recherche, setRecherche] = useState("");
  const [posts, setPosts] = useState(POSTS_INITIAUX);
  const [likesActifs, setLikesActifs] = useState([]);
  const [votes, setVotes] = useState({});
  const [titre, setTitre] = useState("");
  const [texte, setTexte] = useState("");
  const [rubriquePost, setRubriquePost] = useState("Débats");
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const rawPosts = localStorage.getItem(STORAGE_POSTS);
      if (rawPosts) {
        const parsed = JSON.parse(rawPosts);
        if (Array.isArray(parsed) && parsed.length) setPosts(parsed);
      }
      const rawVotes = localStorage.getItem(STORAGE_VOTES);
      if (rawVotes) {
        const parsed = JSON.parse(rawVotes);
        if (parsed?.votes) setVotes(parsed.votes);
        if (Array.isArray(parsed?.likes)) setLikesActifs(parsed.likes);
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

  function saveVotes(nextVotes, nextLikes) {
    setVotes(nextVotes);
    setLikesActifs(nextLikes);
    try {
      localStorage.setItem(
        STORAGE_VOTES,
        JSON.stringify({ votes: nextVotes, likes: nextLikes })
      );
    } catch {}
  }

  function toggleLike(id) {
    const nextLikes = likesActifs.includes(id)
      ? likesActifs.filter((x) => x !== id)
      : [...likesActifs, id];
    saveVotes(votes, nextLikes);
  }

  function voter(sondageId, optionId) {
    const nextVotes = { ...votes, [sondageId]: optionId };
    saveVotes(nextVotes, likesActifs);
    setMessage("Vote enregistré en local.");
  }

  function publier(e) {
    e.preventDefault();
    const t = titre.trim();
    const txt = texte.trim();
    if (!t || !txt) return;

    const nouveau = {
      id: `local-${Date.now()}`,
      auteur: profil?.name || session?.user?.name || "Membre NeoOpix",
      couleur: profil?.avatarColor || "#2b3fd6",
      rubrique: rubriquePost,
      date: "À l’instant",
      titre: t.slice(0, 120),
      texte: txt.slice(0, 600),
      likes: 0,
    };

    const next = [nouveau, ...posts];
    setPosts(next);
    setTitre("");
    setTexte("");
    setMessage("Message ajouté au fil local (prêt pour un endpoint /api/community).");
    try {
      localStorage.setItem(STORAGE_POSTS, JSON.stringify(next));
    } catch {}
  }

  const postsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return posts.filter((p) => {
      const okRub = rubrique === "Tout" || p.rubrique === rubrique;
      const okSearch =
        !q ||
        p.titre.toLowerCase().includes(q) ||
        p.texte.toLowerCase().includes(q) ||
        p.auteur.toLowerCase().includes(q);
      return okRub && okSearch;
    });
  }, [posts, rubrique, recherche]);

  const sondage = SONDAGES_INITIAUX[0];
  const choixActuel = votes[sondage.id];
  const totalVoix =
    sondage.options.reduce((acc, o) => acc + o.voix, 0) + (choixActuel ? 1 : 0);

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 grid gap-8 pb-20">
      <section className="pn flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-label">NeoOpix Studios · Espace membres</p>
          <h1 className="f text-3xl md:text-5xl font-black mt-1">Communauté</h1>
          <p className="text-zinc-400 mt-2 max-w-xl">
            Discussions, retours créatifs, sondages et annonces autour du studio.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="bt" href="/parrainage">Parrainage</Link>
          <Link className="bt" href="/calendrier">Calendrier</Link>
          <Link className="bt m" href="/profil">Profil</Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Rubriques">
          {RUBRIQUES.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={rubrique === r}
              className={`bt ${rubrique === r ? "m" : ""}`}
              onClick={() => setRubrique(r)}
            >
              {r}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="max-w-xs"
          placeholder="Rechercher un sujet…"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      <div className="grid lg:grid-cols-[1.45fr_.85fr] gap-6 items-start">
        <section className="grid gap-4">
          {postsFiltres.length ? (
            postsFiltres.map((p) => {
              const liked = likesActifs.includes(p.id);
              const count = p.likes + (liked ? 1 : 0);
              return (
                <article key={p.id} className="pn grid gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full shrink-0 border border-white/20"
                        style={{ backgroundColor: p.couleur }}
                        aria-hidden="true"
                      />
                      <div>
                        <strong className="text-sm block">{p.auteur}</strong>
                        <span className="text-xs text-zinc-400">
                          {p.rubrique} · {p.date}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`bt ${liked ? "on" : ""}`}
                      onClick={() => toggleLike(p.id)}
                    >
                      ♥ {count}
                    </button>
                  </div>

                  <div>
                    <h2 className="f text-xl font-bold">{p.titre}</h2>
                    <p className="text-sm text-zinc-300 mt-1">{p.texte}</p>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="pn text-center text-zinc-400">
              Aucune publication ne correspond à votre filtre.
            </div>
          )}
        </section>

        <aside className="grid gap-5">
          <form onSubmit={publier} className="pn grid gap-3">
            <h2 className="f text-lg font-bold">Nouveau message</h2>
            <input
              placeholder="Titre du sujet"
              maxLength={120}
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              required
            />
            <select
              value={rubriquePost}
              onChange={(e) => setRubriquePost(e.target.value)}
            >
              {RUBRIQUES.filter((r) => r !== "Tout").map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              maxLength={600}
              placeholder="Partage un retour, une question ou une création…"
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              required
            />
            <button type="submit" className="bt m">
              Publier
            </button>
          </form>

          <section className="pn grid gap-3">
            <p className="section-label">Sondage studio</p>
            <h2 className="f text-lg font-bold">{sondage.question}</h2>
            <div className="grid gap-2">
              {sondage.options.map((opt) => {
                const voixOpt = opt.voix + (choixActuel === opt.id ? 1 : 0);
                const pct = totalVoix ? Math.round((voixOpt / totalVoix) * 100) : 0;
                const actif = choixActuel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => voter(sondage.id, opt.id)}
                    className={`text-left rounded-lg border p-3 transition ${
                      actif ? "border-white bg-white/10" : "border-white/15 bg-black/30"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-white">{opt.label}</span>
                      <span className="text-zinc-400">{pct}%</span>
                    </div>
                    <div className="bar">
                      <i style={{ width: `${pct}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {message && (
        <p role="status" className="text-sm text-center text-zinc-300">
          {message}
        </p>
      )}
    </main>
  );
}