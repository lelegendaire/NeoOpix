"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, BookOpen, CalendarDays, Clapperboard, Film, Gamepad2, House, Menu,
  Newspaper, Play, Search, Settings, ShoppingBag, User, Users, X,
} from "lucide-react";

const AVANT = [["/", "Accueil", House], ["/medias", "Médias", Newspaper], ["/calendrier", "Calendrier", CalendarDays]];
const STUDIO = [["/production", "Production", Clapperboard], ["/animation", "Animation", Film], ["/game", "Game", Gamepad2], ["/book", "Book", BookOpen]];
const APRES = [["/nelopix", "Nélopix", Play], ["/shop", "Boutique", ShoppingBag], ["/communaute", "Communauté", Users], ["/parametres", "Paramètres", Settings]];
const TOUT = [...AVANT, ...STUDIO, ...APRES];

export default function Header() {
  const [panneau, setPanneau] = useState(null);
  const [q, setQ] = useState("");
  const path = usePathname();
  const fermer = () => { setPanneau(null); setQ(""); };
  const basculer = (nom) => setPanneau(panneau === nom ? null : nom);
  const bouton = "p-2 rounded-full hover:bg-white/10";

  const mobile = ([href, label, Icone]) => (
    <Link key={href} href={href} onClick={fermer} className={`mmi ${path === href ? "on" : ""}`}>
      <Icone size={21} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
  const resultats = TOUT.filter(([, label]) => label.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <header
        className="fixed top-0 inset-x-0 z-40 flex items-center justify-between gap-3 px-4 md:px-8 py-3"
        style={{ paddingTop: "calc(.75rem + env(safe-area-inset-top, 0px))" }}
      >
        <Link href="/" onClick={fermer} aria-label="NeoOpix Studios">
          <img src="/img/img-2.jpg" alt="" className="brand-mark w-10 h-10" />
        </Link>

        <nav id="nav" className="hidden lg:flex items-center">
          {TOUT.map(([href, label, Icone]) => (
            <Link key={href} href={href} aria-label={label} title={label} className={`${bouton} ${path === href ? "bg-white/15 font-bold" : ""}`}>
              <Icone size={21} aria-hidden="true" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button type="button" onClick={() => basculer("menu")} aria-label="Menu" title="Menu" className={`lg:hidden ${bouton}`}><Menu size={21} aria-hidden="true" /></button>
          <button type="button" onClick={() => basculer("notifs")} aria-label="Notifications" title="Notifications" className={bouton}><Bell size={21} aria-hidden="true" /></button>
          <button type="button" onClick={() => basculer("recherche")} aria-label="Rechercher" title="Rechercher" className={bouton}><Search size={21} aria-hidden="true" /></button>
          <Link href="/profil" onClick={fermer} aria-label="Mon profil" title="Mon profil" className={bouton}><User size={21} aria-hidden="true" /></Link>
        </div>
      </header>

      {panneau === "notifs" && <div id="np" className="pn text-sm">Aucune notification pour le moment.</div>}

      {panneau === "recherche" && (
        <div className="ov on">
          <div className="w-full max-w-2xl grid gap-3">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && fermer()} placeholder="Rechercher une page…" />
            {resultats.map(([href, label]) => (
              <Link key={href} href={href} onClick={fermer} className="pn">{label}</Link>
            ))}
            <button type="button" className="bt" onClick={fermer}>Fermer</button>
          </div>
        </div>
      )}

      {panneau === "menu" && (
        <div id="mm" className="fixed inset-0 z-55">
          <button type="button" className="mmx" onClick={fermer} aria-label="Fermer le menu"><X size={24} aria-hidden="true" /></button>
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