import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, Plus, Trash2, CheckCircle, Clock, Video, Phone, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useListLeads } from "@workspace/api-client-react";
import { format, isPast } from "date-fns";

const BASE = import.meta.env.BASE_URL;

const MEETING_TYPES = [
  { value: "call", label: "Phone Call", icon: Phone },
  { value: "video_call", label: "Video Call", icon: Video },
  { value: "in_person", label: "In Person", icon: Users },
];

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  no_show: "bg-gray-100 text-gray-500",
};

type Appointment = {
  id: number;
  leadId: number | null;
  scheduledAt: string;
  meetingType: string;
  notes: string | null;
  status: string;
  lead: { id: number; name: string; company: string | null } | null;
};

const defaultForm = () => ({
  leadId: "", scheduledAt: "", meetingType: "call", notes: "", status: "scheduled",
});

export default function Appointments() {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(defaultForm());
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: leads } = useListLeads();

  const { data: appointments, isLoading } = useQuery<Appointment[]>({
    queryKey: ["appointments"],
    queryFn: async () => { const r = await fetch(`${BASE}api/appointments`); return r.json(); },
  });

  const create = useMutation({
    mutationFn: async () => {
      const r = await fetch(`${BASE}api/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, leadId: form.leadId ? parseInt(form.leadId) : null }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["appointments"] }); setIsOpen(false); setForm(defaultForm()); toast({ title: "Appointment booked" }); },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await fetch(`${BASE}api/appointments/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["appointments"] }); },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => { await fetch(`${BASE}api/appointments/${id}`, { method: "DELETE" }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["appointments"] }); },
  });

  const upcoming = appointments?.filter(a => a.status === "scheduled") ?? [];
  const past = appointments?.filter(a => a.status !== "scheduled") ?? [];

  const MeetingIcon = ({ type }: { type: string }) => {
    const found = MEETING_TYPES.find(t => t.value === type);
    const Icon = found?.icon ?? Phone;
    return <Icon size={14} className="text-muted-foreground" />;
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Track and manage your booked meetings</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus size={16} /> Book Appointment</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Book Appointment</DialogTitle></DialogHeader>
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
                <label className="text-sm font-medium mb-1 block">Date & Time *</label>
                <Input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Meeting Type</label>
                <Select value={form.meetingType} onValueChange={v => setForm(f => ({ ...f, meetingType: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MEETING_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Notes</label>
                <Textarea placeholder="Meeting agenda, topics to cover..." rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button onClick={() => create.mutate()} disabled={!form.scheduledAt || create.isPending}>Book</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      ) : (
        <>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Upcoming ({upcoming.length})</h2>
            {upcoming.length === 0 ? (
              <Card><CardContent className="py-12 text-center text-muted-foreground">
                <Calendar size={36} className="mx-auto mb-3" />
                <p>No upcoming appointments. Book your first meeting!</p>
              </CardContent></Card>
            ) : (
              <div className="space-y-3">
                {upcoming.map(appt => (
                  <Card key={appt.id} className="border-blue-100">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <MeetingIcon type={appt.meetingType} />
                            <span className="font-semibold text-sm">{appt.lead?.company || appt.lead?.name || "Unknown lead"}</span>
                            {appt.lead?.name && appt.lead?.company && <span className="text-xs text-muted-foreground">· {appt.lead.name}</span>}
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>{appt.status}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock size={12} />
                            {format(new Date(appt.scheduledAt), "EEE, MMM d 'at' h:mm a")}
                            <span>· {MEETING_TYPES.find(t => t.value === appt.meetingType)?.label || appt.meetingType}</span>
                          </div>
                          {appt.notes && <p className="text-xs text-muted-foreground">{appt.notes}</p>}
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button variant="ghost" size="icon" title="Mark completed" onClick={() => updateStatus.mutate({ id: appt.id, status: "completed" })}>
                            <CheckCircle size={15} className="text-green-600" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-xs" onClick={() => updateStatus.mutate({ id: appt.id, status: "cancelled" })}>
                            Cancel
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => remove.mutate(appt.id)}>
                            <Trash2 size={14} className="text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Past ({past.length})</h2>
              <div className="space-y-2">
                {past.map(appt => (
                  <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>{appt.status}</span>
                      <span>{appt.lead?.company || appt.lead?.name || "Unknown"}</span>
                      <span>· {format(new Date(appt.scheduledAt), "MMM d, yyyy")}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove.mutate(appt.id)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
