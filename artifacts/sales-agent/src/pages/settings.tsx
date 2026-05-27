import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Save, Building2, Key, Check, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

const BASE = import.meta.env.BASE_URL;

const DEFAULTS: Record<string, string> = {
  company_name: "ODD Drivers",
  company_phone: "(305) 555-0000",
  company_email: "sales@odddrivers.com",
  company_website: "https://odddrivers.com",
  service_area: "Miami-Dade, Broward, Palm Beach",
  main_offer: "24/7 same-day courier, medical delivery, cargo delivery, and business logistics",
  ai_system_prompt: "",
};

export default function Settings() {
  const [fields, setFields] = useState(DEFAULTS);
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  const { data: settings } = useQuery<Record<string, string>>({
    queryKey: ["settings"],
    queryFn: async () => { const r = await fetch(`${BASE}api/settings`); return r.json(); },
  });

  useEffect(() => {
    if (settings) setFields(prev => ({ ...prev, ...settings }));
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const r = await fetch(`${BASE}api/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!r.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast({ title: "Settings saved" });
    },
  });

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields(f => ({ ...f, [key]: e.target.value }));

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your AI Sales Agent for ODD Drivers</p>
        </div>
        <Button className="gap-2" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saved ? <Check size={16} /> : <Save size={16} />}
          {saved ? "Saved!" : "Save Settings"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Building2 size={16} /> Company Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Company Name</label>
              <Input value={fields.company_name} onChange={set("company_name")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Phone</label>
              <Input value={fields.company_phone} onChange={set("company_phone")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <Input type="email" value={fields.company_email} onChange={set("company_email")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Website</label>
              <Input value={fields.company_website} onChange={set("company_website")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Service Area</label>
              <Input value={fields.service_area} onChange={set("service_area")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Main Offer</label>
              <Input value={fields.main_offer} onChange={set("main_offer")} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Briefcase size={16} /> AI Agent Prompt</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">Customize how the AI sales agent talks to prospects in chat conversations.</p>
          <Textarea
            placeholder="You are an expert B2B sales agent for ODD Drivers..."
            rows={5}
            value={fields.ai_system_prompt}
            onChange={set("ai_system_prompt")}
            className="font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-2">Leave blank to use the default ODD Drivers sales script.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Key size={16} /> API Integrations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50 text-blue-900">
            <AlertDescription className="text-sm">
              🔐 API keys must be stored as environment variables — never entered in this form. The OpenAI integration is already active via Replit AI Integrations.
            </AlertDescription>
          </Alert>
          <div className="space-y-4">
            {[
              { label: "OpenAI API Key", hint: "✅ Connected via Replit AI Integrations", placeholder: "Managed automatically" },
              { label: "Twilio (SMS)", hint: "Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN as environment variables to enable SMS sending", placeholder: "Set via environment variable" },
              { label: "Gmail API", hint: "Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET as environment variables to enable email sending", placeholder: "Set via environment variable" },
              { label: "Google Calendar API", hint: "Set GOOGLE_CALENDAR_CLIENT_ID as environment variable to sync appointments", placeholder: "Set via environment variable" },
            ].map(({ label, hint, placeholder }) => (
              <div key={label}>
                <label className="text-sm font-medium mb-1 block">{label}</label>
                <Input disabled placeholder={placeholder} className="font-mono text-xs bg-muted text-muted-foreground" />
                <p className="text-xs text-muted-foreground mt-1">{hint}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end pb-4">
        <Button className="gap-2" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saved ? <Check size={16} /> : <Save size={16} />}
          {saved ? "Saved!" : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
