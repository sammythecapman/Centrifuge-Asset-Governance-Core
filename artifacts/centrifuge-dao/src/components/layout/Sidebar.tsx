import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { BarChart3, ShieldCheck, Scale, DollarSign, History, Compass } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3, ref: "Ch. 1" },
  { name: "Reputation", href: "/reputation", icon: ShieldCheck, ref: "Ch. 2" },
  { name: "Governance", href: "/governance", icon: Scale, ref: "Ch. 3" },
  { name: "Finance", href: "/finance", icon: DollarSign, ref: "Ch. 4" },
  { name: "History", href: "/history", icon: History, ref: "Ch. 5" },
  { name: "Values", href: "/values", icon: Compass, ref: "Ch. 6" },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 border-r bg-sidebar flex flex-col">
      <div className="h-16 flex items-center px-6 border-b">
        <div className="font-mono font-bold text-xl tracking-tighter text-primary">CFG_CMD_CTR</div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div 
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer transition-colors",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
                data-testid={`link-sidebar-${item.name.toLowerCase()}`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.name}</span>
                </div>
                <span className="text-[10px] font-mono opacity-50">{item.ref}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t text-xs font-mono text-muted-foreground">
        <div>STATUS: ONLINE</div>
        <div>SYS: SECURE</div>
        <div className="text-primary mt-1">v0.1.0-alpha</div>
      </div>
    </div>
  );
}
