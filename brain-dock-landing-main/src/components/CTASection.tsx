import { Chrome, ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const CTASection = () => {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });

  return (
    <section className="section-padding bg-gradient-to-b from-background to-secondary/50 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] gradient-glow opacity-40" />

      <div className="container mx-auto relative z-10">
        <div ref={ref} className="max-w-3xl mx-auto">
          <div 
            className="glass-panel-strong rounded-3xl p-8 md:p-12 text-center relative overflow-hidden transition-all duration-700"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0) scale(1)" : "translateY(50px) scale(0.95)",
            }}
          >
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 transition-all duration-700"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transitionDelay: "0.15s",
                }}
              >
                Upgrade your mind.
              </h2>
              <p 
                className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto transition-all duration-700"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transitionDelay: "0.25s",
                }}
              >
                Your brain deserves a better workspace. Start learning smarter today.
              </p>

              <div 
                className="flex flex-col sm:flex-row gap-4 justify-center transition-all duration-700"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? "translateY(0)" : "translateY(20px)",
                  transitionDelay: "0.35s",
                }}
              >
                <button className="btn-primary flex items-center justify-center gap-2 text-lg group animate-glow-pulse">
                  <Chrome className="w-5 h-5" />
                  Add to Chrome — It's Free
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>

              <p 
                className="mt-6 text-sm text-muted-foreground transition-all duration-700"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transitionDelay: "0.45s",
                }}
              >
                Free forever • No credit card required • 2-minute setup
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
