import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle, MapPin, Shield, Users } from "lucide-react";
import Navbar from "@/components/Navbar";

const Index = () => {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px] animate-pulse-glow delay-1000" />

      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 container mx-auto px-4 text-center z-10">
        <div className="animate-fade-in space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 backdrop-blur-sm animate-slide-up">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
            <span className="text-sm font-medium">Empowering Communities</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-hero animate-slide-up [animation-delay:200ms] opacity-0 fill-mode-forwards">
            Report Issues.<br />
            Improve Your City.
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto animate-slide-up [animation-delay:400ms] opacity-0 fill-mode-forwards">
            Join thousands of active citizens making a difference. Report civic issues, track progress, and build a better community together.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-slide-up [animation-delay:600ms] opacity-0 fill-mode-forwards">
            <Link to="/issues">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-glow hover:shadow-glow-lg hover:scale-105 transition-all duration-300">
                Browse Issues
              </Button>
            </Link>
            <Link to="/report">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-2 hover:bg-muted/50 transition-all duration-300 group">
                Report an Issue
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="group p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-lg hover:shadow-cyan-500/10 hover:border-white/20 hover:bg-black/50 transition-all duration-500 animate-slide-up [animation-delay:800ms] opacity-0 fill-mode-forwards">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                <MapPin className="text-cyan-400 h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">Pinpoint Location</h3>
              <p className="text-white/60 leading-relaxed">
                Precisely mark issue locations on an interactive map to help authorities find and fix problems faster.
              </p>
            </div>

            <div className="group p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-lg hover:shadow-purple-500/10 hover:border-white/20 hover:bg-black/50 transition-all duration-500 animate-slide-up [animation-delay:1000ms] opacity-0 fill-mode-forwards">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                <Shield className="text-purple-400 h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">Track Progress</h3>
              <p className="text-white/60 leading-relaxed">
                Receive real-time updates and transparent notifications as your reports move from submission to resolution.
              </p>
            </div>

            <div className="group p-8 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-lg hover:shadow-blue-500/10 hover:border-white/20 hover:bg-black/50 transition-all duration-500 animate-slide-up [animation-delay:1200ms] opacity-0 fill-mode-forwards">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                <Users className="text-blue-400 h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">Community First</h3>
              <p className="text-white/60 leading-relaxed">
                Upvote important issues and work together with local administration to prioritize community needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section with Glassmorphism */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <div className="rounded-[2.5rem] bg-gradient-to-br from-primary/5 to-accent/5 backdrop-blur-xl border border-white/20 p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>

            <h2 className="text-3xl md:text-5xl font-bold mb-16">Trusted by Communities Everywhere</h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
              <div className="space-y-2">
                <div className="text-4xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">10k+</div>
                <div className="text-muted-foreground font-medium uppercase tracking-wider text-sm">Issues Resolved</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">5k+</div>
                <div className="text-muted-foreground font-medium uppercase tracking-wider text-sm">Active Users</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">98%</div>
                <div className="text-muted-foreground font-medium uppercase tracking-wider text-sm">Response Rate</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">24h</div>
                <div className="text-muted-foreground font-medium uppercase tracking-wider text-sm">Avg. First Response</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
