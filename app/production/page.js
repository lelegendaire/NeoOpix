"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "neoopix_prod_follow_v1";
const STATUTS = ["Tous", "En tournage", "Post-prod", "Prêt"];

const PRODUCTIONS = [
  {
    id: "pr1",
    titre: "Eclipse Néon",
    pole: "Cinéma",
    statut: "Post-prod",
    avancement: 92,
    tag: "Master 4K",
    img: "/img/img-4.jpg",
    resume: "Étalonnage final, mixage spatial et validation des génériques.",
  },
  {
    id: "pr2",
    titre: "Chroniques de Nélopix",
    pole: "Série",
    statut: "En tournage",
    avancement: 68,
    tag: "Saison 1",
    img: "/img/img-2.jpg",
    resume: "Captation des scènes nocturnes et montage épisode par épisode.",
  },
  {
    id: "pr3",
    titre: "L’Archive Zéro",
    pole: "Book",
    statut: "Prêt",
    avancement: 100,
    tag: "Édition",
    img: "/img/img-3.jpg",
    resume: "Illustrations validées, mise en page prête pour le lecteur.",
  },
  {
    id: "pr4",
    titre: "Signal 404",
    pole: "Court-métrage",
    statut: "Post-prod",
    avancement: 84,
    tag: "VFX",
    img: "/img/img-1.jpg",
    resume: "Intégration des effets sonores et contrôle qualité.",
  },
];

const JALONS = [
  { date: "29 DÉC", titre: "Mixage final — Eclipse Néon", action: "Studio A" },
  { date: "08 JAN", titre: "Revue keyframes — Chroniques de Nélopix", action: "Pôle 2D/3D" },
  { date: "14 JAN", titre: "Avant-première Nélopix", action: "Salle virtuelle" },
];

export default function Production() {
  const [statut, setStatut] = useState("Tous");
  const [recherche, setRecherche] = useState("");
  const [suivis, setSuivis] = useState([]);
  const [projetActif, setProjetActif] = useState(PRODUCTIONS[0]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSuivis(JSON.parse(raw));
    } catch {}
  }, []);

  function toggleSuivi(id) {
    setSuivis((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  const liste = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return PRODUCTIONS.filter((p) => {
      const okStatut = statut === "Tous" || p.statut === statut;
      const okSearch =
        !q ||
        p.titre.toLowerCase().includes(q) ||
        p.pole.toLowerCase().includes(q) ||
        p.resume.toLowerCase().includes(q);
      return okStatut && okSearch;
    });
  }, [statut, recherche]);

  return (
    <main className="grid gap-10 pb-20">
      <section
        className="studio-hero"
        style={{ "--hero-image": `url("${projetActif.img}")` }}
      >
        <div className="studio-hero-content">
          <p className="studio-kicker">NeoOpix Studio · Pipeline</p>
          <h1>Production</h1>
          <p>
            Suivi des tournages, post-production, masters et sorties en cours au studio.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link className="bt m" href="/calendrier">Voir le calendrier</Link>
            <Link className="bt" href="/medias">Espace Médias</Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl w-full mx-auto px-4 md:px-8 grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {STATUTS.map((s) => (
              <button
                key={s}
                type="button"
                className={`bt ${statut === s ? "m" : ""}`}
                onClick={() => setStatut(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="max-w-xs"
            placeholder="Filtrer une production…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        <div className="poster-grid">
          {liste.map((item) => {
            const suivi = suivis.includes(item.id);
            return (
              <article key={item.id} className="poster-card">
                <button
                  type="button"
                  className="poster-art w-full text-left"
                  onClick={() => setProjetActif(item)}
                >
                  <img src={item.img} alt={item.titre} />
                  <span className="poster-tag">{item.tag}</span>
                </button>
                <div className="poster-meta">
                  <strong>{item.titre}</strong>
                  <span>
                    {item.pole} · {item.statut} · {item.avancement}%
                  </span>
                  <div className="bar mt-2">
                    <i style={{ width: `${item.avancement}%` }} />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      className={`bt ${suivi ? "on" : ""}`}
                      onClick={() => toggleSuivi(item.id)}
                    >
                      {suivi ? "Suivi ✓" : "Suivre"}
                    </button>
                    <button
                      type="button"
                      className="bt"
                      onClick={() => setProjetActif(item)}
                    >
                      Focus
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section className="editorial-grid">
          <div
            className="editorial-main"
            style={{ "--editorial-image": `url("${projetActif.img}")` }}
          >
            <div>
              <p className="section-label">Projet en focus · {projetActif.statut}</p>
              <h2 className="f text-3xl font-black mt-1">{projetActif.titre}</h2>
              <p className="text-zinc-300 mt-2 max-w-xl">{projetActif.resume}</p>
            </div>
          </div>

          <div className="video-card grid gap-3 content-start">
            <p className="section-label">Aperçu plateau</p>
            <div className="video-frame grid place-items-center text-xs text-zinc-400 px-4 text-center">
              Intègre ici ton lecteur vidéo / lien embed de dérushage pour {projetActif.titre}.
            </div>
            <p className="text-xs text-zinc-400">
              Suivis actifs : <strong className="text-white">{suivis.length}</strong> production(s)
            </p>
          </div>
        </section>

        <section className="pn">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h2 className="f text-xl font-bold">Prochaines étapes</h2>
            <Link className="bt" href="/calendrier">Tout le planning</Link>
          </div>
          <div className="calendar-list">
            {JALONS.map((j) => (
              <div key={j.titre} className="calendar-item">
                <span className="calendar-date">{j.date}</span>
                <strong>{j.titre}</strong>
                <span className="calendar-action text-xs text-zinc-400">{j.action}</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}