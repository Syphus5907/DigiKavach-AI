import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, MessageSquare, Image as ImageIcon, CheckCircle, AlertTriangle, ShieldAlert, ShieldCheck, AlertOctagon, Activity, ChevronRight, Copy, Download, ExternalLink, X } from "lucide-react";
import { useAnalyzeThreat } from "@workspace/api-client-react";
import { cn, formatRiskScore } from "@/lib/utils";
import { Gauge } from "@/components/Gauge";

const TABS = [
  { id: "url", label: "URL Scan", icon: Link2, placeholder: "https://example.com/login..." },
  { id: "message", label: "Message Analysis", icon: MessageSquare, placeholder: "Paste suspicious SMS, WhatsApp, or email text here..." },
  { id: "ocr", label: "Screenshot Text", icon: ImageIcon, placeholder: "Paste extracted text from a screenshot..." },
] as const;

const LOADING_STEPS = [
  "Initializing security engine...",
  "Running heuristic pattern analysis...",
  "Checking Google Safe Browsing...",
  "Executing AI threat classification...",
  "Calculating final risk score..."
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"url" | "message" | "ocr">("url");
  const [content, setContent] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const [showReportDialog, setShowReportDialog] = useState(false);

  const { mutateAsync: analyze, isPending, data: result, reset } = useAnalyzeThreat();

  const handleScan = async (isDemo = false) => {
    if (!content && !isDemo) return;
    
    // Simulate loading steps for UX
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep(prev => Math.min(prev + 1, LOADING_STEPS.length - 1));
    }, 800);

    try {
      await analyze({
        data: {
          type: activeTab,
          content: isDemo ? "demo" : content,
          demoMode: isDemo
        }
      });
    } catch (error) {
      console.error(error);
    } finally {
      clearInterval(interval);
    }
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
    alert("Report copied to clipboard!");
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

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div 
            key="input-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-3xl mx-auto mt-12 md:mt-24"
          >
            {/* Hero Header */}
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-display font-extrabold text-foreground mb-4">
                Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Digital Armor</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Detect phishing links, scam messages, and malicious content instantly with our hybrid AI detection engine.
              </p>
            </div>

            {/* Input Card */}
            <div className="glass-panel p-2 md:p-4 rounded-3xl relative overflow-hidden">
              {/* Background glow */}
              <div className="absolute -inset-[100px] bg-primary/10 blur-3xl rounded-full opacity-50 pointer-events-none" />
              
              <div className="relative bg-background/50 rounded-2xl border border-border/50 p-6 md:p-8 backdrop-blur-sm">
                
                {/* Tabs */}
                <div className="flex space-x-2 bg-secondary/50 p-1.5 rounded-xl mb-6 overflow-x-auto hide-scrollbar">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap",
                        activeTab === tab.id 
                          ? "bg-card text-primary shadow-sm" 
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      )}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Input Area */}
                <div className="space-y-4">
                  <div className="relative">
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder={TABS.find(t => t.id === activeTab)?.placeholder}
                      className="w-full h-32 md:h-40 bg-background border-2 border-border rounded-xl p-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none text-lg"
                    />
                    {activeTab === 'ocr' && (
                      <div className="absolute bottom-4 right-4 flex items-center space-x-2 text-xs text-muted-foreground bg-secondary/80 px-3 py-1.5 rounded-md backdrop-blur-md">
                        <ImageIcon className="w-4 h-4" />
                        <span>Extract text from image and paste</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                    <button
                      onClick={() => handleScan(false)}
                      disabled={isPending || !content}
                      className="w-full sm:w-auto flex-1 px-8 py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-blue-600 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      {isPending ? "Scanning..." : "Analyze Threat"}
                    </button>
                    <button
                      onClick={() => handleScan(true)}
                      disabled={isPending}
                      className="w-full sm:w-auto px-8 py-4 rounded-xl font-semibold text-lg bg-secondary text-foreground hover:bg-secondary/80 border border-border transition-all"
                    >
                      Test with Demo Scam
                    </button>
                  </div>
                </div>

                {/* Loading Overlay */}
                {isPending && (
                  <div className="absolute inset-0 z-10 bg-background/80 backdrop-blur-md flex flex-col items-center justify-center rounded-2xl">
                    <div className="relative w-20 h-20 mb-6">
                      <div className="absolute inset-0 rounded-full border-4 border-secondary"></div>
                      <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                      <ShieldAlert className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                    </div>
                    <div className="h-6 overflow-hidden relative w-64 text-center">
                      <AnimatePresence mode="popLayout">
                        <motion.p
                          key={loadingStep}
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -20, opacity: 0 }}
                          className="font-mono text-sm text-primary font-medium absolute inset-0"
                        >
                          {LOADING_STEPS[loadingStep]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="result-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-5xl mx-auto mt-4 md:mt-8 space-y-6"
          >
            {/* Header Action */}
            <button 
              onClick={() => reset()}
              className="flex items-center space-x-2 text-muted-foreground hover:text-foreground font-medium transition-colors"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span>New Scan</span>
            </button>

            {/* Top Cards: Scores & Primary Verdict */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Verdict Card */}
              <div className="lg:col-span-2 glass-panel rounded-3xl p-8 relative overflow-hidden flex flex-col justify-center">
                <div className={cn(
                  "absolute top-0 left-0 w-2 h-full",
                  result.threatLevel === 'safe' ? "bg-success" : 
                  result.threatLevel === 'suspicious' ? "bg-warning" : 
                  "bg-destructive"
                )} />
                
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-4xl font-display font-extrabold text-foreground mb-2 capitalize">
                      {result.threatLevel}
                    </h2>
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-secondary border border-border text-sm font-semibold">
                      <Activity className="w-4 h-4 text-primary" />
                      <span>{result.scamCategory}</span>
                    </div>
                  </div>
                  {result.threatLevel === 'safe' ? (
                    <ShieldCheck className="w-16 h-16 text-success opacity-80" />
                  ) : (
                    <AlertOctagon className="w-16 h-16 text-destructive opacity-80" />
                  )}
                </div>

                <p className="text-xl text-muted-foreground font-medium leading-relaxed mt-4">
                  {result.simpleExplanation}
                </p>
                
                <div className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary-foreground">
                  <p className="font-semibold flex items-center space-x-2">
                    <ShieldAlert className="w-5 h-5 text-primary" />
                    <span>Recommendation</span>
                  </p>
                  <p className="mt-1 text-sm opacity-90">{result.safetyRecommendation}</p>
                  {result.safeAlternative && (
                    <a href={result.safeAlternative} target="_blank" rel="noreferrer" className="inline-flex items-center space-x-1 mt-3 text-success hover:underline font-bold text-sm">
                      <span>Visit Safe Alternative</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Score Gauges */}
              <div className="glass-panel rounded-3xl p-8 flex flex-col items-center justify-center space-y-8">
                <Gauge value={result.riskScore} label="Risk Score" />
                <div className="w-full h-px bg-border/50" />
                <Gauge value={result.trustScore} label="Trust Score" isTrust />
              </div>

            </div>

            {/* Detailed Analysis Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Red Flags */}
              <div className="glass-panel rounded-3xl p-6 md:p-8">
                <h3 className="text-xl font-display font-bold mb-6 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-warning" />
                  Identified Red Flags
                </h3>
                {result.redFlags.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                    <CheckCircle className="w-12 h-12 text-success mb-3 opacity-50" />
                    <p>No suspicious patterns detected.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {result.redFlags.map((flag, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={idx} 
                        className="flex items-start space-x-3 p-3 rounded-lg bg-secondary/50 border border-border"
                      >
                        <div className={cn(
                          "w-2 h-2 mt-1.5 rounded-full shrink-0",
                          flag.severity === 'critical' ? "bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.8)]" :
                          flag.severity === 'high' ? "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]" :
                          flag.severity === 'medium' ? "bg-warning shadow-[0_0_8px_rgba(234,179,8,0.8)]" :
                          "bg-primary"
                        )} />
                        <span className="text-sm text-foreground/90 leading-snug">{flag.flag}</span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reasoning Tree & Pipeline */}
              <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col">
                <h3 className="text-xl font-display font-bold mb-6 flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-primary" />
                  Engine Breakdown
                </h3>
                <div className="flex-1 bg-black/40 rounded-xl p-4 border border-border/50 font-mono text-xs overflow-y-auto">
                  <div className="text-primary/70 mb-2">// Pipeline Execution Log</div>
                  {result.pipeline.map((step, idx) => (
                    <div key={idx} className="mb-2">
                      <span className={cn(
                        "font-bold",
                        step.status === 'safe' ? "text-success" : 
                        step.status === 'danger' ? "text-destructive" : 
                        step.status === 'warning' ? "text-warning" : "text-primary"
                      )}>[{step.status.toUpperCase()}]</span> 
                      <span className="text-muted-foreground ml-2">{step.name}:</span>
                      <span className="text-foreground ml-2">{step.detail}</span>
                    </div>
                  ))}
                  
                  <div className="text-primary/70 mt-6 mb-2">// Logic Tree</div>
                  {result.reasoningTree.map((step, idx) => (
                    <div key={idx} className="text-foreground/80 mb-1 opacity-80 pl-2 border-l-2 border-primary/30">
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Explanation & Actions */}
              <div className="glass-panel rounded-3xl p-6 md:p-8 md:col-span-2">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1">
                    <h3 className="text-lg font-display font-bold mb-3 text-foreground">AI Technical Summary</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {result.aiExplanation}
                    </p>
                    {result.googleSafeBrowsingResult && (
                      <p className="text-sm text-muted-foreground mt-2">
                        <span className="font-semibold text-foreground">Safe Browsing Intel:</span> {result.googleSafeBrowsingResult}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-3 shrink-0 min-w-[200px]">
                    <button 
                      onClick={handleCopyReport}
                      className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground border border-border font-semibold transition-all"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Report</span>
                    </button>
                    <button 
                      onClick={handleExportTxt}
                      className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground border border-border font-semibold transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export .txt</span>
                    </button>
                    {result.riskScore >= 50 && (
                      <button 
                        onClick={() => setShowReportDialog(true)}
                        className="flex items-center justify-center space-x-2 w-full py-3 rounded-xl bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive hover:text-destructive-foreground font-bold transition-all shadow-[0_0_15px_rgba(239,68,68,0.1)] hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Report to Cybercrime</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cybercrime Report Modal */}
      {showReportDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel p-8 rounded-3xl max-w-lg w-full relative"
          >
            <button 
              onClick={() => setShowReportDialog(false)}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground bg-secondary rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-2xl font-display font-bold text-destructive flex items-center mb-4">
              <AlertOctagon className="w-6 h-6 mr-2" />
              Report Malicious Activity
            </h2>
            <p className="text-muted-foreground mb-6">
              You're about to report this to the National Cyber Crime Reporting Portal. Here are your next steps:
            </p>
            <div className="space-y-4 mb-8">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">1</div>
                <p className="text-sm">Copy the threat analysis report to your clipboard.</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">2</div>
                <p className="text-sm">Go to <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="text-primary hover:underline font-semibold">cybercrime.gov.in</a></p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">3</div>
                <p className="text-sm">File a complaint and paste the report details in the description.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => { handleCopyReport(); setShowReportDialog(false); }}
                className="flex-1 py-3 bg-secondary rounded-xl font-semibold border border-border"
              >
                Copy & Close
              </button>
              <a 
                href="https://cybercrime.gov.in" 
                target="_blank" 
                rel="noreferrer"
                className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl font-bold text-center shadow-lg shadow-primary/25"
              >
                Go to Portal
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
