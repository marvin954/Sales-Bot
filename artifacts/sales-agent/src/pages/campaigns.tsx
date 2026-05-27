import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Megaphone, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const BASE = import.meta.env.BASE_URL;

const MESSAGE_TYPES = ["email", "sms", "phone_script", "follow_up", "linkedin_dm"];
const STATUS_OPTIONS = ["draft", "active", "paused", "completed"];

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  active: "bg-green-100 text-green-700",
  paused: "bg-yellow-100 text-yellow-700",
  completed: "bg-blue-100 text-blue-700",
};

type Campaign = {
  id: number;
  name: string;
  targetIndustry: string | null;
  messageType: string;
  subjectLine: string | null;
  messageBody: string | null;
  followUpSchedule: string | null;
  status: string;
  createdAt: string;
};

const defaultForm = () => ({
  name: "", targetIndustry: "", messageType: "email",
  subjectLine: "", messageBody: "", followUpSchedule: "", status: "draft",
});

export default function Campaigns() {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [form, setForm] = useState(defaultForm());
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: campaigns, isLoading } = useQuery<Campaign[]>({
    queryKey: ["campaigns"],
    queryFn: async () => { const r = await fetch(`${BASE}api/campaigns`); return r.json(); },
  });

  const save = useMutation({
    mutationFn: async () => {
      const url = editing ? `${BASE}api/campaigns/${editing.id}` : `${BASE}api/campaigns`;
      const method = editing ? "PATCH" : "POST";
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!r.ok) throw new Error("Failed to save campaign");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["campaigns"] });
      setIsOpen(false); setEditing(null); setForm(defaultForm());
      toast({ title: editing ? "Campaign updated" : "Campaign created" });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => { await fetch(`${BASE}api/campaigns/${id}`, { method: "DELETE" }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["campaigns"] }); toast({ title: "Campaign deleted" }); },
  });

  const openEdit = (c: Campaign) => {
    setEditing(c);
    setForm({ name: c.name, targetIndustry: c.targetIndustry || "", messageType: c.messageType, subjectLine: c.subjectLine || "", messageBody: c.messageBody || "", followUpSchedule: c.followUpSchedule || "", status: c.status });
    setIsOpen(true);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground mt-1">Manage your outreach campaigns</p>
        </div>
        <Dialog open={isOpen} onOpenChange={v => { setIsOpen(v); if (!v) { setEditing(null); setForm(defaultForm()); } }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> New Campaign</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Campaign" : "New Campaign"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Campaign Name *</label>
                <Input placeholder="Medical Outreach Q3" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Target Industry</label>
                  <Input placeholder="Pharmacy, Law Firm..." value={form.targetIndustry} onChange={e => setForm(f => ({ ...f, targetIndustry: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Message Type</label>
                  <Select value={form.messageType} onValueChange={v => setForm(f => ({ ...f, messageType: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MESSAGE_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {form.messageType === "email" && (
                <div>
                  <label className="text-sm font-medium">Subject Line</label>
                  <Input placeholder="Same-day courier for your business..." value={form.subjectLine} onChange={e => setForm(f => ({ ...f, subjectLine: e.target.value }))} className="mt-1" />
                </div>
              )}
              <div>
                <label className="text-sm font-medium">Message Body</label>
                <Textarea placeholder="Use {{name}}, {{company}} as placeholders..." rows={6} value={form.messageBody} onChange={e => setForm(f => ({ ...f, messageBody: e.target.value }))} className="mt-1 font-mono text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium">Follow-Up Schedule</label>
                <Input placeholder="3 days, 7 days, 14 days" value={form.followUpSchedule} onChange={e => setForm(f => ({ ...f, followUpSchedule: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => { setIsOpen(false); setEditing(null); setForm(defaultForm()); }}>Cancel</Button>
                <Button onClick={() => save.mutate()} disabled={!form.name || save.isPending}>
                  {save.isPending ? "Saving..." : editing ? "Update" : "Create"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      ) : campaigns?.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Megaphone size={40} className="mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No campaigns yet. Create your first outreach campaign.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {campaigns?.map((c) => (
            <Card key={c.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Megaphone size={18} className="text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <CardTitle className="text-base truncate">{c.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {c.targetIndustry && <span className="text-xs text-muted-foreground">{c.targetIndustry}</span>}
                        <span className="text-xs text-muted-foreground">• {c.messageType.replace(/_/g, " ")}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[c.status]}`}>{c.status}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
                      {expanded === c.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil size={15} /></Button>
                    <Button variant="ghost" size="icon" onClick={() => remove.mutate(c.id)}><Trash2 size={15} className="text-destructive" /></Button>
                  </div>
                </div>
              </CardHeader>
              {expanded === c.id && c.messageBody && (
                <CardContent className="pt-0">
                  {c.subjectLine && <div className="text-xs font-semibold text-muted-foreground mb-2">Subject: {c.subjectLine}</div>}
                  <pre className="text-sm whitespace-pre-wrap font-sans bg-muted/50 rounded p-3 border">{c.messageBody}</pre>
                  {c.followUpSchedule && <div className="text-xs text-muted-foreground mt-2">📅 Follow-up: {c.followUpSchedule}</div>}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
