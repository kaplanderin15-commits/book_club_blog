import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { BookOpen, Lock } from "lucide-react";
import { useEffect } from "react";
import { useLocation, useSearch } from "wouter";

export default function Login() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const errorParam = params.get("error");

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/editor");
    }
  }, [isAuthenticated, loading, navigate]);

  const handleLogin = () => {
    window.location.href = getLoginUrl();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6 text-primary-foreground" strokeWidth={1.8} />
          </div>
          <h1
            className="font-serif text-2xl font-semibold text-foreground"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Folio
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Member Access</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Lock className="w-4 h-4 text-muted-foreground" />
            <h2
              className="font-serif text-lg font-semibold text-foreground"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Sign In
            </h2>
          </div>

          {errorParam === "not_invited" && (
            <div className="mb-5 p-3 rounded-md bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">
                Your account is not registered as a club member. Access is by invitation only.
              </p>
            </div>
          )}

          <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
            This platform is private and accessible only to the four book club members.
            Sign in with your Manus account to access the editor panel.
          </p>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 px-4 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Loading..." : "Sign In with Manus"}
          </button>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              No public registration available. Access is by invitation only.
            </p>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to site
          </a>
        </div>
      </div>
    </div>
  );
}
