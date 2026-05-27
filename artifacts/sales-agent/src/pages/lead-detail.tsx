import { useParams, Link, useLocation } from "wouter";
import { 
  useGetLead, 
  useUpdateLead, 
  useDeleteLead, 
  useStartLeadConversation,
  getGetLeadQueryKey,
  getListLeadsQueryKey,
  getGetStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useState, useRef, useEffect } from "react";
import { 
  ArrowLeft, MessageSquare, Phone, Mail, Building2, Calendar, Edit2, Check, X, Trash2, ArrowRight
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const leadId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: lead, isLoading } = useGetLead(leadId, { 
    query: { enabled: !!leadId, queryKey: getGetLeadQueryKey(leadId) } 
  });
  
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();
  const startConversation = useStartLeadConversation();
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    status: "new",
    notes: ""
  });

  useEffect(() => {
    if (lead && !isEditing) {
      setEditForm({
        name: lead.name,
        email: lead.email,
        company: lead.company || "",
        phone: lead.phone || "",
        status: lead.status,
        notes: lead.notes || ""
      });
    }
  }, [lead, isEditing]);

  const handleSave = () => {
    updateLead.mutate({ id: leadId, data: editForm }, {
      onSuccess: () => {
        setIsEditing(false);
        queryClient.invalidateQueries({ queryKey: getGetLeadQueryKey(leadId) });
        queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        toast({ title: "Lead updated" });
      }
    });
  };

  const handleDelete = () => {
    deleteLead.mutate({ id: leadId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        toast({ title: "Lead deleted" });
        setLocation("/leads");
      }
    });
  };

  const handleStartConversation = () => {
    startConversation.mutate({ id: leadId }, {
      onSuccess: (conversation) => {
        queryClient.invalidateQueries({ queryKey: getGetLeadQueryKey(leadId) });
        setLocation(`/chat/${conversation.id}`);
      }
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-[400px] md:col-span-2" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  if (!lead) return <div className="p-8 text-center text-muted-foreground">Lead not found</div>;

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-auto">
      <div>
        <Link href="/leads" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft size={16} className="mr-1" /> Back to Leads
        </Link>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{lead.name}</h1>
            {!isEditing && (
              <Badge variant={lead.status === 'new' ? 'default' : 'secondary'} className="capitalize text-xs">
                {lead.status.replace('_', ' ')}
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  <X size={16} className="mr-2" /> Cancel
                </Button>
                <Button onClick={handleSave} disabled={updateLead.isPending}>
                  <Check size={16} className="mr-2" /> Save
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit2 size={16} className="mr-2" /> Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="icon">
                      <Trash2 size={16} />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the lead
                        and all associated conversation history.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lead Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Name</label>
                    <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Company</label>
                    <Input value={editForm.company} onChange={(e) => setEditForm({ ...editForm, company: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <Input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select value={editForm.status} onValueChange={(v: any) => setEditForm({ ...editForm, status: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="proposal">Proposal</SelectItem>
                        <SelectItem value="closed_won">Closed Won</SelectItem>
                        <SelectItem value="closed_lost">Closed Lost</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-muted rounded text-muted-foreground"><Mail size={16} /></div>
                    <div>
                      <div className="text-muted-foreground">Email</div>
                      <div className="font-medium text-foreground">{lead.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-muted rounded text-muted-foreground"><Phone size={16} /></div>
                    <div>
                      <div className="text-muted-foreground">Phone</div>
                      <div className="font-medium text-foreground">{lead.phone || "-"}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-muted rounded text-muted-foreground"><Building2 size={16} /></div>
                    <div>
                      <div className="text-muted-foreground">Company</div>
                      <div className="font-medium text-foreground">{lead.company || "-"}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-muted rounded text-muted-foreground"><Calendar size={16} /></div>
                    <div>
                      <div className="text-muted-foreground">Added</div>
                      <div className="font-medium text-foreground">{format(new Date(lead.createdAt), "PP")}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-border mt-4">
                <div className="mb-2 text-sm font-medium">Notes</div>
                {isEditing ? (
                  <Textarea 
                    value={editForm.notes} 
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} 
                    className="min-h-[120px]"
                  />
                ) : (
                  <div className="text-sm text-foreground/80 whitespace-pre-wrap bg-muted/30 p-4 rounded-md min-h-[100px]">
                    {lead.notes || <span className="text-muted-foreground italic">No notes added.</span>}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Conversations</CardTitle>
              <Badge variant="outline">{lead.conversations.length}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                className="w-full gap-2" 
                onClick={handleStartConversation}
                disabled={startConversation.isPending}
              >
                <MessageSquare size={16} /> 
                {startConversation.isPending ? "Starting..." : "New Agent Conversation"}
              </Button>
              
              <div className="space-y-2 pt-2">
                {lead.conversations.length === 0 ? (
                  <div className="text-center text-sm text-muted-foreground py-4">
                    No conversations yet
                  </div>
                ) : (
                  lead.conversations.map((conv) => (
                    <Link key={conv.id} href={`/chat/${conv.id}`} className="block group">
                      <div className="p-3 border rounded-md hover:border-primary transition-colors flex items-center justify-between bg-card text-sm">
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="font-medium truncate group-hover:text-primary transition-colors">
                            {conv.title}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(conv.createdAt), "MMM d, h:mm a")}
                          </div>
                        </div>
                        <ArrowRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}