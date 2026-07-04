import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, User } from "lucide-react";
import { Link, useParams } from "wouter";
import MDPreview from "@uiw/react-markdown-preview";

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading, error } = trpc.posts.bySlug.useQuery({ slug });
  const { data: editors } = trpc.users.list.useQuery();
  const { data: books } = trpc.books.list.useQuery();
  const { data: allPosts } = trpc.posts.listPublished.useQuery(undefined);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container py-16">
          <div className="container-narrow">
            <div className="h-8 bg-muted rounded animate-pulse mb-4 w-3/4" />
            <div className="h-4 bg-muted rounded animate-pulse mb-2 w-1/2" />
            <div className="h-64 bg-muted rounded-xl animate-pulse mt-8" />
            <div className="space-y-3 mt-8">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-4 bg-muted rounded animate-pulse" />
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h1
              className="font-serif text-2xl font-semibold text-foreground mb-2"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Yazı Bulunamadı
            </h1>
            <p className="text-muted-foreground mb-6">
              Bu yazı mevcut değil ya da kaldırılmış.
            </p>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Bloga Dön
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const author = editors?.find((e) => e.id === post.authorId);
  const book = books?.find((b) => b.id === post.bookId);

  const publishedPosts = allPosts ?? [];
  const currentIndex = publishedPosts.findIndex((p) => p?.slug === slug);
  const prevPost = currentIndex > 0 ? publishedPosts[currentIndex - 1] : null;
  const nextPost =
    currentIndex < publishedPosts.length - 1 ? publishedPosts[currentIndex + 1] : null;

  const formattedDate = post.publishDate
    ? new Date(post.publishDate).toLocaleDateString("tr-TR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const meetingDateFormatted = post.meetingDate
    ? new Date(post.meetingDate).toLocaleDateString("tr-TR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Cover image */}
        {post.coverImage && (
          <div className="w-full max-h-[480px] overflow-hidden">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
              style={{ maxHeight: 480 }}
            />
          </div>
        )}

        <article className="container-narrow py-12 md:py-16 animate-fade-up">
          {/* Back link */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Tüm Yazılar
          </Link>

          {/* Book label */}
          {book && (
            <div className="flex items-center gap-2 mb-5">
              <BookOpen className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">{book.title}</span>
              <span className="text-muted-foreground text-sm">— {book.author}</span>
              {post.readingRange && (
                <>
                  <span className="text-muted-foreground text-sm">·</span>
                  <span className="text-muted-foreground text-sm">{post.readingRange}</span>
                </>
              )}
            </div>
          )}

          {/* Title */}
          <h1
            className="font-serif text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground leading-tight mb-4"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {post.title}
          </h1>

          {/* Subtitle */}
          {post.subtitle && (
            <p
              className="font-serif text-xl text-muted-foreground italic mb-6"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {post.subtitle}
            </p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pb-8 border-b border-border mb-10">
            {author && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                  {author.profileImage ? (
                    <img src={author.profileImage} alt={author.name ?? ""} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                </div>
                <span className="font-medium text-foreground">{author.name}</span>
              </div>
            )}
            {formattedDate && (
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
            )}
            {post.readingTimeMinutes && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {post.readingTimeMinutes} dk okuma
              </span>
            )}
            {meetingDateFormatted && (
              <span className="text-xs bg-secondary px-2.5 py-1 rounded-full">
                Buluşma: {meetingDateFormatted}
              </span>
            )}
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {post.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1 rounded-full bg-secondary text-muted-foreground border border-border"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Main content */}
          <div className="prose-reading mb-12">
            <MDPreview
              source={post.content}
              style={{
                background: "transparent",
                color: "inherit",
                fontFamily: "inherit",
                fontSize: "inherit",
                lineHeight: "inherit",
              }}
              wrapperElement={{ "data-color-mode": "light" }}
            />
          </div>

          {/* Quotes */}
          {post.quotes && post.quotes.length > 0 && (
            <div className="mb-10">
              <h3
                className="font-serif text-xl font-semibold text-foreground mb-5"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Dikkat Çekici Alıntılar
              </h3>
              <div className="space-y-4">
                {post.quotes.map((quote: string, i: number) => (
                  <blockquote
                    key={i}
                    className="border-l-4 border-primary pl-5 py-1 font-serif text-lg italic text-muted-foreground"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    &ldquo;{quote}&rdquo;
                  </blockquote>
                ))}
              </div>
            </div>
          )}

          {/* Discussion Questions */}
          {post.discussionQuestions && post.discussionQuestions.length > 0 && (
            <div className="mb-10 p-6 rounded-xl bg-secondary/50 border border-border">
              <h3
                className="font-serif text-xl font-semibold text-foreground mb-4"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Tartışma Soruları
              </h3>
              <ol className="space-y-3">
                {post.discussionQuestions.map((q: string, i: number) => (
                  <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                    <span className="font-semibold text-primary flex-shrink-0">{i + 1}.</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Key Takeaways */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <div className="mb-10">
              <h3
                className="font-serif text-xl font-semibold text-foreground mb-4"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Önemli Çıkarımlar
              </h3>
              <ul className="space-y-2">
                {post.keyTakeaways.map((item: string, i: number) => (
                  <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Author bio */}
          {author?.bio && (
            <div className="mt-12 pt-8 border-t border-border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                  {author.profileImage ? (
                    <img src={author.profileImage} alt={author.name ?? ""} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-foreground mb-1">{author.name}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{author.bio}</p>
                </div>
              </div>
            </div>
          )}

          {/* Prev / Next navigation */}
          {(prevPost || nextPost) && (
            <nav className="mt-12 pt-8 border-t border-border grid grid-cols-2 gap-4">
              <div>
                {prevPost && (
                  <Link
                    href={`/blog/${prevPost.slug}`}
                    className="group flex flex-col gap-1 text-left"
                  >
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" />                   Önceki
                    </span>
                    <span
                      className="font-serif text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {prevPost.title}
                    </span>
                  </Link>
                )}
              </div>
              <div className="text-right">
                {nextPost && (
                  <Link
                    href={`/blog/${nextPost.slug}`}
                    className="group flex flex-col gap-1 items-end"
                  >
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      Sonraki <ArrowRight className="w-3 h-3" />
                    </span>
                    <span
                      className="font-serif text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {nextPost.title}
                    </span>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}
