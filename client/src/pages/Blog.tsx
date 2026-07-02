import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import { trpc } from "@/lib/trpc";
import { BookOpen, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

export default function Blog() {
  const { data: posts, isLoading } = trpc.posts.listPublished.useQuery(undefined);
  const { data: editors } = trpc.users.list.useQuery();
  const { data: books } = trpc.books.list.useQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAuthorId, setSelectedAuthorId] = useState<number | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Collect all unique tags
  const allTags = useMemo(() => {
    if (!posts) return [];
    const tagSet = new Set<string>();
    posts.forEach((p) => p?.tags?.forEach((t: string) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [posts]);

  // Filter posts
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    return posts.filter((post) => {
      if (!post) return false;
      if (selectedAuthorId && post.authorId !== selectedAuthorId) return false;
      if (selectedBookId && post.bookId !== selectedBookId) return false;
      if (selectedTag && !post.tags?.includes(selectedTag)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const inTitle = post.title?.toLowerCase().includes(q);
        const inExcerpt = post.excerpt?.toLowerCase().includes(q);
        const inContent = post.content?.toLowerCase().includes(q);
        if (!inTitle && !inExcerpt && !inContent) return false;
      }
      return true;
    });
  }, [posts, selectedAuthorId, selectedBookId, selectedTag, searchQuery]);

  const hasFilters = selectedAuthorId || selectedBookId || selectedTag || searchQuery;

  const clearFilters = () => {
    setSelectedAuthorId(null);
    setSelectedBookId(null);
    setSelectedTag(null);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-border">
          <div className="container py-14">
            <p className="text-xs font-medium uppercase tracking-widest text-primary mb-3">
              Reading Notes
            </p>
            <h1
              className="font-serif text-4xl md:text-5xl font-semibold text-foreground mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              The Blog
            </h1>
            <p className="text-muted-foreground text-base max-w-lg">
              Reflections, analyses, and discussions from our biweekly reading sessions.
            </p>
          </div>
        </section>

        {/* Filters */}
        <section className="border-b border-border bg-secondary/30 sticky top-16 z-30">
          <div className="container py-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              {/* Search */}
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground"
                />
              </div>

              {/* Author filter */}
              {editors && editors.length > 0 && (
                <select
                  value={selectedAuthorId ?? ""}
                  onChange={(e) =>
                    setSelectedAuthorId(e.target.value ? Number(e.target.value) : null)
                  }
                  className="text-sm bg-background border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary/50 text-muted-foreground"
                >
                  <option value="">All Authors</option>
                  {editors.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              )}

              {/* Book filter */}
              {books && books.length > 0 && (
                <select
                  value={selectedBookId ?? ""}
                  onChange={(e) =>
                    setSelectedBookId(e.target.value ? Number(e.target.value) : null)
                  }
                  className="text-sm bg-background border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary/50 text-muted-foreground"
                >
                  <option value="">All Books</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              )}

              {/* Tag filter */}
              {allTags.length > 0 && (
                <select
                  value={selectedTag ?? ""}
                  onChange={(e) => setSelectedTag(e.target.value || null)}
                  className="text-sm bg-background border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary/50 text-muted-foreground"
                >
                  <option value="">All Tags</option>
                  {allTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              )}

              {/* Clear */}
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Posts grid */}
        <section className="container py-12">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="rounded-xl bg-muted animate-pulse h-72" />
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-24">
              <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg mb-2">No posts found</p>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                {filteredPosts.length} {filteredPosts.length === 1 ? "post" : "posts"}
                {hasFilters && " matching your filters"}
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post) => {
                  if (!post) return null;
                  const author = editors?.find((e) => e.id === post.authorId);
                  const book = books?.find((b) => b.id === post.bookId);
                  return (
                    <PostCard
                      key={post.id}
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
                })}
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
