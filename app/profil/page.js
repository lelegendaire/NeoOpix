"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();

const COULEURS = ["#2b3fd6", "#d24fe6", "#2fb7a8", "#f5e642", "#e0792f"];

function Liste({ titre, items, vide }) {
  return (
    <section className="pn">
      <h2 className="f font-bold mb-3">{titre}</h2>
      {items.length ? items.map((x, i) => <p key={i}>{String(x)}</p>) : <p className="text-zinc-400">{vide}</p>}
    </section>
  );
}

export default function Profil() {
  const { data: session, isPending } = auth.useSession();
  const [inscription, setInscription] = useState(false);
  const [profil, setProfil] = useState(null);
  const [message, setMessage] = useState("");
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setProfil)
      .catch(() => setMessage("Impossible de charger le profil."));
  }, [userId]);

  async function connecter(e) {
    e.preventDefault();
    setMessage("");
    const { name, email, password } = Object.fromEntries(new FormData(e.currentTarget));
    const { error } = inscription
      ? await auth.signUp.email({ name, email, password })
      : await auth.signIn.email({ email, password });
    if (error) setMessage(error.message || "La connexion a échoué.");
  }

  async function modifier(changements) {
    setMessage("");
    const r = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changements),
    });
    if (!r.ok) return setMessage("L’enregistrement a échoué.");
    setProfil(await r.json());
    setMessage("Profil enregistré.");
  }

  async function deconnecter() {
    await auth.signOut();
    setProfil(null);
    setMessage("");
  }

  if (isPending || (session && !profil)) {
    return <main className="p-8">{message || "Chargement…"}</main>;
  }

  if (!session) {
    return (
      <main className="max-w-md mx-auto px-4 py-8">
        <form onSubmit={connecter} className="pn grid gap-3">
          <h1 className="f text-2xl font-bold">{inscription ? "Créer un compte" : "Connexion"}</h1>
          {inscription && <input name="name" placeholder="Pseudo" required />}
          <input name="email" type="email" placeholder="E-mail" required />
          <input name="password" type="password" placeholder="Mot de passe (8 caractères min.)" minLength="8" required />
          <button type="submit" className="bt m">{inscription ? "S’inscrire" : "Se connecter"}</button>
          <button type="button" className="text-sm underline" onClick={() => { setInscription(!inscription); setMessage(""); }}>
            {inscription ? "J’ai déjà un compte" : "Créer un compte"}
          </button>
        </form>
        <p role="status" className="mt-3 text-sm text-center">{message}</p>
      </main>
    );
  }

  const niveau = Math.floor(profil.xp / 100) + 1;
  const reste = profil.xp % 100;
  const vues = profil.history.filter((h) => h.k === "Vu").length;
  const lues = profil.history.filter((h) => h.k === "Lu").length;

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 grid gap-6">
      <div>
        <div className="h-24 rounded-2xl mb-4" style={{ background: `linear-gradient(90deg, ${profil.avatarColor}, #000)` }} />
        <h1 className="f text-3xl font-bold">{session.user.name}</h1>
        {profil.title && <p className="text-sm">{profil.title}</p>}
        <p className="text-zinc-400">Niveau {niveau} · {profil.packs} pack(s) disponible(s)</p>
      </div>

      <div className="max-w-xl">
        <div className="bar mb-1"><i style={{ width: `${reste}%` }} /></div>
        <p className="text-sm text-zinc-400">{reste} / 100 XP vers le niveau {niveau + 1}.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link className="bt m" href="/game">Aller aux jeux</Link>
        <Link className="bt" href="/parametres">Paramètres</Link>
        <Link className="bt" href="/commandes">Mes commandes</Link>
        <Link className="bt" href="/parrainage">Parrainage</Link>
        <button type="button" className="bt" onClick={deconnecter}>Se déconnecter</button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-zinc-400">Couleur de profil</span>
        {COULEURS.map((c) => (
          <button key={c} type="button" aria-label={`Choisir la couleur ${c}`} aria-pressed={profil.avatarColor === c}
            className={`w-7 h-7 rounded-full border-2 ${profil.avatarColor === c ? "border-white" : "border-white/20"}`}
            style={{ background: c }} onClick={() => modifier({ avatarColor: c })} />
        ))}
      </div>

      {profil.titles.length > 0 && (
        <label className="text-sm text-zinc-400 max-w-xs">
          Mon titre
          <select value={profil.title} onChange={(e) => modifier({ title: e.target.value })}>
            <option value="">Aucun</option>
            {profil.titles.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <section className="pn md:col-span-2">
          <h2 className="f font-bold mb-2">NeoOpix Wrapped {new Date().getFullYear()}</h2>
          <p>{vues} œuvres vues · {lues} lectures · {profil.cards.length} cartes · niveau {niveau}</p>
        </section>
        <Liste titre={`Ma collection (${profil.cards.length})`} items={profil.cards} vide="Ouvrez un pack pour commencer." />
        <Liste titre="Ma liste" items={profil.watchlist} vide="Ajoutez des œuvres depuis leur page." />
        <Liste titre="Historique" items={profil.history.slice(0, 10).map((h) => `${h.k} · ${h.t}`)} vide="Rien pour l’instant." />
      </div>
      <p role="status" className="text-sm text-center">{message}</p>
    </main>
  );
}