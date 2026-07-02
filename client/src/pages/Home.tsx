import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import { trpc } from "@/lib/trpc";
import { ArrowRight, BookOpen, Users } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { data: posts, isLoading: postsLoading } = trpc.posts.listPublished.useQuery(undefined);
  const { data: currentBook } = trpc.books.current.useQuery();
  const { data: editors } = trpc.users.list.useQuery();

  const featuredPost = posts?.[0];
  const recentPosts = posts?.slice(1, 4) ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="border-b border-border">
          <div className="container py-20 md:py-28">
            <div className="max-w-2xl animate-fade-up">
              <p className="text-xs font-medium uppercase tracking-widest text-primary mb-5">
                A Private Reading Journal
              </p>
              <h1
                className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-tight mb-6"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Where Books Become{" "}
                <span className="italic text-primary">Conversations</span>
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-xl">
                Four readers. Biweekly meetings. One shared space for thoughts, analyses,
                and the quiet pleasure of reading together.
              </p>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Read Our Posts
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Currently Reading ─────────────────────────────────────────── */}
        {currentBook && (
          <section className="border-b border-border bg-secondary/40">
            <div className="container py-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                    Currently Reading
                  </span>
                </div>
                <div className="sm:ml-2">
                  <span
                    className="font-serif text-lg font-semibold text-foreground"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {currentBook.title}
                  </span>
                  <span className="text-muted-foreground text-sm ml-2">
                    by {currentBook.author}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Featured Post ─────────────────────────────────────────────── */}
        {postsLoading ? (
          <section className="container py-16">
            <div className="h-80 rounded-xl bg-muted animate-pulse" />
          </section>
        ) : featuredPost ? (
          <section className="container py-16 animate-fade-up animate-fade-up-delay-1">
            <div className="flex items-center justify-between mb-8">
              <h2
                className="font-serif text-2xl font-semibold text-foreground"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Latest Post
              </h2>
            </div>
            <FeaturedPostCard post={featuredPost} />
          </section>
        ) : (
          <section className="container py-16">
            <div className="text-center py-20">
              <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No posts yet. Check back soon.</p>
            </div>
          </section>
        )}

        {/* ── Recent Posts ──────────────────────────────────────────────── */}
        {recentPosts.length > 0 && (
          <section className="container pb-16 animate-fade-up animate-fade-up-delay-2">
            <div className="flex items-center justify-between mb-8">
              <h2
                className="font-serif text-2xl font-semibold text-foreground"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                More Reading Notes
              </h2>
              <Link
                href="/blog"
                className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentPosts.map((post) => (
                <PostCardWrapper key={post!.id} post={post!} editors={editors} />
              ))}
            </div>
          </section>
        )}

        {/* ── Club Intro ────────────────────────────────────────────────── */}
        <section className="border-t border-border bg-secondary/30">
          <div className="container py-16 animate-fade-up animate-fade-up-delay-3">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <h2
                className="font-serif text-2xl font-semibold text-foreground mb-4"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                About Our Club
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We are four friends who meet every two weeks to discuss what we've read.
                After each meeting, one of us writes a reflection — capturing the ideas,
                questions, and moments that stayed with us.
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                Learn more about us <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PostData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EditorData = any;

function FeaturedPostCard({ post }: { post: NonNullable<PostData> }) {
  const { data: editors } = trpc.users.list.useQuery();
  const author = editors?.find((e) => e.id === post.authorId);
  const { data: books } = trpc.books.list.useQuery();
  const book = books?.find((b) => b.id === post.bookId);

  return (
    <PostCard
      slug={post.slug}
      title={post.title}
      subtitle={post.subtitle}
      excerpt={post.excerpt}
      coverImage={post.coverImage}
      authorName={author?.name}
      publishDate={post.publishDate}
      readingTimeMinutes={post.readingTimeMinutes}
      tags={post.tags}
      bookTitle={book?.title}
      readingRange={post.readingRange}
      featured
    />
  );
}

function PostCardWrapper({
  post,
  editors,
}: {
  post: NonNullable<PostData>;
  editors?: Array<{ id: number; name: string | null; bio: string | null; profileImage: string | null; role: string; rotationOrder: number | null }>;
}) {
  const author = editors?.find((e) => e.id === post.authorId);
  const { data: books } = trpc.books.list.useQuery();
  const book = books?.find((b) => b.id === post.bookId);

  return (
    <PostCard
      slug={post.slug}
      title={post.title}
      subtitle={post.subtitle}
      excerpt={post.excerpt}
      coverImage={post.coverImage}
      authorName={author?.name}
      publishDate={post.publishDate}
      readingTimeMinutes={post.readingTimeMinutes}
      tags={post.tags}
      bookTitle={book?.title}
      readingRange={post.readingRange}
    />
  );
}
