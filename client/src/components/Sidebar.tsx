import { Link, useLocation } from "wouter";
import { BookOpen, Code, Github, Home, Settings, LogOut, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  href: string;
  active?: boolean;
}

function SidebarItem({ icon: Icon, label, href, active }: SidebarItemProps) {
  return (
    <Link href={href} className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
      active 
        ? "bg-primary/10 text-primary font-medium shadow-[0_0_20px_rgba(59,130,246,0.15)]" 
        : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
    )}>
      <div className={cn(
        "absolute left-0 top-0 bottom-0 w-1 bg-primary transition-transform duration-300",
        active ? "scale-y-100" : "scale-y-0 group-hover:scale-y-50"
      )} />
      <Icon className={cn("w-5 h-5 transition-colors", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
      <span>{label}</span>
    </Link>
  );
}

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 h-screen bg-card border-r border-white/5 flex flex-col relative z-20">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <Code className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight tracking-tight">PyLearn</h1>
            <p className="text-xs text-muted-foreground font-medium">Master Python AI</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <SidebarItem icon={Home} label="Dashboard" href="/" active={location === "/"} />
        <SidebarItem icon={BookOpen} label="Lessons" href="/lessons" active={location.startsWith("/lessons")} />
        <SidebarItem icon={Code} label="Projects" href="/projects" active={location.startsWith("/projects")} />
        <SidebarItem icon={Github} label="GitHub" href="/github" active={location.startsWith("/github")} />
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2">
        {user ? (
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 mb-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-400 to-purple-400 flex items-center justify-center text-xs font-bold text-white">
                {user.username?.substring(0, 2).toUpperCase() || "U"}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate">{user.username}</p>
                <p className="text-xs text-muted-foreground truncate">Free Plan</p>
              </div>
            </div>
            <button 
              onClick={() => logout()}
              className="w-full flex items-center justify-center gap-2 text-xs font-medium py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-muted-foreground hover:text-destructive"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        ) : (
          <Link href="/api/login" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
            <LogIn className="w-4 h-4" /> Sign In
          </Link>
        )}
      </div>
    </aside>
  );
}
