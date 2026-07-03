import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Home as HomeIcon, Users, Car, MapPinned, ShoppingBag, ArrowRight, FileText,
  Gift, MapPin, TrendingUp, Flame, CheckCircle2,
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

const HERO_PHOTO = "https://images.unsplash.com/photo-1611694440948-53527235dcd2?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85";
const REFERRAL_PHOTO = "https://images.unsplash.com/photo-1644945581764-66b9e8ed4893?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85";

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
    <div className="pb-16" data-testid="home-page">
      {/* HERO — photo blends into white background */}
      <section className="px-4 sm:px-6 lg:px-10 pt-6 pb-2">
        <div className="relative overflow-hidden rounded-[28px] bg-white min-h-[300px] lg:min-h-[440px] flex items-center">
          {/* Blended hero photo — desktop only */}
          <div className="hidden lg:block absolute inset-y-0 right-0 w-[62%]">
            <img
              src={HERO_PHOTO}
              alt="City skyline at sunset"
              className="h-full w-full object-cover"
              style={{
                maskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 20%, black 42%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 20%, black 42%)",
              }}
            />

            <div className="absolute top-10 left-[8%] flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur px-3 py-2 shadow-lg">
              <MapPin className="h-4 w-4 text-[#7c3aed]" />
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[#1a1035]">Boston, MA</p>
                <p className="text-[10px] text-muted-foreground">2.1 miles away</p>
              </div>
            </div>

            <div className="absolute top-16 right-[22%] h-11 w-11 rounded-full ring-2 ring-white overflow-hidden shadow-lg">
              <img src={AVATAR_PINS[0]} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="absolute top-1/2 left-[20%] -translate-y-1/2 h-11 w-11 rounded-full ring-2 ring-white overflow-hidden shadow-lg">
              <img src={AVATAR_PINS[1]} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="absolute bottom-20 left-[38%] h-11 w-11 rounded-full ring-2 ring-white overflow-hidden shadow-lg">
              <img src={AVATAR_PINS[2]} alt="" className="h-full w-full object-cover" />
            </div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed] to-[#a855f7] shadow-lg ring-4 ring-white/50">
                <HomeIcon className="h-6 w-6 text-white" />
              </div>
            </div>

            <div className="absolute bottom-10 right-8 rounded-xl bg-white/95 backdrop-blur px-3.5 py-2.5 shadow-lg">
              <p className="text-[10px] text-muted-foreground mb-0.5">AI Match Score</p>
              <p className="flex items-center gap-1.5 font-serif text-xl text-[#1a1035]">96% <TrendingUp className="h-4 w-4 text-[#22c55e]" /></p>
            </div>
          </div>

          {/* Text content */}
          <div className="relative z-10 w-full lg:max-w-[46%] px-6 sm:px-8 lg:pl-10 py-8 lg:py-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3eefe] px-3 py-1 text-xs font-semibold tracking-wide text-[#7c3aed] mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" /> AI-POWERED RELOCATION
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.08] mb-4 text-[#1a1035]">
              Your next move,<br />perfectly <span className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] bg-clip-text text-transparent">matched.</span>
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
                    activeTab === tab.key ? "bg-[#1a1035] text-white" : "bg-secondary text-[#4b4560] hover:bg-[#eee9fb]"
                  }`}
                >
                  <tab.icon className="h-3.5 w-3.5" /> {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile-only compact hero photo */}
          <div className="lg:hidden absolute bottom-3 right-3 h-16 w-16 rounded-2xl overflow-hidden shadow-lg ring-2 ring-white opacity-70">
            <img src={HERO_PHOTO} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* TRENDING LISTINGS + AI ASSISTANT (side by side, scoped to this section) */}
      <section className="px-4 sm:px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
          <div className="min-w-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl flex items-center gap-2"><Flame className="h-5 w-5 text-[#f59e0b]" /> Trending Near You</h2>
              <button onClick={() => navigate("/browse")} className="text-sm font-medium text-[#7c3aed] hover:underline inline-flex items-center gap-1" data-testid="home-see-all-listings">
                See all <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {listings === null && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
              {listings?.slice(0, 4).map((l) => (
                <ListingCard key={l.id} listing={l} isSaved={saved.has(l.id)} onToggleSave={toggleSave} showMatchScore />
              ))}
              {listings?.length === 0 && <p className="text-muted-foreground text-sm">No listings yet. Be the first to post one!</p>}
            </div>
          </div>

          <div className="hidden xl:block h-[560px]">
            <AIAssistantPanel loadHistory />
          </div>
        </div>
      </section>

      {/* FEATURE ROW — roommate match / top universities / lease analyzer / refer & earn */}
      <section className="px-4 sm:px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <div className="rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)] flex flex-col">
            <h3 className="font-serif text-lg mb-1">Find your perfect roommate</h3>
            <p className="text-sm text-muted-foreground mb-4">Our AI matches you with students who vibe with your lifestyle.</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {["Clean", "Night Owl", "Non-smoker", "Dog lover"].map((t) => (
                <span key={t} className="rounded-full bg-[var(--warning-amber-soft)] text-[#92400e] px-2.5 py-1 text-xs font-medium ring-1 ring-[rgba(245,158,11,0.25)]">{t}</span>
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
            <Button data-testid="home-analyze-lease-button" onClick={() => navigate("/lease-analyzer")} className="w-full bg-[#1a1035] hover:bg-[#241148]">
              Analyze Lease <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
            <p className="text-center text-[10px] text-muted-foreground mt-2">Powered by AI</p>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-[var(--shadow-soft)] text-white flex flex-col justify-end min-h-[260px]">
            <img src={REFERRAL_PHOTO} className="absolute inset-0 h-full w-full object-cover" alt="Friends celebrating" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1035] via-[#1a1035]/75 to-[#7c3aed]/25" />
            <div className="relative z-10 p-5">
              <Gift className="h-6 w-6 mb-2 text-[#ec4899]" />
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
