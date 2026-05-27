import { useState } from "react";
import { useListLeads } from "@workspace/api-client-react";
import { MessageSquare, Sparkles, Copy, Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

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

  const selectedLead = leads?.find(l => String(l.id) === selectedLeadId);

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

      <Alert className="border-amber-200 bg-amber-50 text-amber-900">
        <AlertDescription className="text-sm">
          ⚠️ <strong>Compliance Reminder:</strong> Always review generated messages before sending. Follow CAN-SPAM, TCPA, and FCC regulations. Include opt-out language in emails and SMS. Do not contact numbers on the Do Not Call registry. Respect all applicable laws.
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
                      {l.name} {(l as any).company ? `— ${(l as any).company}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Contact Name</label>
              <Input placeholder="Maria Santos" value={contactName} onChange={e => setContactName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Company Name</label>
              <Input placeholder="Sunshine Pharmacy" value={companyName} onChange={e => setCompanyName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Industry</label>
              <Input placeholder="Pharmacy, Law Firm, Warehouse..." value={industry} onChange={e => setIndustry(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Notes / Context</label>
              <Textarea placeholder="Any specific pain points, recent interactions, or context..." rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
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
              <div className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">ODD Drivers Key Selling Points</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 24/7 same-day courier service</li>
                <li>• Medical delivery specialists</li>
                <li>• Miami-Dade, Broward & Palm Beach</li>
                <li>• Insured, reliable drivers</li>
                <li>• Fast business onboarding</li>
              </ul>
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
              <Button variant="outline" size="sm" className="gap-2" onClick={copyToClipboard}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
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
