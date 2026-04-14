import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";

import Dashboard from "@/pages/Dashboard";
import Reputation from "@/pages/Reputation";
import Governance from "@/pages/Governance";
import Finance from "@/pages/Finance";
import History from "@/pages/History";
import Values from "@/pages/Values";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/reputation" component={Reputation} />
          <Route path="/governance" component={Governance} />
          <Route path="/finance" component={Finance} />
          <Route path="/history" component={History} />
          <Route path="/values" component={Values} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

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
