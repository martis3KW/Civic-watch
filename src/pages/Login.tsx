import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MapPin, ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const adminBase = import.meta.env.VITE_ADMIN_ROUTE_BASE || "/admin";
const adminVerifyPath = `${adminBase}/verify`;

const Login = () => {
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [userLoading, setUserLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [suppressAutoRedirect, setSuppressAutoRedirect] = useState(false);

  const { signIn, signInWithGoogle, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !suppressAutoRedirect) {
      navigate("/");
    }
  }, [user, suppressAutoRedirect, navigate]);

  const handleUserSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserLoading(true);
    try {
      await signIn(userEmail, userPassword);
      toast.success("Welcome back!");
    } catch (error: any) {
      toast.error(error?.code ? `${error.code}` : "Failed to sign in. Please check your credentials.");
    } finally {
      setUserLoading(false);
    }
  };

  const handleUserGoogleSignIn = async () => {
    setUserLoading(true);
    try {
      await signInWithGoogle();
      toast.success("Signed in with Google");
    } catch (error: any) {
      toast.error("Google sign-in is not supported in this local version.");
      setUserLoading(false);
    } finally {
      setUserLoading(false);
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoading(true);
    try {
      // For now, we just sign in. Admin code verification should be moved to backend or a separate endpoint.
      await signIn(adminEmail, adminPassword);

      // Simulating admin check - in real app this should be enforced by backend
      if (adminCode === "admin123") { // Placeholder check
        toast.success("Admin access granted");
        // In a real scenario, the backend would assign the role. 
        // For now we assume the user might already have the role or we just redirect.
        setSuppressAutoRedirect(true);
        navigate(adminVerifyPath);
      } else {
        toast.error("Invalid Admin Code");
        // Optionally sign out if code is wrong
      }
    } catch (error: any) {
      setSuppressAutoRedirect(false);
      toast.error("Failed to sign in as admin");
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[100px] animate-pulse-glow delay-1000" />

      <div className="w-full max-w-5xl relative z-10 animate-fade-in">
        <div className="text-center mb-10 space-y-4">
          <Link to="/" className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4 shadow-lg hover:scale-110 hover:rotate-3 transition-all duration-300">
            <MapPin className="h-8 w-8 text-white" />
          </Link>
          <h1 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-hero">
            Welcome Back
          </h1>
          <p className="text-muted-foreground text-lg max-w-lg mx-auto">
            Sign in to report issues, track progress, and contribute to your community.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          {/* User Login Card */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-xl shadow-glass hover:shadow-elevated transition-all duration-500 group">
            <CardHeader>
              <CardTitle className="text-2xl">Resident Sign In</CardTitle>
              <CardDescription>Access your personal dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleUserSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="user-email">Email</Label>
                  <Input
                    id="user-email"
                    type="email"
                    placeholder="name@example.com"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    required
                    className="bg-background/50 border-border/50 focus:ring-primary/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-password">Password</Label>
                  <Input
                    id="user-password"
                    type="password"
                    placeholder="••••••••"
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    required
                    className="bg-background/50 border-border/50 focus:ring-primary/50"
                  />
                </div>
                <Button type="submit" className="w-full text-lg h-12 shadow-glow hover:scale-[1.02] transition-transform" disabled={userLoading}>
                  {userLoading ? "Signing in..." : "Sign In"}
                  {!userLoading && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>

              <div className="relative">
                <Separator className="bg-border/50" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs uppercase text-muted-foreground font-medium">
                  Or continue with
                </span>
              </div>

              <Button type="button" variant="outline" className="w-full h-11 border-border/50 hover:bg-muted/50" onClick={handleUserGoogleSignIn} disabled={userLoading}>
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
              </Button>

              <p className="text-center text-sm text-muted-foreground mt-2">
                New to CivicWatch?{" "}
                <Link to="/signup" className="text-primary hover:text-primary/80 font-semibold hover:underline transition-colors">
                  Create an account
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Admin Login Card */}
          <Card className="border-border/50 bg-card/30 backdrop-blur-sm shadow-lg hover:shadow-elevated transition-all duration-500">
            <CardHeader>
              <div className="flex items-center gap-2 text-primary mb-1">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Restricted Access</span>
              </div>
              <CardTitle className="text-2xl">Admin Portal</CardTitle>
              <CardDescription>Authorized personnel only.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAdminSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email">Official Email</Label>
                  <Input id="admin-email" type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} placeholder="admin@city.gov" required className="bg-background/50 border-border/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input id="admin-password" type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} placeholder="••••••••" required className="bg-background/50 border-border/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-code">Security Code</Label>
                  <Input id="admin-code" type="password" value={adminCode} onChange={(e) => setAdminCode(e.target.value)} placeholder="Admin Code" required className="bg-background/50 border-border/50" />
                </div>
                <Button type="submit" variant="secondary" className="w-full" disabled={adminLoading}>
                  {adminLoading ? "Verifying..." : "Access Portal"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
