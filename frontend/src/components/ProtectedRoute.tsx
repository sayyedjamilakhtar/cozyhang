import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type ProtectedRouteProps = {
  children: ReactNode;
};

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [status, setStatus] = useState<"loading" | "auth" | "unauth">(
    "loading"
  );

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        setStatus(res.ok ? "auth" : "unauth");
      } catch {
        setStatus("unauth");
      }
    };

    checkAuth();
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--cozy-bg)] text-sm text-[var(--cozy-text-muted)]">
        Checking your session...
      </div>
    );
  }

  if (status === "unauth") {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
