import { Shell } from "@/components/layout/shell";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import Leads from "@/pages/leads";
import LeadDetail from "@/pages/lead-detail";
import Chat from "@/pages/chat";
import Campaigns from "@/pages/campaigns";
import MessageGenerator from "@/pages/message-generator";
import FollowUps from "@/pages/follow-ups";
import Appointments from "@/pages/appointments";
import ObjectionHandler from "@/pages/objection-handler";
import Settings from "@/pages/settings";
import Compliance from "@/pages/compliance";

const queryClient = new QueryClient();

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/leads" component={Leads} />
        <Route path="/leads/:id" component={LeadDetail} />
        <Route path="/chat/:conversationId" component={Chat} />
        <Route path="/campaigns" component={Campaigns} />
        <Route path="/message-generator" component={MessageGenerator} />
        <Route path="/follow-ups" component={FollowUps} />
        <Route path="/appointments" component={Appointments} />
        <Route path="/objection-handler" component={ObjectionHandler} />
        <Route path="/settings" component={Settings} />
        <Route path="/compliance" component={Compliance} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
