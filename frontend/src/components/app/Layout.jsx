import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu, LogOut, Bell, MessageSquare, ChevronDown, ShieldCheck, Sparkles, CalendarCheck } from "lucide-react";
import { Sidebar } from "@/components/app/Sidebar";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

const SAMPLE_NOTIFICATIONS = [
  { id: 1, icon: ShieldCheck, text: "Your account verification was approved.", time: "2h ago" },
  { id: 2, icon: MessageSquare, text: "New message from a potential roommate.", time: "5h ago" },
  { id: 3, icon: Sparkles, text: "Your AI Trust Score report is ready for review.", time: "1d ago" },
  { id: 4, icon: CalendarCheck, text: "Upcoming tour reminder tomorrow at 3 PM.", time: "1d ago" },
];

export const Layout = () => {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [unread, setUnread] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState(SAMPLE_NOTIFICATIONS);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const fetchUnread = async () => {
      try {
        const res = await api.get("/messages/unread-count");
        if (mounted) setUnread(res.data.unread_count || 0);
      } catch (e) { /* silent */ }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  const sidebarWidth = collapsed ? "w-[76px]" : "w-[272px]";

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <aside className={`hidden lg:block ${sidebarWidth} shrink-0 border-r border-black/5 h-screen sticky top-0 overflow-y-auto transition-[width] duration-200`}>
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-[272px] border-0">
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-background/90 backdrop-blur px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 hover:bg-secondary"
              data-testid="mobile-menu-trigger"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:flex rounded-lg p-2 hover:bg-secondary items-center"
              data-testid="topbar-sidebar-toggle"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative rounded-full p-2 hover:bg-secondary transition-colors" onClick={() => navigate("/messages")} aria-label="Messages" data-testid="topbar-messages-icon">
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[9px] font-bold text-white">{unread}</span>
              )}
            </button>
            <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
              <DropdownMenuTrigger asChild>
                <button className="relative rounded-full p-2 hover:bg-secondary transition-colors" aria-label="Notifications" data-testid="topbar-notifications-icon">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  {notifs.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[9px] font-bold text-white">{notifs.length}</span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80" data-testid="notifications-dropdown">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Notifications</span>
                  {notifs.length > 0 && (
                    <button onClick={() => setNotifs([])} className="text-xs font-normal text-[#7c3aed] hover:underline" data-testid="notifications-clear-all">Clear all</button>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifs.length === 0 ? (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground" data-testid="notifications-empty-state">You{'\u2019'}re all caught up!</div>
                ) : (
                  notifs.map((n) => (
                    <DropdownMenuItem key={n.id} className="flex items-start gap-2.5 py-2.5 cursor-pointer" data-testid={`notification-item-${n.id}`}>
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]">
                        <n.icon className="h-3.5 w-3.5 text-[#7c3aed]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs leading-snug">{n.text}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{n.time}</p>
                      </div>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-secondary transition-colors" data-testid="topbar-user-menu-trigger">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.avatar_url} alt={user?.name} />
                    <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-left leading-tight">
                    <span className="block text-sm font-medium">{user?.name}</span>
                    <span className="block text-xs text-muted-foreground">{user?.university}</span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/settings")} data-testid="topbar-settings-link">Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} data-testid="topbar-sign-out-button" className="text-red-600">
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
