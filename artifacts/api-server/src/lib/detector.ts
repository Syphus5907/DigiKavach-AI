function getConfig() {
  return {
    GOOGLE_SAFE_BROWSING_API_KEY: process.env.GOOGLE_SAFE_BROWSING_API_KEY || "",
    HUGGINGFACE_API_KEY: process.env.HUGGINGFACE_API_KEY || "",
    GOOGLE_SAFE_BROWSING_URL: "https://safebrowsing.googleapis.com/v4/threatMatches:find",
    HUGGINGFACE_MODEL: "facebook/bart-large-mnli",
  };
}

const TRUSTED_DOMAINS = new Set([
  "google.com", "www.google.com", "gmail.com", "youtube.com", "maps.google.com",
  "amazon.com", "amazon.in", "flipkart.com", "myntra.com",
  "facebook.com", "instagram.com", "twitter.com", "x.com", "linkedin.com",
  "microsoft.com", "apple.com", "github.com", "stackoverflow.com",
  "wikipedia.org", "reddit.com", "netflix.com", "spotify.com",
  "sbi.co.in", "hdfcbank.com", "icicibank.com", "axisbank.com",
  "paytm.com", "phonepe.com", "gpay.com", "razorpay.com",
  "irctc.co.in", "uidai.gov.in", "incometax.gov.in", "cybercrime.gov.in",
  "meesho.com", "snapdeal.com", "zomato.com", "swiggy.com",
  "bajajfinserv.in", "policybazaar.com", "lenskart.com",
  "naukri.com", "linkedin.com", "indeed.com", "glassdoor.com",
  "truecaller.com", "jio.com", "airtel.com", "vodafone.in", "bsnl.co.in",
  "whatsapp.com", "telegram.org", "discord.com", "zoom.us",
  "dropbox.com", "drive.google.com", "docs.google.com",
]);

const SUSPICIOUS_TLDS = new Set([
  ".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top", ".click",
  ".info", ".biz", ".work", ".online", ".site", ".website",
  ".loan", ".win", ".download", ".stream", ".racing", ".bid", ".accountant",
  ".faith", ".party", ".trade", ".review", ".cricket",
]);

const SUSPICIOUS_KEYWORDS_URL = [
  "verify", "login", "secure", "update", "otp", "kyc", "bank",
  "account", "confirm", "reward", "prize", "claim", "free", "lucky",
  "winner", "password", "signin", "sign-in", "blocked", "suspended",
  "unlock", "validate", "cashback", "offer", "bonus",
];

const BRAND_KEYWORDS = [
  "paypal", "amazon", "flipkart", "sbi", "hdfc", "icici", "axis",
  "paytm", "google", "facebook", "instagram", "whatsapp", "netflix",
  "apple", "microsoft", "naukri", "linkedin", "irctc", "uidai",
  "aadhar", "aadhaar", "pan", "income-tax", "gst",
];

interface WeightedPattern {
  pattern: RegExp;
  weight: number;
  category: string;
  flag: string;
}

const MESSAGE_PATTERNS: WeightedPattern[] = [
  { pattern: /\b(urgent|immediately|act now|last chance|expires today|within \d+ hours?)\b/gi, weight: 15, category: "urgency", flag: "Urgency language detected" },
  { pattern: /\b(your account (has been|is) (blocked|suspended|locked|disabled))\b/gi, weight: 20, category: "fear", flag: "Account block threat" },
  { pattern: /\b(enter your? (otp|pin|password|cvv|card number))\b/gi, weight: 25, category: "credential", flag: "OTP/credential request" },
  { pattern: /\b(click (the )?link|visit (the )?link|open (the )?link)\b/gi, weight: 10, category: "link_bait", flag: "Suspicious link instruction" },
  { pattern: /\b(you (have won|are selected|are eligible) for? (a |the )?(prize|reward|lottery|gift|cashback|offer))\b/gi, weight: 22, category: "lottery", flag: "Lottery/prize scam" },
  { pattern: /\b(send money|transfer (rs|₹|\$|usd)|pay now|payment (required|pending|due))\b/gi, weight: 20, category: "financial", flag: "Financial pressure tactic" },
  { pattern: /\b(job offer|work from home|earn (rs|₹)?\d+|per day|per week|part time|data entry)\b/gi, weight: 15, category: "job_scam", flag: "Job scam pattern" },
  { pattern: /\b(your (kyc|aadhar|pan|document) (is )?incomplete|complete your kyc)\b/gi, weight: 22, category: "kyc", flag: "Fake KYC request" },
  { pattern: /\b(delivery (failed|pending|held|on hold)|your (package|parcel|courier|shipment) (is|has))\b/gi, weight: 12, category: "delivery", flag: "Delivery scam pattern" },
  { pattern: /\b(refund (of|for)? ?(rs|₹|\$)?\d+|claim your refund|tax refund)\b/gi, weight: 18, category: "refund", flag: "Refund scam tactic" },
  { pattern: /\b(verify (your )?(account|identity|phone|email|bank))\b/gi, weight: 15, category: "verify", flag: "Identity verification scam" },
  { pattern: /\b(congratulations|congrats).{0,50}(won|selected|chosen|eligible|reward)\b/gi, weight: 20, category: "congrats_scam", flag: "Congratulations scam opener" },
  { pattern: /\b(bit\.ly|tinyurl|t\.co|goo\.gl|ow\.ly|rb\.gy|cutt\.ly|is\.gd)\b/gi, weight: 18, category: "shortlink", flag: "URL shortener detected (hides real destination)" },
  { pattern: /\b(dear (customer|user|sir|ma'am|valued))\b/gi, weight: 8, category: "generic", flag: "Generic salutation (common in phishing)" },
  { pattern: /\b(not? (official|registered|authentic))\b/gi, weight: 5, category: "disclaimer", flag: "Suspicious disclaimer" },
  { pattern: /\b(bank (account|details|information) (required|needed|update))\b/gi, weight: 25, category: "bank", flag: "Banking credential request" },
  { pattern: /\b(free (wifi|recharge|data|gift|iphone|mobile))\b/gi, weight: 18, category: "free_bait", flag: "Free item bait" },
  { pattern: /\b(from: (rbi|irdai|sebi|nsdl|cdsl|epfo|lic) )\b/gi, weight: 20, category: "impersonation", flag: "Government/institution impersonation" },
  { pattern: /\b(your sim (will be|is being|is) (blocked|deactivated|disconnected))\b/gi, weight: 22, category: "sim_block", flag: "SIM blocking threat" },
  { pattern: /\b(emi|loan (approved|offer|instant)|get ?(rs|₹)?\d+ loan)\b/gi, weight: 10, category: "loan_scam", flag: "Loan scam pattern" },
];

function extractDomain(url: string): string {
  try {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    const u = new URL(url);
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return url.toLowerCase();
  }
}

function getDomainEntropy(domain: string): number {
  const freq: Record<string, number> = {};
  for (const c of domain) {
    freq[c] = (freq[c] || 0) + 1;
  }
  let entropy = 0;
  const len = domain.length;
  for (const count of Object.values(freq)) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function getSubdomainCount(url: string): number {
  try {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    const u = new URL(url);
    const parts = u.hostname.split(".");
    return Math.max(0, parts.length - 2);
  } catch {
    return 0;
  }
}

export interface RedFlag {
  flag: string;
  severity: "low" | "medium" | "high" | "critical";
}

export interface PipelineStep {
  name: string;
  status: "safe" | "warning" | "danger" | "info";
  detail: string;
  score: number;
}

export interface ScamSimulation {
  dataTheftRisk: string;
  accountCompromiseRisk: string;
  financialLossRisk: string;
  likelyOutcome: string;
}

export interface DetectionResult {
  riskScore: number;
  trustScore: number;
  threatLevel: "safe" | "suspicious" | "phishing" | "scam" | "critical";
  scamCategory: string;
  confidence: number;
  redFlags: RedFlag[];
  aiExplanation: string;
  simpleExplanation: string;
  safetyRecommendation: string;
  safeAlternative: string | null;
  pipeline: PipelineStep[];
  reasoningTree: string[];
  scamSimulation: ScamSimulation | null;
  googleSafeBrowsingResult: string | null;
  analysisTime: number;
}

async function checkGoogleSafeBrowsing(url: string): Promise<{ threat: boolean; detail: string }> {
  const cfg = getConfig();
  const apiKey = cfg.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey) return { threat: false, detail: "API key not configured" };
  try {
    const resp = await fetch(`${cfg.GOOGLE_SAFE_BROWSING_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client: { clientId: "digikavach-ai", clientVersion: "1.0.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: [{ url }],
        },
      }),
      signal: AbortSignal.timeout(5000),
    });
    const data = await resp.json() as { matches?: Array<{ threatType: string }> };
    if (data.matches && data.matches.length > 0) {
      return { threat: true, detail: `Threat detected: ${data.matches[0].threatType}` };
    }
    return { threat: false, detail: "No threats found in Google Safe Browsing" };
  } catch {
    return { threat: false, detail: "Google Safe Browsing check timed out or failed" };
  }
}

async function runHuggingFaceClassification(text: string): Promise<{ label: string; score: number } | null> {
  const cfg = getConfig();
  const apiKey = cfg.HUGGINGFACE_API_KEY;
  if (!apiKey) return null;
  try {
    const candidateLabels = ["phishing", "fake banking alert", "job scam", "delivery scam", "lottery scam", "safe message"];
    const resp = await fetch(`https://api-inference.huggingface.co/models/${cfg.HUGGINGFACE_MODEL}`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: text.slice(0, 500), parameters: { candidate_labels: candidateLabels } }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await resp.json() as { labels?: string[]; scores?: number[] };
    if (data.labels && data.scores) {
      return { label: data.labels[0], score: data.scores[0] };
    }
    return null;
  } catch {
    return null;
  }
}

function analyzeUrl(url: string): { score: number; flags: RedFlag[]; pipeline: PipelineStep[]; category: string; safeAlternative: string | null } {
  const flags: RedFlag[] = [];
  const pipeline: PipelineStep[] = [];
  let score = 0;
  let category = "Unknown";
  let safeAlternative: string | null = null;

  const domain = extractDomain(url);
  const hasHttps = url.startsWith("https://");
  const subdomainCount = getSubdomainCount(url);
  const entropy = getDomainEntropy(domain);

  if (TRUSTED_DOMAINS.has(domain)) {
    pipeline.push({ name: "Domain Whitelist", status: "safe", detail: `${domain} is a trusted domain`, score: 0 });
    return { score: 0, flags: [], pipeline, category: "Trusted Domain", safeAlternative: null };
  }

  const tld = "." + domain.split(".").pop()!;
  if (SUSPICIOUS_TLDS.has(tld)) {
    score += 30;
    flags.push({ flag: `Suspicious TLD: ${tld} (commonly used in free/malicious domains)`, severity: "high" });
    pipeline.push({ name: "TLD Check", status: "danger", detail: `Suspicious TLD ${tld}`, score: 30 });
  } else {
    pipeline.push({ name: "TLD Check", status: "safe", detail: `TLD ${tld} is acceptable`, score: 0 });
  }

  if (!hasHttps) {
    score += 20;
    flags.push({ flag: "No HTTPS — connection is not encrypted", severity: "high" });
    pipeline.push({ name: "HTTPS Check", status: "danger", detail: "Missing HTTPS encryption", score: 20 });
  } else {
    pipeline.push({ name: "HTTPS Check", status: "safe", detail: "HTTPS is present", score: 0 });
  }

  if (subdomainCount > 2) {
    score += 15 * (subdomainCount - 2);
    flags.push({ flag: `Excessive subdomains (${subdomainCount}) — suspicious URL structure`, severity: "medium" });
    pipeline.push({ name: "Subdomain Analysis", status: "warning", detail: `${subdomainCount} subdomains detected`, score: 15 });
  } else {
    pipeline.push({ name: "Subdomain Analysis", status: "safe", detail: "Subdomain count normal", score: 0 });
  }

  if (entropy > 4.5) {
    score += 15;
    flags.push({ flag: "High domain entropy — randomly generated domain (bot-like)", severity: "medium" });
    pipeline.push({ name: "Domain Entropy", status: "warning", detail: `High randomness in domain (${entropy.toFixed(2)})`, score: 15 });
  } else {
    pipeline.push({ name: "Domain Entropy", status: "safe", detail: "Domain looks normal", score: 0 });
  }

  const urlLower = url.toLowerCase();
  const matchedKeywords = SUSPICIOUS_KEYWORDS_URL.filter(k => urlLower.includes(k));
  if (matchedKeywords.length > 0) {
    const kScore = Math.min(matchedKeywords.length * 10, 30);
    score += kScore;
    flags.push({ flag: `Suspicious path keywords: ${matchedKeywords.join(", ")}`, severity: "high" });
    pipeline.push({ name: "URL Path Analysis", status: "danger", detail: `Keywords: ${matchedKeywords.join(", ")}`, score: kScore });
  } else {
    pipeline.push({ name: "URL Path Analysis", status: "safe", detail: "No suspicious path keywords", score: 0 });
  }

  const matchedBrands = BRAND_KEYWORDS.filter(b => domain.includes(b));
  if (matchedBrands.length > 0 && !TRUSTED_DOMAINS.has(domain)) {
    score += 30;
    flags.push({ flag: `Brand impersonation detected: "${matchedBrands.join(", ")}" in URL`, severity: "critical" });
    category = "Brand Impersonation / Phishing";
    safeAlternative = `https://www.${matchedBrands[0]}.com`;
    pipeline.push({ name: "Brand Check", status: "danger", detail: `Impersonating: ${matchedBrands.join(", ")}`, score: 30 });
  } else {
    pipeline.push({ name: "Brand Check", status: "safe", detail: "No brand impersonation found", score: 0 });
  }

  if (category === "Unknown") {
    if (matchedKeywords.includes("kyc")) category = "Fake KYC";
    else if (matchedKeywords.includes("otp") || matchedKeywords.includes("login")) category = "Phishing Login Page";
    else if (matchedKeywords.includes("bank")) category = "Fake Banking";
    else if (score > 0) category = "Suspicious URL";
    else category = "Unknown";
  }

  return { score, flags, pipeline, category, safeAlternative };
}

function analyzeMessage(text: string): { score: number; flags: RedFlag[]; pipeline: PipelineStep[]; category: string; safeAlternative: string | null } {
  const flags: RedFlag[] = [];
  let totalScore = 0;
  const categories: Record<string, number> = {};

  for (const { pattern, weight, category, flag } of MESSAGE_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) {
      const contribution = Math.min(weight * matches.length, weight * 2);
      totalScore += contribution;
      categories[category] = (categories[category] || 0) + contribution;
      flags.push({
        flag: `${flag} (${matches.length} instance${matches.length > 1 ? "s" : ""})`,
        severity: weight >= 20 ? "critical" : weight >= 15 ? "high" : weight >= 10 ? "medium" : "low",
      });
    }
  }

  const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "generic";
  const categoryMap: Record<string, string> = {
    urgency: "Urgency Scam", fear: "Account Threat Scam", credential: "Credential Phishing",
    lottery: "Lottery Scam", financial: "Financial Fraud", job_scam: "Job Scam",
    kyc: "Fake KYC Request", delivery: "Delivery Scam", refund: "Refund Fraud",
    verify: "Identity Verification Scam", congrats_scam: "Prize/Gift Scam",
    shortlink: "Suspicious Link", bank: "Fake Banking Alert", sim_block: "SIM Block Threat",
    loan_scam: "Loan Scam", free_bait: "Free Bait Scam", impersonation: "Government Impersonation",
    generic: "Generic Scam Message",
  };

  const pipeline: PipelineStep[] = [
    {
      name: "Keyword Analysis",
      status: flags.length === 0 ? "safe" : totalScore > 40 ? "danger" : "warning",
      detail: flags.length > 0 ? `${flags.length} suspicious pattern(s) found` : "No scam patterns found",
      score: Math.min(totalScore, 60),
    },
    {
      name: "Pattern Grouping",
      status: Object.keys(categories).length > 2 ? "danger" : Object.keys(categories).length > 0 ? "warning" : "safe",
      detail: `Categories detected: ${Object.keys(categories).map(c => categoryMap[c] || c).join(", ") || "None"}`,
      score: Object.keys(categories).length * 5,
    },
  ];

  return {
    score: Math.min(totalScore, 90),
    flags,
    pipeline,
    category: categoryMap[topCategory] || "Suspicious Message",
    safeAlternative: null,
  };
}

function buildScamSimulation(threatLevel: string, category: string): ScamSimulation | null {
  if (threatLevel === "safe") return null;
  const isHigh = threatLevel === "phishing" || threatLevel === "critical";
  return {
    dataTheftRisk: isHigh ? "High — personal data, banking details, OTP could be stolen" : "Moderate — email/phone may be harvested",
    accountCompromiseRisk: isHigh ? "Critical — full account takeover likely" : "Low to Moderate",
    financialLossRisk: category.includes("Banking") || category.includes("KYC") || category.includes("Financial") ? "High — direct financial theft possible" : "Low to Moderate",
    likelyOutcome: isHigh
      ? "If engaged, attacker gains access to credentials or bank account. Immediate financial and identity theft risk."
      : "Clicking may install tracking cookies, harvest your number, or redirect to a second-stage phishing site.",
  };
}

function buildReasoningTree(flags: RedFlag[], hfLabel: string | null, sbResult: string | null, score: number): string[] {
  const tree: string[] = [];
  tree.push(`Step 1 — Input Received: Content analyzed for threat indicators`);
  tree.push(`Step 2 — Heuristic Scan: ${flags.length} flag(s) detected from pattern analysis`);
  if (flags.length > 0) {
    flags.slice(0, 3).forEach((f, i) => tree.push(`  └─ Flag ${i + 1}: ${f.flag}`));
  }
  if (hfLabel) tree.push(`Step 3 — AI Classification: Model classified as "${hfLabel}"`);
  else tree.push(`Step 3 — AI Classification: Skipped (no API key configured)`);
  tree.push(`Step 4 — Threat Intelligence: ${sbResult ?? "Safe Browsing not checked (URL only)"}`);
  tree.push(`Step 5 — Final Score Calculation: Combined risk score = ${Math.round(score)}/100`);
  tree.push(`Step 6 — Verdict: ${score < 25 ? "SAFE — Low threat probability" : score < 50 ? "SUSPICIOUS — Caution advised" : score < 70 ? "SCAM/PHISHING DETECTED" : "CRITICAL THREAT"}`);
  return tree;
}

export async function detect(type: "url" | "message" | "ocr", content: string): Promise<DetectionResult> {
  const start = Date.now();
  let score = 0;
  let flags: RedFlag[] = [];
  let pipeline: PipelineStep[] = [];
  let category = "Unknown";
  let safeAlternative: string | null = null;
  let sbResult: string | null = null;

  if (type === "url") {
    const urlResult = analyzeUrl(content);
    score = urlResult.score;
    flags = urlResult.flags;
    pipeline = urlResult.pipeline;
    category = urlResult.category;
    safeAlternative = urlResult.safeAlternative;

    if (score < 80) {
      const sb = await checkGoogleSafeBrowsing(content);
      sbResult = sb.detail;
      if (sb.threat) {
        score = Math.min(score + 40, 100);
        flags.push({ flag: "Google Safe Browsing: THREAT DETECTED", severity: "critical" });
        pipeline.push({ name: "Threat Intelligence", status: "danger", detail: sb.detail, score: 40 });
      } else {
        pipeline.push({ name: "Threat Intelligence", status: "safe", detail: sb.detail, score: 0 });
      }
    } else {
      pipeline.push({ name: "Threat Intelligence", status: "info", detail: "Skipped — score already critical", score: 0 });
    }
  } else {
    const msgResult = analyzeMessage(content);
    score = msgResult.score;
    flags = msgResult.flags;
    pipeline = msgResult.pipeline;
    category = msgResult.category;
    safeAlternative = msgResult.safeAlternative;
    pipeline.push({ name: "Threat Intelligence", status: "info", detail: "N/A for message input", score: 0 });
  }

  const hf = await runHuggingFaceClassification(content);
  let hfLabel: string | null = null;
  if (hf) {
    hfLabel = hf.label;
    if (hf.label !== "safe message" && hf.score > 0.6) {
      score = Math.min(score + Math.round(hf.score * 15), 100);
      pipeline.push({ name: "AI Classification", status: "warning", detail: `AI: "${hf.label}" (${Math.round(hf.score * 100)}% confidence)`, score: Math.round(hf.score * 15) });
    } else {
      pipeline.push({ name: "AI Classification", status: hf.label === "safe message" ? "safe" : "info", detail: `AI: "${hf.label}"`, score: 0 });
    }
  } else {
    pipeline.push({ name: "AI Classification", status: "info", detail: "Hugging Face key not configured — skipped", score: 0 });
  }

  score = Math.min(Math.round(score), 100);
  const trustScore = Math.max(0, 100 - score);
  const confidence = Math.min(60 + flags.length * 5 + (hf ? 15 : 0), 99);

  let threatLevel: DetectionResult["threatLevel"];
  if (score < 15) threatLevel = "safe";
  else if (score < 35) threatLevel = "suspicious";
  else if (score < 55) threatLevel = "scam";
  else if (score < 75) threatLevel = "phishing";
  else threatLevel = "critical";

  const reasoningTree = buildReasoningTree(flags, hfLabel, sbResult, score);
  const scamSimulation = buildScamSimulation(threatLevel, category);

  const aiExplanation = score < 15
    ? `The ${type === "url" ? "URL" : "message"} passed all security checks. No suspicious patterns, brand impersonation, or threat intelligence matches were found. It appears to be legitimate.`
    : `Our hybrid AI + heuristic engine detected ${flags.length} red flag(s) in this ${type === "url" ? "URL" : "message"}. Key concerns: ${flags.slice(0, 2).map(f => f.flag).join("; ")}. Risk score: ${score}/100. Category: ${category}.`;

  const simpleExplanation = score < 15
    ? "This looks safe. We didn't find anything suspicious."
    : score < 35
    ? "This looks a bit suspicious. Be careful before clicking links or sharing information."
    : score < 55
    ? "This is likely a scam. Do not click links or share any personal details."
    : "This is a dangerous threat. Do NOT engage. Block the sender and report immediately.";

  const safetyRecommendation = score < 15
    ? "No action needed. You can proceed normally."
    : score < 35
    ? "Verify the source independently. Do not share OTP, password, or banking details."
    : "Do not click any links. Do not share personal info. Report to cybercrime.gov.in if needed.";

  return {
    riskScore: score,
    trustScore,
    threatLevel,
    scamCategory: category,
    confidence,
    redFlags: flags,
    aiExplanation,
    simpleExplanation,
    safetyRecommendation,
    safeAlternative,
    pipeline,
    reasoningTree,
    scamSimulation,
    googleSafeBrowsingResult: sbResult,
    analysisTime: (Date.now() - start) / 1000,
  };
}
