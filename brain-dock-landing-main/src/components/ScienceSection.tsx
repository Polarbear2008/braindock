import { useState } from "react";
import { RotateCcw, Clock, Layers, Anchor } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const principles = [
  {
    icon: RotateCcw,
    title: "Active Recall",
    description: "Strengthen memory by actively retrieving information rather than passive review.",
    detail: "Research shows active recall can improve retention by up to 150% compared to re-reading.",
    gradient: "from-violet-500/20 to-purple-500/20",
    iconColor: "text-violet-400",
  },
  {
    icon: Clock,
    title: "Spaced Repetition",
    description: "Review concepts at optimal intervals for maximum long-term retention.",
    detail: "BrainDock automatically schedules reviews based on your performance and forgetting curves.",
    gradient: "from-sky-500/20 to-cyan-500/20",
    iconColor: "text-sky-400",
  },
  {
    icon: Layers,
    title: "Conceptual Learning",
    description: "Build deep understanding by connecting ideas in meaningful ways.",
    detail: "Knowledge maps help you see relationships between concepts, creating stronger neural pathways.",
    gradient: "from-emerald-500/20 to-teal-500/20",
    iconColor: "text-emerald-400",
  },
  {
    icon: Anchor,
    title: "Memory Anchoring",
    description: "Attach new knowledge to existing mental frameworks for better recall.",
    detail: "Link new concepts to what you already know, making information easier to retrieve.",
    gradient: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-400",
  },
];

const ScienceSection = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: cardsRef, isVisible: cardsVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section className="py-24 px-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/30 to-background" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      <div className="container mx-auto relative z-10">
        <div
          ref={headerRef}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <span
            className="inline-block text-primary font-medium text-sm tracking-wider uppercase mb-4 transition-all duration-700"
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? "translateY(0)" : "translateY(20px)",
            }}
          >
            Cognitive Science
          </span>
          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 transition-all duration-700"
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? "translateY(0)" : "translateY(30px)",
              transitionDelay: "0.1s",
            }}
          >
            Built on the{" "}
            <span className="text-primary">
              science of learning
            </span>
          </h2>
          <p
            className="text-lg text-muted-foreground transition-all duration-700"
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? "translateY(0)" : "translateY(30px)",
              transitionDelay: "0.2s",
            }}
          >
            Every feature is designed around proven cognitive science principles.
          </p>
        </div>

        <div ref={cardsRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto" style={{ gridAutoRows: 'auto' }}>
          {principles.map((principle, index) => {
            const Icon = principle.icon;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={principle.title}
                className="relative rounded-2xl p-6 cursor-pointer will-change-transform bg-card/50 backdrop-blur-sm border border-border/50"
                style={{
                  opacity: cardsVisible ? 1 : 0,
                  transform: cardsVisible ? "translateY(0)" : "translateY(60px)",
                  transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  transitionDelay: cardsVisible ? `${index * 0.15}s` : "0s",
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Gradient glow on hover */}
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${principle.gradient} transition-opacity duration-500`}
                  style={{ opacity: isHovered ? 1 : 0 }}
                />

                {/* Border glow effect */}
                <div
                  className="absolute inset-0 rounded-2xl border-2 transition-all duration-500"
                  style={{ borderColor: isHovered ? 'hsl(var(--primary) / 0.3)' : 'transparent' }}
                />

                <div className="relative z-10">
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${principle.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}
                      style={{
                        transform: isHovered ? "scale(1.1) rotate(5deg)" : "scale(1) rotate(0deg)",
                        transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                      }}
                    >
                      <Icon
                        className={`w-7 h-7 ${principle.iconColor}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3
                        className="text-lg font-semibold mb-2 transition-colors duration-300"
                        style={{ color: isHovered ? 'hsl(var(--primary))' : 'hsl(var(--foreground))' }}
                      >
                        {principle.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{principle.description}</p>
                    </div>
                  </div>

                  {/* Expandable detail section */}
                  <div
                    style={{
                      maxHeight: isHovered ? "200px" : "0px",
                      opacity: isHovered ? 1 : 0,
                      overflow: "hidden",
                      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    }}
                  >
                    <div className="pt-4 border-t border-border/50">
                      <p className="text-sm text-foreground/90 leading-relaxed font-medium">{principle.detail}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ScienceSection;
