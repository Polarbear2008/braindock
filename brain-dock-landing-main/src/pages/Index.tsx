import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import ShowcaseSection from "@/components/ShowcaseSection";
import ScienceSection from "@/components/ScienceSection";
// import TestimonialsSection from "@/components/TestimonialsSection";
// import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <section id="features">
          <FeaturesSection />
        </section>
        <section id="how-it-works">
          <HowItWorksSection />
        </section>
        <ShowcaseSection />
        <section id="science">
          <ScienceSection />
        </section>
        {/* Testimonials - Hidden for now */}
        {/* <TestimonialsSection /> */}
        {/* Pricing - Hidden for now */}
        {/* <section id="pricing">
          <PricingSection />
        </section> */}
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
