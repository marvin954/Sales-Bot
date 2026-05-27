import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Building2, Key, Check, Briefcase, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

const BASE = import.meta.env.BASE_URL;

const DEFAULTS: Record<string, string> = {
  company_name: "",
  company_phone: "",
  company_email: "",
  company_website: "",
  service_area: "",
  main_offer: "",
  target_industries: "",
  unique_selling_points: "",
  ideal_customer: "",
  ai_system_prompt: "",
};

export default function Settings() {
  const [fields, setFields] = useState(DEFAULTS);
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: settings, isLoading } = useQuery<Record<string, string>>({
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
      qc.invalidateQueries({ queryKey: ["settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast({ title: "Settings saved", description: "All AI features will now use your updated company profile." });
    },
  });

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFields(f => ({ ...f, [key]: e.target.value }));

  const isSetup = !!fields.company_name && !!fields.main_offer;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure the AI Sales Agent for your business</p>
        </div>
        <Button className="gap-2 shrink-0" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saved ? <Check size={16} /> : <Save size={16} />}
          {saved ? "Saved!" : "Save Settings"}
        </Button>
      </div>

      {!isSetup && !isLoading && (
        <Alert className="border-blue-200 bg-blue-50 text-blue-900">
          <AlertDescription className="text-sm">
            <strong>👋 Welcome!</strong> Fill in your company details below to personalize all AI-generated content — outreach messages, lead scoring, objection responses, and chat conversations will all use your business profile.
          </AlertDescription>
        </Alert>
      )}

      {isSetup && (
        <Alert className="border-green-200 bg-green-50 text-green-900">
          <AlertDescription className="text-sm flex items-center gap-2">
            <Check size={14} className="text-green-600" />
            <span>Your AI Sales Agent is configured for <strong>{fields.company_name}</strong>. All AI features use your company profile.</span>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 size={16} /> Company Information
          </CardTitle>
          <CardDescription>Basic contact info shown in outreach messages and settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Company / Business Name <span className="text-destructive">*</span></label>
              <Input placeholder="Acme Logistics" value={fields.company_name} onChange={set("company_name")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Phone</label>
              <Input placeholder="(555) 000-0000" value={fields.company_phone} onChange={set("company_phone")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <Input type="email" placeholder="sales@yourcompany.com" value={fields.company_email} onChange={set("company_email")} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Website</label>
              <Input placeholder="https://yourcompany.com" value={fields.company_website} onChange={set("company_website")} />
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium mb-1 block">Service / Coverage Area</label>
              <Input placeholder="e.g. Greater Miami, Broward County, or Nationwide" value={fields.service_area} onChange={set("service_area")} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Target size={16} /> What Your Business Does
          </CardTitle>
          <CardDescription>
            This is the core of your AI profile. The more detail you add, the better the AI will represent your business in every message, lead score, and conversation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <label className="text-sm font-medium mb-1 block">Main Offer / Services <span className="text-destructive">*</span></label>
            <Textarea
              placeholder="e.g. Same-day courier and medical delivery services across South Florida, 24/7 availability, insured drivers"
              rows={2}
              value={fields.main_offer}
              onChange={set("main_offer")}
            />
            <p className="text-xs text-muted-foreground mt-1">Describe what you sell or do in 1–2 sentences.</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Target Industries / Customer Types</label>
            <Textarea
              placeholder="e.g. Pharmacies, medical clinics, law firms, warehouses, auto parts stores, florists, print shops"
              rows={2}
              value={fields.target_industries}
              onChange={set("target_industries")}
            />
            <p className="text-xs text-muted-foreground mt-1">Who are your best-fit customers? The AI will use this for lead scoring and outreach targeting.</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Unique Selling Points / Differentiators</label>
            <Textarea
              placeholder="e.g. 24/7 availability, same-day turnaround, HIPAA-compliant medical delivery, GPS tracking, no contracts required"
              rows={2}
              value={fields.unique_selling_points}
              onChange={set("unique_selling_points")}
            />
            <p className="text-xs text-muted-foreground mt-1">What makes you better than competitors? The AI will highlight these in every message.</p>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Ideal Customer Description</label>
            <Textarea
              placeholder="e.g. Small to mid-size businesses in South Florida that need reliable, time-sensitive delivery and are frustrated with slow or unreliable couriers"
              rows={2}
              value={fields.ideal_customer}
              onChange={set("ideal_customer")}
            />
            <p className="text-xs text-muted-foreground mt-1">Describe your perfect prospect. The AI uses this for lead scoring.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles size={16} /> Custom AI Chat Prompt
          </CardTitle>
          <CardDescription>
            Override how the AI agent behaves in live chat conversations. If left blank, the AI builds its persona automatically from the fields above.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Leave blank to auto-generate from your company profile above. Or write a custom prompt like: 'You are Alex, a senior sales rep for Acme Logistics. Always lead with our same-day guarantee...'"
            rows={5}
            value={fields.ai_system_prompt}
            onChange={set("ai_system_prompt")}
            className="font-mono text-sm"
          />
          {fields.ai_system_prompt && (
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">Custom prompt active</Badge>
              <button
                className="text-xs text-muted-foreground hover:text-foreground underline"
                onClick={() => setFields(f => ({ ...f, ai_system_prompt: "" }))}
              >
                Clear to use auto-generated
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Key size={16} /> API Integrations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50 text-blue-900">
            <AlertDescription className="text-sm">
              🔐 API keys must be stored as environment variables in your hosting environment — never entered here. The OpenAI integration is already active.
            </AlertDescription>
          </Alert>
          <div className="space-y-4">
            {[
              { label: "OpenAI API Key", hint: "✅ Connected via Replit AI Integrations — no setup needed", placeholder: "Managed automatically" },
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
