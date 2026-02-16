import { Chrome } from "lucide-react";

const Footer = () => {
  return (
    <footer className="py-12 bg-foreground text-primary-foreground">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <img
              src="/logo.png?v=2"
              alt="BrainDock Logo"
              className="w-8 h-8 object-contain"
            />
            <span className="font-semibold text-lg">BrainDock</span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-8 text-sm text-primary-foreground/70">
            <a href="#" className="hover:text-primary-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-primary-foreground transition-colors">Support</a>
          </div>

          {/* CTA */}
          <button className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity">
            <Chrome className="w-4 h-4" />
            Add to Chrome
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} BrainDock. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
