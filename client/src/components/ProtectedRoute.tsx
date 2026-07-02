import { useAuth } from "@/_core/hooks/useAuth";
import { BookOpen } from "lucide-react";
import { ReactNode, useEffect } from "react";
import { useLocation } from "wouter";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: "editor" | "admin";
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login");
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requiredRole === "admin" && user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2
            className="font-serif text-2xl font-semibold text-foreground mb-2"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Access Denied
          </h2>
          <p className="text-muted-foreground">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  if (
    requiredRole === "editor" &&
    user?.role !== "editor" &&
    user?.role !== "admin"
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2
            className="font-serif text-2xl font-semibold text-foreground mb-2"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Access Denied
          </h2>
          <p className="text-muted-foreground">Editor access required.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
