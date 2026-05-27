import { useGetStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowRight, Users, MessageSquare, Target, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetStats();

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-lg" />)}
        </div>
        <Skeleton className="h-[400px] rounded-lg" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
        <p className="text-muted-foreground mt-1">Real-time overview of your sales pipeline.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Leads" value={stats?.totalLeads} icon={<Users size={20} />} />
        <StatCard title="Active Conversations" value={stats?.totalConversations} icon={<MessageSquare size={20} />} />
        <StatCard title="Qualified" value={stats?.qualifiedLeads} icon={<Target size={20} />} />
        <StatCard 
          title="Conversion Rate" 
          value={`${stats?.conversionRate}%`} 
          icon={<CheckCircle2 size={20} />} 
          trend={stats?.closedWon ? `${stats.closedWon} won` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pipeline by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.leadsByStatus.map(status => (
                <div key={status.status} className="flex items-center gap-4">
                  <div className="w-24 text-sm font-medium capitalize">{status.status.replace('_', ' ')}</div>
                  <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary" 
                      style={{ width: `${(status.count / (stats.totalLeads || 1)) * 100}%` }}
                    />
                  </div>
                  <div className="w-8 text-right text-sm font-mono">{status.count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Leads</CardTitle>
            <Link href="/leads" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recentLeads.map(lead => (
                <Link key={lead.id} href={`/leads/${lead.id}`} className="block group">
                  <div className="p-3 rounded-lg border bg-card hover:border-primary transition-colors flex items-center justify-between">
                    <div>
                      <div className="font-medium group-hover:text-primary transition-colors">{lead.name}</div>
                      <div className="text-xs text-muted-foreground">{lead.company || 'No company'}</div>
                    </div>
                    <Badge variant={lead.status === 'new' ? 'default' : 'secondary'} className="capitalize">
                      {lead.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </Link>
              ))}
              {stats?.recentLeads.length === 0 && (
                <div className="text-sm text-muted-foreground text-center py-4">No recent leads</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value?: string | number, icon: React.ReactNode, trend?: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between text-muted-foreground mb-4">
          <h3 className="text-sm font-medium">{title}</h3>
          {icon}
        </div>
        <div className="text-3xl font-bold">{value ?? 0}</div>
        {trend && <div className="text-xs text-muted-foreground mt-2">{trend}</div>}
      </CardContent>
    </Card>
  );
}
