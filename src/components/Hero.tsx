import { Button } from "@/components/ui/button";
import { MapPin, Users, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Magnetic from "@/components/Magnetic";

const AnimatedCounter = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    const stepDuration = duration / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span className="inline-block">
      {count.toLocaleString()}{suffix}
    </span>
  );
};

const FloatingParticle = ({ delay, duration, size, left }: { delay: number; duration: number; size: number; left: string }) => (
  <div
    className="absolute rounded-full bg-white/20 animate-float"
    style={{
      width: `${size}px`,
      height: `${size}px`,
      left,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }}
  />
);

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      {/* Animated gradient overlay - reduced opacity for dark theme */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-20"></div>

      {/* Grid pattern - made more subtle */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]"></div>

      {/* Floating particles */}
      <FloatingParticle delay={0} duration={8} size={60} left="10%" />
      <FloatingParticle delay={2} duration={10} size={40} left="80%" />
      <FloatingParticle delay={4} duration={12} size={50} left="50%" />
      <FloatingParticle delay={1} duration={9} size={30} left="30%" />
      <FloatingParticle delay={3} duration={11} size={45} left="70%" />

      {/* Glowing orbs - adjusted for dark theme */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-[100px] animate-pulse-glow"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '1.5s' }}></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8 animate-slide-up">
          <div className="flex flex-col items-center gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-white/90 text-sm font-medium shadow-lg hover:scale-105 transition-transform duration-300">
              <Users className="h-4 w-4 text-blue-400" />
              Join 10,000+ active citizens
            </span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight animate-slide-up" style={{ animationDelay: '0.3s' }}>
            Empower Your{" "}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent relative inline-block">
              Community
              <Sparkles className="absolute -top-2 -right-8 h-8 w-8 text-cyan-300 animate-pulse" />
            </span>
          </h1>

          <p className="text-xl text-white/70 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            Report civic issues, track progress in real-time, and help build a better city.
            Your voice matters in creating positive change.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4 animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <Magnetic>
              <Button
                size="lg"
                onClick={() => navigate("/report")}
                className="bg-primary/80 backdrop-blur-md border border-white/10 text-white hover:bg-primary/90 shadow-glow hover:shadow-cyan-500/20 hover:scale-105 transition-all duration-300"
              >
                Report an Issue
              </Button>
            </Magnetic>
            <Magnetic>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/issues")}
                className="bg-white/5 backdrop-blur-md border-white/10 text-white hover:bg-white/10 hover:text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                View Issues
              </Button>
            </Magnetic>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <div className="space-y-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:scale-105 transition-transform duration-300 hover:border-white/20 hover:bg-black/50">
              <div className="text-4xl font-bold text-white">
                <AnimatedCounter value={2547} />
              </div>
              <div className="text-white/60 text-sm">Issues Resolved</div>
            </div>
            <div className="space-y-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:scale-105 transition-transform duration-300 hover:border-white/20 hover:bg-black/50">
              <div className="text-4xl font-bold text-white">
                <AnimatedCounter value={89} suffix="%" />
              </div>
              <div className="text-white/60 text-sm">Response Rate</div>
            </div>
            <div className="space-y-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:scale-105 transition-transform duration-300 hover:border-white/20 hover:bg-black/50">
              <div className="text-4xl font-bold text-white">24hrs</div>
              <div className="text-white/60 text-sm">Avg. Response Time</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .bg-grid-pattern {
          background-image: 
            linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>
    </section>
  );
};

export default Hero;
