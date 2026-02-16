import { useState } from "react";
import { Highlighter, GitBranch, Zap, AlertTriangle } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const features = [
  {
    icon: Highlighter,
    title: "Highlight to Learn",
    description: "Instantly convert selected text into structured knowledge.",
    color: "primary",
    animation: "concepts",
  },
  {
    icon: GitBranch,
    title: "Smart Research Map",
    description: "Your learning visualized. Concepts, domains, relationships.",
    color: "accent",
    animation: "nodes",
  },
  {
    icon: Zap,
    title: "AI Quiz Generator",
    description: "Test yourself instantly using AI-generated questions.",
    color: "primary",
    animation: "quiz",
  },
  {
    icon: AlertTriangle,
    title: "Weak Spot Detection",
    description: "BrainDock shows what you didn't fully understand.",
    color: "warning",
    animation: "pulse",
  },
];

const FeatureCard = ({ feature, index }: { feature: typeof features[0]; index: number }) => {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = feature.icon;

  const getColorClasses = (color: string) => {
    switch (color) {
      case "primary":
        return {
          bg: "bg-primary/10",
          icon: "text-primary",
          border: "border-primary/20",
          glow: "shadow-primary/20",
        };
      case "accent":
        return {
          bg: "bg-accent/10",
          icon: "text-accent",
          border: "border-accent/20",
          glow: "shadow-accent/20",
        };
      case "warning":
        return {
          bg: "bg-yellow-500/10",
          icon: "text-yellow-500",
          border: "border-yellow-500/20",
          glow: "shadow-yellow-500/20",
        };
      default:
        return {
          bg: "bg-primary/10",
          icon: "text-primary",
          border: "border-primary/20",
          glow: "shadow-primary/20",
        };
    }
  };

  const colors = getColorClasses(feature.color);

  return (
    <div
      className={`feature-card group relative overflow-hidden ${isHovered ? colors.border : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        animationDelay: `${index * 0.1}s`,
      }}
    >
      {/* Glow effect on hover */}
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${colors.glow}`}
        style={{
          background: `radial-gradient(circle at center, ${feature.color === "warning" ? "hsla(45, 93%, 47%, 0.1)" : feature.color === "accent" ? "hsla(199, 89%, 48%, 0.1)" : "hsla(217, 91%, 60%, 0.1)"} 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        <div
          className={`w-14 h-14 rounded-2xl ${colors.bg} flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon className={`w-7 h-7 ${colors.icon}`} />
        </div>

        <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>

        {/* Animation preview */}
        <div className="mt-6 h-24 relative overflow-hidden rounded-xl bg-secondary/50">
          {feature.animation === "concepts" && (
            <div className="absolute inset-0 flex items-center justify-center gap-2 p-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`bg-card rounded-lg px-3 py-2 shadow-soft border border-border/50 transition-all duration-500 ${isHovered ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
                  <div className="w-2 h-2 rounded-full bg-primary mb-1" />
                  <div className="w-12 h-1.5 rounded bg-muted" />
                </div>
              ))}
            </div>
          )}

          {feature.animation === "nodes" && (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 200 100">
                <circle
                  cx="50"
                  cy="50"
                  r="12"
                  className={`fill-accent/30 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-40"}`}
                />
                <circle
                  cx="100"
                  cy="30"
                  r="10"
                  className={`fill-primary/30 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-40"}`}
                  style={{ transitionDelay: "100ms" }}
                />
                <circle
                  cx="150"
                  cy="50"
                  r="12"
                  className={`fill-accent/30 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-40"}`}
                  style={{ transitionDelay: "200ms" }}
                />
                <circle
                  cx="100"
                  cy="70"
                  r="8"
                  className={`fill-primary/20 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-40"}`}
                  style={{ transitionDelay: "300ms" }}
                />
                <line
                  x1="62"
                  y1="50"
                  x2="90"
                  y2="35"
                  className={`stroke-accent/40 stroke-1 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-0"}`}
                />
                <line
                  x1="110"
                  y1="35"
                  x2="138"
                  y2="45"
                  className={`stroke-primary/40 stroke-1 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-0"}`}
                  style={{ transitionDelay: "100ms" }}
                />
                <line
                  x1="100"
                  y1="40"
                  x2="100"
                  y2="62"
                  className={`stroke-muted-foreground/30 stroke-1 transition-all duration-500 ${isHovered ? "opacity-100" : "opacity-0"}`}
                  style={{ transitionDelay: "200ms" }}
                />
              </svg>
            </div>
          )}

          {feature.animation === "quiz" && (
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div
                className={`bg-card rounded-xl p-3 shadow-soft border border-border/50 transition-all duration-500 ${isHovered ? "rotate-0 scale-100" : "rotate-6 scale-95"}`}
                style={{ perspective: "1000px", transformStyle: "preserve-3d" }}
              >
                <div className="w-20 h-2 rounded bg-foreground/20 mb-2" />
                <div className="space-y-1.5">
                  <div className="w-16 h-1.5 rounded bg-muted" />
                  <div className={`w-16 h-1.5 rounded transition-colors duration-300 ${isHovered ? "bg-primary/50" : "bg-muted"}`} />
                  <div className="w-12 h-1.5 rounded bg-muted" />
                </div>
              </div>
            </div>
          )}

          {feature.animation === "pulse" && (
            <div className="absolute inset-0 flex items-center justify-center gap-3 p-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-lg transition-all duration-500 ${i === 2 && isHovered ? "bg-yellow-500/40 animate-pulse" : "bg-muted/50"}`}
                  style={{ transitionDelay: `${i * 50}ms` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FeaturesSection = () => {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: cardsRef, isVisible: cardsVisible } = useScrollAnimation({ threshold: 0.05 });

  return (
    <section className="section-padding bg-background relative">
      {/* Background accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] gradient-glow opacity-50" />

      <div className="container mx-auto relative z-10">
        <div 
          ref={headerRef}
          className="text-center max-w-2xl mx-auto mb-16 transition-all duration-700"
          style={{
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? "translateY(0)" : "translateY(40px)",
          }}
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Everything you need to{" "}
            <span className="text-gradient">learn smarter</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Powerful features designed to transform how you absorb and retain information.
          </p>
        </div>

        <div ref={cardsRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="transition-all duration-700"
              style={{
                opacity: cardsVisible ? 1 : 0,
                transform: cardsVisible ? "translateY(0)" : "translateY(40px)",
                transitionDelay: `${index * 0.1}s`,
              }}
            >
              <FeatureCard feature={feature} index={index} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
