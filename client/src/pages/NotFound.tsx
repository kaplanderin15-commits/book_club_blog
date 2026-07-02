import { BookOpen } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-6">
        <BookOpen className="w-7 h-7 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h1
        className="font-serif text-6xl font-semibold text-foreground mb-3"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        404
      </h1>
      <h2
        className="font-serif text-xl font-medium text-muted-foreground mb-4"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Sayfa Bulunamadı
      </h2>
      <p className="text-sm text-muted-foreground mb-8 max-w-xs leading-relaxed">
        Aradığınız sayfa mevcut değil ya da taşınmış olabilir.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
