"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "neoopix_anim_follow_v1";
const TECHNIQUES = ["Tous", "2D", "3D", "Motion", "Stop-motion"];

const ANIMATIONS = [
  {
    id: "a1",
    titre: "Chroniques de Nélopix — OP",
    technique: "2D",
    etape: "Colorisation",
    avancement: 86,
    cadence: "24 fps",
    img: "/img/img-2.jpg",
    note: "Passes de lumière néon et compositing final sur le générique.",
    frames: [
      { code: "SC-01", legende: "Travelling toit humide · reflets magenta" },
      { code: "SC-04", legende: "Raccord caméra sur l’antenne relais" },
      { code: "SC-09", legende: "Titre NeoOpix en surimpression" },
    ],
  },
  {
    id: "a2",
    titre: "Station Orbite 09",
    technique: "3D",
    etape: "Rendu",
    avancement: 72,
    cadence: "60 fps",
    img: "/img/img-6.jpg",
    note: "Shaders volumétriques et passes de brouillard orbital.",
    frames: [
      { code: "3D-02", legende: "Caméra grand-angle sur le sas" },
      { code: "3D-07", legende: "Éclairage rasant anneau externe" },
      { code: "3D-11", legende: "Micro-débris en contre-jour" },
    ],
  },
  {
    id: "a3",
    titre: "Identité NeoPass S2",
    technique: "Motion",
    etape: "Validation",
    avancement: 95,
    cadence: "60 fps",
    img: "/img/img-4.jpg",
    note: "Transitions d’ouverture de packs et badges animés.",
    frames: [
      { code: "MT-01", legende: "Burst d’ouverture du pack" },
      { code: "MT-03", legende: "Reflet holographique carte rare" },
      { code: "MT-05", legende: "Compteur XP en fin de séquence" },
    ],
  },
  {
    id: "a4",
    titre: "Atelier Papier Noir",
    technique: "Stop-motion",
    etape: "Prise de vues",
    avancement: 54,
    cadence: "12 fps",
    img: "/img/img-5.jpg",
    note: "Décors découpés et éclairage bougie sur table multiplane.",
    frames: [
      { code: "SM-01", legende: "Plan fixe silhouette fenêtre" },
      { code: "SM-04", legende: "Glissement calque arrière-plan" },
      { code: "SM-08", legende: "Fondu vers encre noire" },
    ],
  },
];

export default function Animation() {
  const [technique, setTechnique] = useState("Tous");
  const [recherche, setRecherche] = useState("");
  const [suivis, setSuivis] = useState([]);
  const [actif, setActif] = useState(ANIMATIONS[0]);
  const [frameIndex, setFrameIndex] = useState(0);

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

  function selectionnerProjet(item) {
    setActif(item);
    setFrameIndex(0);
  }

  const liste = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return ANIMATIONS.filter((a) => {
      const okTech = technique === "Tous" || a.technique === technique;
      const okSearch =
        !q ||
        a.titre.toLowerCase().includes(q) ||
        a.technique.toLowerCase().includes(q) ||
        a.etape.toLowerCase().includes(q);
      return okTech && okSearch;
    });
  }, [technique, recherche]);

  const frameCourante = actif.frames[frameIndex] || actif.frames[0];

  return (
    <main className="grid gap-10 pb-20">
      <section
        className="studio-hero"
        style={{ "--hero-image": `url("${actif.img}")` }}
      >
        <div className="studio-hero-content">
          <p className="studio-kicker">NeoOpix Studio · Pôle Animation</p>
          <h1>Animation</h1>
          <p>
            Séquences 2D, 3D, motion design et stop-motion : planches, cadences et avancement.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Link className="bt m" href="/production">Pipeline Production</Link>
            <Link className="bt" href="/calendrier">Calendrier</Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl w-full mx-auto px-4 md:px-8 grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TECHNIQUES.map((t) => (
              <button
                key={t}
                type="button"
                className={`bt ${technique === t ? "m" : ""}`}
                onClick={() => setTechnique(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="max-w-xs"
            placeholder="Rechercher une séquence…"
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
                  onClick={() => selectionnerProjet(item)}
                >
                  <img src={item.img} alt={item.titre} />
                  <span className="poster-tag">{item.technique}</span>
                </button>
                <div className="poster-meta">
                  <strong>{item.titre}</strong>
                  <span>
                    {item.etape} · {item.cadence} · {item.avancement}%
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
                      onClick={() => selectionnerProjet(item)}
                    >
                      Storyboard
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section className="grid gap-4 md:grid-cols-[1.3fr_.7fr]">
          <div className="pn grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="section-label">Table de montage · {actif.technique}</p>
                <h2 className="f text-2xl font-bold mt-1">{actif.titre}</h2>
              </div>
              <span className="text-xs text-zinc-400">
                {actif.cadence} · {actif.etape}
              </span>
            </div>

            <div className="video-frame relative">
              <img
                src={actif.img}
                alt={`${actif.titre} — ${frameCourante.code}`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {actif.frames.map((fr, idx) => (
                <button
                  key={fr.code}
                  type="button"
                  className={`bt ${idx === frameIndex ? "m" : ""}`}
                  onClick={() => setFrameIndex(idx)}
                >
                  {fr.code}
                </button>
              ))}
            </div>
            <p className="text-sm text-zinc-300">{frameCourante.legende}</p>
          </div>

          <aside className="video-card grid gap-3 content-start">
            <p className="section-label">Notes réalisateur</p>
            <p className="text-sm text-zinc-300">{actif.note}</p>
            <div className="border-t border-white/10 pt-3 text-xs text-zinc-400 grid gap-1">
              <span>Avancement : <strong className="text-white">{actif.avancement}%</strong></span>
              <span>Séquences suivies : <strong className="text-white">{suivis.length}</strong></span>
            </div>
            <Link className="bt mt-2 text-center" href="/medias">
              Voir les diffusions
            </Link>
          </aside>
        </section>
      </section>
    </main>
  );
}