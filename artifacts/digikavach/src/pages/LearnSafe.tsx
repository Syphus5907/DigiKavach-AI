import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ChevronDown, AlertTriangle, Eye, CheckCircle, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const ease = [0.25, 0.1, 0.25, 1] as const;

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.05 } }
};

interface ScamTopic {
  id: string;
  title: string;
  icon: string;
  howItWorks: string;
  warningSigns: string[];
  howToStaySafe: string[];
}

const SCAM_TOPICS: ScamTopic[] = [
  {
    id: "phishing",
    title: "Phishing Attacks",
    icon: "🎣",
    howItWorks: "Attackers send fake emails, SMS, or messages impersonating trusted organizations like banks, government agencies, or popular services. These messages contain malicious links that lead to fake websites designed to steal your login credentials, credit card numbers, or personal information.",
    warningSigns: [
      "Urgent language like \"Your account will be suspended\"",
      "Sender email doesn't match the official domain",
      "Links that look similar but aren't the real website",
      "Asks you to verify credentials immediately",
      "Generic greetings like \"Dear Customer\""
    ],
    howToStaySafe: [
      "Never click links in unexpected emails or messages",
      "Verify the sender's email address carefully",
      "Go directly to the official website by typing the URL",
      "Enable two-factor authentication on all accounts",
      "Report phishing attempts to the organization"
    ]
  },
  {
    id: "banking",
    title: "Fake Banking & KYC Scams",
    icon: "🏦",
    howItWorks: "Scammers pose as bank officials or RBI representatives, claiming your KYC is incomplete or your account will be frozen. They send fake links to update KYC details or ask you to share OTP, card details, or install screen-sharing apps.",
    warningSigns: [
      "Calls claiming to be from your bank's \"KYC department\"",
      "Requests to share OTP, CVV, or full card number",
      "Pressure to act immediately or account will be blocked",
      "Links to download AnyDesk or TeamViewer",
      "Asking to transfer money to \"verify\" your account"
    ],
    howToStaySafe: [
      "Banks NEVER ask for OTP, PIN, or CVV over phone",
      "Never install screen-sharing apps on request",
      "Visit your bank branch directly for KYC updates",
      "Block and report suspicious callers",
      "Register for your bank's official alert service"
    ]
  },
  {
    id: "delivery",
    title: "Fake Delivery Scams",
    icon: "📦",
    howItWorks: "You receive a message claiming a package couldn't be delivered, asking you to click a link to reschedule or pay a small fee. The link leads to a fake website that steals your payment information or installs malware.",
    warningSigns: [
      "Unexpected delivery notification you didn't order",
      "Messages with shortened or suspicious URLs",
      "Requests for small \"re-delivery fees\" via link",
      "Poor grammar and spelling in the message",
      "Tracking numbers that don't work on official sites"
    ],
    howToStaySafe: [
      "Track packages only through official courier apps",
      "Never pay re-delivery fees through message links",
      "Verify orders through the original shopping platform",
      "Don't click links — search for the courier directly",
      "Report fake delivery messages as spam"
    ]
  },
  {
    id: "job",
    title: "Fake Job Scams",
    icon: "💼",
    howItWorks: "Scammers post fake high-paying job offers on social media or messaging apps. They ask for registration fees, training fees, or personal documents. Some involve task-based fraud where victims invest money with promises of commission.",
    warningSigns: [
      "Unrealistically high salary for simple work",
      "Asking for upfront payment or registration fee",
      "Job offers via WhatsApp from unknown numbers",
      "No formal interview process",
      "Company doesn't have a real website"
    ],
    howToStaySafe: [
      "Legitimate jobs NEVER ask for money upfront",
      "Research the company thoroughly before applying",
      "Verify job postings on official company websites",
      "Be wary of offers that seem too good to be true",
      "Never share Aadhaar or PAN without verification"
    ]
  },
  {
    id: "otp",
    title: "OTP Fraud",
    icon: "🔐",
    howItWorks: "Scammers trick you into sharing OTPs through various pretexts — fake bank calls, wrong number claims, or pretending to be delivery agents. Once they have your OTP, they can access your bank account or make unauthorized transactions.",
    warningSigns: [
      "Anyone asking for OTP over call, message, or email",
      "Callers creating urgency about account security",
      "Claims that sharing OTP will \"cancel\" a transaction",
      "Requests to read out OTP for \"verification\"",
      "Someone saying they accidentally sent OTP to you"
    ],
    howToStaySafe: [
      "NEVER share OTP with anyone — not even bank officials",
      "OTPs are meant only for YOUR use on YOUR device",
      "If someone asks for OTP, hang up immediately",
      "Set up UPI PIN that only you know",
      "Enable transaction alerts on all bank accounts"
    ]
  },
  {
    id: "qrcode",
    title: "QR Code Scams",
    icon: "📱",
    howItWorks: "Scammers share QR codes claiming you'll receive money, but scanning them actually initiates a payment FROM your account. They may also paste fake QR codes over legitimate ones at shops or parking meters.",
    warningSigns: [
      "Someone asks you to scan QR to RECEIVE money",
      "QR stickers that look pasted over original ones",
      "Strangers asking you to scan their QR code",
      "QR codes in unsolicited messages",
      "Being asked to enter PIN after scanning to \"receive\""
    ],
    howToStaySafe: [
      "You NEVER need to scan QR or enter PIN to receive money",
      "Only scan QR codes from trusted, verified sources",
      "Check the recipient name before confirming",
      "Verify QR codes belong to the actual merchant",
      "Report suspicious QR codes to authorities"
    ]
  },
  {
    id: "romance",
    title: "Romance & Dating Scams",
    icon: "💕",
    howItWorks: "Scammers create attractive fake profiles on dating apps. They build emotional connections over weeks, then ask for money citing emergencies, medical bills, or investment opportunities. They may also blackmail victims.",
    warningSigns: [
      "Person avoids video calls or meeting in person",
      "Relationship progresses unusually fast",
      "Sob stories and money requests after building trust",
      "Claims to be abroad, military, or on an oil rig",
      "Investment tips from someone you've never met"
    ],
    howToStaySafe: [
      "Never send money to someone you haven't met",
      "Reverse image search their profile photos",
      "Be cautious of people who avoid video calls",
      "Don't share intimate content with strangers",
      "Talk to trusted friends about online relationships"
    ]
  },
  {
    id: "lottery",
    title: "Lottery & Prize Scams",
    icon: "🎰",
    howItWorks: "Victims receive messages claiming they've won a lottery or prize from companies like Google, Amazon, or Jio. To \"claim\" the prize, they're asked to pay processing fees or provide bank details. The prize doesn't exist.",
    warningSigns: [
      "You \"won\" something you never entered",
      "Asked to pay fees to claim the prize",
      "Pressure to respond quickly",
      "Communication through WhatsApp or personal email",
      "Unrealistically large prize amounts"
    ],
    howToStaySafe: [
      "You cannot win a lottery you didn't enter",
      "Legitimate prizes never require upfront payment",
      "Companies don't notify winners via WhatsApp",
      "Ignore and delete lottery messages immediately",
      "Report these messages as spam"
    ]
  },
];

export default function LearnSafe() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-5">
      <motion.div variants={fadeUp}>
        <h1 className="text-[1.5rem] md:text-[1.75rem] font-display font-bold text-foreground tracking-tight">Learn & Stay Safe</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Understand common scams and protect yourself</p>
      </motion.div>

      <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
        <div className="flex items-start space-x-3.5">
          <div className="w-9 h-9 rounded-[10px] bg-primary/8 border border-primary/10 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-[14px]">Why This Matters</h3>
            <p className="text-[13px] text-foreground/60 mt-1 leading-relaxed">
              India reported over 14 lakh cybercrime complaints in 2023-24. Understanding how scams work is your strongest defense.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="space-y-2.5">
        {SCAM_TOPICS.map((topic) => (
          <motion.div
            key={topic.id}
            variants={fadeUp}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => setExpandedId(expandedId === topic.id ? null : topic.id)}
              className="w-full p-4 md:p-5 flex items-center justify-between text-left hover:bg-white/[0.02] transition-all duration-200"
            >
              <div className="flex items-center space-x-3">
                <span className="text-[22px]">{topic.icon}</span>
                <div>
                  <h3 className="font-display font-bold text-foreground text-[14px]">{topic.title}</h3>
                  <p className="text-[11px] text-muted-foreground/50 mt-0.5">Tap to learn more</p>
                </div>
              </div>
              <motion.div
                animate={{ rotate: expandedId === topic.id ? 180 : 0 }}
                transition={{ duration: 0.25, ease }}
              >
                <ChevronDown className="w-4 h-4 text-muted-foreground/40" />
              </motion.div>
            </button>

            <AnimatePresence>
              {expandedId === topic.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="overflow-hidden"
                >
                  <div className="px-4 md:px-5 pb-5 space-y-3 border-t border-white/[0.04] pt-4">
                    <InfoBlock icon={Eye} title="How It Works" color="text-primary" bgColor="bg-primary/4 border-primary/8">
                      <p className="text-[13px] text-foreground/60 leading-relaxed">{topic.howItWorks}</p>
                    </InfoBlock>

                    <InfoBlock icon={AlertTriangle} title="Warning Signs" color="text-warning" bgColor="bg-warning/4 border-warning/8">
                      <ul className="space-y-1.5">
                        {topic.warningSigns.map((sign, i) => (
                          <li key={i} className="flex items-start space-x-2 text-[13px] text-foreground/60">
                            <span className="w-1 h-1 rounded-full bg-warning mt-2 shrink-0" />
                            <span>{sign}</span>
                          </li>
                        ))}
                      </ul>
                    </InfoBlock>

                    <InfoBlock icon={CheckCircle} title="How to Stay Safe" color="text-success" bgColor="bg-success/4 border-success/8">
                      <ul className="space-y-1.5">
                        {topic.howToStaySafe.map((tip, i) => (
                          <li key={i} className="flex items-start space-x-2 text-[13px] text-foreground/60">
                            <CheckCircle className="w-3 h-3 text-success mt-0.5 shrink-0" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </InfoBlock>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6 glow-cyan">
        <div className="text-center">
          <Shield className="w-7 h-7 text-primary mx-auto mb-3 opacity-60" />
          <h3 className="font-display font-bold text-foreground text-[15px] mb-1">Stay Vigilant</h3>
          <p className="text-[13px] text-foreground/50 max-w-sm mx-auto leading-relaxed">
            When in doubt, don't click. Report suspicious activity at{" "}
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">
              cybercrime.gov.in
            </a>{" "}
            or call <span className="text-primary font-medium">1930</span>.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function InfoBlock({ icon: Icon, title, color, bgColor, children }: { icon: any; title: string; color: string; bgColor: string; children: React.ReactNode }) {
  return (
    <div className={cn("p-4 rounded-xl border", bgColor)}>
      <h4 className={cn("text-[13px] font-semibold flex items-center mb-2.5", color)}>
        <Icon className={cn("w-3.5 h-3.5 mr-2", color)} />
        {title}
      </h4>
      {children}
    </div>
  );
}
