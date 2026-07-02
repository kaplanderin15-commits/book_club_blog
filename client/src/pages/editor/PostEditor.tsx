import EditorLayout from "@/components/EditorLayout";
import { trpc } from "@/lib/trpc";
import MDEditor from "@uiw/react-md-editor";
import { ArrowLeft, BookOpen, Clock, Eye, Globe, Save, Tag, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

interface PostEditorProps {
  postId?: number;
}

export default function PostEditor({ postId }: PostEditorProps) {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const isEditing = !!postId;

  const { data: existingPost, isLoading: postLoading } = trpc.posts.byId.useQuery(
    { id: postId! },
    { enabled: isEditing }
  );
  const { data: books } = trpc.books.list.useQuery();

  // Form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [bookId, setBookId] = useState<number | null>(null);
  const [readingRange, setReadingRange] = useState("");
  const [category, setCategory] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [quotes, setQuotes] = useState<string[]>([]);
  const [quotesInput, setQuotesInput] = useState("");
  const [discussionQuestions, setDiscussionQuestions] = useState<string[]>([]);
  const [dqInput, setDqInput] = useState("");
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>([]);
  const [ktInput, setKtInput] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");

  // Populate form when editing
  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title ?? "");
      setSubtitle(existingPost.subtitle ?? "");
      setContent(existingPost.content ?? "");
      setExcerpt(existingPost.excerpt ?? "");
      setCoverImage(existingPost.coverImage ?? "");
      setBookId(existingPost.bookId ?? null);
      setReadingRange(existingPost.readingRange ?? "");
      setCategory(existingPost.category ?? "");
      setTags(existingPost.tags ?? []);
      setQuotes(existingPost.quotes ?? []);
      setDiscussionQuestions(existingPost.discussionQuestions ?? []);
      setKeyTakeaways(existingPost.keyTakeaways ?? []);
      setMeetingDate(
        existingPost.meetingDate
          ? new Date(existingPost.meetingDate).toISOString().split("T")[0]
          : ""
      );
      setMetaDescription(existingPost.metaDescription ?? "");
      setStatus(existingPost.status ?? "draft");
    }
  }, [existingPost]);

  // Estimated reading time
  const readingTime = useMemo(() => {
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }, [content]);

  const createMutation = trpc.posts.create.useMutation({
    onSuccess: (data) => {
      utils.posts.listAll.invalidate();
      utils.posts.listPublished.invalidate();
      toast.success("Yazı kaydedildi!");
      navigate(`/editor/posts/${data.id}/edit`);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.posts.update.useMutation({
    onSuccess: () => {
      utils.posts.listAll.invalidate();
      utils.posts.listPublished.invalidate();
      if (postId) utils.posts.byId.invalidate({ id: postId });
      toast.success("Yazı güncellendi!");
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = (saveStatus: "draft" | "published") => {
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      content,
      excerpt: excerpt.trim() || undefined,
      coverImage: coverImage.trim() || undefined,
      bookId: bookId ?? undefined,
      meetingDate: meetingDate ? new Date(meetingDate).getTime() : undefined,
      readingRange: readingRange.trim() || undefined,
      category: category.trim() || undefined,
      tags,
      quotes,
      discussionQuestions,
      keyTakeaways,
      metaDescription: metaDescription.trim() || undefined,
      status: saveStatus,
    };

    if (!title.trim()) {
      toast.error("Başlık zorunludur");
      return;
    }

    if (isEditing && postId) {
      updateMutation.mutate({ id: postId, ...payload });
    } else {
      createMutation.mutate(payload);
    }
    setStatus(saveStatus);
  };

  const addTag = () => {
    const t = tagsInput.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagsInput("");
  };

  const addQuote = () => {
    const q = quotesInput.trim();
    if (q) setQuotes([...quotes, q]);
    setQuotesInput("");
  };

  const addDQ = () => {
    const q = dqInput.trim();
    if (q) setDiscussionQuestions([...discussionQuestions, q]);
    setDqInput("");
  };

  const addKT = () => {
    const k = ktInput.trim();
    if (k) setKeyTakeaways([...keyTakeaways, k]);
    setKtInput("");
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && postLoading) {
    return (
      <EditorLayout title="Yazıyı Düzenle">
        <div className="p-8 flex items-center justify-center">
          <div className="text-muted-foreground">Yazı yükleniyor...</div>
        </div>
      </EditorLayout>
    );
  }

  return (
    <EditorLayout title={isEditing ? "Yazıyı Düzenle" : "Yeni Yazı"}>
      <div className="p-4 md:p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
          <Link
            href="/editor/posts"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Tüm Yazılar
          </Link>
          <div className="flex items-center gap-2">
            {content && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                ~{readingTime} dk okuma
              </span>
            )}
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                status === "published"
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {status === "published" ? "Yayımlandı" : "Taslak"}
            </span>
            <button
              onClick={() => handleSave("draft")}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border border-border rounded-md hover:bg-secondary transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              Taslak Kaydet
            </button>
            <button
              onClick={() => handleSave("published")}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Globe className="w-3.5 h-3.5" />
              {status === "published" ? "Güncelle" : "Yayımla"}
            </button>
            {isEditing && existingPost?.status === "published" && (
              <a
                href={`/blog/${existingPost.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border border-border rounded-md hover:bg-secondary transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Görüntüle
              </a>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_280px] gap-6">
          {/* Main editor */}
          <div className="space-y-5">
            {/* Title */}
            <div>
              <input
                type="text"
                placeholder="Yazı başlığı..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-2xl md:text-3xl font-serif font-semibold bg-transparent border-0 border-b border-border focus:outline-none focus:border-primary pb-3 placeholder:text-muted-foreground/50 text-foreground"
                style={{ fontFamily: "var(--font-serif)" }}
              />
            </div>

            {/* Subtitle */}
            <div>
              <input
                type="text"
                placeholder="Alt başlık (isteğe bağlı)..."
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full text-lg font-serif italic bg-transparent border-0 border-b border-border/50 focus:outline-none focus:border-primary pb-2 placeholder:text-muted-foreground/40 text-muted-foreground"
                style={{ fontFamily: "var(--font-serif)" }}
              />
            </div>

            {/* Markdown editor */}
            <div data-color-mode="light">
              <MDEditor
                value={content}
                onChange={(val) => setContent(val ?? "")}
                height={500}
                preview="edit"
                style={{ fontFamily: "var(--font-sans)" }}
              />
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Özet
              </label>
              <textarea
                placeholder="Yazı kartlarında gösterilecek kısa bir özet..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50 resize-none"
              />
            </div>

            {/* Quotes */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Dikkat Çekici Alıntılar
              </label>
              <div className="space-y-2 mb-2">
                {quotes.map((q, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <p className="flex-1 text-sm italic text-muted-foreground border-l-2 border-primary pl-3 py-0.5">
                      {q}
                    </p>
                    <button
                      onClick={() => setQuotes(quotes.filter((_, j) => j !== i))}
                      className="text-muted-foreground hover:text-destructive transition-colors mt-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Alıntı ekle..."
                  value={quotesInput}
                  onChange={(e) => setQuotesInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addQuote())}
                  className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
                />
                <button
                  onClick={addQuote}
                  className="px-3 py-2 text-sm bg-secondary text-muted-foreground hover:text-foreground rounded-md transition-colors"
                >
                  Ekle
                </button>
              </div>
            </div>

            {/* Discussion Questions */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Tartışma Soruları
              </label>
              <div className="space-y-2 mb-2">
                {discussionQuestions.map((q, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <p className="flex-1 text-sm text-muted-foreground">
                      <span className="font-medium text-primary mr-2">{i + 1}.</span>
                      {q}
                    </p>
                    <button
                      onClick={() =>
                        setDiscussionQuestions(discussionQuestions.filter((_, j) => j !== i))
                      }
                      className="text-muted-foreground hover:text-destructive transition-colors mt-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tartışma sorusu ekle..."
                  value={dqInput}
                  onChange={(e) => setDqInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addDQ())}
                  className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
                />
                <button
                  onClick={addDQ}
                  className="px-3 py-2 text-sm bg-secondary text-muted-foreground hover:text-foreground rounded-md transition-colors"
                >
                  Ekle
                </button>
              </div>
            </div>

            {/* Key Takeaways */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Önemli Çıkarımlar
              </label>
              <div className="space-y-2 mb-2">
                {keyTakeaways.map((k, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <p className="flex-1 text-sm text-muted-foreground">{k}</p>
                    <button
                      onClick={() => setKeyTakeaways(keyTakeaways.filter((_, j) => j !== i))}
                      className="text-muted-foreground hover:text-destructive transition-colors mt-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Önemli çıkarım ekle..."
                  value={ktInput}
                  onChange={(e) => setKtInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addKT())}
                  className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
                />
                <button
                  onClick={addKT}
                  className="px-3 py-2 text-sm bg-secondary text-muted-foreground hover:text-foreground rounded-md transition-colors"
                >
                  Ekle
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar meta */}
          <div className="space-y-5">
            {/* Cover image */}
            <div className="bg-card border border-border rounded-xl p-4">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Kapak Görseli URL
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
              />
              {coverImage && (
                <div className="mt-3 rounded-lg overflow-hidden aspect-video bg-muted">
                  <img
                    src={coverImage}
                    alt="Kapak önizleme"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            {/* Book */}
            <div className="bg-card border border-border rounded-xl p-4">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                <BookOpen className="w-3 h-3 inline mr-1" />
                Kitap
              </label>
              <select
                value={bookId ?? ""}
                onChange={(e) => setBookId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 text-foreground"
              >
                <option value="">Kitap seçilmedi</option>
                {books?.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Okuma aralığı (örn. Bölüm 1–5)"
                value={readingRange}
                onChange={(e) => setReadingRange(e.target.value)}
                className="w-full mt-2 px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
              />
            </div>

            {/* Meeting date */}
            <div className="bg-card border border-border rounded-xl p-4">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Buluşma Tarihi
              </label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 text-foreground"
              />
            </div>

            {/* Category */}
            <div className="bg-card border border-border rounded-xl p-4">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Kategori
              </label>
              <input
                type="text"
                placeholder="örn. Analiz, Yansıma..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
              />
            </div>

            {/* Tags */}
            <div className="bg-card border border-border rounded-xl p-4">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                <Tag className="w-3 h-3 inline mr-1" />
                Etiketler
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground"
                  >
                    {tag}
                    <button
                      onClick={() => setTags(tags.filter((t) => t !== tag))}
                      className="hover:text-destructive transition-colors"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Etiket ekle..."
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  className="flex-1 px-3 py-1.5 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50"
                />
                <button
                  onClick={addTag}
                  className="px-2.5 py-1.5 text-sm bg-secondary text-muted-foreground hover:text-foreground rounded-md transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* SEO */}
            <div className="bg-card border border-border rounded-xl p-4">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Meta Açıklama (SEO)
              </label>
              <textarea
                placeholder="Arama motorları için kısa açıklama..."
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/50 resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {metaDescription.length}/160 karakter
              </p>
            </div>
          </div>
        </div>
      </div>
    </EditorLayout>
  );
}
