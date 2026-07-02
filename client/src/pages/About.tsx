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
                Who We Are
              </p>
              <h1
                className="font-serif text-4xl md:text-5xl font-semibold text-foreground mb-5"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                About Folio
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed">
                A small, private reading club — four friends who believe that books are
                best understood in conversation.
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
              Our Story
            </h2>
            <div className="prose-reading space-y-4">
              <p>
                We started meeting in 2023, drawn together by a shared conviction: that
                reading alone is good, but reading together is transformative. Every two
                weeks, we sit down — sometimes in person, sometimes remotely — to discuss
                the pages we've read since our last meeting.
              </p>
              <p>
                Folio was born from a desire to preserve those conversations. After each
                meeting, one of us writes a reflection — capturing the arguments, the
                questions that lingered, the passages that moved us. We rotate the
                responsibility, so every voice gets heard.
              </p>
              <p>
                This blog is not a review site. It is a journal. The posts here are
                honest, sometimes tentative, always personal. We write for ourselves
                first — and for anyone who happens to be reading the same book.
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
              How We Work
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: BookOpen,
                  title: "We Read",
                  desc: "Each member reads up to the agreed stopping point before the meeting.",
                },
                {
                  icon: MessageCircle,
                  title: "We Meet",
                  desc: "Every two weeks we gather to discuss what we've read — ideas, reactions, questions.",
                },
                {
                  icon: Pen,
                  title: "We Write",
                  desc: "One member writes a post capturing the essence of the discussion. We rotate each meeting.",
                },
                {
                  icon: Users,
                  title: "We Share",
                  desc: "The post is published here — a permanent record of our reading life together.",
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
            The Members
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
                    {member.name ?? "Member"}
                  </h3>
                  {member.bio && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {["Member 1", "Member 2", "Member 3", "Member 4"].map((name) => (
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
                    A member of the book club.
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
                Why We Write
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Writing forces clarity. When you try to articulate what a book made you
                feel — or think, or question — you discover what you actually understood.
                These posts are not summaries. They are attempts at understanding. And
                sometimes, the attempt is the most interesting part.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
