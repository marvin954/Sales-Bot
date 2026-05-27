import { useState } from "react";
import { Zap, Send, Copy, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL;

const COMMON_OBJECTIONS = [
  "We already have a delivery provider.",
  "Your price is too high.",
  "We only need occasional delivery.",
  "Send me information, I'll look at it later.",
  "We're not interested right now.",
  "How fast can you actually deliver?",
  "Are your drivers insured and background-checked?",
  "We're locked into a contract with our current courier.",
];

export default function ObjectionHandler() {
  const [objection, setObjection] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async (text?: string) => {
    const input = text ?? objection;
    if (!input.trim()) return;
    setObjection(input);
    setLoading(true);
    setReply("");
    try {
      const res = await fetch(`${BASE}api/ai/objection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objection: input }),
      });
      const data = await res.json();
      setReply(data.reply || "");
    } catch {
      toast({ title: "Failed to generate reply", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(reply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Objection Handler</h1>
        <p className="text-muted-foreground mt-1">Enter a prospect objection and get an AI-powered confident response</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Enter Objection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={`e.g. "We already have a delivery provider we're happy with."`}
                rows={4}
                value={objection}
                onChange={e => setObjection(e.target.value)}
              />
              <Button className="w-full gap-2" onClick={() => handleGenerate()} disabled={!objection.trim() || loading}>
                <Zap size={16} />
                {loading ? "Generating reply..." : "Generate Response"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Common Objections</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {COMMON_OBJECTIONS.map((obj) => (
                  <button
                    key={obj}
                    className="w-full text-left text-sm p-2.5 rounded-md border hover:bg-muted/50 hover:border-primary transition-colors"
                    onClick={() => handleGenerate(obj)}
                  >
                    "{obj}"
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Zap size={16} className="text-primary" />
                AI Response
              </CardTitle>
              {reply && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleGenerate()} title="Regenerate">
                    <RefreshCw size={14} />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={copyToClipboard}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <div className="h-4 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                  <div className="h-4 bg-muted animate-pulse rounded w-4/6" />
                  <div className="h-4 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                </div>
              ) : reply ? (
                <div className="prose prose-sm max-w-none">
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{reply}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-center text-muted-foreground">
                  <Zap size={36} className="mb-3 opacity-20" />
                  <p className="text-sm">Enter an objection or click a common one to generate a confident response</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
