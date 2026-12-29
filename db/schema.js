import { pgTable, text, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";

const date = (nom) => timestamp(nom, { withTimezone: true });
const dates = () => ({
  createdAt: date("created_at").notNull().defaultNow(),
  updatedAt: date("updated_at").notNull().defaultNow(),
});

// Tables demandées par Better Auth
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  ...dates(),
});

const userId = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: userId(),
  token: text("token").notNull().unique(),
  expiresAt: date("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  ...dates(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: userId(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: date("access_token_expires_at"),
  refreshTokenExpiresAt: date("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  ...dates(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: date("expires_at").notNull(),
  ...dates(),
});

// Ta table à toi
export const profile = pgTable("profile", {
  userId: userId().primaryKey(),
  bio: text("bio").notNull().default(""),
  avatarColor: text("avatar_color").notNull().default("#2b3fd6"),
  title: text("title").notNull().default(""),
  xp: integer("xp").notNull().default(0),
  packs: integer("packs").notNull().default(0),
  titles: jsonb("titles").notNull().default([]),
  cards: jsonb("cards").notNull().default([]),
  watchlist: jsonb("watchlist").notNull().default([]),
  history: jsonb("history").notNull().default([]),
});