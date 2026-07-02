import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "editor"]).default("user").notNull(),
  bio: text("bio"),
  profileImage: text("profileImage"),
  rotationOrder: int("rotationOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Books ────────────────────────────────────────────────────────────────────
export const books = mysqlTable("books", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  author: varchar("author", { length: 256 }).notNull(),
  coverImage: text("coverImage"),
  description: text("description"),
  totalPages: int("totalPages"),
  currentReadingStatus: mysqlEnum("currentReadingStatus", [
    "upcoming",
    "reading",
    "completed",
  ])
    .default("upcoming")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;

// ─── Blog Posts ───────────────────────────────────────────────────────────────
// tags, quotes, discussionQuestions, keyTakeaways stored as JSON strings in text columns
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 512 }).notNull(),
  subtitle: text("subtitle"),
  slug: varchar("slug", { length: 512 }).notNull().unique(),
  authorId: int("authorId").notNull(),
  bookId: int("bookId"),
  meetingDate: timestamp("meetingDate"),
  publishDate: timestamp("publishDate"),
  readingRange: varchar("readingRange", { length: 256 }),
  category: varchar("category", { length: 128 }),
  tagsJson: text("tagsJson"),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  coverImage: text("coverImage"),
  quotesJson: text("quotesJson"),
  discussionQuestionsJson: text("discussionQuestionsJson"),
  keyTakeawaysJson: text("keyTakeawaysJson"),
  readingTimeMinutes: int("readingTimeMinutes").default(0),
  status: mysqlEnum("status", ["draft", "published"]).default("draft").notNull(),
  metaDescription: text("metaDescription"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// ─── Reading Cycles ───────────────────────────────────────────────────────────
export const readingCycles = mysqlTable("reading_cycles", {
  id: int("id").autoincrement().primaryKey(),
  bookId: int("bookId"),
  meetingDate: timestamp("meetingDate"),
  assignedAuthorId: int("assignedAuthorId"),
  readingRange: varchar("readingRange", { length: 256 }),
  plannedPublishDate: timestamp("plannedPublishDate"),
  status: mysqlEnum("status", ["pending", "draft", "published"]).default("pending").notNull(),
  cycleOrder: int("cycleOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReadingCycle = typeof readingCycles.$inferSelect;
export type InsertReadingCycle = typeof readingCycles.$inferInsert;

// ─── Invites ──────────────────────────────────────────────────────────────────
export const invites = mysqlTable("invites", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  role: mysqlEnum("role", ["editor", "admin"]).default("editor").notNull(),
  used: boolean("used").default(false).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Invite = typeof invites.$inferSelect;
export type InsertInvite = typeof invites.$inferInsert;
