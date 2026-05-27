import { useGetStats } from "@workspace/api-client-react";
import { useCompanySettings, getCompanyName } from "@/hooks/use-company-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowRight, Users, MessageSquare, Target, CheckCircle2, Flame, Clock, Calendar, Send } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-slate-100 text-slate-700",
  contacted: "bg-blue-100 text-blue-700",
  interested: "bg-purple-100 text-purple-700",
  qualified: "bg-indigo-100 text-indigo-700",
  hot_lead: "bg-orange-100 text-orange-700",
  appointment_booked: "bg-yellow-100 text-yellow-700",
  closed_won: "bg-green-100 text-green-700",
  closed_lost: "bg-red-100 text-red-700",
  not_interested: "bg-gray-100 text-gray-500",
};

const ACTIVITY_ICONS: Record<string, string> = {
  lead_created: "🆕",
  status_change: "🔄",
  ai_score: "🤖",
  outreach_sent: "📧",
  outreach_generated: "✍️",
  appointment_booked: "📅",
};

export default function Dashboard() {
  const { data: stats, isLoading } = useGetStats();
  const { data: settings } = useCompanySettings();
  const companyName = getCompanyName(settings);

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
        <Skeleton className="h-[400px] rounded-lg" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
        <p className="text-muted-foreground mt-1">Real-time overview of {companyName}'s sales pipeline.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Leads" value={stats?.totalLeads} icon={<Users size={18} />} />
        <StatCard title="Hot Leads" value={stats?.hotLeads} icon={<Flame size={18} />} accent="orange" />
        <StatCard title="Follow-Ups Due" value={stats?.followUpsDue} icon={<Clock size={18} />} accent="yellow" />
        <StatCard title="Appointments" value={stats?.appointmentsScheduled} icon={<Calendar size={18} />} accent="blue" />
        <StatCard title="Outreach Sent" value={stats?.outreachSent} icon={<Send size={18} />} />
        <StatCard title="Qualified" value={stats?.qualifiedLeads} icon={<Target size={18} />} />
        <StatCard
          title="Conversion Rate"
          value={`${stats?.conversionRate}%`}
          icon={<CheckCircle2 size={18} />}
          trend={stats?.closedWon ? `${stats.closedWon} won` : undefined}
          accent="green"
        />
        <StatCard title="Conversations" value={stats?.totalConversations} icon={<MessageSquare size={18} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pipeline by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.leadsByStatus.map(status => (
                <div key={status.status} className="flex items-center gap-4">
                  <div className="w-36 text-sm font-medium capitalize shrink-0">{status.status.replace(/_/g, ' ')}</div>
                  <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${(status.count / (stats.totalLeads || 1)) * 100}%` }}
                    />
                  </div>
                  <div className="w-6 text-right text-sm font-mono shrink-0">{status.count}</div>
                </div>
              ))}
              {!stats?.leadsByStatus.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No leads yet — <Link href="/leads" className="text-primary hover:underline">add your first lead</Link></p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Recent Leads</CardTitle>
              <Link href="/leads" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {stats?.recentLeads.map(lead => (
                <Link key={lead.id} href={`/leads/${lead.id}`} className="block group">
                  <div className="p-2.5 rounded-lg border bg-card hover:border-primary transition-colors flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate group-hover:text-primary">{lead.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{(lead as any).company || 'No company'}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_COLORS[lead.status] || 'bg-muted text-muted-foreground'}`}>
                      {lead.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </Link>
              ))}
              {stats?.recentLeads.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No leads yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {(stats as any)?.recentActivity?.length > 0 ? (
            <div className="space-y-3">
              {(stats as any).recentActivity.map((entry: any) => (
                <div key={entry.id} className="flex items-start gap-3 text-sm">
                  <span className="text-lg leading-none mt-0.5">{ACTIVITY_ICONS[entry.type] || '📌'}</span>
                  <div className="flex-1 min-w-0">
                    <span className="font-medium">{entry.description}</span>
                    {entry.lead && (
                      <span className="text-muted-foreground"> — {entry.lead.company || entry.lead.name}</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {format(new Date(entry.createdAt), "MMM d")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-6">No recent activity yet</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title, value, icon, trend, accent,
}: {
  title: string;
  value?: string | number;
  icon: React.ReactNode;
  trend?: string;
  accent?: "orange" | "yellow" | "blue" | "green";
}) {
  const accentMap = {
    orange: "text-orange-500",
    yellow: "text-yellow-500",
    blue: "text-blue-500",
    green: "text-green-500",
  };
  return (
    <Card>
      <CardContent className="p-5">
        <div className={`flex items-center justify-between text-muted-foreground mb-3 ${accent ? accentMap[accent] : ""}`}>
          <h3 className="text-xs font-semibold uppercase tracking-wide">{title}</h3>
          {icon}
        </div>
        <div className="text-2xl font-bold">{value ?? 0}</div>
        {trend && <div className="text-xs text-muted-foreground mt-1">{trend}</div>}
      </CardContent>
    </Card>
  );
}
