import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";
import { ENV } from "./env";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      // ── Closed-registration check ────────────────────────────────────────
      // Only allow login if the user already exists in the DB (was pre-approved
      // by an admin) OR if they are the platform owner.
      const existingUser = await db.getUserByOpenId(userInfo.openId);
      const isOwner = userInfo.openId === ENV.ownerOpenId;

      if (!existingUser && !isOwner) {
        // Redirect to a friendly "access denied" page
        res.redirect(302, "/login?error=not_invited");
        return;
      }

      // Upsert — updates lastSignedIn and name/email if changed.
      // For the owner, ensure admin role is set.
      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
        // Preserve existing role — do NOT override it here.
        // Role is managed by admins directly in the DB.
      });

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      // Redirect to editor panel if the user has editor/admin role
      const user = await db.getUserByOpenId(userInfo.openId);
      if (user && (user.role === "editor" || user.role === "admin")) {
        res.redirect(302, "/editor");
      } else {
        res.redirect(302, "/");
      }
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}
