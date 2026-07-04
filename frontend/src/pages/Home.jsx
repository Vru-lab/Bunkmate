import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Home as HomeIcon, Users, Car, MapPinned, ShoppingBag, ArrowRight, FileText,
  Gift, MapPin, TrendingUp, Flame, CheckCircle2, ShieldCheck, BadgeCheck, Sparkles, MessagesSquare, Building2,
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listings/ListingCard";
import { AIAssistantPanel } from "@/components/app/AIAssistantPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const CATEGORY_TABS = [
  { key: "housing", label: "Housing", icon: HomeIcon },
  { key: "roommates", label: "Roommates", icon: Users },
  { key: "rides", label: "Rides", icon: Car },
  { key: "neighborhoods", label: "Neighborhoods", icon: MapPinned },
  { key: "marketplace", label: "Marketplace", icon: ShoppingBag },
];

const UNIVERSITIES = [
  { name: "Harvard", count: "1.2K" },
  { name: "MIT", count: "892" },
  { name: "Boston U", count: "734" },
  { name: "Northeastern", count: "512" },
  { name: "Tufts", count: "410" },
];

const LOGO_UNIS = ["Harvard", "MIT", "Stanford", "UCLA", "NYU"];

const AVATAR_PINS = [
  "https://images.unsplash.com/photo-1758270702471-fc6fe6506afc?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100",
  "https://images.unsplash.com/photo-1758270703124-b65dce9a2bec?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100",
  "https://images.unsplash.com/photo-1778110827669-4f16d6d91e8f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100",
];

const HERO_PHOTO = "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?auto=format&fit=crop&w=2000&q=90";
const REFERRAL_PHOTO = "https://images.unsplash.com/photo-1644945581764-66b9e8ed4893?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85";

const INFO_CARDS = [
  {
    icon: Users,
    title: "Who uses it",
    body: "Verified university students finding housing, roommates, sublets, or furniture near campus, with a 3-tier trust system: Student verified, ID verified, or Unverified.",
    tint: "bg-[#f3eefe]",
    iconBg: "bg-[#7c3aed]",
  },
  {
    icon: Sparkles,
    title: "How it works",
    body: "Sign up and choose your badge: instant .edu verification for Student verified, or government ID for the highest-trust ID verified badge. Then browse or post listings, request tours, message in real time, and use the AI parser to auto-generate listings from rough text.",
    tint: "bg-[#eee9fb]",
    iconBg: "bg-[#a855f7]",
  },
  {
    icon: MessagesSquare,
    title: "The problem before Bunkmate",
    body: "Scattered, unverified WhatsApp groups — no way to confirm who's real, no search, messages get lost.",
    tint: "bg-[#f5f0ff]",
    iconBg: "bg-[#6d28d9]",
  },
  {
    icon: ShieldCheck,
    title: "What changes with Bunkmate",
    body: "Every user and listing verified, everything searchable in one place, tours/messaging in-app, AI-generated listings instantly.",
    tint: "bg-[#f3eefe]",
    iconBg: "bg-[#7c3aed]",
  },
];

const WHY_DIFFERENT_CARDS = [
  {
    icon: ShieldCheck,
    title: "Verification is structural, not optional",
    body: "Every user is confirmed via .edu email or government ID before they can browse or list.",
  },
  {
    icon: MessagesSquare,
    title: "Replaces the WhatsApp group, not the whole housing market",
    body: "Bunkmate organizes what already happens informally in scattered, unsearchable student chat groups.",
  },
  {
    icon: Users,
    title: "Roommate matching is core, not missing",
    body: "Compatibility scoring on sleep schedule, cleanliness, budget, and community background.",
  },
  {
    icon: Building2,
    title: "Built for a recurring community, not one-time transactions",
    body: "Students stay connected: subletting to each other, referring friends, matching again next year.",
  },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("housing");
  const [listings, setListings] = useState(null);
  const [saved, setSaved] = useState(new Set());

  useEffect(() => {
    api.get("/listings", { params: { limit: 8 } }).then((res) => setListings(res.data)).catch(() => setListings([]));
    api.get("/listings/saved").then((res) => setSaved(new Set(res.data.map((l) => l.id)))).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/browse${query ? `?search=${encodeURIComponent(query)}` : ""}`);
  };

  const toggleSave = async (id) => {
    try {
      const res = await api.post(`/listings/${id}/save`);
      setSaved((prev) => {
        const next = new Set(prev);
        if (res.data.saved) next.add(id); else next.delete(id);
        return next;
      });
      toast.success(res.data.saved ? "Saved to your list" : "Removed from saved");
    } catch (e) {
      toast.error("Please try again");
    }
  };

  return (
    <div className="mx-auto max-w-7xl w-full pb-16" data-testid="home-page">
      {/* HERO */}
      <section className="px-4 sm:px-6 lg:px-10 pt-6 pb-2">
        <div className="relative overflow-hidden rounded-[28px] bg-white min-h-[300px] lg:min-h-[440px] flex items-center">
          <div className="hidden lg:block absolute inset-y-0 right-0 w-[62%]">
            <img
              src={HERO_PHOTO}
              alt="City skyline at sunset"
              className="h-full w-full object-cover"
              loading="eager"
              style={{
                maskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 20%, black 42%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 20%, black 42%)",
              }}
            />
            {/* Boston, MA pin (top-left) */}
            <div className="absolute top-6 left-[18%] rounded-xl bg-white/95 backdrop-blur px-3 py-2 shadow-lg flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f3eefe]">
                <MapPin className="h-3.5 w-3.5 text-[#7c3aed]" />
              </div>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-[#1a1035]">Boston, MA</p>
                <p className="text-[9px] text-muted-foreground">2.1 miles away</p>
              </div>
            </div>
            {/* Floating avatars */}
            {AVATAR_PINS.map((src, i) => (
              <div
                key={i}
                className="absolute h-11 w-11 rounded-full overflow-hidden ring-2 ring-white shadow-lg"
                style={
                  i === 0
                    ? { top: "14%", left: "12%" }
                    : i === 1
                    ? { top: "8%", left: "48%" }
                    : { bottom: "18%", left: "34%" }
                }
              >
                <img src={src} className="h-full w-full object-cover" alt="" />
              </div>
            ))}
            {/* Home icon center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] shadow-2xl shadow-[#7c3aed]/50 ring-[6px] ring-white/40">
                <HomeIcon className="h-7 w-7 text-white" />
              </div>
            </div>
            {/* AI Match Score card */}
            <div className="absolute bottom-6 right-6 rounded-xl bg-white/95 backdrop-blur px-3.5 py-2.5 shadow-lg flex items-end gap-3">
              <div>
                <p className="text-[10px] text-muted-foreground mb-0.5">AI Match Score</p>
                <p className="font-serif text-2xl text-[#1a1035] leading-none">96%</p>
              </div>
              <TrendingUp className="h-5 w-5 text-[#7c3aed] mb-0.5" />
            </div>
          </div>

          <div className="relative z-10 w-full lg:max-w-[46%] px-6 sm:px-8 lg:pl-10 py-8 lg:py-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3eefe] px-3 py-1 text-xs font-semibold tracking-[0.14em] text-[#7c3aed] mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" /> AI-POWERED RELOCATION
            </span>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.02] mb-5 text-[#1a1035] tracking-tight">
              Your next move,<br />perfectly <span className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] bg-clip-text text-transparent italic">matched.</span>
            </h1>
            <p className="text-muted-foreground mb-7 max-w-md">Find homes, roommates, rides and more — all in one intelligent platform.</p>

            <form onSubmit={handleSearch} className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-[var(--shadow-float)] ring-1 ring-border max-w-xl">
              <Search className="h-4 w-4 ml-2 text-muted-foreground shrink-0" />
              <Input
                data-testid="home-hero-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where are you moving?"
                className="border-0 shadow-none focus-visible:ring-0 text-foreground"
              />
              <Button data-testid="home-hero-search-submit" type="submit" size="icon" className="rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] shrink-0">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.key}
                  data-testid={`home-category-tab-${tab.key}`}
                  onClick={() => {
                    setActiveTab(tab.key);
                    if (tab.key === "roommates") navigate("/roommate-match");
                    else if (tab.key !== "housing") navigate("/browse");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    activeTab === tab.key ? "bg-[#7c3aed] text-white" : "bg-[#f3eefe] text-[#4b4560] hover:bg-[#eee9fb]"
                  }`}
                >
                  <tab.icon className="h-3.5 w-3.5" /> {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile hero photo */}
          <div className="lg:hidden absolute bottom-3 right-3 h-16 w-16 rounded-2xl overflow-hidden shadow-lg ring-2 ring-white opacity-70">
            <img src={HERO_PHOTO} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* 4-CARD INFO SECTION */}
      <section className="px-4 sm:px-6 lg:px-10 py-14" data-testid="home-info-cards-section">
        <div className="mb-8">
          <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— HOW BUNKMATE WORKS</span>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1a1035] tracking-tight leading-[1.05] max-w-3xl">
            Verified housing near campus, <span className="italic text-[#7c3aed]">from verified students.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {INFO_CARDS.map((c) => (
            <div key={c.title} className={`rounded-2xl ${c.tint} p-6 flex flex-col`} data-testid={`home-info-card-${c.title.toLowerCase().replace(/\s+/g, "-")}`}>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.iconBg} mb-4 shadow-md shadow-[#7c3aed]/20`}>
                <c.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-serif text-2xl mb-2 text-[#1a1035] leading-tight">{c.title}</h3>
              <p className="text-sm text-[#4b4560] leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY BUNKMATE IS DIFFERENT */}
      <section className="px-4 sm:px-6 lg:px-10 py-14" data-testid="home-why-different-section">
        <div className="text-center mb-10 max-w-3xl mx-auto">
          <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— WHY BUNKMATE</span>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1a1035] tracking-tight leading-[1.05] mb-4">
            Not another Zillow.<br /><span className="italic text-[#7c3aed]">Not another Airbnb.</span>
          </h2>
          <p className="text-muted-foreground text-lg">Built specifically for verified students, not strangers.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WHY_DIFFERENT_CARDS.map((c) => (
            <div
              key={c.title}
              data-testid={`home-why-different-card-${c.title.split(" ")[0].toLowerCase()}`}
              className="rounded-2xl bg-white border border-[#eee9fb] p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-shadow flex flex-col"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f3eefe] mb-4">
                <c.icon className="h-5 w-5 text-[#7c3aed]" />
              </div>
              <h3 className="font-serif text-2xl mb-2 text-[#1a1035] leading-tight">{c.title}</h3>
              <p className="text-sm text-[#4b4560] leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TOP PICKS FOR YOU + AI ASSISTANT */}
      <section className="px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
          <div className="min-w-0">
            <div className="flex items-end justify-between mb-6">
              <div>
                <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#e11d48] mb-3">— FEATURED</span>
                <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1a1035] tracking-tight leading-[1.02]">
                  Hand-picked <span className="italic">places to live</span>
                </h2>
              </div>
              <button onClick={() => navigate("/browse")} className="text-sm font-medium text-[#7c3aed] hover:underline inline-flex items-center gap-1 shrink-0" data-testid="home-see-all-listings">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {listings === null && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
              {listings?.slice(0, 4).map((l) => (
                <ListingCard key={l.id} listing={l} isSaved={saved.has(l.id)} onToggleSave={toggleSave} showMatchScore />
              ))}
            </div>
            {listings?.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-[#eee9fb] bg-[#faf8ff] p-10 text-center" data-testid="home-empty-state">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3eefe] mx-auto mb-4">
                  <Building2 className="h-6 w-6 text-[#7c3aed]" />
                </div>
                <h3 className="font-serif text-xl text-[#1a1035] mb-1">No listings yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Be the first to post — help your campus community find their next home.</p>
                <Button onClick={() => navigate("/post-listing")} className="bg-[#7c3aed] hover:bg-[#6d28d9]" data-testid="home-empty-post-cta">
                  Post a listing
                </Button>
              </div>
            )}
          </div>

          <div className="hidden xl:block h-[560px]">
            <AIAssistantPanel loadHistory />
          </div>
        </div>
      </section>

      {/* FEATURE ROW */}
      <section className="px-4 sm:px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <div className="rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)] flex flex-col">
            <h3 className="font-serif text-lg mb-1">Find your perfect roommate</h3>
            <p className="text-sm text-muted-foreground mb-4">Our AI matches you with students who vibe with your lifestyle.</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {["Clean", "Night Owl", "Non-smoker", "Dog lover"].map((t) => (
                <span key={t} className="rounded-full bg-[#f3eefe] text-[#7c3aed] px-2.5 py-1 text-xs font-medium ring-1 ring-[rgba(124,58,237,0.15)]">{t}</span>
              ))}
            </div>
            <div className="flex items-center mb-4">
              <div className="flex -space-x-2">
                {AVATAR_PINS.map((src, i) => (
                  <div key={i} className="h-8 w-8 rounded-full ring-2 ring-white overflow-hidden">
                    <img src={src} className="h-full w-full object-cover" alt="" />
                  </div>
                ))}
              </div>
              <span className="ml-1.5 flex h-8 min-w-[32px] items-center justify-center rounded-full bg-secondary px-1.5 text-[11px] font-semibold text-muted-foreground ring-2 ring-white">+12</span>
            </div>
            <div className="mb-4 mt-auto">
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div className="h-full bg-[#22c55e]" style={{ width: "96%" }} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">96% match accuracy</p>
            </div>
            <Button data-testid="home-find-my-match-button" onClick={() => navigate("/roommate-match")} className="w-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7]">
              Find My Match <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif text-lg">Top Universities</h3>
              <button onClick={() => navigate("/browse")} className="text-xs font-medium text-[#7c3aed] hover:underline">View all →</button>
            </div>
            <div className="space-y-2.5 flex-1">
              {UNIVERSITIES.map((u) => (
                <button key={u.name} onClick={() => navigate(`/browse?search=${encodeURIComponent(u.name)}`)} className="flex items-center justify-between w-full text-sm hover:text-[#7c3aed] transition-colors">
                  <span>{u.name}</span>
                  <span className="text-muted-foreground text-xs">{u.count} listings</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)] flex flex-col">
            <h3 className="font-serif text-lg mb-1">AI Lease Analyzer</h3>
            <p className="text-sm text-muted-foreground mb-4">Upload your lease and let AI break it down in simple terms.</p>
            <div className="flex items-center gap-2 rounded-lg border p-2.5 mb-3">
              <FileText className="h-4 w-4 text-[#7c3aed]" />
              <div className="flex-1 text-xs">
                <p className="font-medium">Lease_Apartment_2024.pdf</p>
                <p className="text-muted-foreground">PDF · 2.4 MB</p>
              </div>
              <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
            </div>
            <div className="flex-1" />
            <Button data-testid="home-analyze-lease-button" onClick={() => navigate("/lease-analyzer")} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]">
              Analyze Lease <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
            <p className="text-center text-[10px] text-muted-foreground mt-2">Powered by AI</p>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-[var(--shadow-soft)] text-white flex flex-col justify-end min-h-[260px]">
            <img src={REFERRAL_PHOTO} className="absolute inset-0 h-full w-full object-cover" alt="Friends celebrating" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1035] via-[#1a1035]/75 to-[#7c3aed]/25" />
            <div className="relative z-10 p-5">
              <Gift className="h-6 w-6 mb-2 text-[#f3eefe]" />
              <h4 className="font-serif text-lg mb-1">Refer & earn rewards</h4>
              <p className="text-xs text-white/85 mb-3">Invite your friends and earn when they find a place!</p>
              <Button data-testid="home-invite-friends-button" onClick={() => navigate("/wallet")} className="bg-white text-[#7c3aed] hover:bg-white/90 w-full">Invite Friends</Button>
            </div>
          </div>
        </div>
      </section>

      {/* STATS + TRUSTED LOGOS */}
      <section className="px-4 sm:px-6 lg:px-10 pb-2">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
          {[
            ["10K+", "Verified Students"], ["2K+", "Verified Landlords"], ["15K+", "Successful Rentals"],
            ["98%", "Scam Detection Rate"], ["24/7", "AI Support"],
          ].map(([num, label]) => (
            <div key={label}>
              <p className="font-serif text-2xl text-[#7c3aed]">{num}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 pt-8 border-t text-center">
          <p className="text-xs text-muted-foreground mb-4">Trusted by students at</p>
          <div className="flex flex-wrap justify-center gap-6 items-center text-muted-foreground/70 font-serif text-lg">
            {LOGO_UNIS.map((u) => <span key={u}>{u}</span>)}
            <span className="text-xs">and 200+ more</span>
          </div>
        </div>
      </section>
    </div>
  );
}
