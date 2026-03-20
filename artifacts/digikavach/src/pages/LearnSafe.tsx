import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ChevronDown, AlertTriangle, Eye, CheckCircle, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } }
};

interface ScamTopic {
  id: string;
  title: string;
  icon: string;
  color: string;
  borderColor: string;
  howItWorks: string;
  warningSigns: string[];
  howToStaySafe: string[];
}

const SCAM_TOPICS: ScamTopic[] = [
  {
    id: "phishing",
    title: "Phishing Attacks",
    icon: "🎣",
    color: "bg-destructive/8",
    borderColor: "border-destructive/20",
    howItWorks: "Attackers send fake emails, SMS, or messages impersonating trusted organizations like banks, government agencies, or popular services. These messages contain malicious links that lead to fake websites designed to steal your login credentials, credit card numbers, or personal information.",
    warningSigns: [
      "Urgent language like \"Your account will be suspended\"",
      "Sender email doesn't match the official domain",
      "Links that look similar but aren't the real website (e.g., g00gle.com)",
      "Asks you to verify credentials or update information immediately",
      "Generic greetings like \"Dear Customer\" instead of your name"
    ],
    howToStaySafe: [
      "Never click links in unexpected emails or messages",
      "Verify the sender's email address carefully",
      "Go directly to the official website by typing the URL",
      "Enable two-factor authentication on all accounts",
      "Report phishing attempts to the organization being impersonated"
    ]
  },
  {
    id: "banking",
    title: "Fake Banking & KYC Scams",
    icon: "🏦",
    color: "bg-orange-500/8",
    borderColor: "border-orange-500/20",
    howItWorks: "Scammers pose as bank officials or RBI representatives, claiming your KYC is incomplete or your account will be frozen. They send fake links to update KYC details or ask you to share OTP, card details, or install screen-sharing apps to \"help\" you complete the process.",
    warningSigns: [
      "Calls or messages claiming to be from your bank's \"KYC department\"",
      "Requests to share OTP, CVV, or full card number",
      "Pressure to act immediately or account will be blocked",
      "Links to download apps like AnyDesk or TeamViewer",
      "Asking you to transfer money to \"verify\" your account"
    ],
    howToStaySafe: [
      "Banks NEVER ask for OTP, PIN, or CVV over phone/SMS",
      "Never install screen-sharing apps on someone else's request",
      "Visit your bank branch directly for KYC updates",
      "Block and report suspicious callers",
      "Register for bank's official alert service"
    ]
  },
  {
    id: "delivery",
    title: "Fake Delivery Scams",
    icon: "📦",
    color: "bg-warning/8",
    borderColor: "border-warning/20",
    howItWorks: "You receive a message claiming a package couldn't be delivered and asking you to click a link to reschedule or pay a small fee. The link leads to a fake website that steals your payment information or installs malware on your device.",
    warningSigns: [
      "Unexpected delivery notification you didn't order",
      "Messages with shortened or suspicious URLs",
      "Requests for small \"re-delivery fees\" via link",
      "Poor grammar and spelling in the message",
      "Tracking numbers that don't work on official courier websites"
    ],
    howToStaySafe: [
      "Track packages only through official courier apps/websites",
      "Never pay re-delivery fees through links in messages",
      "Verify orders through the original shopping platform",
      "Don't click links — search for the courier company directly",
      "Report fake delivery messages as spam"
    ]
  },
  {
    id: "job",
    title: "Fake Job Scams",
    icon: "💼",
    color: "bg-purple-500/8",
    borderColor: "border-purple-500/20",
    howItWorks: "Scammers post fake high-paying job offers on social media or messaging apps, often for \"work from home\" or \"data entry\" roles. They ask for registration fees, training fees, or personal documents. Some involve task-based fraud where victims invest money with promises of commission.",
    warningSigns: [
      "Unrealistically high salary for simple work",
      "Asking for upfront payment or registration fee",
      "Job offers via WhatsApp or Telegram from unknown numbers",
      "No formal interview process",
      "Company doesn't have a real website or office address"
    ],
    howToStaySafe: [
      "Legitimate jobs NEVER ask for money upfront",
      "Research the company thoroughly before applying",
      "Verify job postings on official company websites",
      "Be wary of offers that seem too good to be true",
      "Never share Aadhaar or PAN without verifying the employer"
    ]
  },
  {
    id: "otp",
    title: "OTP Fraud",
    icon: "🔐",
    color: "bg-red-500/8",
    borderColor: "border-red-500/20",
    howItWorks: "Scammers trick you into sharing OTPs through various pretexts — fake bank calls, wrong number claims, or pretending to be delivery agents. Once they have your OTP, they can access your bank account, UPI apps, or make unauthorized transactions.",
    warningSigns: [
      "Anyone asking for OTP over call, message, or email",
      "Callers creating urgency about account security",
      "Claims that sharing OTP will \"cancel\" a transaction",
      "Requests to read out OTP for \"verification purposes\"",
      "Someone saying they accidentally sent OTP to your number"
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
    color: "bg-blue-500/8",
    borderColor: "border-blue-500/20",
    howItWorks: "Scammers share QR codes claiming you'll receive money, but scanning them actually initiates a payment FROM your account. They may also paste fake QR codes over legitimate ones at shops, petrol pumps, or parking meters to redirect payments to their accounts.",
    warningSigns: [
      "Someone asks you to scan a QR code to RECEIVE money",
      "QR code stickers that look pasted over original ones",
      "Strangers at markets asking you to scan their QR code",
      "QR codes in unsolicited emails or messages",
      "Being asked to enter UPI PIN after scanning to \"receive\" payment"
    ],
    howToStaySafe: [
      "You NEVER need to scan a QR code or enter PIN to receive money",
      "Only scan QR codes from trusted, verified sources",
      "Check the payment recipient name before confirming",
      "At shops, verify the QR code belongs to the actual merchant",
      "Report suspicious QR codes to the concerned authority"
    ]
  },
  {
    id: "romance",
    title: "Romance & Dating Scams",
    icon: "💕",
    color: "bg-pink-500/8",
    borderColor: "border-pink-500/20",
    howItWorks: "Scammers create attractive fake profiles on dating apps or social media. They build emotional connections over weeks or months, then ask for money citing emergencies, medical bills, travel costs, or investment opportunities. They may also blackmail victims with intimate content.",
    warningSigns: [
      "Person avoids video calls or meeting in person",
      "Relationship progresses unusually fast",
      "Sob stories and requests for money after building trust",
      "Claims to be abroad, in the military, or on an oil rig",
      "Investment tips from someone you've never met in person"
    ],
    howToStaySafe: [
      "Never send money to someone you haven't met in person",
      "Reverse image search their profile photos",
      "Be cautious of people who avoid video calls",
      "Don't share intimate content with people you haven't met",
      "Talk to trusted friends/family about online relationships"
    ]
  },
  {
    id: "lottery",
    title: "Lottery & Prize Scams",
    icon: "🎰",
    color: "bg-yellow-500/8",
    borderColor: "border-yellow-500/20",
    howItWorks: "Victims receive messages claiming they've won a lottery, lucky draw, or prize from a company like Google, Amazon, or Jio. To \"claim\" the prize, they're asked to pay processing fees, taxes, or provide bank details. The prize doesn't exist.",
    warningSigns: [
      "You \"won\" something you never entered",
      "Asked to pay fees or taxes to claim the prize",
      "Pressure to respond quickly before prize expires",
      "Communication through WhatsApp or personal email",
      "Prize amounts seem unrealistically large"
    ],
    howToStaySafe: [
      "You cannot win a lottery you didn't enter",
      "Legitimate prizes never require upfront payment",
      "Companies don't notify winners via WhatsApp",
      "Ignore and delete lottery/prize messages immediately",
      "Report these messages as spam"
    ]
  },
];

export default function LearnSafe() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Learn & Stay Safe</h1>
        <p className="text-sm text-muted-foreground mt-1">Understand common scams and protect yourself from cyber threats</p>
      </motion.div>

      <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">Why This Matters</h3>
            <p className="text-sm text-foreground/70 mt-1 leading-relaxed">
              India reported over 14 lakh cybercrime complaints in 2023-24. Understanding how scams work is your first line of defense. 
              Learn to spot the warning signs before it's too late.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="space-y-3">
        {SCAM_TOPICS.map((topic, idx) => (
          <motion.div
            key={topic.id}
            variants={fadeUp}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => setExpandedId(expandedId === topic.id ? null : topic.id)}
              className="w-full p-4 md:p-5 flex items-center justify-between text-left hover:bg-secondary/20 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{topic.icon}</span>
                <div>
                  <h3 className="font-display font-bold text-foreground text-sm md:text-base">{topic.title}</h3>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Tap to learn more</p>
                </div>
              </div>
              <motion.div
                animate={{ rotate: expandedId === topic.id ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              </motion.div>
            </button>

            <AnimatePresence>
              {expandedId === topic.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-4 md:px-5 pb-5 space-y-4 border-t border-border/20 pt-4">
                    <InfoSection
                      icon={Eye}
                      title="How It Works"
                      color="text-primary"
                      bgColor="bg-primary/8 border-primary/15"
                    >
                      <p className="text-sm text-foreground/70 leading-relaxed">{topic.howItWorks}</p>
                    </InfoSection>

                    <InfoSection
                      icon={AlertTriangle}
                      title="Warning Signs"
                      color="text-warning"
                      bgColor="bg-warning/8 border-warning/15"
                    >
                      <ul className="space-y-2">
                        {topic.warningSigns.map((sign, i) => (
                          <li key={i} className="flex items-start space-x-2 text-sm text-foreground/70">
                            <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2 shrink-0" />
                            <span>{sign}</span>
                          </li>
                        ))}
                      </ul>
                    </InfoSection>

                    <InfoSection
                      icon={CheckCircle}
                      title="How to Stay Safe"
                      color="text-success"
                      bgColor="bg-success/8 border-success/15"
                    >
                      <ul className="space-y-2">
                        {topic.howToStaySafe.map((tip, i) => (
                          <li key={i} className="flex items-start space-x-2 text-sm text-foreground/70">
                            <CheckCircle className="w-3.5 h-3.5 text-success mt-0.5 shrink-0" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </InfoSection>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5 glow-cyan">
        <div className="text-center">
          <Shield className="w-8 h-8 text-primary mx-auto mb-3" />
          <h3 className="font-display font-bold text-foreground text-base mb-1">Stay Vigilant</h3>
          <p className="text-sm text-foreground/60 max-w-md mx-auto leading-relaxed">
            When in doubt, don't click. Verify directly with the organization. Report suspicious activity at{" "}
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="text-primary hover:underline font-semibold">
              cybercrime.gov.in
            </a>{" "}
            or call the helpline <span className="text-primary font-semibold">1930</span>.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function InfoSection({ icon: Icon, title, color, bgColor, children }: { icon: any; title: string; color: string; bgColor: string; children: React.ReactNode }) {
  return (
    <div className={cn("p-4 rounded-lg border", bgColor)}>
      <h4 className={cn("text-sm font-bold flex items-center mb-3", color)}>
        <Icon className={cn("w-4 h-4 mr-2", color)} />
        {title}
      </h4>
      {children}
    </div>
  );
}
