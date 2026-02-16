import { useState, useEffect, useRef } from "react";
import { MousePointer2, Sparkles, Brain } from "lucide-react";

const steps = [
  {
    icon: MousePointer2,
    title: "Highlight anything",
    description: "Select any text on the web that you want to understand better.",
  },
  {
    icon: Sparkles,
    title: "Concepts appear automatically",
    description: "BrainDock extracts key concepts and creates structured knowledge.",
  },
  {
    icon: Brain,
    title: "Test your understanding",
    description: "AI-generated quizzes help you verify and reinforce your learning.",
  },
];

const HowItWorksSection = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setActiveStep((prev) => (prev + 1) % steps.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  return (
    <section ref={sectionRef} className="section-padding bg-secondary/30 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            How it works
          </h2>
          <p className="text-lg text-muted-foreground">
            Three simple steps to transform your reading into lasting knowledge.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Timeline */}
          <div className="relative">
            {/* Connection line */}
            <div className="absolute top-12 left-0 right-0 h-0.5 bg-border hidden md:block">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
                style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-8 md:gap-12">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = index <= activeStep;

                return (
                  <div
                    key={step.title}
                    className={`relative text-center transition-all duration-500 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                    style={{ transitionDelay: `${index * 200}ms` }}
                    onClick={() => setActiveStep(index)}
                  >
                    {/* Step number and icon */}
                    <div className="relative inline-flex items-center justify-center mb-6 cursor-pointer group">
                      <div
                        className={`w-24 h-24 rounded-3xl flex items-center justify-center transition-all duration-500 ${isActive ? "bg-gradient-to-br from-primary to-accent shadow-glow" : "bg-card border border-border shadow-soft"} group-hover:scale-105`}
                      >
                        <Icon
                          className={`w-10 h-10 transition-colors duration-300 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`}
                        />
                      </div>
                      <div
                        className={`absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                      >
                        {index + 1}
                      </div>
                    </div>

                    <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>

                    {/* Animation preview */}
                    <div
                      className={`mt-6 h-32 rounded-2xl overflow-hidden transition-all duration-500 ${isActive ? "opacity-100 scale-100" : "opacity-50 scale-95"}`}
                    >
                      {index === 0 && (
                        <div className="h-full bg-card/50 border border-border/50 rounded-2xl p-4 flex items-center justify-center">
                          <div className="relative">
                            <p className="text-sm text-muted-foreground">
                              <span
                                className={`transition-all duration-300 ${isActive ? "bg-primary/20 text-primary" : ""}`}
                              >
                                Neural networks are computing systems
                              </span>{" "}
                              inspired by biological neural networks.
                            </p>
                            {isActive && (
                              <MousePointer2 className="absolute -right-4 -bottom-2 w-4 h-4 text-primary animate-pulse" />
                            )}
                          </div>
                        </div>
                      )}

                      {index === 1 && (
                        <div className="h-full bg-card/50 border border-border/50 rounded-2xl p-4 flex items-center justify-center gap-2">
                          {["Neural", "Networks", "Computing"].map((concept, i) => (
                            <div
                              key={concept}
                              className={`bg-primary/10 text-primary text-xs px-3 py-2 rounded-lg border border-primary/20 transition-all duration-500 ${isActive ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
                              style={{ transitionDelay: `${i * 150}ms` }}
                            >
                              {concept}
                            </div>
                          ))}
                        </div>
                      )}

                      {index === 2 && (
                        <div className="h-full bg-card/50 border border-border/50 rounded-2xl p-4 flex items-center justify-center">
                          <div
                            className={`bg-card rounded-xl p-3 shadow-soft border border-border/50 transition-all duration-500 ${isActive ? "scale-100 opacity-100" : "scale-90 opacity-50"}`}
                          >
                            <div className="text-xs font-medium text-foreground mb-2">What are neural networks?</div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full border-2 ${isActive ? "border-primary bg-primary" : "border-muted"}`} />
                                <span className="text-xs text-muted-foreground">Computing systems</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full border-2 border-muted" />
                                <span className="text-xs text-muted-foreground">Simple algorithms</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
