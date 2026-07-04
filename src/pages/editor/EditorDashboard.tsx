import EditorLayout from "@/components/EditorLayout";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { BookOpen, Clock, FileText, PenLine, Users } from "lucide-react";
import { Link } from "wouter";

export default function EditorDashboard() {
  const { user } = useAuth();
  const { data: posts } = trpc.posts.listAll.useQuery();
  const { data: books } = trpc.books.list.useQuery();
  const { data: editors } = trpc.users.list.useQuery();
  const { data: nextCycle } = trpc.cycles.next.useQuery();

  const publishedCount = posts?.filter((p) => p?.status === "published").length ?? 0;
  const draftCount = posts?.filter((p) => p?.status === "draft").length ?? 0;
  const currentBook = books?.find((b) => b.currentReadingStatus === "reading");
  const nextAuthor = editors?.find((e) => e.id === nextCycle?.assignedAuthorId);
  const nextBook = books?.find((b) => b.id === nextCycle?.bookId);

  return (
    <EditorLayout title="Gösterge Paneli">
      <div className="p-6 md:p-8 max-w-4xl">
        {/* Welcome */}
        <div className="mb-8">
          <h1
            className="font-serif text-2xl md:text-3xl font-semibold text-foreground mb-1"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Hoş geldin, {user?.name?.split(" ")[0] ?? "Üye"}
          </h1>
          <p className="text-muted-foreground text-sm">
            Kulüpte neler oluyor, bir göz at.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Yayımlanan",
              value: publishedCount,
              icon: FileText,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "Taslaklar",
              value: draftCount,
              icon: Clock,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Kitaplar",
              value: books?.length ?? 0,
              icon: BookOpen,
              color: "text-primary",
              bg: "bg-primary/10",
            },
            {
              label: "Üyeler",
              value: editors?.length ?? 0,
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className="bg-card border border-border rounded-xl p-5"
            >
              <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                <Icon className={`w-4.5 h-4.5 ${color}`} />
              </div>
              <p className="text-2xl font-semibold text-foreground mb-0.5">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Next up */}
        {nextCycle && (
          <div className="mb-8 p-6 rounded-xl border border-primary/20 bg-primary/5">
            <h2
              className="font-serif text-lg font-semibold text-foreground mb-4"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Sıradaki Buluşma
            </h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                  Yazacak Üye
                </p>
                <p className="font-medium text-foreground">
                  {nextAuthor?.name ?? "Atanmadı"}
                  {nextAuthor?.id === user?.id && (
                    <span className="ml-2 text-xs text-primary font-normal">(Sen!)</span>
                  )}
                </p>
              </div>
              {nextBook && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Kitap
                  </p>
                  <p className="font-medium text-foreground">{nextBook.title}</p>
                </div>
              )}
              {nextCycle.readingRange && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Okuma Aralığı
                  </p>
                  <p className="font-medium text-foreground">{nextCycle.readingRange}</p>
                </div>
              )}
              {nextCycle.meetingDate && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Buluşma Tarihi
                  </p>
                  <p className="font-medium text-foreground">
                    {new Date(nextCycle.meetingDate).toLocaleDateString("tr-TR", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              )}
              {nextCycle.plannedPublishDate && (
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Planlanan Yayın
                  </p>
                  <p className="font-medium text-foreground">
                    {new Date(nextCycle.plannedPublishDate).toLocaleDateString("tr-TR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                  Durum
                </p>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    nextCycle.status === "published"
                      ? "bg-green-100 text-green-700"
                      : nextCycle.status === "draft"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {nextCycle.status === "published"
                    ? "Yayımlandı"
                    : nextCycle.status === "draft"
                    ? "Taslak"
                    : nextCycle.status.charAt(0).toUpperCase() + nextCycle.status.slice(1)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Currently reading */}
        {currentBook && (
          <div className="mb-8 p-6 rounded-xl border border-border bg-card">
            <h2
              className="font-serif text-lg font-semibold text-foreground mb-3"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Şu An Okunuyor
            </h2>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{currentBook.title}</p>
                <p className="text-sm text-muted-foreground">— {currentBook.author}</p>
              </div>
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div>
          <h2
            className="font-serif text-lg font-semibold text-foreground mb-4"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Hızlı İşlemler
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Link
              href="/editor/posts/new"
              className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <PenLine className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  Yeni Yazı Yaz
                </p>
                <p className="text-xs text-muted-foreground">Yeni bir blog yazısı başlat</p>
              </div>
            </Link>
            <Link
              href="/editor/posts"
              className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                <FileText className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  Yazıları Yönet
                </p>
                <p className="text-xs text-muted-foreground">Taslakları ve yayımlananları görüntüle</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </EditorLayout>
  );
}
