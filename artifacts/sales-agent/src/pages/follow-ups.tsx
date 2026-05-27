import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, Plus, CheckCircle, Trash2, AlertTriangle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useListLeads } from "@workspace/api-client-react";
import { format, isPast, isToday } from "date-fns";

const BASE = import.meta.env.BASE_URL;

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-slate-100 text-slate-600",
};

type FollowUp = {
  id: number;
  leadId: number | null;
  recommendedMessage: string | null;
  dueDate: string | null;
  priority: string;
  status: string;
  notes: string | null;
  lead: { id: number; name: string; company: string | null } | null;
};

const defaultForm = () => ({
  leadId: "", recommendedMessage: "", dueDate: "", priority: "medium", notes: "",
});

export default function FollowUps() {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: leads } = useListLeads();

  const { data: followUps, isLoading } = useQuery<FollowUp[]>({
    queryKey: ["follow-ups"],
    queryFn: async () => { const r = await fetch(`${BASE}api/follow-ups`); return r.json(); },
  });

  const create = useMutation({
    mutationFn: async () => {
      const r = await fetch(`${BASE}api/follow-ups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, leadId: form.leadId ? parseInt(form.leadId) : null, dueDate: form.dueDate || null }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["follow-ups"] }); setIsOpen(false); setForm(defaultForm()); toast({ title: "Follow-up created" }); },
  });

  const markDone = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${BASE}api/follow-ups/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "completed" }) });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["follow-ups"] }); toast({ title: "Marked as done" }); },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => { await fetch(`${BASE}api/follow-ups/${id}`, { method: "DELETE" }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["follow-ups"] }); },
  });

  const pending = followUps?.filter(f => f.status === "pending") ?? [];
  const completed = followUps?.filter(f => f.status === "completed") ?? [];
  const overdue = pending.filter(f => f.dueDate && isPast(new Date(f.dueDate)) && !isToday(new Date(f.dueDate)));

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Follow-Up Queue</h1>
          <p className="text-muted-foreground mt-1">Never miss a follow-up. Stay on top of your outreach.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Add Follow-Up</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>New Follow-Up</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Lead</label>
                <Select value={form.leadId} onValueChange={v => setForm(f => ({ ...f, leadId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select lead..." /></SelectTrigger>
                  <SelectContent>
                    {leads?.map(l => <SelectItem key={l.id} value={String(l.id)}>{l.name} {(l as any).company ? `— ${(l as any).company}` : ""}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Recommended Message</label>
                <Textarea placeholder="What to say in the follow-up..." rows={3} value={form.recommendedMessage} onChange={e => setForm(f => ({ ...f, recommendedMessage: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Due Date</label>
                  <Input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Priority</label>
                  <Select value={form.priority} onValueChange={v => setForm(f => ({ ...f, priority: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button onClick={() => create.mutate()} disabled={create.isPending}>Create</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {overdue.length > 0 && (
        <Alert className="border-red-200 bg-red-50 text-red-900">
          <AlertTriangle size={16} />
          <AlertDescription>{overdue.length} overdue follow-up{overdue.length > 1 ? "s" : ""} — take action now.</AlertDescription>
        </Alert>
      )}

      <Alert className="border-amber-200 bg-amber-50 text-amber-900 text-sm">
        <AlertDescription>
          📋 <strong>Manual Review Required:</strong> Review all messages before sending. ODD Drivers does not send messages automatically. Respect Do Not Call rules and opt-out requests.
        </AlertDescription>
      </Alert>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
      ) : pending.length === 0 ? (
        <Card><CardContent className="py-16 text-center"><Clock size={40} className="mx-auto mb-4 text-muted-foreground" /><p className="text-muted-foreground">No pending follow-ups. Great job staying on top of things!</p></CardContent></Card>
      ) : (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Pending ({pending.length})</h2>
          <div className="space-y-3">
            {pending.map(fu => {
              const isOverdue = fu.dueDate && isPast(new Date(fu.dueDate)) && !isToday(new Date(fu.dueDate));
              const isDueToday = fu.dueDate && isToday(new Date(fu.dueDate));
              return (
                <Card key={fu.id} className={`border ${isOverdue ? "border-red-200" : isDueToday ? "border-yellow-200" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {fu.lead && (
                            <span className="font-semibold text-sm">{fu.lead.company || fu.lead.name}</span>
                          )}
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[fu.priority]}`}>{fu.priority}</span>
                          {fu.dueDate && (
                            <span className={`text-xs flex items-center gap-1 ${isOverdue ? "text-red-600 font-semibold" : isDueToday ? "text-yellow-600 font-semibold" : "text-muted-foreground"}`}>
                              <Calendar size={11} />
                              {isOverdue ? "Overdue · " : isDueToday ? "Today · " : ""}
                              {format(new Date(fu.dueDate), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>
                        {fu.recommendedMessage && (
                          <p className="text-sm text-muted-foreground">{fu.recommendedMessage}</p>
                        )}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" title="Mark as done" onClick={() => markDone.mutate(fu.id)}>
                          <CheckCircle size={16} className="text-green-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => remove.mutate(fu.id)}>
                          <Trash2 size={15} className="text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Completed ({completed.length})</h2>
          <div className="space-y-2">
            {completed.slice(0, 5).map(fu => (
              <div key={fu.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle size={14} className="text-green-500" />
                  <span>{fu.lead?.company || fu.lead?.name || "Unknown lead"}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove.mutate(fu.id)}>
                  <Trash2 size={13} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
