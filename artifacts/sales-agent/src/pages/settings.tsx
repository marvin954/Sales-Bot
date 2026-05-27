import { useState, useEffect } from "react";
import { Settings2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_PROMPT = "You are an expert B2B sales agent. Your goal is to qualify leads, understand their pain points, and guide them toward a purchase decision. Be consultative, not pushy.";

export default function Settings() {
  const [prompt, setPrompt] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("salesAgentSystemPrompt");
    if (saved) {
      setPrompt(saved);
    } else {
      setPrompt(DEFAULT_PROMPT);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("salesAgentSystemPrompt", prompt);
    toast({
      title: "Settings saved",
      description: "Agent persona has been updated for new conversations."
    });
  };

  const handleReset = () => {
    setPrompt(DEFAULT_PROMPT);
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure your AI agent's behavior and system parameters.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Settings2 className="text-primary" size={20} />
            <CardTitle>Agent Persona</CardTitle>
          </div>
          <CardDescription>
            This system prompt dictates how the AI sales agent behaves, speaks, and strategizes during conversations.
            Changes apply to new conversations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">System Prompt</label>
            <Textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[200px] font-mono text-sm leading-relaxed bg-muted/50"
              placeholder="Enter system prompt instructions here..."
            />
            <p className="text-xs text-muted-foreground mt-2">
              Tip: Include specific qualification questions or closing strategies you want the agent to prioritize.
            </p>
          </div>
          
          <div className="pt-4 flex items-center justify-between border-t border-border">
            <Button variant="ghost" onClick={handleReset} className="text-muted-foreground">
              Reset to default
            </Button>
            <Button onClick={handleSave} className="gap-2">
              <Save size={16} /> Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}