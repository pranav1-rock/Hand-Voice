import { Activity, Camera, History, Settings, Mic, Power, Keyboard } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user?: { email: string; name: string } | null;
  onLogout?: () => void;
}

export function Sidebar({ activeTab, setActiveTab, user, onLogout }: SidebarProps) {
  const navItems = [
    { id: "dashboard", label: "Overview", icon: Activity },
    { id: "vision", label: "Gesture Mapping", icon: Camera },
    { id: "voice", label: "Voice Intents", icon: Mic },
    { id: "logs", label: "Activity Logs", icon: History },
  ];

  return (
    <aside className="w-[240px] border-r border-border-main bg-bg-sidebar flex flex-col h-screen p-6 shrink-0 relative">
      {/* Brand Header */}
      <div className="flex items-center gap-[10px] mb-12 text-[20px] font-extrabold tracking-[-0.5px] text-accent">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
        </div>
        SAASUM AI
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-[14px]",
              activeTab === item.id 
                ? "bg-bg-card text-accent border border-border-main" 
                : "text-text-dim hover:text-text-main"
            )}
          >
            <item.icon className={cn("w-4 h-4 shrink-0", activeTab === item.id ? "text-accent" : "text-text-dim")} />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Settings at bottom */}
      <nav className="mt-auto pt-6 space-y-2 border-b border-border-main pb-4 mb-4">
        <button
          onClick={() => setActiveTab('settings')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 text-[14px]",
              activeTab === 'settings' 
                ? "bg-bg-card text-accent border border-border-main" 
                : "text-text-dim hover:text-text-main"
            )}
        >
          <Settings className={cn("w-4 h-4 shrink-0", activeTab === 'settings' ? "text-accent" : "text-text-dim")} />
          Settings
        </button>
      </nav>

      {user && (
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-3 overflow-hidden pr-2">
            <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center shrink-0 uppercase font-bold text-xs">
               {user.name.slice(0, 2)}
            </div>
            <div className="flex flex-col truncate">
               <span className="text-sm font-medium text-text-main truncate text-left">{user.name}</span>
               <span className="text-xs text-text-dim truncate text-left">{user.email}</span>
            </div>
          </div>
          <button onClick={onLogout} className="p-2 text-text-dim hover:text-error hover:bg-error/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0" title="Sign out">
             <Power className="w-4 h-4" />
          </button>
        </div>
      )}
    </aside>
  );
}
