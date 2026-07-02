import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeEditorCtx(overrides: Partial<TrpcContext["user"]> = {}): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "editor-open-id",
      email: "editor@example.com",
      name: "Test Editor",
      loginMethod: "manus",
      role: "editor",
      bio: null,
      profileImage: null,
      rotationOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
      ...overrides,
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

function makePublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

// ─── Auth tests ───────────────────────────────────────────────────────────────

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const cleared: string[] = [];
    const ctx: TrpcContext = {
      user: makeEditorCtx().user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {
        clearCookie: (name: string) => cleared.push(name),
      } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(cleared).toHaveLength(1);
  });
});

// ─── Users tests ──────────────────────────────────────────────────────────────

describe("users.list", () => {
  it("returns an array (public access)", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.users.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── Books tests ──────────────────────────────────────────────────────────────

describe("books.list", () => {
  it("returns an array (public access)", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.books.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── Posts tests ──────────────────────────────────────────────────────────────

describe("posts.listPublished", () => {
  it("returns an array (public access)", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.posts.listPublished(undefined);
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("posts.listAll", () => {
  it("throws UNAUTHORIZED for unauthenticated users", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(caller.posts.listAll()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("returns an array for editor users", async () => {
    const caller = appRouter.createCaller(makeEditorCtx());
    const result = await caller.posts.listAll();
    expect(Array.isArray(result)).toBe(true);
  });
});

// ─── Reading cycles tests ─────────────────────────────────────────────────────

describe("cycles.next", () => {
  it("returns null or a cycle object (public access)", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.cycles.next();
    expect(result === null || typeof result === "object").toBe(true);
  });
});
