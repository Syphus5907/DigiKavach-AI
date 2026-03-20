import { Link, useLocation } from "wouter";
import { ShieldCheck, LayoutDashboard, Download, Menu, X, ShieldAlert, Smartphone, Share, TrendingUp, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    setIsIOS(ios);
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    if (!standalone) {
      const dismissed = sessionStorage.getItem('pwa-popup-dismissed');
      if (!dismissed) {
        const timer = setTimeout(() => setShowInstallPopup(true), 3000);
        return () => { clearTimeout(timer); window.removeEventListener('beforeinstallprompt', handler); };
      }
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallPopup(false);
      }
    }
  };

  const dismissPopup = () => {
    setShowInstallPopup(false);
    sessionStorage.setItem('pwa-popup-dismissed', 'true');
  };

  const navLinks = [
    { href: "/", label: "Scan Threat", icon: ShieldAlert },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/trends", label: "Trends", icon: TrendingUp },
    { href: "/learn", label: "Learn & Stay Safe", icon: BookOpen },
  ];

  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-3 group cursor-pointer">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg text-foreground leading-tight tracking-wide">
                  DigiKavach<span className="text-primary">.AI</span>
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-medium">
                  By SyphusLabs
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-6">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location === link.href;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    className={cn(
                      "flex items-center space-x-2 text-sm font-semibold transition-all duration-300 px-3 py-2 rounded-lg",
                      isActive 
                        ? "text-primary bg-primary/8" 
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
              
              {(deferredPrompt || isIOS) && !isStandalone && (
                <button
                  onClick={deferredPrompt ? handleInstall : () => setShowInstallPopup(true)}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-white transition-all duration-300 font-semibold text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Install</span>
                </button>
              )}
            </nav>

            <button 
              className="md:hidden p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-secondary/50 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden border-t border-border/30 bg-background/95 backdrop-blur-xl overflow-hidden"
            >
              <div className="px-4 pt-2 pb-4 space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location === link.href;
                  return (
                    <Link 
                      key={link.href} 
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center space-x-3 p-3 rounded-lg transition-all",
                        isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary/50"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-semibold text-sm">{link.label}</span>
                    </Link>
                  );
                })}
                {(deferredPrompt || isIOS) && !isStandalone && (
                  <button
                    onClick={() => { deferredPrompt ? handleInstall() : setShowInstallPopup(true); setIsMobileMenuOpen(false); }}
                    className="w-full flex items-center justify-center space-x-2 p-3 mt-2 rounded-lg bg-gradient-to-r from-primary to-blue-500 text-white font-bold text-sm shadow-lg shadow-primary/25"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install App</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {children}
      </main>

      <footer className="border-t border-border/30 py-6 mt-auto bg-background/50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-muted-foreground text-sm font-medium">
            <ShieldCheck className="w-4 h-4 text-primary/60" />
            <span>Made by <span className="text-foreground font-bold font-display tracking-wide">SyphusLabs</span></span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground/70">
            Developer: <span className="text-primary/60">Vatsal Nath</span>
          </p>
        </div>
      </footer>

      {/* PWA Install Popup */}
      <AnimatePresence>
        {showInstallPopup && !isStandalone && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:w-[380px] z-[60]"
          >
            <div className="glass-card rounded-2xl p-5 glow-cyan relative overflow-hidden">
              <div className="absolute inset-0 shimmer pointer-events-none" />
              <button 
                onClick={dismissPopup}
                className="absolute top-3 right-3 p-1.5 text-muted-foreground hover:text-foreground bg-secondary/50 hover:bg-secondary rounded-lg transition-colors z-10"
                aria-label="Close install popup"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              
              <div className="relative flex items-start space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center shrink-0 shadow-lg shadow-primary/30">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-base text-foreground mb-1">Add to Home Screen</h3>
                  <p className="text-xs text-foreground/60 leading-relaxed mb-3">
                    {isIOS 
                      ? "Install DigiKavach for quick access — tap the Share button below, then select \"Add to Home Screen\"." 
                      : "Install DigiKavach for instant threat scanning right from your home screen."
                    }
                  </p>
                  
                  {isIOS ? (
                    <div className="flex items-center space-x-2 text-xs text-primary/80 bg-primary/5 border border-primary/15 rounded-lg px-3 py-2">
                      <Share className="w-4 h-4 shrink-0" />
                      <span>Tap <strong>Share</strong> → <strong>Add to Home Screen</strong></span>
                    </div>
                  ) : deferredPrompt ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleInstall}
                      className="w-full py-2.5 rounded-lg bg-gradient-to-r from-primary to-blue-500 text-white font-bold text-sm shadow-lg shadow-primary/25 transition-all"
                    >
                      Install Now
                    </motion.button>
                  ) : (
                    <p className="text-xs text-muted-foreground/60">Open in your browser to install.</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
