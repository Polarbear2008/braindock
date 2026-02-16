import { useState, useEffect, useRef } from "react";
import { Chrome, Play } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import VideoModal from "./VideoModal";

const HeroSection = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { ref: scrollRef, isVisible } = useScrollAnimation({ threshold: 0.2 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / 50;
        const y = (e.clientY - rect.top - rect.height / 2) / 50;
        setMousePosition({ x, y });
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-hero pt-24"
    >
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
      </div>

      <div ref={scrollRef} className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left content */}
          <div
            className="text-center lg:text-left transition-all duration-700"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0)" : "translateY(40px)",
            }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground leading-tight">
              Turn reading into{" "}
              <span className="text-gradient">understanding.</span>
            </h1>

            <p
              className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 transition-all duration-700"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(30px)",
                transitionDelay: "0.15s",
              }}
            >
              BrainDock transforms anything you read into concepts, memory maps, and AI quizzes.
            </p>

            <div
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start transition-all duration-700"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(30px)",
                transitionDelay: "0.3s",
              }}
            >
              <button className="btn-primary flex items-center justify-center gap-2 text-lg">
                <Chrome className="w-5 h-5" />
                Add to Chrome
              </button>
              <button
                onClick={() => setIsVideoOpen(true)}
                className="btn-secondary flex items-center justify-center gap-2 text-lg"
              >
                <Play className="w-5 h-5" />
                Watch Demo
              </button>
            </div>


          </div>

          {/* Right mockup */}
          <div
            className="relative flex justify-center lg:justify-start transition-all duration-1000"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateX(0)" : "translateX(60px)",
              transitionDelay: "0.3s",
            }}
          >
            <div
              className="relative animate-float"
              style={{
                transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
                transition: "transform 0.3s ease-out",
              }}
            >
              {/* Main panel */}
              <div className="glass-panel-strong rounded-3xl p-1 w-[320px] md:w-[380px] animate-scale-in">
                <div className="bg-card rounded-2xl overflow-hidden">
                  {/* Header */}
                  <div className="bg-secondary/50 px-4 py-3 flex items-center gap-2 border-b border-border/50">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-destructive/60" />
                      <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                      <div className="w-3 h-3 rounded-full bg-green-400/60" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground ml-2">BrainDock</span>
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-4">
                    {/* Concept card */}
                    <div className="bg-primary/5 rounded-xl p-4 border border-primary/10">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <span className="text-xs font-semibold text-primary">CONCEPT</span>
                      </div>
                      <h4 className="font-semibold text-foreground text-sm">Neural Networks</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Computing systems inspired by biological neural networks
                      </p>
                    </div>

                    {/* Knowledge map preview */}
                    <div className="bg-accent/5 rounded-xl p-4 border border-accent/10">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full bg-accent" />
                        <span className="text-xs font-semibold text-accent">KNOWLEDGE MAP</span>
                      </div>
                      <div className="flex items-center justify-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                          <span className="text-xs font-bold text-accent">ML</span>
                        </div>
                        <div className="w-8 h-0.5 bg-accent/30" />
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <span className="text-xs font-bold text-primary">NN</span>
                        </div>
                        <div className="w-8 h-0.5 bg-primary/30" />
                        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                          <span className="text-xs font-bold text-muted-foreground">DL</span>
                        </div>
                      </div>
                    </div>

                    {/* Quiz preview */}
                    <div className="bg-secondary rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-foreground/60" />
                        <span className="text-xs font-semibold text-foreground/60">QUIZ</span>
                      </div>
                      <p className="text-sm text-foreground">What distinguishes deep learning from traditional ML?</p>
                      <div className="mt-3 space-y-2">
                        <div className="bg-card rounded-lg px-3 py-2 text-xs text-muted-foreground border border-border/50 hover:border-primary/30 transition-colors cursor-pointer">
                          A) Number of layers
                        </div>
                        <div className="bg-primary/10 rounded-lg px-3 py-2 text-xs text-primary border border-primary/30">
                          B) Feature extraction ✓
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating elements */}
              <div
                className="absolute -top-4 -right-4 glass-panel rounded-xl p-3 animate-float-delayed"
                style={{
                  transform: `translate(${mousePosition.x * 1.5}px, ${mousePosition.y * 1.5}px)`,
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <span className="text-green-500 text-sm">✓</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">Mastered</p>
                    <p className="text-xs text-muted-foreground">Neural Networks</p>
                  </div>
                </div>
              </div>

              <div
                className="absolute -bottom-6 -left-6 glass-panel rounded-xl p-3 animate-float"
                style={{
                  animationDelay: "1s",
                  transform: `translate(${mousePosition.x * 1.2}px, ${mousePosition.y * 1.2}px)`,
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <span className="text-primary text-sm font-bold">7</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">Concepts</p>
                    <p className="text-xs text-muted-foreground">learned today</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <VideoModal isOpen={isVideoOpen} onClose={() => setIsVideoOpen(false)} />
    </section>
  );
};

export default HeroSection;
