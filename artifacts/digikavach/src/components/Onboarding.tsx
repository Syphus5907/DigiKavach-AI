import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Link2, MessageSquare, Image, LayoutDashboard, TrendingUp, BookOpen, ChevronRight, ChevronLeft, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "dk-onboarding-complete";

interface Step {
  icon: any;
  accent: string;
  accentBg: string;
  accentBorder: string;
  title: string;
  subtitle: string;
  description: string;
  features?: string[];
}

const STEPS: Step[] = [
  {
    icon: ShieldCheck,
    accent: "text-primary",
    accentBg: "bg-primary/8",
    accentBorder: "border-primary/15",
    title: "Welcome to DigiKavach.AI",
    subtitle: "Your AI-Powered Cyber Shield",
    description: "DigiKavach uses hybrid AI + heuristic detection to protect you from phishing links, scam messages, and malicious content in real-time.",
    features: ["AI-powered threat detection", "Real-time risk scoring", "Privacy-first design"],
  },
  {
    icon: Link2,
    accent: "text-primary",
    accentBg: "bg-primary/8",
    accentBorder: "border-primary/15",
    title: "Scan Suspicious URLs",
    subtitle: "Paste any link to analyze",
    description: "Drop in any URL and get an instant threat assessment with risk scores, red flags, and safety recommendations. Works with shortened links too.",
    features: ["Google Safe Browsing checks", "Domain reputation analysis", "Redirect chain detection"],
  },
  {
    icon: MessageSquare,
    accent: "text-warning",
    accentBg: "bg-warning/8",
    accentBorder: "border-warning/15",
    title: "Analyze Messages",
    subtitle: "SMS, WhatsApp, or email text",
    description: "Paste suspicious messages to detect scam patterns. The AI highlights dangerous phrases and identifies common fraud tactics like fake KYC requests or prize scams.",
    features: ["Suspicious phrase highlighting", "Scam category detection", "Pattern matching engine"],
  },
  {
    icon: Image,
    accent: "text-success",
    accentBg: "bg-success/8",
    accentBorder: "border-success/15",
    title: "Screenshot OCR Scan",
    subtitle: "Upload images for text extraction",
    description: "Upload screenshots of suspicious messages or websites. Built-in OCR extracts the text and runs it through the full detection pipeline automatically.",
    features: ["Automatic text extraction", "Image-based analysis", "Works with any screenshot"],
  },
  {
    icon: LayoutDashboard,
    accent: "text-primary",
    accentBg: "bg-primary/8",
    accentBorder: "border-primary/15",
    title: "Your Dashboard",
    subtitle: "Track all your scans",
    description: "View your scan history, threat distribution charts, and live threat feed. Search through past scans and re-scan content anytime.",
    features: ["Scan history & stats", "Threat distribution charts", "Live threat feed"],
  },
  {
    icon: TrendingUp,
    accent: "text-destructive",
    accentBg: "bg-destructive/8",
    accentBorder: "border-destructive/15",
    title: "Scam Trends",
    subtitle: "Stay informed about threats",
    description: "Explore trending scam types across India, regional hotspots, emerging attack patterns, and monthly report statistics to stay ahead of cybercriminals.",
    features: ["Trending scam categories", "Regional threat data", "Emerging attack patterns"],
  },
  {
    icon: BookOpen,
    accent: "text-success",
    accentBg: "bg-success/8",
    accentBorder: "border-success/15",
    title: "Learn & Stay Safe",
    subtitle: "Knowledge is your best defense",
    description: "Deep-dive into how common scams work, their warning signs, and actionable steps to protect yourself. Covers phishing, UPI fraud, QR scams, and more.",
    features: ["8 scam categories covered", "Warning signs & red flags", "Step-by-step safety tips"],
  },
];

export function Onboarding() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const done = localStorage.getItem(STORAGE_KEY);
      if (!done) {
        const timer = setTimeout(() => setShow(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // localStorage unavailable
    }
  }, []);

  const complete = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore
    }
    setShow(false);
  }, []);

  useEffect(() => {
    if (show) {
      document.body.style.overflow = "hidden";
      dialogRef.current?.focus();
      const handler = (e: KeyboardEvent) => {
        if (e.key === "Escape") complete();
      };
      window.addEventListener("keydown", handler);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handler);
      };
    }
  }, [show, complete]);

  const next = () => {
    if (step === STEPS.length - 1) {
      complete();
    } else {
      setDirection(1);
      setStep((s) => s + 1);
    }
  };

  const prev = () => {
    if (step > 0) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const current = STEPS[step];

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 40 : -40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -40 : 40, opacity: 0 }),
  };

  if (!show) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
        >
          <div className="absolute inset-0 bg-background/92 backdrop-blur-2xl" onClick={complete} />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome tutorial"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="rounded-2xl sm:rounded-3xl w-full max-w-[440px] relative overflow-hidden glow-cyan bg-card border border-border/60 outline-none"
            style={{
              boxShadow: "0 0 0 0.5px var(--glass-border), 0 8px 40px var(--glass-shadow-2), 0 25px 80px rgba(0,0,0,0.15), inset 0 0.5px 0 var(--glass-inset)",
            }}
          >
            <button
              onClick={complete}
              className="absolute top-3.5 right-3.5 p-1.5 text-muted-foreground/50 hover:text-foreground rounded-lg hover:bg-accent/40 transition-all z-20 ios-button"
              aria-label="Skip tutorial"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-5 sm:p-7">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  <div className="flex flex-col items-center text-center mb-5">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center border mb-4", current.accentBg, current.accentBorder)}>
                      <current.icon className={cn("w-7 h-7", current.accent)} />
                    </div>

                    <p className={cn("text-[10px] font-semibold uppercase tracking-[0.15em] mb-1.5", current.accent)}>
                      {step === 0 ? "Getting Started" : `Step ${step + 1} of ${STEPS.length}`}
                    </p>

                    <h2 className="text-[20px] sm:text-[22px] font-display font-bold text-foreground tracking-tight leading-tight">
                      {current.title}
                    </h2>

                    <p className="text-[12px] text-muted-foreground font-medium mt-0.5">
                      {current.subtitle}
                    </p>
                  </div>

                  <p className="text-[13px] sm:text-[14px] text-foreground/70 leading-relaxed text-center mb-4">
                    {current.description}
                  </p>

                  {current.features && (
                    <div className={cn("rounded-xl border p-3.5 space-y-2", current.accentBg, current.accentBorder)}>
                      {current.features.map((feature) => (
                        <div key={feature} className="flex items-center space-x-2.5">
                          <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", current.accent.replace("text-", "bg-"))} />
                          <span className="text-[12px] sm:text-[13px] text-foreground/80 font-medium">{feature}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-center gap-1.5 mt-6 mb-5">
                {STEPS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setDirection(i > step ? 1 : -1); setStep(i); }}
                    className={cn(
                      "h-[3px] rounded-full transition-all duration-300",
                      i === step ? "w-6 bg-primary" : "w-2 bg-accent hover:bg-accent/80"
                    )}
                    aria-label={`Go to step ${i + 1}`}
                  />
                ))}
              </div>

              <div className="flex gap-2.5">
                {step > 0 && (
                  <button
                    onClick={prev}
                    className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-accent/40 hover:bg-accent/60 text-foreground/70 border border-border/50 font-medium text-[13px] transition-all ios-button"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}
                <button
                  onClick={next}
                  className="flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl bg-primary text-white font-semibold text-[13px] transition-all ios-button shadow-lg shadow-primary/20"
                >
                  <span>{step === STEPS.length - 1 ? "Get Started" : "Next"}</span>
                  {step < STEPS.length - 1 && <ChevronRight className="w-3.5 h-3.5" />}
                  {step === STEPS.length - 1 && <Sparkles className="w-3.5 h-3.5" />}
                </button>
              </div>

              {step === 0 && (
                <button
                  onClick={complete}
                  className="w-full mt-2.5 text-center text-[12px] text-muted-foreground/50 hover:text-muted-foreground/70 transition-colors font-medium py-1"
                >
                  Skip tutorial
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
