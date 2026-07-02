# Book Club Blog — TODO

## Phase 1: Foundation
- [x] Design tokens, global CSS variables (cream/navy/burgundy palette)
- [x] Google Fonts (Playfair Display + Inter)
- [x] Database schema: users (extended with bio/profileImage/rotationOrder), books, blog_posts, reading_cycles, invites
- [x] Run DB migration (TiDB-compatible SQL)

## Phase 2: Backend / tRPC
- [x] DB helpers: posts, books, users, invites, reading cycles
- [x] tRPC router: auth (me, logout)
- [x] tRPC router: posts (list public, get by slug, list all for editor, create, update, delete, publish/unpublish)
- [x] tRPC router: books (list, create, update)
- [x] tRPC router: invites (create invite, verify token, accept)
- [x] tRPC router: users (list, updateProfile)
- [x] tRPC router: cycles (list, next, create, update)
- [x] Reading time auto-calculation utility (calcReadingTime)
- [x] editorProcedure and adminProcedure middleware

## Phase 3: Public Pages
- [x] Shared Navbar component (public, responsive)
- [x] Shared Footer component
- [x] PostCard component
- [x] Home page: hero, featured post, club intro, next reading section
- [x] Blog listing page with search and tag filter
- [x] Blog post detail page: cover, title, author, date, reading time, tags, content
- [x] About page: club story, how it works, members section

## Phase 4: Editor Dashboard
- [x] EditorLayout sidebar with navigation
- [x] ProtectedRoute component for auth gating
- [x] Editor Dashboard home: stats (published/drafts/books/members), quick actions
- [x] Post list page: all posts (drafts + published), filter tabs, status badges
- [x] Post create/edit page: markdown editor, cover image URL, tags, book link, metadata
- [x] Publish / unpublish / delete controls
- [x] Book management page (EditorBooks)
- [x] Members management page (EditorMembers) — edit own profile

## Phase 5: Auth & Security
- [x] Login page (Manus OAuth, NO public registration)
- [x] OAuth callback: closed-registration enforcement (only pre-approved users can log in)
- [x] Error state for non-invited users (/login?error=not_invited)
- [x] Role default changed to 'user' — new OAuth users are blocked until manually promoted
- [x] App.tsx routing for all pages with protected editor routes

## Phase 6: Polish & Tests
- [x] Responsive design (mobile, tablet, desktop)
- [x] Reading time display on cards and detail pages
- [x] Empty states, loading skeletons
- [x] Vitest: 8 tests covering auth, posts, books, users, cycles (all passing)
- [x] TypeScript check passing (no errors)
- [x] Final checkpoint
