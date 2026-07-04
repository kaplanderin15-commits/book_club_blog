import EditorLayout from "@/components/EditorLayout";
import { trpc } from "@/lib/trpc";
import { BookOpen, Edit2, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface BookFormData {
  title: string;
  author: string;
  coverImage: string;
  description: string;
  totalPages: string;
  currentReadingStatus: "upcoming" | "reading" | "completed";
}

const emptyForm: BookFormData = {
  title: "",
  author: "",
  coverImage: "",
  description: "",
  totalPages: "",
  currentReadingStatus: "upcoming",
};

export default function EditorBooks() {
  const utils = trpc.useUtils();
  const { data: books, isLoading } = trpc.books.list.useQuery();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BookFormData>(emptyForm);

  const createMutation = trpc.books.create.useMutation({
    onSuccess: () => {
      utils.books.list.invalidate();
      utils.books.current.invalidate();
      toast.success("Kitap eklendi");
      setShowForm(false);
      setForm(emptyForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.books.update.useMutation({
    onSuccess: () => {
      utils.books.list.invalidate();
      utils.books.current.invalidate();
      toast.success("Kitap güncellendi");
      setEditingId(null);
      setForm(emptyForm);
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (!form.title.trim() || !form.author.trim()) {
      toast.error("Başlık ve yazar zorunludur");
      return;
    }
    const data = {
      title: form.title.trim(),
      author: form.author.trim(),
      coverImage: form.coverImage.trim() || undefined,
      description: form.description.trim() || undefined,
      totalPages: form.totalPages ? parseInt(form.totalPages) : undefined,
      currentReadingStatus: form.currentReadingStatus,
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const startEdit = (book: NonNullable<typeof books>[number]) => {
    setEditingId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      coverImage: book.coverImage ?? "",
      description: book.description ?? "",
      totalPages: book.totalPages?.toString() ?? "",
      currentReadingStatus: book.currentReadingStatus,
    });
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const statusColors = {
    reading: "bg-green-100 text-green-700",
    upcoming: "bg-secondary text-muted-foreground",
    completed: "bg-blue-50 text-blue-700",
  };

  const statusLabels = {
    reading: "Okunuyor",
    upcoming: "Yaklaşan",
    completed: "Tamamlandı",
  };

  return (
    <EditorLayout title="Kitaplar">
      <div className="p-6 md:p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1
              className="font-serif text-2xl font-semibold text-foreground"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Kitaplar
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Okuma listesini yönet
            </p>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Kitap Ekle
            </button>
          )}
        </div>

        {/* Form */}
        {showForm && (
          <div className="mb-6 p-5 border border-border rounded-xl bg-card">
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-serif font-semibold text-foreground"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {editingId ? "Kitabı Düzenle" : "Yeni Kitap Ekle"}
              </h2>
              <button onClick={cancelForm} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Başlık *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Yazar *
                </label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Kapak Görseli URL
                </label>
                <input
                  type="url"
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Toplam Sayfa
                </label>
                <input
                  type="number"
                  value={form.totalPages}
                  onChange={(e) => setForm({ ...form, totalPages: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Durum
                </label>
                <select
                  value={form.currentReadingStatus}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      currentReadingStatus: e.target.value as BookFormData["currentReadingStatus"],
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                >
                  <option value="upcoming">Yaklaşan</option>
                  <option value="reading">Şu An Okunuyor</option>
                  <option value="completed">Tamamlandı</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Açıklama
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {editingId ? "Güncelle" : "Kitap Ekle"}
              </button>
              <button
                onClick={cancelForm}
                className="px-4 py-2 border border-border rounded-md text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors"
              >
                İptal
              </button>
            </div>
          </div>
        )}

        {/* Books list */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : books?.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Henüz kitap yok. İlk kitabı ekle.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {books?.map((book) => (
              <div
                key={book.id}
                className="flex items-center gap-4 p-4 border border-border rounded-xl bg-card hover:border-primary/20 transition-colors"
              >
                <div className="w-12 h-16 rounded-md bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-5 h-5 text-muted-foreground/40" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="font-serif font-semibold text-foreground truncate"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {book.title}
                  </p>
                  <p className="text-sm text-muted-foreground">— {book.author}</p>
                  {book.totalPages && (
                    <p className="text-xs text-muted-foreground">{book.totalPages} sayfa</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                      statusColors[book.currentReadingStatus]
                    }`}
                  >
                    {statusLabels[book.currentReadingStatus]}
                  </span>
                  <button
                    onClick={() => startEdit(book)}
                    className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </EditorLayout>
  );
}
