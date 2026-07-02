import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  calcReadingTime,
  createBook,
  createCycle,
  createInvite,
  createPost,
  deletePost,
  getAllBooks,
  getAllCycles,
  getAllEditors,
  getAllInvites,
  getAllPosts,
  getBookById,
  getCurrentBook,
  getInviteByToken,
  getNextCycle,
  getPostById,
  getPostBySlug,
  getPostBySlugAnyStatus,
  getPublishedPosts,
  getUserById,
  markInviteUsed,
  parseJsonArray,
  slugify,
  toJsonString,
  updateBook,
  updateCycle,
  updatePost,
  updateUserProfile,
  upsertUser,
} from "./db";

// ─── Middleware ───────────────────────────────────────────────────────────────

const editorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "editor" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Editor access required" });
  }
  return next({ ctx });
});

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function serializePost(post: Awaited<ReturnType<typeof getPostById>>) {
  if (!post) return null;
  return {
    ...post,
    tags: parseJsonArray(post.tagsJson),
    quotes: parseJsonArray(post.quotesJson),
    discussionQuestions: parseJsonArray(post.discussionQuestionsJson),
    keyTakeaways: parseJsonArray(post.keyTakeawaysJson),
    meetingDate: post.meetingDate?.getTime() ?? null,
    publishDate: post.publishDate?.getTime() ?? null,
    createdAt: post.createdAt.getTime(),
    updatedAt: post.updatedAt.getTime(),
  };
}

// ─── App Router ───────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,

  // ── Auth ──────────────────────────────────────────────────────────────────
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── Users ─────────────────────────────────────────────────────────────────
  users: router({
    list: publicProcedure.query(async () => {
      const editors = await getAllEditors();
      return editors.map((u) => ({
        id: u.id,
        name: u.name,
        bio: u.bio,
        profileImage: u.profileImage,
        role: u.role,
        rotationOrder: u.rotationOrder,
      }));
    }),

    updateProfile: editorProcedure
      .input(
        z.object({
          name: z.string().min(1).max(128).optional(),
          bio: z.string().max(512).optional(),
          profileImage: z.string().url().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // ── Books ─────────────────────────────────────────────────────────────────
  books: router({
    list: publicProcedure.query(async () => {
      const allBooks = await getAllBooks();
      return allBooks.map((b) => ({
        ...b,
        createdAt: b.createdAt.getTime(),
        updatedAt: b.updatedAt.getTime(),
      }));
    }),

    current: publicProcedure.query(async () => {
      const book = await getCurrentBook();
      if (!book) return null;
      return {
        ...book,
        createdAt: book.createdAt.getTime(),
        updatedAt: book.updatedAt.getTime(),
      };
    }),

    create: editorProcedure
      .input(
        z.object({
          title: z.string().min(1).max(512),
          author: z.string().min(1).max(256),
          coverImage: z.string().optional(),
          description: z.string().optional(),
          totalPages: z.number().int().positive().optional(),
          currentReadingStatus: z.enum(["upcoming", "reading", "completed"]).default("upcoming"),
        })
      )
      .mutation(async ({ input }) => {
        const id = await createBook(input);
        return { id };
      }),

    update: editorProcedure
      .input(
        z.object({
          id: z.number().int(),
          title: z.string().min(1).max(512).optional(),
          author: z.string().min(1).max(256).optional(),
          coverImage: z.string().optional(),
          description: z.string().optional(),
          totalPages: z.number().int().positive().optional(),
          currentReadingStatus: z.enum(["upcoming", "reading", "completed"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateBook(id, data);
        return { success: true };
      }),
  }),

  // ── Posts ─────────────────────────────────────────────────────────────────
  posts: router({
    listPublished: publicProcedure
      .input(
        z.object({
          tag: z.string().optional(),
          authorId: z.number().int().optional(),
          bookId: z.number().int().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        const posts = await getPublishedPosts();
        let filtered = posts;
        if (input?.authorId) filtered = filtered.filter((p) => p.authorId === input.authorId);
        if (input?.bookId) filtered = filtered.filter((p) => p.bookId === input.bookId);
        if (input?.tag) {
          filtered = filtered.filter((p) => {
            const tags = parseJsonArray(p.tagsJson);
            return tags.includes(input.tag!);
          });
        }
        return filtered.map(serializePost);
      }),

    listAll: editorProcedure.query(async () => {
      const posts = await getAllPosts();
      return posts.map(serializePost);
    }),

    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await getPostBySlug(input.slug);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        return serializePost(post);
      }),

    bySlugEditor: editorProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await getPostBySlugAnyStatus(input.slug);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        return serializePost(post);
      }),

    byId: editorProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        const post = await getPostById(input.id);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        return serializePost(post);
      }),

    create: editorProcedure
      .input(
        z.object({
          title: z.string().min(1).max(512),
          subtitle: z.string().optional(),
          content: z.string(),
          excerpt: z.string().optional(),
          coverImage: z.string().optional(),
          bookId: z.number().int().optional(),
          meetingDate: z.number().optional(),
          readingRange: z.string().optional(),
          category: z.string().optional(),
          tags: z.array(z.string()).optional(),
          quotes: z.array(z.string()).optional(),
          discussionQuestions: z.array(z.string()).optional(),
          keyTakeaways: z.array(z.string()).optional(),
          metaDescription: z.string().optional(),
          status: z.enum(["draft", "published"]).default("draft"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const baseSlug = slugify(input.title);
        let slug = baseSlug;
        // Ensure unique slug
        let existing = await getPostBySlugAnyStatus(slug);
        let i = 1;
        while (existing) {
          slug = `${baseSlug}-${i++}`;
          existing = await getPostBySlugAnyStatus(slug);
        }

        const readingTime = calcReadingTime(input.content);
        const id = await createPost({
          title: input.title,
          subtitle: input.subtitle ?? null,
          slug,
          authorId: ctx.user.id,
          bookId: input.bookId ?? null,
          meetingDate: input.meetingDate ? new Date(input.meetingDate) : null,
          publishDate: input.status === "published" ? new Date() : null,
          readingRange: input.readingRange ?? null,
          category: input.category ?? null,
          tagsJson: toJsonString(input.tags),
          excerpt: input.excerpt ?? null,
          content: input.content,
          coverImage: input.coverImage ?? null,
          quotesJson: toJsonString(input.quotes),
          discussionQuestionsJson: toJsonString(input.discussionQuestions),
          keyTakeawaysJson: toJsonString(input.keyTakeaways),
          readingTimeMinutes: readingTime,
          status: input.status,
          metaDescription: input.metaDescription ?? null,
        });
        return { id, slug };
      }),

    update: editorProcedure
      .input(
        z.object({
          id: z.number().int(),
          title: z.string().min(1).max(512).optional(),
          subtitle: z.string().optional(),
          content: z.string().optional(),
          excerpt: z.string().optional(),
          coverImage: z.string().optional().nullable(),
          bookId: z.number().int().optional().nullable(),
          meetingDate: z.number().optional().nullable(),
          readingRange: z.string().optional(),
          category: z.string().optional(),
          tags: z.array(z.string()).optional(),
          quotes: z.array(z.string()).optional(),
          discussionQuestions: z.array(z.string()).optional(),
          keyTakeaways: z.array(z.string()).optional(),
          metaDescription: z.string().optional(),
          status: z.enum(["draft", "published"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        const existing = await getPostById(id);
        if (!existing) throw new TRPCError({ code: "NOT_FOUND" });

        const updateData: Record<string, unknown> = {};
        if (data.title !== undefined) updateData.title = data.title;
        if (data.subtitle !== undefined) updateData.subtitle = data.subtitle;
        if (data.content !== undefined) {
          updateData.content = data.content;
          updateData.readingTimeMinutes = calcReadingTime(data.content);
        }
        if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
        if ("coverImage" in data) updateData.coverImage = data.coverImage;
        if ("bookId" in data) updateData.bookId = data.bookId;
        if ("meetingDate" in data)
          updateData.meetingDate = data.meetingDate ? new Date(data.meetingDate) : null;
        if (data.readingRange !== undefined) updateData.readingRange = data.readingRange;
        if (data.category !== undefined) updateData.category = data.category;
        if (data.tags !== undefined) updateData.tagsJson = toJsonString(data.tags);
        if (data.quotes !== undefined) updateData.quotesJson = toJsonString(data.quotes);
        if (data.discussionQuestions !== undefined)
          updateData.discussionQuestionsJson = toJsonString(data.discussionQuestions);
        if (data.keyTakeaways !== undefined)
          updateData.keyTakeawaysJson = toJsonString(data.keyTakeaways);
        if (data.metaDescription !== undefined) updateData.metaDescription = data.metaDescription;
        if (data.status !== undefined) {
          updateData.status = data.status;
          if (data.status === "published" && existing.status !== "published") {
            updateData.publishDate = new Date();
          }
        }

        await updatePost(id, updateData as Parameters<typeof updatePost>[1]);
        return { success: true };
      }),

    delete: editorProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        await deletePost(input.id);
        return { success: true };
      }),

    publish: editorProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        await updatePost(input.id, { status: "published", publishDate: new Date() });
        return { success: true };
      }),

    unpublish: editorProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        await updatePost(input.id, { status: "draft" });
        return { success: true };
      }),
  }),

  // ── Reading Cycles ────────────────────────────────────────────────────────
  cycles: router({
    list: editorProcedure.query(async () => {
      const cycles = await getAllCycles();
      return cycles.map((c) => ({
        ...c,
        meetingDate: c.meetingDate?.getTime() ?? null,
        plannedPublishDate: c.plannedPublishDate?.getTime() ?? null,
        createdAt: c.createdAt.getTime(),
        updatedAt: c.updatedAt.getTime(),
      }));
    }),

    next: publicProcedure.query(async () => {
      const cycle = await getNextCycle();
      if (!cycle) return null;
      return {
        ...cycle,
        meetingDate: cycle.meetingDate?.getTime() ?? null,
        plannedPublishDate: cycle.plannedPublishDate?.getTime() ?? null,
        createdAt: cycle.createdAt.getTime(),
        updatedAt: cycle.updatedAt.getTime(),
      };
    }),

    create: editorProcedure
      .input(
        z.object({
          bookId: z.number().int().optional(),
          meetingDate: z.number().optional(),
          assignedAuthorId: z.number().int().optional(),
          readingRange: z.string().optional(),
          plannedPublishDate: z.number().optional(),
          cycleOrder: z.number().int().default(0),
        })
      )
      .mutation(async ({ input }) => {
        const id = await createCycle({
          bookId: input.bookId ?? null,
          meetingDate: input.meetingDate ? new Date(input.meetingDate) : null,
          assignedAuthorId: input.assignedAuthorId ?? null,
          readingRange: input.readingRange ?? null,
          plannedPublishDate: input.plannedPublishDate
            ? new Date(input.plannedPublishDate)
            : null,
          cycleOrder: input.cycleOrder,
        });
        return { id };
      }),

    update: editorProcedure
      .input(
        z.object({
          id: z.number().int(),
          status: z.enum(["pending", "draft", "published"]).optional(),
          assignedAuthorId: z.number().int().optional().nullable(),
          meetingDate: z.number().optional().nullable(),
          plannedPublishDate: z.number().optional().nullable(),
          readingRange: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        const updateData: Record<string, unknown> = {};
        if (data.status !== undefined) updateData.status = data.status;
        if ("assignedAuthorId" in data) updateData.assignedAuthorId = data.assignedAuthorId;
        if ("meetingDate" in data)
          updateData.meetingDate = data.meetingDate ? new Date(data.meetingDate) : null;
        if ("plannedPublishDate" in data)
          updateData.plannedPublishDate = data.plannedPublishDate
            ? new Date(data.plannedPublishDate)
            : null;
        if (data.readingRange !== undefined) updateData.readingRange = data.readingRange;
        await updateCycle(id, updateData as Parameters<typeof updateCycle>[1]);
        return { success: true };
      }),
  }),

  // ── Invites ───────────────────────────────────────────────────────────────
  invites: router({
    list: adminProcedure.query(async () => {
      const all = await getAllInvites();
      return all.map((inv) => ({
        ...inv,
        expiresAt: inv.expiresAt.getTime(),
        createdAt: inv.createdAt.getTime(),
      }));
    }),

    create: adminProcedure
      .input(
        z.object({
          email: z.string().email(),
          role: z.enum(["editor", "admin"]).default("editor"),
        })
      )
      .mutation(async ({ input }) => {
        const token = nanoid(48);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        const id = await createInvite({
          email: input.email,
          token,
          role: input.role,
          expiresAt,
        });
        return { id, token };
      }),

    verify: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const invite = await getInviteByToken(input.token);
        if (!invite) return { valid: false, email: null, role: null };
        if (invite.expiresAt < new Date()) return { valid: false, email: null, role: null };
        return { valid: true, email: invite.email, role: invite.role };
      }),

    accept: publicProcedure
      .input(
        z.object({
          token: z.string(),
          name: z.string().min(1).max(128),
        })
      )
      .mutation(async ({ input }) => {
        const invite = await getInviteByToken(input.token);
        if (!invite) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired invite" });
        if (invite.expiresAt < new Date())
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invite has expired" });

        // Create a placeholder openId based on email — real auth via Manus OAuth
        const openId = `invite_${nanoid(16)}`;
        await upsertUser({
          openId,
          email: invite.email,
          name: input.name,
          role: invite.role,
          loginMethod: "invite",
        });
        await markInviteUsed(invite.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
