"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createAuthClient } from "better-auth/react";

const auth = createAuthClient();
const COULEURS = ["#2b3fd6", "#d24fe6", "#2fb7a8", "#f5e642", "#e0792f"];

export default function Parametres() {
  const { data: session, isPending } = auth.useSession();
  const [profil, setProfil] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarColor, setAvatarColor] = useState("#2b3fd6");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setProfil(data);
        setName(data.name ?? session.user.name ?? "");
        setBio(data.bio ?? "");
        setAvatarColor(data.avatarColor ?? "#2b3fd6");
        setTitle(data.title ?? "");
      })
      .catch(() => setMessage("Impossible de charger les paramètres."));
  }, [userId, session?.user.name]);

  async function enregistrer(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const r = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, avatarColor, title }),
      });
      if (!r.ok) throw new Error();
      const maj = await r.json();
      setProfil(maj);
      await auth.getSession({ query: { disableCookieCache: true } });
      setMessage("Paramètres enregistrés.");
    } catch {
      setMessage("L’enregistrement a échoué.");
    } finally {
      setSaving(false);
    }
  }

  if (isPending || (session && !profil)) {
    return <main className="p-8">{message || "Chargement…"}</main>;
  }

  if (!session) {
    return (
      <main className="max-w-md mx-auto px-4 py-8">
        <p className="mb-4">Connectez-vous pour accéder aux paramètres.</p>
        <Link className="bt m" href="/profil">Aller à la connexion</Link>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-8 py-6 grid gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="f text-3xl font-bold">Paramètres</h1>
        <Link className="bt" href="/profil">Retour au profil</Link>
      </div>

      <form onSubmit={enregistrer} className="pn grid gap-5">
        <div className="h-20 rounded-xl" style={{ background: `linear-gradient(90deg, ${avatarColor}, #000)` }} />

        <label className="grid gap-1 text-sm">
          <span className="text-zinc-400">Pseudo</span>
          <input value={name} maxLength={40} minLength={2} required onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="text-zinc-400">Bio</span>
          <textarea rows={3} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-zinc-400 mr-1">Couleur d’avatar</span>
          {COULEURS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Choisir la couleur ${c}`}
              aria-pressed={avatarColor === c}
              className={`w-7 h-7 rounded-full border-2 ${avatarColor === c ? "border-white" : "border-white/20"}`}
              style={{ background: c }}
              onClick={() => setAvatarColor(c)}
            />
          ))}
        </div>

        <label className="grid gap-1 text-sm max-w-xs">
          <span className="text-zinc-400">Titre</span>
          <select value={title} onChange={(e) => setTitle(e.target.value)}>
            <option value="">Aucun</option>
            {(profil.titles || []).map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>

        <div className="flex items-center gap-3">
          <button type="submit" className="bt m" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          <span role="status" className="text-sm text-zinc-300">{message}</span>
        </div>
      </form>
    </main>
  );
}