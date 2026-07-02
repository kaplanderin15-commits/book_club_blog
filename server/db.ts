import { and, desc, eq, ne } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  BlogPost,
  Book,
  InsertBlogPost,
  InsertBook,
  InsertInvite,
  InsertReadingCycle,
  InsertUser,
  Invite,
  ReadingCycle,
  User,
  blogPosts,
  books,
  invites,
  readingCycles,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Utility ──────────────────────────────────────────────────────────────────

/** Estimate reading time in minutes (avg 200 wpm) */
export function calcReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Parse JSON array stored in text column */
export function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Serialize array to JSON string */
export function toJsonString(arr: string[] | undefined): string {
  return JSON.stringify(arr ?? []);
}

/** Generate URL-friendly slug */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function getUserById(id: number): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function getAllEditors(): Promise<User[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(users)
    .where(ne(users.role, "user"))
    .orderBy(users.rotationOrder);
}

export async function updateUserProfile(
  id: number,
  data: { name?: string; bio?: string; profileImage?: string }
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set(data).where(eq(users.id, id));
}

// ─── Books ────────────────────────────────────────────────────────────────────

export async function getAllBooks(): Promise<Book[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(books).orderBy(desc(books.createdAt));
}

export async function getBookById(id: number): Promise<Book | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(books).where(eq(books.id, id)).limit(1);
  return result[0];
}

export async function getCurrentBook(): Promise<Book | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(books)
    .where(eq(books.currentReadingStatus, "reading"))
    .limit(1);
  return result[0];
}

export async function createBook(data: InsertBook): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(books).values(data);
  return (result[0] as { insertId: number }).insertId;
}

export async function updateBook(id: number, data: Partial<InsertBook>): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(books).set(data).where(eq(books.id, id));
}

// ─── Blog Posts ───────────────────────────────────────────────────────────────

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.status, "published"))
    .orderBy(desc(blogPosts.publishDate));
}

export async function getAllPosts(): Promise<BlogPost[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")))
    .limit(1);
  return result[0];
}

export async function getPostBySlugAnyStatus(slug: string): Promise<BlogPost | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.slug, slug))
    .limit(1);
  return result[0];
}

export async function getPostById(id: number): Promise<BlogPost | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  return result[0];
}

export async function createPost(data: Omit<InsertBlogPost, "id">): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(blogPosts).values(data);
  return (result[0] as { insertId: number }).insertId;
}

export async function updatePost(id: number, data: Partial<InsertBlogPost>): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(blogPosts).set({ ...data, updatedAt: new Date() }).where(eq(blogPosts.id, id));
}

export async function deletePost(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

// ─── Reading Cycles ───────────────────────────────────────────────────────────

export async function getAllCycles(): Promise<ReadingCycle[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(readingCycles).orderBy(readingCycles.cycleOrder);
}

export async function getNextCycle(): Promise<ReadingCycle | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(readingCycles)
    .where(eq(readingCycles.status, "pending"))
    .orderBy(readingCycles.cycleOrder)
    .limit(1);
  return result[0];
}

export async function createCycle(data: InsertReadingCycle): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(readingCycles).values(data);
  return (result[0] as { insertId: number }).insertId;
}

export async function updateCycle(id: number, data: Partial<InsertReadingCycle>): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(readingCycles).set(data).where(eq(readingCycles.id, id));
}

// ─── Invites ──────────────────────────────────────────────────────────────────

export async function createInvite(data: InsertInvite): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(invites).values(data);
  return (result[0] as { insertId: number }).insertId;
}

export async function getInviteByToken(token: string): Promise<Invite | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(invites)
    .where(and(eq(invites.token, token), eq(invites.used, false)))
    .limit(1);
  return result[0];
}

export async function markInviteUsed(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(invites).set({ used: true }).where(eq(invites.id, id));
}

export async function getAllInvites(): Promise<Invite[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(invites).orderBy(desc(invites.createdAt));
}
