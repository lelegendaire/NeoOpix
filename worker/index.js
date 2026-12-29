import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq,and } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import * as schema from "../db/schema.js";

const COULEURS = ["#2b3fd6", "#d24fe6", "#2fb7a8", "#f5e642", "#e0792f"];

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const db = drizzle(neon(env.DATABASE_URL), { schema });
    const auth = betterAuth({
      database: drizzleAdapter(db, { provider: "pg", schema }),
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.BETTER_AUTH_URL,
      emailAndPassword: { enabled: true },
    });

    if (pathname.startsWith("/api/auth/")) return auth.handler(request);

    if (pathname === "/api/profile") {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) return Response.json({ erreur: "Non connecté" }, { status: 401 });
      const id = session.user.id;

      // Crée la ligne du profil à la première visite
      await db.insert(schema.profile).values({ userId: id }).onConflictDoNothing();
      const filtre = eq(schema.profile.userId, id);
      const [ligne] = await db.select().from(schema.profile).where(filtre);

      if (request.method === "GET") return Response.json(ligne);

      if (request.method === "PUT") {
        if (request.headers.get("origin") !== new URL(request.url).origin) {
          return new Response("Interdit", { status: 403 });
        }
        const corps = await request.json().catch(() => ({}));

        if (typeof corps?.name === "string") {
          const name = corps.name.trim().slice(0, 40);
          if (name.length >= 2) {
            await db.update(schema.user).set({ name, updatedAt: new Date() }).where(eq(schema.user.id, id));
          }
        }

        const modifs = {};
        if (typeof corps?.bio === "string") modifs.bio = corps.bio.slice(0, 500);
        if (COULEURS.includes(corps?.avatarColor)) modifs.avatarColor = corps.avatarColor;
        if (corps?.title === "" || ligne.titles.includes(corps?.title)) modifs.title = corps.title;

        const [maj] = Object.keys(modifs).length
          ? await db.update(schema.profile).set(modifs).where(filtre).returning()
          : [ligne];

        const [utilisateur] = await db
          .select({ name: schema.user.name, email: schema.user.email })
          .from(schema.user)
          .where(eq(schema.user.id, id));

        return Response.json({ ...maj, name: utilisateur?.name ?? "", email: utilisateur?.email ?? "" });
      }
    }
    if (pathname === "/api/profile/watchlist" && request.method === "POST") {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) return Response.json({ erreur: "Non connecté" }, { status: 401 });
      if (request.headers.get("origin") !== new URL(request.url).origin) {
        return new Response("Interdit", { status: 403 });
      }
      const { titre } = await request.json().catch(() => ({}));
      if (typeof titre !== "string" || !titre.trim()) {
        return Response.json({ erreur: "Titre invalide" }, { status: 400 });
      }

      const id = session.user.id;
      await db.insert(schema.profile).values({ userId: id }).onConflictDoNothing();
      const filtre = eq(schema.profile.userId, id);
      const [ligne] = await db.select().from(schema.profile).where(filtre);

      const clean = titre.trim().slice(0, 120);
      const existe = ligne.watchlist.includes(clean);
      const watchlist = existe
        ? ligne.watchlist.filter((x) => x !== clean)
        : [clean, ...ligne.watchlist].slice(0, 100);

      const [maj] = await db.update(schema.profile).set({ watchlist }).where(filtre).returning();
      return Response.json(maj);
    }

    if (pathname === "/api/profile/history" && request.method === "POST") {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) return Response.json({ erreur: "Non connecté" }, { status: 401 });
      if (request.headers.get("origin") !== new URL(request.url).origin) {
        return new Response("Interdit", { status: 403 });
      }
      const { titre, kind } = await request.json().catch(() => ({}));
      const k = kind === "Lu" ? "Lu" : "Vu";
      if (typeof titre !== "string" || !titre.trim()) {
        return Response.json({ erreur: "Titre invalide" }, { status: 400 });
      }

      const id = session.user.id;
      await db.insert(schema.profile).values({ userId: id }).onConflictDoNothing();
      const filtre = eq(schema.profile.userId, id);
      const [ligne] = await db.select().from(schema.profile).where(filtre);

      const clean = titre.trim().slice(0, 120);
      const deja = ligne.history.some((h) => h.t === clean && h.k === k);
      const history = [{ k, t: clean, d: new Date().toISOString() }, ...ligne.history.filter((h) => !(h.t === clean && h.k === k))].slice(0, 200);
      const xp = deja ? ligne.xp : ligne.xp + 10;

      const [maj] = await db.update(schema.profile).set({ history, xp }).where(filtre).returning();
      return Response.json(maj);
    }

    return new Response("Introuvable", { status: 404 });
  },
};