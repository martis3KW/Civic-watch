import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-civic relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1.5s' }}></div>
      
      <div className="text-center relative z-10 animate-slide-up">
        <h1 className="mb-4 text-6xl sm:text-8xl font-bold bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent animate-pulse">404</h1>
        <p className="mb-6 text-xl sm:text-2xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:scale-105 transition-all duration-300 hover:shadow-lg font-medium">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
