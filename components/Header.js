"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const STUDIO = [
  ["/production", "Neoopix Production"],
  ["/animation", "Neoopix Animation"],
  ["/game", "Neoopix Game"],
  ["/book", "Neoopix Book"],
];
const AVANT = [["/", "Accueil"], ["/actualite", "Médias"], ["/calendrier", "Calendrier"]];
const APRES = [["/nelopix", "Nélopix"], ["/boutique", "Boutique"], ["/communaute", "Communauté"], ["/parametres", "Paramètres"]];
const TOUT = [...AVANT, ...STUDIO, ...APRES];

const ICONES = {
  menu: "M4 7h16M4 12h16M4 17h16",
  cloche: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
  loupe: "M18 11a7 7 0 1 1-14 0a7 7 0 0 1 14 0M20 20l-3.5-3.5",
  profil: "M16 8a4 4 0 1 1-8 0a4 4 0 0 1 8 0M4 21c0-4 4-6 8-6s8 2 8 6",
};

function Icone({ nom }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONES[nom]} />
    </svg>
  );
}

export default function Header() {
  const [panneau, setPanneau] = useState(null); // "menu" | "recherche" | "notifs" | null
  const [q, setQ] = useState("");
  const path = usePathname();
  const fermer = () => { setPanneau(null); setQ(""); };
  const basculer = (nom) => setPanneau(panneau === nom ? null : nom);
  const bouton = "p-2 rounded-full hover:bg-white/10";

  const lien = (classe, actif) => ([href, label]) => (
    <Link key={href} href={href} onClick={fermer} className={`${classe} ${path === href ? actif : ""}`}>
      {label}
    </Link>
  );
  const nav = lien("nav-link whitespace-nowrap hover:text-white", "text-white font-bold");
  const mobile = lien("mmi", "on");
  const resultats = TOUT.filter(([, label]) => label.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <header
        className="fixed top-0 inset-x-0 z-40 flex items-center justify-between gap-3 px-4 md:px-8 py-3"
        style={{ paddingTop: "calc(.75rem + env(safe-area-inset-top, 0px))" }}
      >
        <Link href="/" onClick={fermer} className="flex items-center gap-2 f font-extrabold">
          <img src="/img/img-2.jpg" alt="Logo NeoOpix Studios" className="brand-mark w-10 h-10" />
          <span className="hidden sm:inline">Neoopix</span>
        </Link>

        <nav id="nav" className="hidden xl:flex items-center gap-5 text-sm font-medium">
          {AVANT.map(nav)}
          <div className="relative group">
            <button type="button" className="nav-link">Studio ⌄</button>
            <div className="hidden group-hover:block group-focus-within:block absolute top-full left-0 pt-3 z-50">
              <div className="pn grid gap-3 min-w-52">{STUDIO.map(nav)}</div>
            </div>
          </div>
          {APRES.map(nav)}
        </nav>

        <div className="flex items-center gap-1">
          <button type="button" onClick={() => basculer("menu")} aria-label="Menu" className={`xl:hidden ${bouton}`}><Icone nom="menu" /></button>
          <button type="button" onClick={() => basculer("notifs")} aria-label="Notifications" className={bouton}><Icone nom="cloche" /></button>
          <button type="button" onClick={() => basculer("recherche")} aria-label="Rechercher" className={bouton}><Icone nom="loupe" /></button>
          <Link href="/profil" onClick={fermer} aria-label="Mon profil" className={bouton}><Icone nom="profil" /></Link>
        </div>
      </header>

      {panneau === "notifs" && (
        <div id="np" className="pn text-sm">Aucune notification pour le moment.</div>
      )}

      {panneau === "recherche" && (
        <div className="ov on">
          <div className="w-full max-w-2xl grid gap-3">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && fermer()} placeholder="Rechercher une page…" />
            {resultats.map(lien("pn", ""))}
            <button type="button" className="bt" onClick={fermer}>Fermer</button>
          </div>
        </div>
      )}

      {panneau === "menu" && (
        <div id="mm" className="fixed inset-0 z-[55]">
          <button type="button" className="mmx" onClick={fermer} aria-label="Fermer le menu">×</button>
          {AVANT.map(mobile)}
          <hr />
          <p className="mmh">Studio</p>
          {STUDIO.map(mobile)}
          <hr />
          {APRES.map(mobile)}
        </div>
      )}
    </>
  );
}