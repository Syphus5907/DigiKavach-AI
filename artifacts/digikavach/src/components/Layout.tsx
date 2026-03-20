import { Link, useLocation } from "wouter";
import { ShieldCheck, LayoutDashboard, Download, Menu, X, ShieldAlert } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  const navLinks = [
    { href: "/", label: "Scan Threat", icon: ShieldAlert },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 glass-panel border-b-0 border-x-0 border-t-0 rounded-none bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
                <ShieldCheck className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-xl text-foreground leading-tight tracking-wide">
                  DigiKavach<span className="text-primary">.AI</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                  By SyphusLabs
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location === link.href;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    className={cn(
                      "flex items-center space-x-2 text-sm font-semibold transition-all duration-200",
                      isActive 
                        ? "text-primary drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
              
              {deferredPrompt && (
                <button
                  onClick={handleInstall}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all duration-300 font-semibold text-sm shadow-[0_0_15px_rgba(6,182,212,0.15)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)]"
                >
                  <Download className="w-4 h-4" />
                  <span>Install App</span>
                </button>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden glass-panel border-t border-border absolute top-20 left-0 w-full animate-in slide-in-from-top-2">
            <div className="px-4 pt-2 pb-6 space-y-3">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location === link.href;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center space-x-3 p-3 rounded-xl transition-all",
                      isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary/50"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold">{link.label}</span>
                  </Link>
                );
              })}
              {deferredPrompt && (
                <button
                  onClick={() => { handleInstall(); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center justify-center space-x-2 p-3 mt-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25"
                >
                  <Download className="w-5 h-5" />
                  <span>Install App</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 mt-auto bg-background/50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-muted-foreground font-medium">
            <ShieldCheck className="w-5 h-5 text-primary/70" />
            <span>Made by <span className="text-foreground font-bold font-display tracking-wide">SyphusLabs</span></span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground/60">
            Developer: <span className="text-primary/80">Vatsal Nath</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
