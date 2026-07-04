import EditorLayout from "@/components/EditorLayout";
import { trpc } from "@/lib/trpc";
import { Calendar, Clock, Edit2, Eye, Globe, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function EditorPosts() {
  const utils = trpc.useUtils();
  const { data: posts, isLoading } = trpc.posts.listAll.useQuery();
  const { data: editors } = trpc.users.list.useQuery();
  const { data: books } = trpc.books.list.useQuery();
  const [filter, setFilter] = useState<"all" | "draft" | "published">("all");

  const publishMutation = trpc.posts.publish.useMutation({
    onSuccess: () => {
      utils.posts.listAll.invalidate();
      toast.success("Yazı yayımlandı");
    },
  });

  const unpublishMutation = trpc.posts.unpublish.useMutation({
    onSuccess: () => {
      utils.posts.listAll.invalidate();
      toast.success("Yazı taslağa alındı");
    },
  });

  const deleteMutation = trpc.posts.delete.useMutation({
    onSuccess: () => {
      utils.posts.listAll.invalidate();
      toast.success("Yazı silindi");
    },
  });

  const filteredPosts = posts?.filter((p) => {
    if (!p) return false;
    if (filter === "all") return true;
    return p.status === filter;
  });

  const handleDelete = (id: number, title: string) => {
    if (confirm(`"${title}" silinsin mi? Bu işlem geri alınamaz.`)) {
      deleteMutation.mutate({ id });
    }
  };

  const filterLabels: Record<"all" | "draft" | "published", string> = {
    all: "Tümü",
    published: "Yayımlanan",
    draft: "Taslak",
  };

  return (
    <EditorLayout title="Tüm Yazılar">
      <div className="p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1
              className="font-serif text-2xl font-semibold text-foreground"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Yazılar
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Toplam {posts?.length ?? 0} yazı
            </p>
          </div>
          <Link
            href="/editor/posts/new"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Yeni Yazı
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-6 bg-secondary rounded-lg p-1 w-fit">
          {(["all", "published", "draft"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>

        {/* Posts table */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredPosts?.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <p className="text-muted-foreground mb-3">Henüz yazı yok</p>
            <Link
              href="/editor/posts/new"
              className="text-sm text-primary hover:text-primary/80 transition-colors"
            >
              İlk yazını yaz →
            </Link>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Başlık
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden sm:table-cell">
                    Yazar
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">
                    Kitap
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Durum
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                    Tarih
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPosts?.map((post) => {
                  if (!post) return null;
                  const author = editors?.find((e) => e.id === post.authorId);
                  const book = books?.find((b) => b.id === post.bookId);
                  const date = post.publishDate ?? post.createdAt;
                  return (
                    <tr key={post.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p
                            className="font-medium text-foreground text-sm line-clamp-1"
                            style={{ fontFamily: "var(--font-serif)" }}
                          >
                            {post.title}
                          </p>
                          {post.readingTimeMinutes ? (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3" />
                              {post.readingTimeMinutes} dk okuma
                            </p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="text-sm text-muted-foreground">
                          {author?.name ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground line-clamp-1">
                          {book?.title ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                            post.status === "published"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {post.status === "published" ? (
                            <Globe className="w-2.5 h-2.5" />
                          ) : (
                            <Clock className="w-2.5 h-2.5" />
                          )}
                          {post.status === "published" ? "Yayımlandı" : "Taslak"}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(date).toLocaleDateString("tr-TR", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          {post.status === "published" && (
                            <a
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded"
                              title="Görüntüle"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <Link
                            href={`/editor/posts/${post.id}/edit`}
                            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded"
                            title="Düzenle"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                          {post.status === "draft" ? (
                            <button
                              onClick={() => publishMutation.mutate({ id: post.id })}
                              className="px-2.5 py-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded transition-colors"
                              title="Yayımla"
                            >
                              Yayımla
                            </button>
                          ) : (
                            <button
                              onClick={() => unpublishMutation.mutate({ id: post.id })}
                              className="px-2.5 py-1 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded transition-colors"
                              title="Taslağa Al"
                            >
                              Taslağa Al
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(post.id, post.title)}
                            className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded"
                            title="Sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </EditorLayout>
  );
}
