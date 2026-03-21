import { Link, useLocation } from "wouter";
import { ShieldCheck, LayoutDashboard, Download, Menu, X, ShieldAlert, Smartphone, Share, TrendingUp, BookOpen, Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";
import { Onboarding } from "./Onboarding";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const { theme, toggleTheme } = useTheme();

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
    { href: "/", label: "Scan", icon: ShieldAlert },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/trends", label: "Trends", icon: TrendingUp },
    { href: "/learn", label: "Learn", icon: BookOpen },
  ];

  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="sticky top-0 z-50 ios-blur-bar border-b border-border/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-[56px] sm:h-[60px]">
            <Link href="/" className="flex items-center space-x-2 sm:space-x-2.5 group cursor-pointer">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-[9px] sm:rounded-[10px] bg-gradient-to-br from-primary via-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-primary/15 group-hover:shadow-primary/25 transition-all duration-500">
                <ShieldCheck className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white" />
              </div>
              <span className="font-display font-bold text-[15px] sm:text-[17px] text-foreground tracking-tight">
                DigiKavach<span className="text-primary font-extrabold">.AI</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center">
              <div className="flex items-center rounded-xl p-1 border" style={{ background: "var(--nav-pill-bg)", borderColor: "var(--nav-pill-border)" }}>
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "flex items-center space-x-1.5 px-3.5 py-[7px] rounded-[10px] text-[13px] font-medium transition-all duration-200 ios-segment",
                        isActive
                          ? "ios-segment-active text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="w-[14px] h-[14px]" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>

              <button
                onClick={toggleTheme}
                className="ml-2.5 p-2 rounded-[10px] text-muted-foreground hover:text-foreground transition-all duration-200 ios-button"
                style={{ background: "var(--nav-pill-bg)" }}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {theme === "dark" ? (
                    <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Sun className="w-[15px] h-[15px]" />
                    </motion.div>
                  ) : (
                    <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Moon className="w-[15px] h-[15px]" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>

              {(deferredPrompt || isIOS) && !isStandalone && (
                <button
                  onClick={deferredPrompt ? handleInstall : () => setShowInstallPopup(true)}
                  className="ml-2 flex items-center space-x-1.5 px-3.5 py-[7px] rounded-[10px] bg-primary/10 text-primary hover:bg-primary/15 transition-all duration-200 font-medium text-[13px] ios-button"
                >
                  <Download className="w-[14px] h-[14px]" />
                  <span>Install</span>
                </button>
              )}
            </nav>

            <div className="md:hidden flex items-center space-x-1">
              <button
                onClick={toggleTheme}
                className="p-2 text-muted-foreground hover:text-foreground rounded-xl transition-all ios-button"
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
              </button>
              <button
                className="p-2 text-muted-foreground hover:text-foreground rounded-xl transition-all ios-button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
              className="md:hidden border-t border-border/30 ios-blur-bar overflow-hidden"
            >
              <div className="px-4 pt-2 pb-4 space-y-0.5">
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
                        isActive ? "bg-primary/8 text-primary" : "text-muted-foreground hover:bg-accent/50"
                      )}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                      <span className="font-medium text-[15px]">{link.label}</span>
                    </Link>
                  );
                })}
                {(deferredPrompt || isIOS) && !isStandalone && (
                  <button
                    onClick={() => { deferredPrompt ? handleInstall() : setShowInstallPopup(true); setIsMobileMenuOpen(false); }}
                    className="w-full flex items-center justify-center space-x-2 p-3 mt-2 rounded-xl bg-primary text-white font-semibold text-[15px] ios-button"
                  >
                    <Download className="w-[16px] h-[16px]" />
                    <span>Install App</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 w-full">
        {children}
      </main>

      <Onboarding />

      <footer className="border-t border-border/30 py-6 sm:py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-[12px] sm:text-[13px] text-muted-foreground/60 font-medium">
            Made by <span className="text-foreground/80 font-semibold">SyphusLabs</span> <span className="text-muted-foreground/30 mx-1">|</span> Developer: <span className="text-primary/60 font-medium">Vatsal Nath</span>
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {showInstallPopup && !isStandalone && (
          <motion.div
            initial={{ opacity: 0, y: 80, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 80, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="fixed bottom-5 left-5 right-5 md:left-auto md:right-6 md:bottom-6 md:w-[360px] z-[60]"
          >
            <div className="glass-card rounded-2xl p-5 relative overflow-hidden glow-cyan">
              <button
                onClick={dismissPopup}
                className="absolute top-3 right-3 p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent/50 transition-all z-10 ios-button"
                aria-label="Close install popup"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="relative flex items-start space-x-3.5">
                <div className="w-11 h-11 rounded-[12px] bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-[15px] text-foreground mb-0.5">Add to Home Screen</h3>
                  <p className="text-[12px] text-muted-foreground leading-relaxed mb-3.5">
                    {isIOS
                      ? "Tap the Share button, then \"Add to Home Screen\" for instant access."
                      : "Install for one-tap access to threat scanning."
                    }
                  </p>

                  {isIOS ? (
                    <div className="flex items-center space-x-2 text-[12px] text-primary/70 bg-primary/5 border border-primary/10 rounded-xl px-3 py-2">
                      <Share className="w-3.5 h-3.5 shrink-0" />
                      <span>Share → Add to Home Screen</span>
                    </div>
                  ) : deferredPrompt ? (
                    <button
                      onClick={handleInstall}
                      className="w-full py-2.5 rounded-xl bg-primary text-white font-semibold text-[13px] ios-button shadow-lg shadow-primary/20"
                    >
                      Install Now
                    </button>
                  ) : (
                    <p className="text-[12px] text-muted-foreground/40">Open in your browser to install.</p>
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
