"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const POLES = ["Tous", "Production", "Animation", "Game", "Book", "Nélopix"];
const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const STORAGE_KEY = "neoopix_cal_rsv_v1";

const EVENEMENTS = [
  {
    id: "e1",
    date: "2026-12-29",
    titre: "Finalisation mixage — Eclipse Néon",
    pole: "Production",
    lieu: "Studio A",
    note: "Validation master cinéma et exports streaming.",
  },
  {
    id: "e2",
    date: "2026-12-30",
    titre: "Drop Pack NeoPass Hiver",
    pole: "Game",
    lieu: "Portail",
    note: "Ouverture des défis hebdomadaires et titres exclusifs.",
  },
  {
    id: "e3",
    date: "2027-01-04",
    titre: "Chapitre 09 — L’Archive Zéro",
    pole: "Book",
    lieu: "NeoOpix Book",
    note: "Mise en ligne de l’édition illustrée.",
  },
  {
    id: "e4",
    date: "2027-01-08",
    titre: "Keyframes Épisode 03",
    pole: "Animation",
    lieu: "Pôle 2D/3D",
    note: "Revue des séquences nocturnes.",
  },
  {
    id: "e5",
    date: "2027-01-14",
    titre: "Avant-première Nélopix",
    pole: "Nélopix",
    lieu: "Salle virtuelle",
    note: "Session Q&A avec l’équipe après projection.",
  },
];

const PROJETS = [
  { id: "p1", nom: "Eclipse Néon", pole: "Production", avance: 92 },
  { id: "p2", nom: "Chroniques de Nélopix", pole: "Nélopix", avance: 68 },
  { id: "p3", nom: "L’Archive Zéro", pole: "Book", avance: 80 },
  { id: "p4", nom: "NeoPass Saison 2", pole: "Game", avance: 45 },
];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export default function Calendrier() {
  const aujourdHui = new Date();
  const isoToday = toIsoDate(
    aujourdHui.getFullYear(),
    aujourdHui.getMonth(),
    aujourdHui.getDate()
  );

  const [curYear, setCurYear] = useState(aujourdHui.getFullYear());
  const [curMonth, setCurMonth] = useState(aujourdHui.getMonth());
  const [selectedDate, setSelectedDate] = useState(isoToday);
  const [pole, setPole] = useState("Tous");
  const [recherche, setRecherche] = useState("");
  const [suivis, setSuivis] = useState([]);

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

  const eventsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return EVENEMENTS.filter((ev) => {
      const okPole = pole === "Tous" || ev.pole === pole;
      const okSearch =
        !q ||
        ev.titre.toLowerCase().includes(q) ||
        ev.note.toLowerCase().includes(q) ||
        ev.lieu.toLowerCase().includes(q);
      return okPole && okSearch;
    });
  }, [pole, recherche]);

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const ev of eventsFiltres) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [eventsFiltres]);

  const casesMois = useMemo(() => {
    const premier = new Date(curYear, curMonth, 1);
    const offset = (premier.getDay() + 6) % 7; // Lundi = 0
    const nbJours = new Date(curYear, curMonth + 1, 0).getDate();
    const nbJoursAvant = new Date(curYear, curMonth, 0).getDate();

    const cells = [];
    for (let i = offset - 1; i >= 0; i--) {
      const d = nbJoursAvant - i;
      const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
      const prevYear = curMonth === 0 ? curYear - 1 : curYear;
      cells.push({ iso: toIsoDate(prevYear, prevMonth, d), day: d, muted: true });
    }
    for (let d = 1; d <= nbJours; d++) {
      cells.push({ iso: toIsoDate(curYear, curMonth, d), day: d, muted: false });
    }
    while (cells.length % 7 !== 0) {
      const d = (cells.length % 7) + 1;
      const nextIdx = cells.length - (offset + nbJours) + 1;
      const nextMonth = curMonth === 11 ? 0 : curMonth + 1;
      const nextYear = curMonth === 11 ? curYear + 1 : curYear;
      cells.push({ iso: toIsoDate(nextYear, nextMonth, nextIdx), day: nextIdx, muted: true });
      if (d > 31) break;
    }
    return cells;
  }, [curYear, curMonth]);

  const moisLabel = new Date(curYear, curMonth, 1).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  const eventsJour = eventsByDate[selectedDate] || [];
  const listeAffichage = eventsJour.length ? eventsJour : eventsFiltres;

  function changerMois(delta) {
    const d = new Date(curYear, curMonth + delta, 1);
    setCurYear(d.getFullYear());
    setCurMonth(d.getMonth());
  }

  return (
    <main className="cal-page">
      <section className="cal-hero flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="cal-eyebrow">Planning Studio · NeoOpix</p>
          <h1 className="f text-3xl md:text-5xl font-black mt-2">Calendrier</h1>
          <p className="text-zinc-300 mt-2 max-w-xl">
            Sorties, jalons de production, drops NeoPass et diffusions Nélopix.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="bt" href="/medias">Médias</Link>
          <Link className="bt m" href="/profil">Profil</Link>
        </div>
      </section>

      <div className="cal-tabs" role="tablist" aria-label="Filtrer par pôle">
        {POLES.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={pole === p}
            className={`cal-tab ${pole === p ? "active" : ""}`}
            onClick={() => setPole(p)}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          className="cal-search"
          placeholder="Rechercher un jalon, un lieu…"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <button
          type="button"
          className="bt"
          onClick={() => {
            setCurYear(aujourdHui.getFullYear());
            setCurMonth(aujourdHui.getMonth());
            setSelectedDate(isoToday);
          }}
        >
          Aujourd’hui
        </button>
      </div>

      <div className="cal-layout">
        <section className="cal-panel">
          <div className="cal-month-head">
            <h2 className="capitalize">{moisLabel}</h2>
            <div className="cal-nav">
              <button type="button" aria-label="Mois précédent" onClick={() => changerMois(-1)}>
                ‹
              </button>
              <button type="button" aria-label="Mois suivant" onClick={() => changerMois(1)}>
                ›
              </button>
            </div>
          </div>

          <div className="cal-grid" role="grid" aria-label={moisLabel}>
            {JOURS.map((j) => (
              <div key={j} className="cal-weekday">
                {j}
              </div>
            ))}

            {casesMois.map((cell) => {
              const dayEvents = eventsByDate[cell.iso] || [];
              const isToday = cell.iso === isoToday;
              const isSelected = cell.iso === selectedDate;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`cal-day ${cell.muted ? "muted" : ""} ${isToday ? "today" : ""} ${
                    isSelected ? "selected" : ""
                  }`}
                >
                  <span className="cal-day-num">{cell.day}</span>
                  {dayEvents.length > 0 && (
                    <span className="cal-dots" aria-hidden="true">
                      {dayEvents.map((ev) => (
                        <i key={ev.id} className="cal-dot" data-kind={ev.pole} />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="cal-legend">
            {POLES.filter((p) => p !== "Tous").map((p) => (
              <span key={p}>
                <i className="cal-dot" data-kind={p} />
                {p}
              </span>
            ))}
          </div>
        </section>

        <aside className="grid gap-4">
          <section className="cal-panel">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="cal-stat">
                <b>{eventsFiltres.length}</b>
                <span>Jalons filtrés</span>
              </div>
              <div className="cal-stat">
                <b>{suivis.length}</b>
                <span>Rappels actifs</span>
              </div>
            </div>

            <h3 className="f text-lg font-bold mb-2">
              {eventsJour.length ? `Événements · ${selectedDate}` : "Prochains jalons"}
            </h3>

            {listeAffichage.length ? (
              listeAffichage.map((ev) => {
                const [, , jour] = ev.date.split("-");
                const actif = suivis.includes(ev.id);
                return (
                  <article key={ev.id} className="cal-event">
                    <div className="cal-datebox">
                      <b>{jour}</b>
                      <span>{ev.pole}</span>
                    </div>
                    <div className="min-w-0">
                      <h3>{ev.titre}</h3>
                      <p>
                        {ev.lieu} · {ev.date}
                      </p>
                      <p>{ev.note}</p>
                      <div className="cal-event-actions">
                        <button
                          type="button"
                          className={`cal-smallbtn ${actif ? "active" : ""}`}
                          onClick={() => toggleSuivi(ev.id)}
                        >
                          {actif ? "Rappel activé" : "Me rappeler"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="cal-empty">Aucun événement pour ces critères.</div>
            )}
          </section>

          <section className="cal-panel">
            <h3 className="f text-lg font-bold mb-2">Avancement projets</h3>
            {PROJETS.map((pr) => (
              <div key={pr.id} className="cal-project">
                <div className="flex items-center justify-between text-sm">
                  <strong className="font-bold">{pr.nom}</strong>
                  <span className="text-zinc-400">{pr.avance}%</span>
                </div>
                <p className="cal-note">{pr.pole}</p>
                <div className="cal-progress">
                  <i style={{ width: `${pr.avance}%` }} />
                </div>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </main>
  );
}