import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is BrainDock?",
    answer: "BrainDock is an AI-powered second brain that helps you capture, organize, and retrieve your thoughts, notes, and ideas effortlessly. It uses advanced AI to understand context and connections between your notes."
  },
  {
    question: "How does the AI understand my notes?",
    answer: "Our AI uses natural language processing to analyze the content, context, and relationships between your notes. It learns from your writing patterns and creates meaningful connections automatically."
  },
  {
    question: "Is my data secure?",
    answer: "Absolutely. We use end-to-end encryption and your data is stored securely. We never share or sell your information. You maintain full ownership and control of your notes."
  },
  {
    question: "Can I access BrainDock on multiple devices?",
    answer: "Yes! BrainDock syncs seamlessly across all your devices. Access your notes from your phone, tablet, or computer with real-time synchronization."
  },
  {
    question: "What's the difference between Free and Pro plans?",
    answer: "The Free plan includes 100 notes, basic AI features, and single device sync. Pro unlocks unlimited notes, advanced AI capabilities, priority support, and multi-device synchronization."
  },
  {
    question: "Can I import notes from other apps?",
    answer: "Yes, BrainDock supports importing from popular note-taking apps including Notion, Evernote, Apple Notes, and markdown files. Your data migration is seamless."
  }
];

const FAQSection = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="faq" className="py-24 px-4 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      <div className="container mx-auto max-w-3xl relative z-10">
        <div
          ref={ref}
          className={`text-center mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <span className="text-primary font-medium text-sm tracking-wider uppercase mb-4 block">
            FAQ
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-primary to-sky-400 bg-clip-text text-transparent">
              Questions
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to know about BrainDock
          </p>
        </div>

        <div
          className={`transition-all duration-700 delay-200 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl px-6 data-[state=open]:bg-card/80 transition-all duration-300 hover:border-primary/30"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline hover:text-primary transition-colors py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
