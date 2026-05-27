import { Shield, AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

const rules = [
  {
    icon: "📧",
    title: "Email — CAN-SPAM Act",
    points: [
      "Include your physical mailing address in every commercial email.",
      "Provide a clear and easy opt-out/unsubscribe mechanism.",
      "Honor opt-out requests within 10 business days.",
      "Do not use misleading subject lines or sender information.",
      "Label the email as an advertisement if it's commercial.",
    ],
  },
  {
    icon: "📱",
    title: "SMS — TCPA & FCC Rules",
    points: [
      "Obtain express written consent before sending marketing SMS.",
      "Include opt-out instructions in every message (e.g. 'Reply STOP to opt out').",
      "Do not send SMS between 9 PM and 8 AM local time.",
      "Honor opt-out requests immediately — never re-add opted-out contacts.",
      "Keep records of consent for at least 4 years.",
    ],
  },
  {
    icon: "📞",
    title: "Phone Calls — Do Not Call (DNC) Registry",
    points: [
      "Check the National Do Not Call Registry before calling any number.",
      "Maintain your own internal DNC list and honor it immediately.",
      "Do not call numbers on the DNC registry (fines up to $50,120 per violation).",
      "Do not use auto-dialers or pre-recorded messages without consent.",
      "Call only between 8 AM and 9 PM local time.",
    ],
  },
  {
    icon: "🤝",
    title: "General Best Practices",
    points: [
      "Always manually review AI-generated messages before sending.",
      "Never send to purchased email lists without verifying consent.",
      "Keep a log of all outreach for compliance records.",
      "Respect 'not interested' responses — stop all contact immediately.",
      "Consult a legal professional before launching large-scale campaigns.",
    ],
  },
];

export default function Compliance() {
  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Shield className="text-primary" size={28} />
          Compliance & Legal Guide
        </h1>
        <p className="text-muted-foreground mt-1">Important rules for email, SMS, and phone outreach. Read before sending.</p>
      </div>

      <Alert className="border-red-200 bg-red-50 text-red-900">
        <AlertTriangle size={16} />
        <AlertDescription className="font-medium">
          Violating CAN-SPAM, TCPA, or Do Not Call rules can result in significant fines. Always review messages manually and consult a legal professional for large campaigns.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rules.map((rule) => (
          <Card key={rule.title}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <span className="text-xl">{rule.icon}</span>
                {rule.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {rule.points.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 size={14} className="text-green-500 mt-0.5 shrink-0" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recommended Opt-Out Language</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Email footer</div>
            <pre className="text-sm bg-muted/50 rounded p-3 border whitespace-pre-wrap">You are receiving this email because your business may benefit from ODD Drivers delivery services. To unsubscribe, reply with "UNSUBSCRIBE" or click here: [unsubscribe link]. ODD Drivers · [Address] · Miami, FL</pre>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">SMS opt-out</div>
            <pre className="text-sm bg-muted/50 rounded p-3 border whitespace-pre-wrap">Reply STOP to opt out of future messages from ODD Drivers. Msg & data rates may apply.</pre>
          </div>
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground text-center pb-4">
        This is general guidance only — not legal advice. Consult a licensed attorney for your specific situation.
      </div>
    </div>
  );
}
