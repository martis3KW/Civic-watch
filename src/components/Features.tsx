import { Card } from "@/components/ui/card";
import { MapPin, Zap, Shield, BarChart3, Bell, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const features = [
  {
    icon: MapPin,
    title: "Location-Based Reporting",
    description: "Report issues with precise geolocation for faster response",
    gradient: "from-gray-800 to-gray-900",
  },
  {
    icon: Zap,
    title: "AI-Powered Classification",
    description: "Automatic categorization and routing to the right department",
    gradient: "from-yellow-500 to-orange-500",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your data is protected with enterprise-grade security",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    description: "Track community impact and resolution metrics",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: Bell,
    title: "Status Updates",
    description: "Get notified when your reported issues are resolved",
    gradient: "from-gray-700 to-gray-900",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Upvote issues to prioritize what matters most",
    gradient: "from-rose-500 to-red-500",
  },
];

const FeatureCard = ({ feature, index }: { feature: typeof features[0]; index: number }) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const Icon = feature.icon;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  return (
    <Card
      ref={cardRef}
      className={`p-6 relative overflow-hidden group transition-all duration-500 hover:-translate-y-2 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Gradient background on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
      
      {/* Glow effect */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${feature.gradient} rounded-lg opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`}></div>
      
      <div className="relative z-10">
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">
          {feature.title}
        </h3>
        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
      </div>
      
      {/* Shine effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
    </Card>
  );
};

const Features = () => {
  return (
    <section className="py-24 bg-gradient-civic relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-info/5 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16 animate-slide-up">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            How Civic Watch Works
          </h2>
          <p className="text-xl text-muted-foreground">
            A modern platform built for transparent, efficient civic engagement
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
