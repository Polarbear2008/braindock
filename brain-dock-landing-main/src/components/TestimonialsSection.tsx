import { Star, Quote } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const testimonials = [
  {
    quote: "BrainDock changed how I study completely. I retain so much more now.",
    author: "Sarah K.",
    role: "Medical Student",
    rating: 5,
    highlight: "Retention improved by 150%",
  },
  {
    quote: "Feels like having a personal learning assistant built into Chrome.",
    author: "Michael T.",
    role: "Software Engineer",
    rating: 5,
    highlight: "Saves 2 hours daily",
  },
  {
    quote: "The knowledge maps are incredible. I can finally see how everything connects.",
    author: "Emily R.",
    role: "PhD Researcher",
    rating: 5,
    highlight: "Perfect for research",
  },
];

const TestimonialsSection = () => {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: cardsRef, isVisible: cardsVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section className="section-padding bg-gradient-to-b from-background via-secondary/20 to-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto relative z-10">
        <div
          ref={headerRef}
          className="text-center max-w-3xl mx-auto mb-16 transition-all duration-700"
          style={{
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? "translateY(0)" : "translateY(40px)",
          }}
        >
          <span className="inline-block text-primary font-medium text-sm tracking-wider uppercase mb-4">
            Testimonials
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Loved by <span className="text-primary">learners</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Join thousands who've transformed their learning experience.
          </p>
        </div>

        <div ref={cardsRef} className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.author}
              className="relative group"
              style={{
                opacity: cardsVisible ? 1 : 0,
                transform: cardsVisible ? "translateY(0)" : "translateY(60px)",
                transition: "all 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
                transitionDelay: `${index * 0.15}s`,
              }}
            >
              {/* Card */}
              <div className="relative h-full bg-card/60 backdrop-blur-xl rounded-3xl p-8 border border-border/50 shadow-card transition-all duration-500 group-hover:shadow-hover group-hover:border-primary/30 group-hover:-translate-y-2">
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Quote icon */}
                <div className="relative mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <Quote className="w-6 h-6 text-primary" />
                  </div>
                </div>

                {/* Rating stars */}
                <div className="flex gap-1 mb-4 relative">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                      style={{
                        animation: `pulse 2s ease-in-out infinite ${i * 0.1}s`,
                      }}
                    />
                  ))}
                </div>

                {/* Quote text */}
                <p className="text-foreground/90 leading-relaxed mb-6 relative text-base">
                  "{testimonial.quote}"
                </p>

                {/* Highlight badge */}
                <div className="inline-block px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6 relative">
                  <span className="text-xs font-medium text-primary">
                    {testimonial.highlight}
                  </span>
                </div>

                {/* Author info */}
                <div className="flex items-center gap-4 relative pt-4 border-t border-border/50">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
                    <span className="text-lg font-bold text-white">
                      {testimonial.author.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.author}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div
          className="text-center mt-16 transition-all duration-700"
          style={{
            opacity: cardsVisible ? 1 : 0,
            transform: cardsVisible ? "translateY(0)" : "translateY(40px)",
            transitionDelay: "0.6s",
          }}
        >
          <p className="text-muted-foreground mb-4">
            Ready to transform your learning?
          </p>
          <button className="btn-primary">
            Get Started Free
          </button>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
