import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { BookOpen, MessageCircle, Pen, Users } from "lucide-react";

export default function About() {
  const { data: editors } = trpc.users.list.useQuery();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-border">
          <div className="container py-16 md:py-20">
            <div className="max-w-2xl animate-fade-up">
              <p className="text-xs font-medium uppercase tracking-widest text-primary mb-4">
                Biz Kimiz
              </p>
              <h1
                className="font-serif text-4xl md:text-5xl font-semibold text-foreground mb-5"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                kitapblog Hakkında
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Küçük, özel bir okuma kulübü — kitapların en iyi sohbette anlaşıldığına
                inanan dört arkadaş.
              </p>
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="container py-16 animate-fade-up animate-fade-up-delay-1">
          <div className="max-w-2xl">
            <h2
              className="font-serif text-2xl font-semibold text-foreground mb-6"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Hikayemiz
            </h2>
            <div className="prose-reading space-y-4">
              <p>
                2026 yılında bir araya geldik; ortak bir inançla: yalnız okumak güzeldir,
                ama birlikte okumak dönüştürücüdür. Her iki haftada bir — kimi zaman yüz
                yüze, kimi zaman uzaktan — son buluşmamızdan bu yana okuduğumuz sayfaları
                tartışmak için oturuyoruz.
              </p>
              <p>
                kitapblog, bu sohbetleri yaşatma isteğinden doğdu. Her buluşmanın ardından
                içimizden biri bir yansıma yazısı kaleme alıyor — tartışmaları, aklımızda
                kalan soruları, bizi etkileyen pasajları yakalıyor. Sorumluluğu sırayla
                paylaşıyoruz; böylece her ses duyuluyor.
              </p>
              <p>
                Bu blog bir eleştiri sitesi değil. Bir günlük. Buradaki yazılar dürüst,
                zaman zaman temkinli, her zaman kişisel. Önce kendimiz için yazıyoruz —
                ve aynı kitabı okuyan herkese.
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-border bg-secondary/30">
          <div className="container py-16 animate-fade-up animate-fade-up-delay-2">
            <h2
              className="font-serif text-2xl font-semibold text-foreground mb-10"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Nasıl Çalışıyoruz
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: BookOpen,
                  title: "Okuyoruz",
                  desc: "Her üye, buluşmadan önce kararlaştırılan bölüme kadar okur.",
                },
                {
                  icon: MessageCircle,
                  title: "Buluşuyoruz",
                  desc: "Her iki haftada bir okuduklarımızı tartışmak için bir araya geliyoruz — fikirler, tepkiler, sorular.",
                },
                {
                  icon: Pen,
                  title: "Yazıyoruz",
                  desc: "Bir üye, tartışmanın özünü yakalayan bir yazı kaleme alıyor. Her buluşmada sıra değişiyor.",
                },
                {
                  icon: Users,
                  title: "Paylaşıyoruz",
                  desc: "Yazı burada yayımlanıyor — birlikte geçirdiğimiz okuma hayatının kalıcı bir kaydı.",
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex flex-col gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3
                    className="font-serif font-semibold text-foreground"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Members */}
        <section className="container py-16 animate-fade-up animate-fade-up-delay-3">
          <h2
            className="font-serif text-2xl font-semibold text-foreground mb-10"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Üyeler
          </h2>
          {editors && editors.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {editors.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col items-center text-center p-6 rounded-xl border border-border bg-card"
                >
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center overflow-hidden mb-4">
                    {member.profileImage ? (
                      <img
                        src={member.profileImage}
                        alt={member.name ?? ""}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span
                        className="font-serif text-2xl font-semibold text-muted-foreground"
                        style={{ fontFamily: "var(--font-serif)" }}
                      >
                        {member.name?.charAt(0) ?? "?"}
                      </span>
                    )}
                  </div>
                  <h3
                    className="font-serif font-semibold text-foreground mb-2"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {member.name ?? "Üye"}
                  </h3>
                  {member.bio && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {["Üye 1", "Üye 2", "Üye 3", "Üye 4"].map((name) => (
                <div
                  key={name}
                  className="flex flex-col items-center text-center p-6 rounded-xl border border-border bg-card"
                >
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                    <span
                      className="font-serif text-2xl font-semibold text-muted-foreground"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {name.charAt(0)}
                    </span>
                  </div>
                  <h3
                    className="font-serif font-semibold text-foreground"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2">
                    Kitap kulübü üyesi.
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Why we write */}
        <section className="border-t border-border bg-secondary/30">
          <div className="container py-16">
            <div className="max-w-2xl mx-auto text-center">
              <h2
                className="font-serif text-2xl font-semibold text-foreground mb-5"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Neden Yazıyoruz
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Yazmak netlik getirir. Bir kitabın sizi nasıl hissettirdiğini — ya da
                düşündürdüğünü, sorgulatttığını — ifade etmeye çalışırken gerçekte ne
                anladığınızı keşfedersiniz. Bu yazılar özet değil. Anlama çabaları. Ve
                bazen çabanın kendisi en ilginç kısım olur.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
