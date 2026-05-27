import { useState } from "react";
import { useListLeads } from "@workspace/api-client-react";
import { useCompanySettings } from "@/hooks/use-company-settings";
import { MessageSquare, Sparkles, Copy, Check, RefreshCw, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "wouter";

const BASE = import.meta.env.BASE_URL;

const MESSAGE_TYPES = [
  { value: "cold_email", label: "Cold Email" },
  { value: "sms", label: "SMS Text" },
  { value: "phone_script", label: "Phone Call Script" },
  { value: "follow_up", label: "Follow-Up Message" },
  { value: "linkedin_dm", label: "LinkedIn DM" },
];

export default function MessageGenerator() {
  const { data: leads } = useListLeads();
  const { data: settings } = useCompanySettings();
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const [messageType, setMessageType] = useState("cold_email");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [industry, setIndustry] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const myCompanyName = settings?.company_name || "Your Company";
  const usps = settings?.unique_selling_points || "";
  const targetIndustries = settings?.target_industries || "";
  const mainOffer = settings?.main_offer || "";
  const isConfigured = !!settings?.company_name && !!settings?.main_offer;

  const handleLeadSelect = (id: string) => {
    setSelectedLeadId(id);
    const lead = leads?.find(l => String(l.id) === id);
    if (lead) {
      setContactName(lead.name || "");
      setCompanyName((lead as any).company || "");
      setIndustry((lead as any).industry || "");
      setNotes((lead as any).notes || "");
    }
  };

  const generate = async () => {
    if (!messageType) return;
    setLoading(true);
    setResult("");
    try {
      const res = await fetch(`${BASE}api/ai/outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: selectedLeadId ? parseInt(selectedLeadId) : undefined,
          messageType,
          companyName: companyName || undefined,
          contactName: contactName || undefined,
          industry: industry || undefined,
          notes: notes || undefined,
        }),
      });
      const data = await res.json();
      setResult(data.body || "");
    } catch {
      toast({ title: "Generation failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Message Generator</h1>
        <p className="text-muted-foreground mt-1">Generate personalized outreach messages powered by AI</p>
      </div>

      {!isConfigured && (
        <Alert className="border-yellow-200 bg-yellow-50 text-yellow-900">
          <AlertDescription className="text-sm flex items-center gap-2">
            <Settings size={14} />
            <span>For best results, <Link href="/settings" className="font-semibold underline">complete your company profile in Settings</Link> first. The AI will write messages specific to your business.</span>
          </AlertDescription>
        </Alert>
      )}

      <Alert className="border-amber-200 bg-amber-50 text-amber-900">
        <AlertDescription className="text-sm">
          ⚠️ <strong>Compliance Reminder:</strong> Always review messages before sending. Follow CAN-SPAM, TCPA, and FCC regulations. Include opt-out language. Respect Do Not Call rules.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lead Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Select Existing Lead (optional)</label>
              <Select value={selectedLeadId} onValueChange={handleLeadSelect}>
                <SelectTrigger><SelectValue placeholder="Choose a lead..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">— Manual entry —</SelectItem>
                  {leads?.map(l => (
                    <SelectItem key={l.id} value={String(l.id)}>
                      {l.name}{(l as any).company ? ` — ${(l as any).company}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Contact Name</label>
              <Input placeholder="Jane Smith" value={contactName} onChange={e => setContactName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Their Company Name</label>
              <Input placeholder="Prospect Co." value={companyName} onChange={e => setCompanyName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Industry</label>
              <Input placeholder="e.g. Pharmacy, Law Firm, Warehouse" value={industry} onChange={e => setIndustry(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Notes / Context</label>
              <Textarea placeholder="Pain points, past interactions, anything relevant..." rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Message Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Message Type</label>
              <Select value={messageType} onValueChange={setMessageType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {MESSAGE_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 text-sm space-y-2">
              <div className="font-semibold text-xs uppercase tracking-wide text-muted-foreground mb-2">
                {myCompanyName} — AI Context
              </div>
              {mainOffer ? (
                <p className="text-xs text-muted-foreground">{mainOffer}</p>
              ) : (
                <p className="text-xs text-muted-foreground italic">No company profile set. <Link href="/settings" className="underline text-primary">Add it in Settings →</Link></p>
              )}
              {usps && (
                <ul className="space-y-0.5 mt-2">
                  {usps.split(/[,\n]/).filter(Boolean).map((usp, i) => (
                    <li key={i} className="text-xs text-muted-foreground">• {usp.trim()}</li>
                  ))}
                </ul>
              )}
              {targetIndustries && (
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="font-medium">Targets:</span> {targetIndustries}
                </p>
              )}
            </div>

            <Button className="w-full gap-2" onClick={generate} disabled={loading}>
              <Sparkles size={16} />
              {loading ? "Generating..." : "Generate Message"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {result && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare size={16} />
              Generated {MESSAGE_TYPES.find(t => t.value === messageType)?.label}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2" onClick={generate} disabled={loading}>
                <RefreshCw size={13} /> Regenerate
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={copyToClipboard}>
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm font-sans bg-muted/30 rounded-lg p-4 border">{result}</pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
