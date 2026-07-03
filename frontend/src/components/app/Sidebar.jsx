import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Home, Search, Users, MessageSquare, Bookmark, CalendarCheck, Sparkles,
  FileSearch, Building2, Star, Wallet as WalletIcon, Settings, ShieldCheck, Smartphone, ShieldAlert, Menu, ChevronLeft,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const NAV_ITEMS = [
  { to: "/home", label: "Home", icon: Home, testId: "sidebar-nav-home" },
  { to: "/browse", label: "Browse", icon: Search, testId: "sidebar-nav-browse" },
  { to: "/roommate-match", label: "Roommate Match", icon: Users, badge: "NEW", testId: "sidebar-nav-roommate-match" },
  { to: "/messages", label: "Messages", icon: MessageSquare, unread: true, testId: "sidebar-nav-messages" },
  { to: "/saved", label: "Saved", icon: Bookmark, testId: "sidebar-nav-saved" },
  { to: "/tours", label: "Tours", icon: CalendarCheck, testId: "sidebar-nav-tours" },
  { to: "/ai-assistant", label: "AI Assistant", icon: Sparkles, badge: "BETA", testId: "sidebar-nav-ai-assistant" },
  { to: "/lease-analyzer", label: "Lease Analyzer", icon: FileSearch, testId: "sidebar-nav-lease-analyzer" },
  { to: "/my-listings", label: "My Listings", icon: Building2, testId: "sidebar-nav-my-listings" },
  { to: "/reviews", label: "Reviews", icon: Star, testId: "sidebar-nav-reviews" },
  { to: "/wallet", label: "Wallet", icon: WalletIcon, testId: "sidebar-nav-wallet" },
  { to: "/settings", label: "Settings", icon: Settings, testId: "sidebar-nav-settings" },
];

const VERIFIED_FACES = [
  "https://images.unsplash.com/photo-1758270702471-fc6fe6506afc?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100",
  "https://images.unsplash.com/photo-1758270703124-b65dce9a2bec?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100",
  "https://images.unsplash.com/photo-1778110827669-4f16d6d91e8f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100",
];

export const Sidebar = ({ onNavigate, collapsed = false, onToggle }) => {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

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

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full flex-col bg-[#120c22] text-white">
        <div className={`flex items-center ${collapsed ? "justify-center px-2" : "justify-between px-5"} pt-6 pb-5`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#a855f7]">
                <Home className="h-4 w-4 text-white" />
              </div>
              <span className="font-serif text-xl font-semibold tracking-tight">Bunkmate</span>
            </div>
          )}
          {collapsed && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#a855f7]">
              <Home className="h-4 w-4 text-white" />
            </div>
          )}
          {onToggle && (
            <button
              onClick={onToggle}
              data-testid="sidebar-toggle-button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors ${collapsed ? "mt-3 mx-auto absolute -right-3 top-6 bg-[#120c22] ring-1 ring-white/10" : ""}`}
            >
              {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        <nav className={`flex-1 overflow-y-auto ${collapsed ? "px-2" : "px-3"} space-y-1`}>
          {NAV_ITEMS.map((item) => {
            const link = (
              <NavLink
                key={item.to}
                to={item.to}
                data-testid={item.testId}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `group flex items-center gap-2.5 rounded-xl ${collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5"} text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-[#7c3aed] to-[#a855f7] text-white shadow-lg shadow-[#7c3aed]/20"
                      : "text-white/70 hover:bg-white/8 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-white/60 group-hover:text-white/90"}`} />
                    {!collapsed && <span className="flex-1">{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className={`ml-auto rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wide ${
                        item.badge === "NEW" ? "bg-[#a855f7] text-white animate-badge-pulse" : "bg-white/15 text-white/85"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {!collapsed && item.unread && unread > 0 && (
                      <span data-testid="sidebar-messages-unread-badge" className="ml-auto rounded-full bg-[#a855f7] px-1.5 py-0.5 text-[10px] font-bold text-white min-w-[18px] text-center">
                        {unread}
                      </span>
                    )}
                    {collapsed && item.unread && unread > 0 && (
                      <span data-testid="sidebar-messages-unread-badge" className="absolute ml-6 -mt-4 rounded-full bg-[#a855f7] px-1 py-0.5 text-[9px] font-bold text-white min-w-[14px] text-center">
                        {unread}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
            return collapsed ? (
              <Tooltip key={item.to}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            ) : link;
          })}
        </nav>

        {!collapsed && (
          <div className="mt-auto p-3 space-y-3">
            {user && user.verification_status !== "verified" && (
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-sm font-medium">Get verified, get trusted.</p>
                <p className="mt-1 text-xs text-white/60">Stand out and unlock more opportunities.</p>
                <div className="mt-3 flex items-center">
                  <div className="flex -space-x-2">
                    {VERIFIED_FACES.map((src, i) => (
                      <div key={i} className="h-7 w-7 rounded-full ring-2 ring-[#120c22] overflow-hidden">
                        <img src={src} alt="" className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <span className="ml-1.5 flex h-7 min-w-[28px] items-center justify-center rounded-full bg-white/10 px-1.5 text-[10px] font-semibold text-white/80 ring-2 ring-[#120c22]">+12</span>
                </div>
                <NavLink to="/settings">
                  <Button data-testid="sidebar-verify-now-button" size="sm" className="mt-3 w-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 text-white border-0">
                    <ShieldCheck className="h-3.5 w-3.5 mr-1.5" /> Verify Now
                  </Button>
                </NavLink>
              </div>
            )}

            <div className="rounded-xl border border-white/10 bg-white/5 p-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed]/30 to-[#a855f7]/30">
                <Smartphone className="h-5 w-5 text-white/85" />
              </div>
              <div className="text-xs text-white/60 leading-tight">
                <p className="text-white font-medium">Bunkmate</p>
                <p>your friendly mate</p>
              </div>
            </div>

            {user?.email === "admin@roamly.com" && (
              <NavLink to="/admin" data-testid="sidebar-admin-panel-link"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/8 hover:text-white border border-white/10">
                <ShieldAlert className="h-4 w-4 text-[#a855f7]" /> Admin Panel
              </NavLink>
            )}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
};
