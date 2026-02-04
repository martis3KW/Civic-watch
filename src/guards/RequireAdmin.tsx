import { ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const adminBase = import.meta.env.VITE_ADMIN_ROUTE_BASE || "/admin";

interface Props {
  children: ReactNode;
}

// Protect admin routes: unauthenticated → redirect to admin login; non-admin → 404-like redirect
export default function RequireAdmin({ children }: Props) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAdminRole = async () => {
      if (loading) {
        setChecking(true);
        return;
      }

      if (!user) {
        setChecking(false);
        navigate(`${adminBase}/login`, { replace: true });
        return;
      }

      // Check if user has admin role (from local backend)
      const isAdminUser = user.role === "admin";

      setChecking(false);

      if (!isAdminUser) {
        console.log("User is not admin. Role:", user.role);
        toast.error("Access denied. Admin privileges required.");
        navigate("/", { replace: true });
      }
    };

    checkAdminRole();
  }, [user, loading, navigate]);

  if (loading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return null; // Will redirect, but show nothing while redirecting
  }

  return <>{children}</>;
}

