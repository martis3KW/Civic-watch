import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, User, Menu, X, ShieldAlert } from "lucide-react";
import { useState, useEffect } from "react";

import { cn } from "@/lib/utils";


const Navbar = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link
      to={to}
      className={cn(
        "relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-full hover:bg-primary/10 hover:text-primary",
        isActive(to)
          ? "text-primary bg-primary/10 shadow-sm"
          : "text-muted-foreground hover:scale-105"
      )}
    >
      {children}
    </Link>
  );

  return (
    <>
      <nav
        className={cn(
          "fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-50 rounded-2xl transition-all duration-500",
          isScrolled
            ? "bg-card/80 backdrop-blur-xl border border-white/20 shadow-lg py-3"
            : "bg-transparent py-5" // Removed 'glass' class usage to rely on direct styling for now or ensure glass class is perfect
        )}
      >
        <div className="px-6 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center space-x-2 text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent animate-pulse-glow"
          >
            <img src="/logo.png" alt="CivicWatch Logo" className="h-10 w-auto" />
            <span className="tracking-tight text-foreground">CivicWatch</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/issues">Issues</NavLink>
            <NavLink to="/report">Report</NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/admin">Admin</NavLink>
            )}

            {user ? (
              <div className="flex items-center ml-4 pl-4 border-l border-border space-x-4">
                <Link to="/profile" className="text-sm font-medium text-foreground flex items-center gap-2 hover:text-primary transition-colors">
                  <User className="h-4 w-4" />
                  {user.displayName || user.email?.split('@')[0]}
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={signOut}
                  className="rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center ml-4 pl-4 border-l border-border space-x-2">
                <Link to="/login">
                  <Button variant="ghost" className="rounded-full text-foreground hover:bg-primary/10">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button className="rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}

          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-foreground hover:bg-muted rounded-full"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 mt-2 p-4 mx-2 rounded-xl bg-card/95 backdrop-blur-xl border border-border shadow-xl flex flex-col space-y-2 animate-slide-up">
            <Link to="/" className="p-3 rounded-lg hover:bg-muted text-foreground" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
            <Link to="/issues" className="p-3 rounded-lg hover:bg-muted text-foreground" onClick={() => setIsMobileMenuOpen(false)}>Issues</Link>
            <Link to="/report" className="p-3 rounded-lg hover:bg-muted text-foreground" onClick={() => setIsMobileMenuOpen(false)}>Report</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="p-3 rounded-lg hover:bg-muted text-foreground" onClick={() => setIsMobileMenuOpen(false)}>Admin</Link>
            )}
            <hr className="border-border my-2" />
            {user ? (
              <>
                <Link to="/profile" className="block p-3 text-muted-foreground text-sm hover:text-foreground transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                  Signed in as {user.email}
                </Link>
                <Button
                  onClick={() => { signOut(); setIsMobileMenuOpen(false); }}
                  variant="destructive"
                  className="w-full justify-start rounded-lg"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full rounded-lg">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button className="w-full rounded-lg">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

          </div>
        )}
      </nav>
      {/* Spacer to prevent content from hiding behind fixed navbar */}
      <div className="h-24" />
    </>
  );
};

export default Navbar;
