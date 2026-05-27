import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  MessageSquare,
  Menu,
  Megaphone,
  Clock,
  Calendar,
  Zap,
  Shield,
  Bot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCompanySettings, getCompanyName } from "@/hooks/use-company-settings";

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { data: settings } = useCompanySettings();
  const companyName = getCompanyName(settings);

  const navGroups = [
    {
      label: "Overview",
      items: [
        { href: "/", label: "Dashboard", icon: LayoutDashboard },
        { href: "/leads", label: "Leads", icon: Users },
      ],
    },
    {
      label: "Outreach",
      items: [
        { href: "/campaigns", label: "Campaigns", icon: Megaphone },
        { href: "/message-generator", label: "AI Messages", icon: MessageSquare },
        { href: "/follow-ups", label: "Follow-Up Queue", icon: Clock },
      ],
    },
    {
      label: "Schedule",
      items: [
        { href: "/appointments", label: "Appointments", icon: Calendar },
      ],
    },
    {
      label: "AI Tools",
      items: [
        { href: "/objection-handler", label: "Objection Handler", icon: Zap },
      ],
    },
    {
      label: "System",
      items: [
        { href: "/settings", label: "Settings", icon: Settings },
        { href: "/compliance", label: "Compliance", icon: Shield },
      ],
    },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground w-64 border-r border-sidebar-border overflow-y-auto">
      <div className="h-16 flex items-center px-5 border-b border-sidebar-border shrink-0 gap-2.5">
        <div className="size-8 bg-primary rounded flex items-center justify-center text-primary-foreground shrink-0">
          <Bot size={17} />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-sm leading-tight truncate">{companyName}</div>
          <div className="text-xs text-sidebar-foreground/40 leading-tight">AI Sales Agent</div>
        </div>
      </div>
      <div className="flex-1 py-4 px-3 space-y-4 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/40">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/40 font-mono uppercase tracking-wider shrink-0">
        System Status: ONLINE
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden md:block">
        <SidebarContent />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden h-16 border-b border-border flex items-center px-4 bg-card shrink-0 gap-3">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="-ml-2">
                <Menu size={20} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 border-r-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
          <div className="font-bold text-sm truncate">{companyName}</div>
        </div>

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
