import { useState, useRef, useEffect } from "react";
import { Sun, Moon, Search, MoreHorizontal, ChevronRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const ShowcaseSection = () => {
  const [isDark, setIsDark] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: windowRef, isVisible: windowVisible } = useScrollAnimation({ threshold: 0.1 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current && isHovered) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / 30;
        const y = (e.clientY - rect.top - rect.height / 2) / 30;
        setMousePosition({ x, y });
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isHovered]);

  return (
    <section className="section-padding bg-background relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] gradient-glow opacity-30" />

      <div className="container mx-auto relative z-10">
        <div
          ref={headerRef}
          className="text-center max-w-2xl mx-auto mb-12 transition-all duration-700"
          style={{
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? "translateY(0)" : "translateY(40px)",
          }}
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Designed for <span className="text-gradient">deep focus</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            A beautiful, distraction-free interface that helps you concentrate on what matters.
          </p>
        </div>

        {/* Theme toggle */}
        <div
          className="flex justify-center mb-8 transition-all duration-700"
          style={{
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? "translateY(0)" : "translateY(30px)",
            transitionDelay: "0.15s",
          }}
        >
          <div className="glass-panel rounded-full p-1 flex items-center gap-1">
            <button
              onClick={() => setIsDark(false)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${!isDark ? "bg-card shadow-soft text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Sun className="w-4 h-4" />
              Light
            </button>
            <button
              onClick={() => setIsDark(true)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isDark ? "bg-foreground text-background shadow-soft" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Moon className="w-4 h-4" />
              Dark
            </button>
          </div>
        </div>

        {/* MacOS Window */}
        <div
          ref={(el) => {
            containerRef.current = el;
            if (el && windowRef) (windowRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
          }}
          className="max-w-5xl mx-auto transition-all duration-1000"
          style={{
            opacity: windowVisible ? 1 : 0,
            transform: windowVisible ? "translateY(0) scale(1)" : "translateY(60px) scale(0.95)",
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setMousePosition({ x: 0, y: 0 });
          }}
        >
          <div
            className={`rounded-3xl overflow-hidden shadow-hover transition-all duration-500 ${isHovered ? "scale-[1.02]" : "scale-100"}`}
            style={{
              transform: `perspective(1000px) rotateX(${mousePosition.y * -0.5}deg) rotateY(${mousePosition.x * 0.5}deg) ${isHovered ? "scale(1.02)" : "scale(1)"}`,
              transition: "transform 0.3s ease-out",
            }}
          >
            {/* Window chrome */}
            <div
              className={`px-4 py-3 flex items-center justify-between transition-colors duration-500 ${isDark ? "bg-[#1c1c1e]" : "bg-[#f6f6f6]"}`}
            >
              <div className="flex items-center gap-2">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                  <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                  <div className="w-3 h-3 rounded-full bg-[#28c840]" />
                </div>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${isDark ? "bg-[#2c2c2e] text-gray-400" : "bg-white text-gray-500"}`}
              >
                <Search className="w-3 h-3" />
                <span>BrainDock — Dashboard</span>
              </div>
              <MoreHorizontal className={`w-5 h-5 ${isDark ? "text-gray-500" : "text-gray-400"}`} />
            </div>

            {/* Content */}
            <div
              className={`p-6 transition-colors duration-500 ${isDark ? "bg-[#0f0f0f]" : "bg-white"}`}
            >
              <div className="grid md:grid-cols-3 gap-6">
                {/* Left sidebar */}
                <div className="space-y-4">
                  <div
                    className={`rounded-2xl p-4 transition-colors duration-500 ${isDark ? "bg-[#1c1c1e]" : "bg-gray-50"}`}
                  >
                    <h4
                      className={`text-xs font-semibold uppercase tracking-wider mb-3 ${isDark ? "text-gray-500" : "text-gray-400"}`}
                    >
                      Recent Topics
                    </h4>
                    {["Machine Learning", "Neural Networks", "Deep Learning"].map((topic, i) => (
                      <div
                        key={topic}
                        className={`flex items-center justify-between py-2 px-3 rounded-lg cursor-pointer transition-colors ${isDark ? "hover:bg-[#2c2c2e]" : "hover:bg-gray-100"} ${i === 1 ? (isDark ? "bg-primary/20" : "bg-primary/10") : ""}`}
                      >
                        <span
                          className={`text-sm ${i === 1 ? "text-primary font-medium" : isDark ? "text-gray-300" : "text-gray-700"}`}
                        >
                          {topic}
                        </span>
                        <ChevronRight className={`w-4 h-4 ${isDark ? "text-gray-600" : "text-gray-400"}`} />
                      </div>
                    ))}
                  </div>

                  <div
                    className={`rounded-2xl p-4 transition-colors duration-500 ${isDark ? "bg-[#1c1c1e]" : "bg-gray-50"}`}
                  >
                    <h4
                      className={`text-xs font-semibold uppercase tracking-wider mb-3 ${isDark ? "text-gray-500" : "text-gray-400"}`}
                    >
                      Progress
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className={isDark ? "text-gray-400" : "text-gray-600"}>Concepts</span>
                          <span className="text-primary font-medium">24/30</span>
                        </div>
                        <div className={`h-2 rounded-full ${isDark ? "bg-[#2c2c2e]" : "bg-gray-200"}`}>
                          <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-primary to-accent" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className={isDark ? "text-gray-400" : "text-gray-600"}>Quizzes</span>
                          <span className="text-accent font-medium">18/20</span>
                        </div>
                        <div className={`h-2 rounded-full ${isDark ? "bg-[#2c2c2e]" : "bg-gray-200"}`}>
                          <div className="h-full w-[90%] rounded-full bg-gradient-to-r from-accent to-primary" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main content */}
                <div className="md:col-span-2 space-y-4">
                  {/* Current concept */}
                  <div
                    className={`rounded-2xl p-5 border transition-colors duration-500 ${isDark ? "bg-[#1c1c1e] border-[#2c2c2e]" : "bg-white border-gray-100 shadow-soft"}`}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <span className="text-xs font-semibold text-primary uppercase tracking-wider">Active Concept</span>
                    </div>
                    <h3
                      className={`text-xl font-semibold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
                    >
                      Neural Networks
                    </h3>
                    <p className={`text-sm leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                      Computing systems inspired by biological neural networks that constitute animal brains. These systems learn to perform tasks by considering examples.
                    </p>
                    <div className="flex gap-2 mt-4">
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${isDark ? "bg-[#2c2c2e] text-gray-400" : "bg-gray-100 text-gray-600"}`}
                      >
                        Machine Learning
                      </span>
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${isDark ? "bg-[#2c2c2e] text-gray-400" : "bg-gray-100 text-gray-600"}`}
                      >
                        AI
                      </span>
                    </div>
                  </div>

                  {/* Knowledge map */}
                  <div
                    className={`rounded-2xl p-5 transition-colors duration-500 ${isDark ? "bg-[#1c1c1e]" : "bg-gray-50"}`}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-accent" />
                      <span className="text-xs font-semibold text-accent uppercase tracking-wider">Knowledge Map</span>
                    </div>
                    <div className="flex items-center justify-center gap-6 py-4">
                      <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-sm font-bold ${isDark ? "bg-accent/20 text-accent" : "bg-accent/10 text-accent"}`}>
                        ML
                      </div>
                      <div className={`w-12 h-0.5 ${isDark ? "bg-gray-700" : "bg-gray-300"}`} />
                      <div className={`w-20 h-20 rounded-xl flex items-center justify-center text-sm font-bold border-2 border-primary ${isDark ? "bg-primary/20 text-primary" : "bg-primary/10 text-primary"}`}>
                        NN
                      </div>
                      <div className={`w-12 h-0.5 ${isDark ? "bg-gray-700" : "bg-gray-300"}`} />
                      <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-sm font-bold ${isDark ? "bg-[#2c2c2e] text-gray-400" : "bg-gray-200 text-gray-600"}`}>
                        DL
                      </div>
                    </div>
                  </div>

                  {/* Quiz */}
                  <div
                    className={`rounded-2xl p-5 border-2 border-dashed transition-colors duration-500 ${isDark ? "border-[#2c2c2e] bg-[#1c1c1e]/50" : "border-gray-200 bg-white/50"}`}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                      <span className="text-xs font-semibold text-yellow-500 uppercase tracking-wider">Quick Quiz</span>
                    </div>
                    <p className={`font-medium mb-4 ${isDark ? "text-white" : "text-gray-900"}`}>
                      What distinguishes neural networks from traditional programming?
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {["They learn from data", "They use explicit rules", "They require less memory", "They run faster"].map((option, i) => (
                        <div
                          key={option}
                          className={`px-4 py-3 rounded-xl text-sm cursor-pointer transition-all ${i === 0 ? "bg-primary/20 border-2 border-primary text-primary" : isDark ? "bg-[#2c2c2e] text-gray-400 hover:bg-[#3c3c3e]" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                        >
                          {option}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ShowcaseSection;
