import EditorLayout from "@/components/EditorLayout";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function EditorMembers() {
  const { user: currentUser } = useAuth();
  const utils = trpc.useUtils();
  const { data: editors, isLoading } = trpc.users.list.useQuery();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");

  const updateMutation = trpc.users.updateProfile.useMutation({
    onSuccess: () => {
      utils.users.list.invalidate();
      toast.success("Profil güncellendi");
      setEditingId(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const startEdit = (member: NonNullable<typeof editors>[number]) => {
    setEditingId(member.id);
    setName(member.name ?? "");
    setBio(member.bio ?? "");
    setProfileImage(member.profileImage ?? "");
  };

  const handleSave = () => {
    updateMutation.mutate({
      name: name.trim() || undefined,
      bio: bio.trim() || undefined,
      profileImage: profileImage.trim() || undefined,
    });
  };

  const roleLabels: Record<string, string> = {
    admin: "Yönetici",
    editor: "Editör",
    user: "Üye",
  };

  return (
    <EditorLayout title="Üyeler">
      <div className="p-6 md:p-8 max-w-2xl">
        <div className="mb-6">
          <h1
            className="font-serif text-2xl font-semibold text-foreground"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Üyeler
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Kendi profilini aşağıdan düzenleyebilirsin.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {editors?.map((member) => {
              const isMe = member.id === currentUser?.id;
              const isEditing = editingId === member.id;

              return (
                <div
                  key={member.id}
                  className={`border rounded-xl p-5 bg-card transition-colors ${
                    isMe ? "border-primary/30" : "border-border"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                      {member.profileImage ? (
                        <img
                          src={member.profileImage}
                          alt={member.name ?? ""}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span
                          className="font-serif text-lg font-semibold text-muted-foreground"
                          style={{ fontFamily: "var(--font-serif)" }}
                        >
                          {member.name?.charAt(0) ?? "?"}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      {isEditing ? (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">
                              İsim
                            </label>
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">
                              Biyografi
                            </label>
                            <textarea
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              rows={3}
                              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">
                              Profil Görseli URL
                            </label>
                            <input
                              type="url"
                              value={profileImage}
                              onChange={(e) => setProfileImage(e.target.value)}
                              placeholder="https://..."
                              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary/50"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={handleSave}
                              disabled={updateMutation.isPending}
                              className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                              Kaydet
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1.5 border border-border rounded-md text-sm text-muted-foreground hover:bg-secondary transition-colors"
                            >
                              İptal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-foreground">
                              {member.name ?? "İsimsiz Üye"}
                            </p>
                            {isMe && (
                              <span className="text-xs text-primary font-medium">(Sen)</span>
                            )}
                            <span className="text-xs text-muted-foreground capitalize px-1.5 py-0.5 bg-secondary rounded">
                              {roleLabels[member.role] ?? member.role}
                            </span>
                          </div>
                          {member.bio ? (
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {member.bio}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground/50 italic">Henüz biyografi yok</p>
                          )}
                          {isMe && (
                            <button
                              onClick={() => startEdit(member)}
                              className="mt-2 text-xs text-primary hover:text-primary/80 transition-colors"
                            >
                              Profilini düzenle →
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </EditorLayout>
  );
}
