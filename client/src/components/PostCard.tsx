import { Calendar, Clock } from "lucide-react";
import { Link } from "wouter";

interface PostCardProps {
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt?: string | null;
  coverImage?: string | null;
  authorName?: string | null;
  publishDate?: number | null;
  readingTimeMinutes?: number | null;
  tags?: string[];
  bookTitle?: string | null;
  readingRange?: string | null;
  featured?: boolean;
}

export default function PostCard({
  slug,
  title,
  subtitle,
  excerpt,
  coverImage,
  authorName,
  publishDate,
  readingTimeMinutes,
  tags = [],
  bookTitle,
  readingRange,
  featured = false,
}: PostCardProps) {
  const formattedDate = publishDate
    ? new Date(publishDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  if (featured) {
    return (
      <Link href={`/blog/${slug}`} className="group block">
        <article className="grid md:grid-cols-2 gap-0 rounded-xl overflow-hidden border border-border bg-card hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
          {/* Cover */}
          <div className="relative overflow-hidden bg-muted aspect-[4/3] md:aspect-auto">
            {coverImage ? (
              <img
                src={coverImage}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-muted">
                <span
                  className="text-5xl font-serif text-muted-foreground/30 select-none"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {title.charAt(0)}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-8 flex flex-col justify-center">
            {bookTitle && (
              <p className="text-xs font-medium uppercase tracking-widest text-primary mb-3">
                {bookTitle}
                {readingRange && <span className="text-muted-foreground"> · {readingRange}</span>}
              </p>
            )}
            <h2
              className="font-serif text-2xl md:text-3xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors leading-snug"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-muted-foreground text-base mb-3 italic font-serif" style={{ fontFamily: "var(--font-serif)" }}>
                {subtitle}
              </p>
            )}
            {excerpt && (
              <p className="text-muted-foreground text-sm leading-relaxed mb-5 line-clamp-3">
                {excerpt}
              </p>
            )}
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-auto">
              {authorName && <span className="font-medium text-foreground">{authorName}</span>}
              {formattedDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formattedDate}
                </span>
              )}
              {readingTimeMinutes && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {readingTimeMinutes} min read
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/blog/${slug}`} className="group block">
      <article className="rounded-xl overflow-hidden border border-border bg-card hover:border-primary/30 transition-all duration-300 hover:shadow-md h-full flex flex-col">
        {/* Cover */}
        <div className="relative overflow-hidden bg-muted aspect-[16/9]">
          {coverImage ? (
            <img
              src={coverImage}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-muted">
              <span
                className="text-4xl font-serif text-muted-foreground/30 select-none"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {title.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1">
          {bookTitle && (
            <p className="text-xs font-medium uppercase tracking-widest text-primary mb-2">
              {bookTitle}
              {readingRange && <span className="text-muted-foreground"> · {readingRange}</span>}
            </p>
          )}
          <h3
            className="font-serif text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors leading-snug"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {title}
          </h3>
          {excerpt && (
            <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-2 flex-1">
              {excerpt}
            </p>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-auto pt-4 border-t border-border">
            {authorName && <span className="font-medium text-foreground">{authorName}</span>}
            {formattedDate && (
              <span className="flex items-center gap-1 ml-auto">
                <Calendar className="w-3 h-3" />
                {formattedDate}
              </span>
            )}
            {readingTimeMinutes && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {readingTimeMinutes} min
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
