import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, MessageSquare, Image as ImageIcon, CheckCircle, AlertTriangle, ShieldAlert, ShieldCheck, AlertOctagon, Activity, ChevronLeft, Copy, Download, ExternalLink, X, Zap, Brain, Eye, Lock, Wallet, User, Upload, FileText, EyeOff } from "lucide-react";
import { useAnalyzeThreat } from "@workspace/api-client-react";
import { cn, formatRiskScore } from "@/lib/utils";
import { Gauge } from "@/components/Gauge";
import { createWorker } from "tesseract.js";
import { jsPDF } from "jspdf";

const TABS = [
  { id: "url", label: "URL Scan", icon: Link2, placeholder: "https://example.com/login..." },
  { id: "message", label: "Message Analysis", icon: MessageSquare, placeholder: "Paste suspicious SMS, WhatsApp, or email text here..." },
  { id: "screenshot", label: "Screenshot", icon: ImageIcon, placeholder: "Upload a screenshot to extract and analyze text..." },
] as const;

const LOADING_STEPS = [
  "Initializing security engine...",
  "Running heuristic pattern analysis...",
  "Checking Google Safe Browsing...",
  "Executing AI threat classification...",
  "Calculating final risk score..."
];

const SUSPICIOUS_PATTERNS = [
  { pattern: /\b(urgent|immediately|right now|act now|expires today|last chance|final warning)\b/gi, tag: "Urgent Language" },
  { pattern: /\b(otp|password|pin|cvv|passcode|verification code|security code)\b/gi, tag: "Credential Request" },
  { pattern: /\b(bank|sbi|hdfc|icici|axis|rbi|reserve bank)\b/gi, tag: "Bank Reference" },
  { pattern: /\b(kyc|pan card|aadhaar|aadhar|identity verification)\b/gi, tag: "KYC/Identity" },
  { pattern: /\b(won|winner|lottery|prize|reward|congratulations|lucky draw|jackpot)\b/gi, tag: "Prize/Lottery" },
  { pattern: /\b(blocked|suspended|deactivated|frozen|terminated|closed)\b/gi, tag: "Account Threat" },
  { pattern: /\b(click here|click below|tap here|open link|visit link)\b/gi, tag: "Click Bait" },
  { pattern: /\b(transfer|payment|pay now|send money|upi|gpay|phonepe|paytm)\b/gi, tag: "Payment Request" },
  { pattern: /\b(delivery|courier|package|shipment|parcel|order)\b/gi, tag: "Delivery Scam" },
  { pattern: /\b(job|hiring|salary|income|earn|work from home|part.?time)\b/gi, tag: "Job Scam" },
  { pattern: /https?:\/\/[^\s]+/gi, tag: "Suspicious Link" },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } }
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<"url" | "message" | "screenshot">("url");
  const [content, setContent] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [privateMode, setPrivateMode] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync: analyze, isPending, data: result, reset } = useAnalyzeThreat();

  const handleImageUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      setIsOcrRunning(true);
      setOcrProgress(0);
      setOcrText("");

      let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
      try {
        worker = await createWorker("eng", 1, {
          logger: (m: any) => {
            if (m.status === "recognizing text") {
              setOcrProgress(Math.round(m.progress * 100));
            }
          },
        });
        const { data } = await worker.recognize(dataUrl);
        setOcrText(data.text);
        setContent(data.text);
      } catch (err) {
        console.error("OCR failed:", err);
        setOcrText("Failed to extract text. Please try pasting the text manually.");
      } finally {
        if (worker) await worker.terminate().catch(() => {});
        setIsOcrRunning(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleScan = async (isDemo = false) => {
    if (!content && !isDemo) return;

    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep(prev => Math.min(prev + 1, LOADING_STEPS.length - 1));
    }, 800);

    try {
      const scanType = activeTab === "screenshot" ? "ocr" : activeTab;
      await analyze({
        data: {
          type: scanType,
          content: isDemo ? "demo" : content,
          demoMode: isDemo,
          privateMode
        }
      });

      if (!privateMode && !isDemo) {
        try {
          const history = JSON.parse(localStorage.getItem("dk-scan-history") || "[]");
          history.unshift({ content: content.substring(0, 100), type: scanType, date: new Date().toISOString() });
          localStorage.setItem("dk-scan-history", JSON.stringify(history.slice(0, 20)));
        } catch {}
      }
    } catch (error) {
      console.error(error);
    } finally {
      clearInterval(interval);
    }
  };

  const getHighlightedContent = () => {
    if (!result) return null;
    const text = result.content;
    const highlights: { start: number; end: number; tag: string }[] = [];

    for (const sp of SUSPICIOUS_PATTERNS) {
      let match;
      const regex = new RegExp(sp.pattern.source, sp.pattern.flags);
      while ((match = regex.exec(text)) !== null) {
        highlights.push({ start: match.index, end: match.index + match[0].length, tag: sp.tag });
      }
    }

    if (highlights.length === 0) return null;

    highlights.sort((a, b) => a.start - b.start);
    const merged: typeof highlights = [];
    for (const h of highlights) {
      if (merged.length && h.start < merged[merged.length - 1].end) continue;
      merged.push(h);
    }

    const parts: React.ReactNode[] = [];
    let lastIdx = 0;
    const tags = new Set<string>();
    for (const h of merged) {
      if (h.start > lastIdx) parts.push(<span key={`t-${lastIdx}`} className="text-foreground/70">{text.slice(lastIdx, h.start)}</span>);
      tags.add(h.tag);
      parts.push(
        <span key={`h-${h.start}`} className="bg-destructive/20 text-destructive border-b border-destructive/40 font-semibold px-0.5 rounded-sm">
          {text.slice(h.start, h.end)}
        </span>
      );
      lastIdx = h.end;
    }
    if (lastIdx < text.length) parts.push(<span key="tail" className="text-foreground/70">{text.slice(lastIdx)}</span>);

    return { parts, tags: Array.from(tags) };
  };

  const generateReportText = () => {
    if (!result) return "";
    return `====================================================
  DigiKavach AI — Threat Analysis Report
  Powered by SyphusLabs | Developer: Vatsal Nath
====================================================

Input Type: ${result.inputType.toUpperCase()}
Content Analyzed: ${result.content}
Scan Time: ${new Date(result.timestamp).toLocaleString()}
Analysis Duration: ${result.analysisTime.toFixed(2)}s

----------------------------------------------------
  VERDICT
----------------------------------------------------
Threat Level:  ${result.threatLevel.toUpperCase()}
Risk Score:    ${result.riskScore}/100
Trust Score:   ${result.trustScore}/100
Confidence:    ${result.confidence}%
Scam Category: ${result.scamCategory}

----------------------------------------------------
  RED FLAGS (${result.redFlags.length})
----------------------------------------------------
${result.redFlags.length > 0 ? result.redFlags.map((f, i) => `  ${i + 1}. [${f.severity.toUpperCase()}] ${f.flag}`).join("\n") : "  None detected."}

----------------------------------------------------
  DETECTION PIPELINE
----------------------------------------------------
${result.pipeline.map(p => `  [${p.status.toUpperCase()}] ${p.name}: ${p.detail} (score: ${p.score})`).join("\n")}

----------------------------------------------------
  REASONING TREE
----------------------------------------------------
${result.reasoningTree.map(s => `  ${s}`).join("\n")}

----------------------------------------------------
  EXPLANATIONS
----------------------------------------------------
Technical: ${result.aiExplanation}

Simple: ${result.simpleExplanation}

Recommendation: ${result.safetyRecommendation}
${result.safeAlternative ? `\nSafe Alternative: ${result.safeAlternative}` : ""}
${result.googleSafeBrowsingResult ? `\nGoogle Safe Browsing: ${result.googleSafeBrowsingResult}` : ""}
${result.scamSimulation ? `
----------------------------------------------------
  SCAM SIMULATION
----------------------------------------------------
Data Theft Risk:       ${result.scamSimulation.dataTheftRisk}
Account Compromise:    ${result.scamSimulation.accountCompromiseRisk}
Financial Loss Risk:   ${result.scamSimulation.financialLossRisk}
Likely Outcome:        ${result.scamSimulation.likelyOutcome}` : ""}

====================================================
  Report to Cybercrime: https://cybercrime.gov.in
====================================================
`;
  };

  const handleCopyReport = () => {
    if (!result) return;
    navigator.clipboard.writeText(generateReportText());
  };

  const handleExportTxt = () => {
    if (!result) return;
    const blob = new Blob([generateReportText()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DigiKavach-Report-${result.id}-${result.threatLevel}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    const margin = 15;
    const pageW = doc.internal.pageSize.getWidth() - margin * 2;
    let y = margin;

    const addLine = (text: string, size = 10, bold = false, color: [number, number, number] = [220, 220, 230]) => {
      doc.setFontSize(size);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, pageW);
      for (const line of lines) {
        if (y > 275) { doc.addPage(); doc.setFillColor(15, 20, 35); doc.rect(0, 0, 210, 297, "F"); y = margin; }
        doc.text(line, margin, y);
        y += size * 0.5 + 2;
      }
    };

    doc.setFillColor(15, 20, 35);
    doc.rect(0, 0, 210, 297, "F");

    addLine("DigiKavach AI — Threat Analysis Report", 16, true, [6, 182, 212]);
    addLine("Powered by SyphusLabs | Developer: Vatsal Nath", 8, false, [120, 130, 160]);
    y += 5;

    addLine(`Threat Level: ${result.threatLevel.toUpperCase()}`, 14, true,
      result.threatLevel === "safe" ? [34, 197, 94] : result.threatLevel === "suspicious" ? [234, 179, 8] : [239, 68, 68]);
    addLine(`Risk Score: ${result.riskScore}/100  |  Trust Score: ${result.trustScore}/100  |  Confidence: ${result.confidence}%`, 10, false);
    addLine(`Category: ${result.scamCategory}`, 10, false);
    y += 3;
    addLine(`Content: ${result.content}`, 9, false, [160, 170, 190]);
    addLine(`Time: ${new Date(result.timestamp).toLocaleString()}`, 9, false, [160, 170, 190]);
    y += 5;

    addLine("Simple Explanation", 12, true, [6, 182, 212]);
    addLine(result.simpleExplanation, 10);
    y += 3;

    addLine("Recommendation", 12, true, [6, 182, 212]);
    addLine(result.safetyRecommendation, 10);
    y += 5;

    if (result.redFlags.length > 0) {
      addLine(`Red Flags (${result.redFlags.length})`, 12, true, [239, 68, 68]);
      result.redFlags.forEach((f, i) => addLine(`  ${i + 1}. [${f.severity.toUpperCase()}] ${f.flag}`, 9));
      y += 3;
    }

    addLine("Detection Pipeline", 12, true, [6, 182, 212]);
    result.pipeline.forEach(p => addLine(`  [${p.status.toUpperCase()}] ${p.name}: ${p.detail}`, 9));
    y += 3;

    addLine("Technical Analysis", 12, true, [6, 182, 212]);
    addLine(result.aiExplanation, 9);

    if (result.scamSimulation) {
      y += 5;
      addLine("Threat Simulation", 12, true, [239, 68, 68]);
      addLine(`Data Theft: ${result.scamSimulation.dataTheftRisk}`, 9);
      addLine(`Account Compromise: ${result.scamSimulation.accountCompromiseRisk}`, 9);
      addLine(`Financial Loss: ${result.scamSimulation.financialLossRisk}`, 9);
      addLine(`Likely Outcome: ${result.scamSimulation.likelyOutcome}`, 9);
    }

    y += 8;
    addLine("Report to Cybercrime: cybercrime.gov.in | Helpline: 1930", 9, true, [6, 182, 212]);

    doc.save(`DigiKavach-Report-${result.id}.pdf`);
  };

  const getThreatGlow = () => {
    if (!result) return "";
    if (result.threatLevel === "safe") return "glow-green";
    if (result.threatLevel === "suspicious") return "glow-yellow";
    return "glow-red";
  };

  const getThreatColor = () => {
    if (!result) return "text-primary";
    if (result.threatLevel === "safe") return "text-success";
    if (result.threatLevel === "suspicious") return "text-warning";
    return "text-destructive";
  };

  const getThreatBg = () => {
    if (!result) return "";
    if (result.threatLevel === "safe") return "from-success/10 to-success/5";
    if (result.threatLevel === "suspicious") return "from-warning/10 to-warning/5";
    return "from-destructive/10 to-destructive/5";
  };

  const getThreatBorder = () => {
    if (!result) return "";
    if (result.threatLevel === "safe") return "border-success/30";
    if (result.threatLevel === "suspicious") return "border-warning/30";
    return "border-destructive/30";
  };

  const highlighted = result ? getHighlightedContent() : null;

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            key="input-form"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto mt-8 md:mt-20"
          >
            <div className="text-center mb-10 md:mb-14">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
                <h1 className="text-4xl md:text-6xl font-display font-extrabold text-foreground mb-4 leading-tight">
                  Intelligent{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-primary">Digital Armor</span>
                </h1>
              </motion.div>
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Detect phishing links, scam messages, and malicious content instantly with our hybrid AI detection engine.
              </motion.p>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-1 relative overflow-hidden glow-cyan">
              <div className="absolute inset-0 animated-grid opacity-30 pointer-events-none" />

              <div className="relative bg-background/40 rounded-xl p-5 md:p-8 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex space-x-1 bg-secondary/60 p-1 rounded-lg overflow-x-auto flex-1 mr-3">
                    {TABS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setImagePreview(null); setOcrText(""); }}
                        className={cn(
                          "flex items-center space-x-2 px-3 py-2.5 rounded-md text-sm font-semibold transition-all duration-300 whitespace-nowrap flex-1 justify-center",
                          activeTab === tab.id
                            ? "bg-primary/15 text-primary shadow-sm border border-primary/20"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <tab.icon className="w-4 h-4" />
                        <span className="hidden sm:inline">{tab.label}</span>
                        <span className="sr-only sm:hidden">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setPrivateMode(!privateMode)}
                    className={cn(
                      "flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 border",
                      privateMode
                        ? "bg-success/10 text-success border-success/20"
                        : "bg-secondary/60 text-muted-foreground border-border/30 hover:text-foreground"
                    )}
                    title={privateMode ? "Private mode ON — scans not saved" : "Private mode OFF — scans saved to history"}
                  >
                    {privateMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{privateMode ? "Private" : "Normal"}</span>
                  </button>
                </div>

                {privateMode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mb-4 p-3 rounded-lg bg-success/5 border border-success/15 flex items-center space-x-2"
                  >
                    <Lock className="w-4 h-4 text-success shrink-0" />
                    <p className="text-xs text-foreground/70">
                      <span className="font-bold text-success">Private Scan Mode</span> — Your scans are not stored or shared. All analysis happens in real-time and results are discarded after you leave.
                    </p>
                  </motion.div>
                )}

                <div className="space-y-4">
                  {activeTab === "screenshot" ? (
                    <div className="space-y-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                      />
                      {!imagePreview ? (
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full h-36 border-2 border-dashed border-border/50 rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition-all"
                        >
                          <Upload className="w-8 h-8 mb-2" />
                          <span className="text-sm font-medium">Upload Screenshot</span>
                          <span className="text-xs mt-1">PNG, JPG, WebP supported</span>
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <div className="relative rounded-lg overflow-hidden border border-border/30">
                            <img src={imagePreview} alt="Screenshot" className="w-full max-h-48 object-contain bg-background/50" />
                            <button
                              onClick={() => { setImagePreview(null); setOcrText(""); setContent(""); }}
                              className="absolute top-2 right-2 p-1.5 bg-background/80 rounded-lg text-muted-foreground hover:text-foreground border border-border/30"
                              aria-label="Remove image"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          {isOcrRunning && (
                            <div className="p-3 rounded-lg bg-primary/5 border border-primary/15">
                              <div className="flex items-center space-x-2 mb-2">
                                <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                <span className="text-xs text-primary font-medium">Extracting text... {ocrProgress}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${ocrProgress}%` }} />
                              </div>
                            </div>
                          )}

                          {ocrText && !isOcrRunning && (
                            <div className="p-3 rounded-lg bg-secondary/30 border border-border/30">
                              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Extracted Text</p>
                              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto">{ocrText}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder={TABS.find(t => t.id === activeTab)?.placeholder}
                      className="w-full h-28 md:h-36 bg-background/80 border border-border/60 rounded-lg p-4 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all resize-none text-base"
                    />
                  )}

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleScan(false)}
                      disabled={isPending || !content || isOcrRunning}
                      className="w-full sm:flex-1 px-6 py-3.5 rounded-lg font-bold text-sm bg-gradient-to-r from-primary to-blue-500 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
                    >
                      {isPending ? (
                        <span className="flex items-center justify-center space-x-2">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Analyzing...</span>
                        </span>
                      ) : (
                        <span className="flex items-center justify-center space-x-2">
                          <Zap className="w-4 h-4" />
                          <span>Analyze Threat</span>
                        </span>
                      )}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleScan(true)}
                      disabled={isPending}
                      className="w-full sm:w-auto px-6 py-3.5 rounded-lg font-semibold text-sm bg-secondary/80 text-foreground hover:bg-secondary border border-border/50 transition-all duration-300"
                    >
                      Test Demo Scam
                    </motion.button>
                  </div>
                </div>

                {isPending && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10 bg-background/90 backdrop-blur-md flex flex-col items-center justify-center rounded-xl">
                    <div className="relative w-20 h-20 mb-6">
                      <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
                      <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                      <div className="absolute inset-2 rounded-full border-2 border-blue-400/30 border-b-transparent animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                      <ShieldAlert className="absolute inset-0 m-auto w-7 h-7 text-primary animate-pulse" />
                    </div>
                    <div className="h-6 overflow-hidden relative w-72 text-center">
                      <AnimatePresence mode="popLayout">
                        <motion.p key={loadingStep} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="font-mono text-xs text-primary/80 font-medium absolute inset-0">
                          {LOADING_STEPS[loadingStep]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                    <div className="mt-4 flex space-x-1">
                      {LOADING_STEPS.map((_, i) => (
                        <div key={i} className={cn("w-8 h-1 rounded-full transition-all duration-500", i <= loadingStep ? "bg-primary" : "bg-secondary")} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex items-center justify-center gap-6 mt-8 text-xs text-muted-foreground/50">
              <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> End-to-end secure</span>
              <span className="flex items-center gap-1.5"><Brain className="w-3 h-3" /> AI-powered</span>
              <span className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> Real-time</span>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="result-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="max-w-5xl mx-auto mt-2 md:mt-6">
            <motion.div {...fadeUp} className="mb-6">
              <button onClick={() => { reset(); setImagePreview(null); setOcrText(""); }} className="flex items-center space-x-2 text-muted-foreground hover:text-primary font-medium transition-all duration-300 group">
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>New Scan</span>
              </button>
            </motion.div>

            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-5">

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <motion.div variants={fadeUp} className={cn("lg:col-span-2 glass-card rounded-2xl p-6 md:p-8 relative overflow-hidden", getThreatGlow())}>
                  <div className={cn("absolute top-0 left-0 w-1 h-full rounded-r-full", getThreatColor().replace("text-", "bg-"))} />
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none", getThreatBg())} />

                  <div className="relative">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <motion.h2 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className={cn("text-3xl md:text-4xl font-display font-extrabold capitalize", getThreatColor())}>
                          {result.threatLevel}
                        </motion.h2>
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className={cn("inline-flex items-center space-x-2 px-3 py-1.5 rounded-full mt-2 text-xs font-bold border", getThreatBorder(), "bg-background/30")}>
                          <Activity className={cn("w-3.5 h-3.5", getThreatColor())} />
                          <span className="text-foreground">{result.scamCategory}</span>
                        </motion.div>
                      </div>
                      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 200 }}>
                        {result.threatLevel === "safe" ? (
                          <div className="w-14 h-14 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center">
                            <ShieldCheck className="w-8 h-8 text-success" />
                          </div>
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                            <AlertOctagon className="w-8 h-8 text-destructive" />
                          </div>
                        )}
                      </motion.div>
                    </div>

                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-base md:text-lg text-foreground/90 font-medium leading-relaxed mt-4">
                      {result.simpleExplanation}
                    </motion.p>

                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className={cn("mt-5 p-4 rounded-xl border", getThreatBorder(), "bg-background/30")}>
                      <p className="font-bold text-sm flex items-center space-x-2 text-foreground">
                        <ShieldAlert className={cn("w-4 h-4", getThreatColor())} />
                        <span>Recommendation</span>
                      </p>
                      <p className="mt-1.5 text-sm text-foreground/70 leading-relaxed">{result.safetyRecommendation}</p>
                      {result.safeAlternative && (
                        <a href={result.safeAlternative} target="_blank" rel="noreferrer" className="inline-flex items-center space-x-1.5 mt-3 text-success hover:underline font-bold text-sm group">
                          <span>Visit Safe Alternative</span>
                          <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      )}
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center space-y-6">
                  <Gauge value={result.riskScore} label="Risk Score" />
                  <div className="w-full h-px bg-border/30" />
                  <Gauge value={result.trustScore} label="Trust Score" isTrust />
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="text-center">
                    <span className="text-xs text-muted-foreground">Confidence: <span className="text-foreground/80 font-semibold">{result.confidence}%</span></span>
                  </motion.div>
                </motion.div>
              </div>

              {/* Highlighted Content */}
              {highlighted && (
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6">
                  <h3 className="text-base font-display font-bold mb-3 flex items-center text-foreground">
                    <div className="w-8 h-8 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center justify-center mr-3">
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    </div>
                    Suspicious Phrases Detected
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {highlighted.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-bold uppercase tracking-wider">{tag}</span>
                    ))}
                  </div>
                  <div className="p-4 rounded-lg bg-background/50 border border-border/30 text-sm leading-relaxed max-h-40 overflow-y-auto">
                    {highlighted.parts}
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6">
                  <h3 className="text-base font-display font-bold mb-5 flex items-center text-foreground">
                    <div className="w-8 h-8 rounded-lg bg-warning/10 border border-warning/20 flex items-center justify-center mr-3">
                      <AlertTriangle className="w-4 h-4 text-warning" />
                    </div>
                    Red Flags ({result.redFlags.length})
                  </h3>
                  {result.redFlags.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 text-muted-foreground/60">
                      <CheckCircle className="w-10 h-10 text-success/40 mb-2" />
                      <p className="text-sm">No suspicious patterns detected</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                      {result.redFlags.map((flag, idx) => (
                        <motion.div initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + idx * 0.08 }} key={idx} className={cn("flex items-start space-x-3 p-3 rounded-lg border", flag.severity === "critical" ? "bg-destructive/5 border-destructive/20" : flag.severity === "high" ? "bg-orange-500/5 border-orange-500/20" : flag.severity === "medium" ? "bg-warning/5 border-warning/20" : "bg-secondary/30 border-border/30")}>
                          <div className={cn("w-2 h-2 mt-1.5 rounded-full shrink-0", flag.severity === "critical" ? "bg-destructive shadow-[0_0_6px_rgba(239,68,68,0.8)]" : flag.severity === "high" ? "bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.8)]" : flag.severity === "medium" ? "bg-warning shadow-[0_0_6px_rgba(234,179,8,0.8)]" : "bg-primary")} />
                          <div>
                            <span className="text-sm text-foreground/90 leading-snug">{flag.flag}</span>
                            <span className={cn("ml-2 text-[10px] font-bold uppercase tracking-wider", flag.severity === "critical" ? "text-destructive" : flag.severity === "high" ? "text-orange-400" : flag.severity === "medium" ? "text-warning" : "text-primary")}>{flag.severity}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>

                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6 flex flex-col">
                  <h3 className="text-base font-display font-bold mb-5 flex items-center text-foreground">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mr-3">
                      <Brain className="w-4 h-4 text-primary" />
                    </div>
                    Detection Pipeline
                  </h3>
                  <div className="flex-1 bg-background/50 rounded-lg p-4 border border-border/30 font-mono text-xs overflow-y-auto max-h-[320px]">
                    <div className="text-primary/50 mb-3 text-[10px] uppercase tracking-widest">Pipeline Execution</div>
                    {result.pipeline.map((step, idx) => (
                      <motion.div key={idx} className="mb-2.5 flex items-start" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + idx * 0.1 }}>
                        <span className={cn("font-bold shrink-0 w-[70px]", step.status === "safe" ? "text-success" : step.status === "danger" ? "text-destructive" : step.status === "warning" ? "text-warning" : "text-primary")}>[{step.status.toUpperCase()}]</span>
                        <span className="text-muted-foreground/80 ml-1">{step.name}:</span>
                        <span className="text-foreground/80 ml-1">{step.detail}</span>
                      </motion.div>
                    ))}
                    <div className="text-primary/50 mt-5 mb-3 text-[10px] uppercase tracking-widest border-t border-border/30 pt-3">Reasoning Tree</div>
                    {result.reasoningTree.map((step, idx) => (
                      <motion.div key={idx} className="text-foreground/70 mb-1.5 pl-2 border-l-2 border-primary/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + idx * 0.05 }}>
                        {step}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {result.scamSimulation && (
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6 glow-red">
                  <h3 className="text-base font-display font-bold mb-5 flex items-center text-foreground">
                    <div className="w-8 h-8 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center justify-center mr-3">
                      <Eye className="w-4 h-4 text-destructive" />
                    </div>
                    Threat Simulation — What Could Happen
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                    <SimRisk icon={User} label="Data Theft" value={result.scamSimulation.dataTheftRisk} />
                    <SimRisk icon={Lock} label="Account Compromise" value={result.scamSimulation.accountCompromiseRisk} />
                    <SimRisk icon={Wallet} label="Financial Loss" value={result.scamSimulation.financialLossRisk} />
                  </div>
                  <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/15">
                    <p className="text-xs font-bold uppercase tracking-wider text-destructive/70 mb-1">Likely Outcome</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">{result.scamSimulation.likelyOutcome}</p>
                  </div>
                </motion.div>
              )}

              <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  <div className="flex-1">
                    <h3 className="text-base font-display font-bold mb-3 text-foreground flex items-center">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mr-3">
                        <Zap className="w-4 h-4 text-primary" />
                      </div>
                      AI Technical Summary
                    </h3>
                    <p className="text-sm text-foreground/70 leading-relaxed">{result.aiExplanation}</p>
                    {result.googleSafeBrowsingResult && (
                      <p className="text-sm text-foreground/70 mt-3">
                        <span className="font-semibold text-foreground/90">Google Safe Browsing:</span> {result.googleSafeBrowsingResult}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-row lg:flex-col gap-2 shrink-0 lg:min-w-[180px]">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCopyReport} className="flex items-center justify-center space-x-2 flex-1 lg:w-full py-3 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground border border-border/40 font-semibold text-sm transition-all">
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleExportTxt} className="flex items-center justify-center space-x-2 flex-1 lg:w-full py-3 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground border border-border/40 font-semibold text-sm transition-all">
                      <FileText className="w-4 h-4" />
                      <span>.txt</span>
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleExportPdf} className="flex items-center justify-center space-x-2 flex-1 lg:w-full py-3 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground border border-border/40 font-semibold text-sm transition-all">
                      <Download className="w-4 h-4" />
                      <span>PDF</span>
                    </motion.button>
                    {result.riskScore >= 50 && (
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setShowReportDialog(true)} className="flex items-center justify-center space-x-2 flex-1 lg:w-full py-3 rounded-lg bg-destructive/10 text-destructive border border-destructive/25 hover:bg-destructive hover:text-white font-bold text-sm transition-all duration-300">
                        <ShieldAlert className="w-4 h-4" />
                        <span className="hidden sm:inline">Report</span>
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReportDialog && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowReportDialog(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} className="glass-card p-6 md:p-8 rounded-2xl max-w-lg w-full relative glow-red" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowReportDialog(false)} className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground bg-secondary/50 hover:bg-secondary rounded-lg transition-colors" aria-label="Close report dialog">
                <X className="w-4 h-4" />
              </button>
              <h2 className="text-xl font-display font-bold text-destructive flex items-center mb-4">
                <AlertOctagon className="w-5 h-5 mr-2" />
                Report Malicious Activity
              </h2>
              <p className="text-sm text-foreground/70 mb-6">Report this threat to the National Cyber Crime Reporting Portal:</p>
              <div className="space-y-3 mb-6">
                {["Copy the threat analysis report", "Visit cybercrime.gov.in", "File a complaint with the report details"].map((step, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-xs">{i + 1}</div>
                    <p className="text-sm text-foreground/80">{step}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <motion.button whileTap={{ scale: 0.98 }} onClick={() => { handleCopyReport(); setShowReportDialog(false); }} className="flex-1 py-3 bg-secondary/60 rounded-lg font-semibold border border-border/40 text-sm text-foreground hover:bg-secondary">
                  Copy & Close
                </motion.button>
                <motion.a whileTap={{ scale: 0.98 }} href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="flex-1 py-3 bg-gradient-to-r from-primary to-blue-500 text-white rounded-lg font-bold text-sm text-center shadow-lg shadow-primary/25">
                  Go to Portal
                </motion.a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SimRisk({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  const severity = value.toLowerCase();
  const color = severity.includes("high") || severity.includes("critical") ? "text-destructive" : severity.includes("medium") ? "text-warning" : "text-success";
  const bg = severity.includes("high") || severity.includes("critical") ? "bg-destructive/8 border-destructive/15" : severity.includes("medium") ? "bg-warning/8 border-warning/15" : "bg-success/8 border-success/15";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn("p-4 rounded-lg border text-center", bg)}>
      <Icon className={cn("w-5 h-5 mx-auto mb-2", color)} />
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className={cn("text-sm font-bold", color)}>{value}</p>
    </motion.div>
  );
}
