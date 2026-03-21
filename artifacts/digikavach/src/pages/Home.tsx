import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, MessageSquare, Image as ImageIcon, CheckCircle, AlertTriangle, ShieldAlert, ShieldCheck, AlertOctagon, Activity, ChevronLeft, Copy, Download, ExternalLink, X, Zap, Brain, Eye, Lock, Wallet, User, Upload, FileText, EyeOff, Clipboard, Share2, TrendingUp } from "lucide-react";
import { useAnalyzeThreat } from "@workspace/api-client-react";
import { cn, formatRiskScore } from "@/lib/utils";
import { Gauge } from "@/components/Gauge";
import { createWorker } from "tesseract.js";
import { jsPDF } from "jspdf";

const TABS = [
  { id: "url", label: "URL", icon: Link2, placeholder: "https://example.com/login..." },
  { id: "message", label: "Message", icon: MessageSquare, placeholder: "Paste suspicious SMS, WhatsApp, or email text here..." },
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
  { pattern: /\b(click here|click below|tap here|open link|visit link|click and open)\b/gi, tag: "Click Bait" },
  { pattern: /\b(transfer|payment|pay now|send money|upi|gpay|phonepe|paytm)\b/gi, tag: "Payment Request" },
  { pattern: /\b(delivery|courier|package|shipment|parcel|order)\b/gi, tag: "Delivery Scam" },
  { pattern: /\b(job|hiring|salary|income|earn|work from home|part.?time)\b/gi, tag: "Job Scam" },
  { pattern: /https?:\/\/[^\s]+/gi, tag: "Suspicious Link" },
  { pattern: /\.apk\b/gi, tag: "Malware/APK" },
  { pattern: /\b(download.{0,15}(apk|app|application))\b/gi, tag: "Malware Download" },
  { pattern: /\b(rto|traffic.?(violation|challan|fine|police)|e.?challan)\b/gi, tag: "Govt Impersonation" },
  { pattern: /\b(fine.{0,8}(amount|rs|₹|\d)|challan|penalty)\b/gi, tag: "Fake Fine/Penalty" },
  { pattern: /\b(avoid.{0,10}(legal|arrest|action|fir)|legal action|fir|arrest|warrant|court)\b/gi, tag: "Legal Threat" },
  { pattern: /\b(cctv|captured|recorded|evidence|footage)\b/gi, tag: "Fake Evidence" },
  { pattern: /\b(vehicle.?owner|dear.?vehicle)\b/gi, tag: "Impersonation" },
];

const ease = [0.25, 0.1, 0.25, 1] as const;

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } }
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
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [liveStats, setLiveStats] = useState({ totalScans: 0, threats: 0 });

  const { mutateAsync: analyze, isPending, data: result, reset } = useAnalyzeThreat();

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}api/stats`.replace(/\/\//g, "/"))
      .then(r => r.json())
      .then(d => setLiveStats({ totalScans: d.totalScans || 0, threats: d.threatsDetected || 0 }))
      .catch(() => {});
  }, [result]);

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setContent(text);
    } catch {
      /* clipboard permission denied */
    }
  };

  const handleShareResult = async () => {
    if (!result) return;
    const shareText = `DigiKavach AI Alert\n\nThreat Level: ${result.threatLevel.toUpperCase()}\nRisk Score: ${result.riskScore}/100\nCategory: ${result.scamCategory}\n\n${result.simpleExplanation}\n\nContent Scanned: ${result.content.substring(0, 120)}...\n\nStay safe! Scan suspicious content at DigiKavach.AI\nReport to: cybercrime.gov.in | Helpline: 1930`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "DigiKavach AI — Threat Alert", text: shareText });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {}
  
  };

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
        worker = await createWorker("eng+hin", 1, {
          logger: (m: any) => {
            if (m.status === "recognizing text") {
              setOcrProgress(Math.round(m.progress * 100));
            }
          },
        });
        await worker.setParameters({
          tessedit_pageseg_mode: "6" as any,
        });
        const { data } = await worker.recognize(dataUrl);
        const cleaned = data.text
          .replace(/\r\n/g, "\n")
          .replace(/\n{3,}/g, "\n\n")
          .replace(/[|}{[\]]/g, "")
          .trim();
        setOcrText(cleaned);
        setContent(cleaned);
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
    }, 600);
    const minDelay = new Promise(resolve => setTimeout(resolve, LOADING_STEPS.length * 600));
    try {
      const scanType = activeTab === "screenshot" ? "ocr" : activeTab;
      const [result] = await Promise.all([
        analyze({ data: { type: scanType, content: isDemo ? "demo" : content, demoMode: isDemo, privateMode } }),
        minDelay,
      ]);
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
      if (h.start > lastIdx) parts.push(<span key={`t-${lastIdx}`} className="text-foreground/60">{text.slice(lastIdx, h.start)}</span>);
      tags.add(h.tag);
      parts.push(
        <span key={`h-${h.start}`} className="bg-destructive/15 text-destructive font-medium px-0.5 rounded">
          {text.slice(h.start, h.end)}
        </span>
      );
      lastIdx = h.end;
    }
    if (lastIdx < text.length) parts.push(<span key="tail" className="text-foreground/60">{text.slice(lastIdx)}</span>);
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

Threat Level:  ${result.threatLevel.toUpperCase()}
Risk Score:    ${result.riskScore}/100
Trust Score:   ${result.trustScore}/100
Confidence:    ${result.confidence}%
Scam Category: ${result.scamCategory}

Red Flags (${result.redFlags.length}):
${result.redFlags.length > 0 ? result.redFlags.map((f, i) => `  ${i + 1}. [${f.severity.toUpperCase()}] ${f.flag}`).join("\n") : "  None detected."}

Pipeline:
${result.pipeline.map(p => `  [${p.status.toUpperCase()}] ${p.name}: ${p.detail}`).join("\n")}

Explanation: ${result.simpleExplanation}
Recommendation: ${result.safetyRecommendation}
${result.safeAlternative ? `Safe Alternative: ${result.safeAlternative}` : ""}
${result.googleSafeBrowsingResult ? `Google Safe Browsing: ${result.googleSafeBrowsingResult}` : ""}
${result.scamSimulation ? `
Threat Simulation:
  Data Theft: ${result.scamSimulation.dataTheftRisk}
  Account Compromise: ${result.scamSimulation.accountCompromiseRisk}
  Financial Loss: ${result.scamSimulation.financialLossRisk}
  Likely Outcome: ${result.scamSimulation.likelyOutcome}` : ""}

Report to Cybercrime: https://cybercrime.gov.in | Helpline: 1930
`;
  };

  const handleCopyReport = () => { if (result) navigator.clipboard.writeText(generateReportText()); };

  const handleExportTxt = () => {
    if (!result) return;
    const blob = new Blob([generateReportText()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DigiKavach-Report-${result.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    const margin = 16;
    const pageW = doc.internal.pageSize.getWidth() - margin * 2;
    let y = margin;
    const addLine = (text: string, size = 10, bold = false, color: [number, number, number] = [210, 215, 225]) => {
      doc.setFontSize(size);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, pageW);
      for (const line of lines) {
        if (y > 275) { doc.addPage(); doc.setFillColor(14, 16, 22); doc.rect(0, 0, 210, 297, "F"); y = margin; }
        doc.text(line, margin, y);
        y += size * 0.5 + 2;
      }
    };
    doc.setFillColor(14, 16, 22);
    doc.rect(0, 0, 210, 297, "F");
    addLine("DigiKavach AI — Threat Report", 18, true, [6, 182, 212]);
    addLine("SyphusLabs | Developer: Vatsal Nath", 8, false, [100, 110, 130]);
    y += 6;
    addLine(`${result.threatLevel.toUpperCase()}`, 16, true,
      result.threatLevel === "safe" ? [52, 211, 153] : result.threatLevel === "suspicious" ? [251, 191, 36] : [248, 113, 113]);
    addLine(`Risk: ${result.riskScore}/100  |  Trust: ${result.trustScore}/100  |  Confidence: ${result.confidence}%`, 10);
    addLine(`Category: ${result.scamCategory}`, 10);
    y += 4;
    addLine(`Content: ${result.content}`, 9, false, [140, 150, 170]);
    addLine(`Time: ${new Date(result.timestamp).toLocaleString()}`, 9, false, [140, 150, 170]);
    y += 6;
    addLine("Explanation", 12, true, [6, 182, 212]);
    addLine(result.simpleExplanation, 10);
    y += 3;
    addLine("Recommendation", 12, true, [6, 182, 212]);
    addLine(result.safetyRecommendation, 10);
    y += 4;
    if (result.redFlags.length > 0) {
      addLine(`Red Flags (${result.redFlags.length})`, 12, true, [248, 113, 113]);
      result.redFlags.forEach((f, i) => addLine(`  ${i + 1}. [${f.severity.toUpperCase()}] ${f.flag}`, 9));
      y += 3;
    }
    addLine("Detection Pipeline", 12, true, [6, 182, 212]);
    result.pipeline.forEach(p => addLine(`  [${p.status.toUpperCase()}] ${p.name}: ${p.detail}`, 9));
    if (result.scamSimulation) {
      y += 4;
      addLine("Threat Simulation", 12, true, [248, 113, 113]);
      addLine(`Data Theft: ${result.scamSimulation.dataTheftRisk}`, 9);
      addLine(`Account Compromise: ${result.scamSimulation.accountCompromiseRisk}`, 9);
      addLine(`Financial Loss: ${result.scamSimulation.financialLossRisk}`, 9);
      addLine(`Likely Outcome: ${result.scamSimulation.likelyOutcome}`, 9);
    }
    y += 6;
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
    if (result.threatLevel === "safe") return "from-success/8 to-transparent";
    if (result.threatLevel === "suspicious") return "from-warning/8 to-transparent";
    return "from-destructive/8 to-transparent";
  };
  const getThreatBorder = () => {
    if (!result) return "";
    if (result.threatLevel === "safe") return "border-success/20";
    if (result.threatLevel === "suspicious") return "border-warning/20";
    return "border-destructive/20";
  };

  const highlighted = result ? getHighlightedContent() : null;

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            key="input-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.4, ease }}
            className="max-w-2xl mx-auto mt-6 md:mt-24"
          >
            <div className="text-center mb-8 md:mb-16">
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease }}
                className="text-[2rem] sm:text-[2.5rem] md:text-[3.5rem] font-display font-extrabold text-foreground leading-[1.1] tracking-tight"
              >
                Intelligent{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-primary">
                  Digital Armor
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.5 }}
                className="text-[15px] md:text-[17px] text-muted-foreground max-w-md mx-auto mt-4 leading-relaxed"
              >
                Detect phishing links, scam messages, and malicious content with AI-powered analysis.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="glass-card rounded-2xl relative overflow-hidden glow-cyan"
            >
              <div className="absolute inset-0 animated-grid opacity-20 pointer-events-none" />

              <div className="relative p-5 md:p-7">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex bg-accent/30 rounded-xl p-0.5 border border-border/40">
                    {TABS.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setImagePreview(null); setOcrText(""); }}
                        className={cn(
                          "flex items-center space-x-1.5 px-3.5 py-2 rounded-[10px] text-[13px] font-medium transition-all duration-200 ios-segment",
                          activeTab === tab.id
                            ? "ios-segment-active text-primary"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <tab.icon className="w-[14px] h-[14px]" />
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setPrivateMode(!privateMode)}
                    className={cn(
                      "flex items-center space-x-1.5 px-3 py-2 rounded-[10px] text-[12px] font-medium transition-all duration-200 ios-button border",
                      privateMode
                        ? "bg-success/8 text-success border-success/15"
                        : "bg-accent/30 text-muted-foreground border-border/40 hover:text-foreground"
                    )}
                    title={privateMode ? "Private mode ON" : "Private mode OFF"}
                  >
                    {privateMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{privateMode ? "Private" : "Normal"}</span>
                  </button>
                </div>

                <AnimatePresence>
                  {privateMode && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease }}
                      className="mb-4 overflow-hidden"
                    >
                      <div className="flex items-center space-x-2 p-3 rounded-xl bg-success/5 border border-success/10">
                        <Lock className="w-3.5 h-3.5 text-success shrink-0" />
                        <p className="text-[12px] text-foreground/60">
                          <span className="font-semibold text-success">Private Mode</span> — Scans are not stored. Results discarded after you leave.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {liveStats.totalScans > 0 && (
                  <div className="flex items-center justify-center gap-4 mb-4 text-[11px] text-muted-foreground/50 font-medium">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                      <span className="text-foreground/50 font-semibold">{liveStats.totalScans.toLocaleString()}</span> scans performed
                    </span>
                    <span className="w-px h-3 bg-border/40" />
                    <span className="flex items-center gap-1.5">
                      <TrendingUp className="w-3 h-3 text-destructive/60" />
                      <span className="text-foreground/50 font-semibold">{liveStats.threats.toLocaleString()}</span> threats blocked
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  {activeTab === "screenshot" ? (
                    <div className="space-y-3">
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
                      {!imagePreview ? (
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full h-36 border border-dashed border-border/60 rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/20 transition-all duration-300 ios-button"
                        >
                          <Upload className="w-7 h-7 mb-2 opacity-60" />
                          <span className="text-[13px] font-medium">Upload Screenshot</span>
                          <span className="text-[11px] mt-0.5 opacity-50">PNG, JPG, WebP</span>
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <div className="relative rounded-xl overflow-hidden border border-border/50">
                            <img src={imagePreview} alt="Screenshot" className="w-full max-h-48 object-contain bg-muted/50" />
                            <button
                              onClick={() => { setImagePreview(null); setOcrText(""); setContent(""); }}
                              className="absolute top-2 right-2 p-1.5 bg-muted/80 backdrop-blur-xl rounded-lg text-white/70 hover:text-white ios-button"
                              aria-label="Remove image"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {isOcrRunning && (
                            <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
                              <div className="flex items-center space-x-2 mb-2">
                                <div className="w-3.5 h-3.5 border-[1.5px] border-primary/30 border-t-primary rounded-full animate-spin" />
                                <span className="text-[12px] text-primary font-medium">Extracting text... {ocrProgress}%</span>
                              </div>
                              <div className="w-full h-1 bg-accent/30 rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${ocrProgress}%` }} />
                              </div>
                            </div>
                          )}
                          {ocrText && !isOcrRunning && (
                            <div className="p-3 rounded-xl bg-accent/20 border border-border/40">
                              <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold mb-1.5">Extracted Text</p>
                              <p className="text-[13px] text-foreground/70 leading-relaxed whitespace-pre-wrap max-h-28 overflow-y-auto">{ocrText}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder={TABS.find(t => t.id === activeTab)?.placeholder}
                        className="w-full h-28 md:h-32 bg-accent/20 border border-border/50 rounded-xl p-4 pr-12 text-foreground placeholder:text-muted-foreground/40 focus:outline-none transition-all resize-none text-[15px] leading-relaxed ios-input"
                      />
                      {!content && (
                        <button
                          onClick={handlePasteFromClipboard}
                          className="absolute top-3 right-3 p-2 rounded-lg bg-accent/40 hover:bg-primary/15 text-muted-foreground hover:text-primary border border-border/40 transition-all duration-200 ios-button"
                          title="Paste from clipboard"
                        >
                          <Clipboard className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-center gap-2.5">
                    <button
                      onClick={() => handleScan(false)}
                      disabled={isPending || !content || isOcrRunning}
                      className="w-full sm:flex-1 px-6 py-3 rounded-xl font-semibold text-[14px] bg-primary text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 ios-button shadow-lg shadow-primary/15"
                    >
                      {isPending ? (
                        <span className="flex items-center justify-center space-x-2">
                          <span className="w-4 h-4 border-[1.5px] border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Analyzing...</span>
                        </span>
                      ) : (
                        <span className="flex items-center justify-center space-x-2">
                          <Zap className="w-4 h-4" />
                          <span>Analyze Threat</span>
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => handleScan(true)}
                      disabled={isPending}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl font-medium text-[14px] bg-accent/30 text-foreground/80 hover:bg-accent/40 border border-border/50 transition-all duration-200 ios-button"
                    >
                      Try Demo
                    </button>
                  </div>
                </div>

                {isPending && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-10 bg-background/92 backdrop-blur-2xl flex flex-col items-center justify-center rounded-2xl">
                    <div className="relative w-16 h-16 mb-6">
                      <div className="absolute inset-0 rounded-full border-[1.5px] border-primary/15" />
                      <div className="absolute inset-0 rounded-full border-[1.5px] border-primary border-t-transparent animate-spin" />
                      <ShieldAlert className="absolute inset-0 m-auto w-6 h-6 text-primary/60" />
                    </div>
                    <div className="h-5 overflow-hidden relative w-64 text-center">
                      <AnimatePresence mode="popLayout">
                        <motion.p key={loadingStep} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} className="font-mono text-[11px] text-primary/60 font-medium absolute inset-0">
                          {LOADING_STEPS[loadingStep]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                    <div className="mt-4 flex space-x-1">
                      {LOADING_STEPS.map((_, i) => (
                        <div key={i} className={cn("w-7 h-[3px] rounded-full transition-all duration-500", i <= loadingStep ? "bg-primary" : "bg-accent/40")} />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex items-center justify-center gap-6 mt-8 text-[11px] text-muted-foreground/40 font-medium">
              <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> Secure</span>
              <span className="flex items-center gap-1.5"><Brain className="w-3 h-3" /> AI-Powered</span>
              <span className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> Real-time</span>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="result-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="max-w-4xl mx-auto mt-2 md:mt-4">
            <motion.div {...fadeUp} className="mb-6">
              <button onClick={() => { reset(); setImagePreview(null); setOcrText(""); }} className="flex items-center space-x-1.5 text-muted-foreground hover:text-primary font-medium text-[13px] transition-all duration-200 ios-button group">
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>New Scan</span>
              </button>
            </motion.div>

            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <motion.div variants={fadeUp} className={cn("lg:col-span-2 glass-card rounded-2xl p-6 relative overflow-hidden", getThreatGlow())}>
                  <div className={cn("absolute inset-0 bg-gradient-to-br pointer-events-none", getThreatBg())} />
                  <div className="relative">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <motion.h2 initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, ease }} className={cn("text-3xl md:text-4xl font-display font-extrabold capitalize tracking-tight", getThreatColor())}>
                          {result.threatLevel}
                        </motion.h2>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className={cn("inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg mt-2 text-[11px] font-semibold border", getThreatBorder(), "bg-accent/20")}>
                          <Activity className={cn("w-3 h-3", getThreatColor())} />
                          <span className="text-foreground/80">{result.scamCategory}</span>
                        </motion.div>
                      </div>
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }}>
                        {result.threatLevel === "safe" ? (
                          <div className="w-12 h-12 rounded-2xl bg-success/8 border border-success/15 flex items-center justify-center">
                            <ShieldCheck className="w-6 h-6 text-success" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-destructive/8 border border-destructive/15 flex items-center justify-center">
                            <AlertOctagon className="w-6 h-6 text-destructive" />
                          </div>
                        )}
                      </motion.div>
                    </div>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-[15px] md:text-[16px] text-foreground/80 font-medium leading-relaxed mt-4">
                      {result.simpleExplanation}
                    </motion.p>
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className={cn("mt-5 p-4 rounded-xl border", getThreatBorder(), "bg-accent/20")}>
                      <p className="font-semibold text-[13px] flex items-center space-x-2 text-foreground/90">
                        <ShieldAlert className={cn("w-3.5 h-3.5", getThreatColor())} />
                        <span>Recommendation</span>
                      </p>
                      <p className="mt-1.5 text-[13px] text-foreground/60 leading-relaxed">{result.safetyRecommendation}</p>
                      {result.safeAlternative && (
                        <a href={result.safeAlternative} target="_blank" rel="noreferrer" className="inline-flex items-center space-x-1 mt-2.5 text-success hover:underline font-semibold text-[13px] group">
                          <span>Safe Alternative</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5 flex flex-col items-center justify-center space-y-5">
                  <Gauge value={result.riskScore} label="Risk Score" />
                  <div className="w-full h-px bg-accent/30" />
                  <Gauge value={result.trustScore} label="Trust Score" isTrust />
                  <span className="text-[11px] text-muted-foreground/50">Confidence: <span className="text-foreground/70 font-semibold">{result.confidence}%</span></span>
                </motion.div>
              </div>

              {highlighted && (
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
                  <h3 className="text-[14px] font-display font-bold mb-3 flex items-center text-foreground">
                    <div className="w-7 h-7 rounded-[10px] bg-destructive/8 border border-destructive/12 flex items-center justify-center mr-2.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                    </div>
                    Suspicious Phrases
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {highlighted.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-md bg-destructive/8 border border-destructive/12 text-destructive text-[10px] font-semibold uppercase tracking-wider">{tag}</span>
                    ))}
                  </div>
                  <div className="p-3.5 rounded-xl bg-accent/20 border border-border/40 text-[13px] leading-relaxed max-h-36 overflow-y-auto">
                    {highlighted.parts}
                  </div>
                </motion.div>
              )}

              {result.redFlags.length > 0 && (
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
                  <h3 className="text-[14px] font-display font-bold mb-4 flex items-center text-foreground">
                    <div className="w-7 h-7 rounded-[10px] bg-primary/8 border border-primary/12 flex items-center justify-center mr-2.5">
                      <Activity className="w-3.5 h-3.5 text-primary" />
                    </div>
                    Threat Breakdown
                  </h3>
                  <div className="space-y-2.5">
                    {(() => {
                      const cats: Record<string, { count: number; maxSeverity: string }> = {};
                      result.redFlags.forEach(f => {
                        const tag = f.flag.split("(")[0].trim();
                        if (!cats[tag]) cats[tag] = { count: 0, maxSeverity: f.severity };
                        cats[tag].count++;
                        if (["critical","high","medium","low"].indexOf(f.severity) < ["critical","high","medium","low"].indexOf(cats[tag].maxSeverity)) cats[tag].maxSeverity = f.severity;
                      });
                      const maxCount = Math.max(...Object.values(cats).map(c => c.count));
                      return Object.entries(cats).slice(0, 6).map(([tag, info], idx) => (
                        <motion.div key={tag} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + idx * 0.05 }} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-foreground/70 font-medium truncate max-w-[80%]">{tag}</span>
                            <span className={cn("font-bold uppercase text-[9px] tracking-wider", info.maxSeverity === "critical" ? "text-destructive" : info.maxSeverity === "high" ? "text-orange-400" : info.maxSeverity === "medium" ? "text-warning" : "text-primary")}>{info.maxSeverity}</span>
                          </div>
                          <div className="w-full h-2 bg-accent/30 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(info.count / maxCount) * 100}%` }}
                              transition={{ delay: 0.3 + idx * 0.08, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                              className={cn("h-full rounded-full", info.maxSeverity === "critical" ? "bg-destructive" : info.maxSeverity === "high" ? "bg-orange-400" : info.maxSeverity === "medium" ? "bg-warning" : "bg-primary")}
                            />
                          </div>
                        </motion.div>
                      ));
                    })()}
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
                  <h3 className="text-[14px] font-display font-bold mb-4 flex items-center text-foreground">
                    <div className="w-7 h-7 rounded-[10px] bg-warning/8 border border-warning/12 flex items-center justify-center mr-2.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-warning" />
                    </div>
                    Red Flags <span className="text-muted-foreground/40 font-normal ml-1.5">({result.redFlags.length})</span>
                  </h3>
                  {result.redFlags.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-28 text-muted-foreground/40">
                      <CheckCircle className="w-8 h-8 text-success/30 mb-2" />
                      <p className="text-[13px]">No suspicious patterns</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                      {result.redFlags.map((flag, idx) => (
                        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + idx * 0.05, ease }} key={idx} className={cn("flex items-start space-x-2.5 p-3 rounded-xl border transition-colors", flag.severity === "critical" ? "bg-destructive/4 border-destructive/12" : flag.severity === "high" ? "bg-orange-500/4 border-orange-500/12" : flag.severity === "medium" ? "bg-warning/4 border-warning/12" : "bg-accent/20 border-border/40")}>
                          <div className={cn("w-1.5 h-1.5 mt-1.5 rounded-full shrink-0", flag.severity === "critical" ? "bg-destructive" : flag.severity === "high" ? "bg-orange-400" : flag.severity === "medium" ? "bg-warning" : "bg-primary")} />
                          <div>
                            <span className="text-[13px] text-foreground/80 leading-snug">{flag.flag}</span>
                            <span className={cn("ml-1.5 text-[9px] font-bold uppercase tracking-wider", flag.severity === "critical" ? "text-destructive/70" : flag.severity === "high" ? "text-orange-400/70" : flag.severity === "medium" ? "text-warning/70" : "text-primary/70")}>{flag.severity}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>

                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5 flex flex-col">
                  <h3 className="text-[14px] font-display font-bold mb-4 flex items-center text-foreground">
                    <div className="w-7 h-7 rounded-[10px] bg-primary/8 border border-primary/12 flex items-center justify-center mr-2.5">
                      <Brain className="w-3.5 h-3.5 text-primary" />
                    </div>
                    Detection Pipeline
                  </h3>
                  <div className="flex-1 bg-accent/15 rounded-xl p-3.5 border border-border/40 font-mono text-[11px] overflow-y-auto max-h-[280px]">
                    <div className="text-primary/40 mb-2.5 text-[9px] uppercase tracking-[0.2em] font-sans font-semibold">Pipeline</div>
                    {result.pipeline.map((step, idx) => (
                      <motion.div key={idx} className="mb-2 flex items-start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + idx * 0.06 }}>
                        <span className={cn("font-semibold shrink-0 w-[62px]", step.status === "safe" ? "text-success" : step.status === "danger" ? "text-destructive" : step.status === "warning" ? "text-warning" : "text-primary")}>[{step.status.toUpperCase()}]</span>
                        <span className="text-muted-foreground/60 ml-1">{step.name}:</span>
                        <span className="text-foreground/60 ml-1">{step.detail}</span>
                      </motion.div>
                    ))}
                    <div className="text-primary/40 mt-4 mb-2.5 text-[9px] uppercase tracking-[0.2em] font-sans font-semibold border-t border-border/40 pt-3">Reasoning</div>
                    {result.reasoningTree.map((step, idx) => (
                      <motion.div key={idx} className="text-foreground/50 mb-1 pl-2 border-l border-primary/10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + idx * 0.03 }}>
                        {step}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {result.scamSimulation && (
                <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5 glow-red">
                  <h3 className="text-[14px] font-display font-bold mb-4 flex items-center text-foreground">
                    <div className="w-7 h-7 rounded-[10px] bg-destructive/8 border border-destructive/12 flex items-center justify-center mr-2.5">
                      <Eye className="w-3.5 h-3.5 text-destructive" />
                    </div>
                    What Could Happen
                  </h3>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <SimRisk icon={User} label="Data Theft" value={result.scamSimulation.dataTheftRisk} />
                    <SimRisk icon={Lock} label="Account Risk" value={result.scamSimulation.accountCompromiseRisk} />
                    <SimRisk icon={Wallet} label="Financial Loss" value={result.scamSimulation.financialLossRisk} />
                  </div>
                  <div className="p-3.5 rounded-xl bg-destructive/4 border border-destructive/10">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-destructive/50 mb-1">Likely Outcome</p>
                    <p className="text-[13px] text-foreground/70 leading-relaxed">{result.scamSimulation.likelyOutcome}</p>
                  </div>
                </motion.div>
              )}

              <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
                <div className="flex flex-col lg:flex-row gap-5">
                  <div className="flex-1">
                    <h3 className="text-[14px] font-display font-bold mb-2.5 text-foreground flex items-center">
                      <div className="w-7 h-7 rounded-[10px] bg-primary/8 border border-primary/12 flex items-center justify-center mr-2.5">
                        <Zap className="w-3.5 h-3.5 text-primary" />
                      </div>
                      Technical Summary
                    </h3>
                    <p className="text-[13px] text-foreground/60 leading-relaxed">{result.aiExplanation}</p>
                    {result.googleSafeBrowsingResult && (
                      <p className="text-[13px] text-foreground/60 mt-2.5">
                        <span className="font-semibold text-foreground/80">Safe Browsing:</span> {result.googleSafeBrowsingResult}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-row lg:flex-col gap-2 shrink-0 lg:min-w-[160px]">
                    <ActionBtn icon={Copy} label="Copy" onClick={handleCopyReport} />
                    <ActionBtn icon={FileText} label=".txt" onClick={handleExportTxt} />
                    <ActionBtn icon={Download} label="PDF" onClick={handleExportPdf} />
                    <button onClick={handleShareResult} className="flex items-center justify-center space-x-1.5 flex-1 lg:w-full py-2.5 rounded-xl bg-primary/8 text-primary border border-primary/12 hover:bg-primary hover:text-white font-semibold text-[13px] transition-all duration-200 ios-button">
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{shared ? "Shared!" : "Share"}</span>
                    </button>
                    {result.riskScore >= 50 && (
                      <button onClick={() => setShowReportDialog(true)} className="flex items-center justify-center space-x-1.5 flex-1 lg:w-full py-2.5 rounded-xl bg-destructive/8 text-destructive border border-destructive/12 hover:bg-destructive hover:text-white font-semibold text-[13px] transition-all duration-200 ios-button">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Report</span>
                      </button>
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-muted/80 backdrop-blur-xl" onClick={() => setShowReportDialog(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="glass-card p-6 rounded-2xl max-w-md w-full relative glow-red" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShowReportDialog(false)} className="absolute top-4 right-4 p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent/30 transition-all ios-button" aria-label="Close">
                <X className="w-3.5 h-3.5" />
              </button>
              <h2 className="text-[17px] font-display font-bold text-destructive flex items-center mb-3">
                <AlertOctagon className="w-5 h-5 mr-2" />
                Report Threat
              </h2>
              <p className="text-[13px] text-foreground/60 mb-5">Report to the National Cyber Crime Portal:</p>
              <div className="space-y-2.5 mb-5">
                {["Copy the analysis report", "Visit cybercrime.gov.in", "File a complaint"].map((step, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-full bg-primary/8 border border-primary/12 text-primary flex items-center justify-center shrink-0 font-bold text-[11px]">{i + 1}</div>
                    <p className="text-[13px] text-foreground/70">{step}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2.5">
                <button onClick={() => { handleCopyReport(); setShowReportDialog(false); }} className="flex-1 py-2.5 bg-accent/30 rounded-xl font-medium border border-border/50 text-[13px] text-foreground transition-all ios-button hover:bg-accent/40">
                  Copy & Close
                </button>
                <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="flex-1 py-2.5 bg-primary text-white rounded-xl font-semibold text-[13px] text-center shadow-lg shadow-primary/15 ios-button">
                  Go to Portal
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionBtn({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center justify-center space-x-1.5 flex-1 lg:w-full py-2.5 rounded-xl bg-accent/30 hover:bg-accent/40 text-foreground/80 border border-border/40 font-medium text-[13px] transition-all duration-200 ios-button">
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}

function SimRisk({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  const severity = value.toLowerCase();
  const color = severity.includes("high") || severity.includes("critical") ? "text-destructive" : severity.includes("medium") ? "text-warning" : "text-success";
  const bg = severity.includes("high") || severity.includes("critical") ? "bg-destructive/5 border-destructive/10" : severity.includes("medium") ? "bg-warning/5 border-warning/10" : "bg-success/5 border-success/10";
  return (
    <div className={cn("p-3 rounded-xl border text-center", bg)}>
      <Icon className={cn("w-4 h-4 mx-auto mb-1.5", color)} />
      <p className="text-[10px] text-muted-foreground/50 mb-0.5">{label}</p>
      <p className={cn("text-[12px] font-semibold", color)}>{value}</p>
    </div>
  );
}
