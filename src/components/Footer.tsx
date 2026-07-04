import { BookOpen } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="container py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={1.8} />
            </div>
            <span
              className="font-serif font-semibold text-base text-foreground"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              KitapBlog
            </span>
          </div>

          <nav className="flex items-center gap-6">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Ana Sayfa
            </Link>
            <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Blog
            </Link>
            <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Hakkımızda
            </Link>
          </nav>

          <p className="text-xs text-muted-foreground">
            Özel bir okuma günlüğü &mdash; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
