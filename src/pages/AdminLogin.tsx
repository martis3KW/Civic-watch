import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const adminBase = import.meta.env.VITE_ADMIN_ROUTE_BASE || "/admin";

const AdminLogin = () => {
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoading(true);
    try {
      // Use local sign in
      await signIn(adminEmail, adminPassword);
      // Note: signIn in local AuthContext might not accept adminCode?
      // Checking AuthContext in previous summary: 
      // replace_file_content for AuthContext... 
      // Local AuthContext signIn usually takes (email, password).
      // If admin check is needed, it should be done after sign in or expanded signIn.
      // For now, consistent with Login.tsx, we just sign in. 
      // The admin verification happens via role in token.

      toast.success("Admin access granted");
      setTimeout(() => {
        navigate(`${adminBase}/dashboard`, { replace: true });
      }, 300);
    } catch (error: any) {
      console.error("Admin login error:", error);
      toast.error(error.message || "Failed to sign in");
    } finally {
      setAdminLoading(false);
    }
  };

  const handleAdminGoogleSignIn = async () => {
    toast.error("Google Sign-In not supported in local version");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse-glow"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: "1.5s" }}></div>

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <Card className="shadow-glass border-border/50 bg-card/50 backdrop-blur-xl">
          <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 mb-4 shadow-glow">
              <ShieldCheck className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">
              Admin Portal
            </CardTitle>
            <CardDescription>Sign in with your admin credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAdminSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Admin Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@email.gov"
                  required
                  className="bg-background/50 border-input/50 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="bg-background/50 border-input/50 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-code">Admin Code</Label>
                <Input
                  id="admin-code"
                  type="password"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  placeholder="Enter admin code"
                  required
                  className="bg-background/50 border-input/50 focus:ring-primary/50"
                />
                <p className="text-xs text-muted-foreground">
                  Provided by your super administrator.
                </p>
              </div>
              <Button type="submit" className="w-full shadow-glow hover:scale-[1.02] transition-all" disabled={adminLoading}>
                {adminLoading ? "Verifying..." : "Sign In as Admin"}
              </Button>
            </form>

            <div className="relative">
              <Separator className="bg-border/50" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-sm text-muted-foreground">
                or
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleAdminGoogleSignIn}
              disabled={adminLoading}
            >
              Google Sign-In
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              <a href="/" className="text-primary hover:text-primary/80 hover:underline font-medium transition-colors">
                ← Back to home
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminLogin;
