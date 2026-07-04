import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Loader2, MessageCircle } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RadarCompatibilityChart } from "@/components/roommates/RadarCompatibilityChart";
import { toast } from "sonner";

const UNIVERSITIES = ["Harvard", "MIT", "BU", "Northeastern", "Tufts", "NYU", "UCLA", "Stanford", "Stevens", "Columbia", "Other"];

const emptyForm = {
  university: "", arrival_date: "", budget_min: "", budget_max: "", community_background: "", diet: "non_vegetarian",
  sleep_schedule: "early_bird", cleanliness: 3, study_habits: "", gender_preference: "any", about_me: "",
};

const SAMPLE_PREVIEW = [
  { name: "Priya Patel", university: "Northeastern", score: 88, avatar: "https://images.unsplash.com/photo-1758270702471-fc6fe6506afc?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100", summary: "Early bird, tidy, and vegetarian — great cleanliness and schedule overlap." },
  { name: "Meera Nair", university: "Harvard", score: 78, avatar: "https://images.unsplash.com/photo-1758270703124-b65dce9a2bec?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100", summary: "Quiet studier with a structured routine and overlapping budget range." },
  { name: "Dev Kumar", university: "MIT", score: 72, avatar: "https://images.unsplash.com/photo-1778110827669-4f16d6d91e8f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=80&w=100&h=100", summary: "Night owl who loves cooking and hosting — solid lifestyle overlap." },
];

export default function RoommateMatch() {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [hasProfile, setHasProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [matches, setMatches] = useState(null);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [connecting, setConnecting] = useState(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  useEffect(() => {
    api.get("/roommates/profile").then((res) => {
      setForm({ ...res.data });
      setHasProfile(true);
      fetchMatches();
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMatches = async () => {
    setLoadingMatches(true);
    try {
      const res = await api.get("/roommates/matches");
      setMatches(res.data);
    } catch (e) {
      setMatches([]);
    } finally {
      setLoadingMatches(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.university || !form.arrival_date || !form.budget_min || !form.budget_max) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSaving(true);
    try {
      await api.post("/roommates/profile", {
        ...form,
        budget_min: parseFloat(form.budget_min),
        budget_max: parseFloat(form.budget_max),
        cleanliness: parseInt(form.cleanliness),
      });
      setHasProfile(true);
      toast.success("Profile saved! Finding your best matches...");
      fetchMatches();
    } catch (e) {
      toast.error("Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const connect = async (profile) => {
    setConnecting(profile.user_id);
    try {
      const threadRes = await api.post("/messages/threads", { recipient_id: profile.user_id });
      await api.post(`/messages/threads/${threadRes.data.id}`, { text: `Hi ${profile.name}! Bunkmate matched us as ${profile.name ? "" : ""}potential roommates. Would love to connect!` });
      toast.success(`Connected with ${profile.name}!`);
      navigate("/messages");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not connect");
    } finally {
      setConnecting(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— FIND YOUR PEOPLE</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Roommate <span className="italic text-[#7c3aed]">match</span></h1>
        <p className="text-muted-foreground text-lg">Tell us about yourself and let AI find your top 3 compatible roommates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-white p-5 h-fit">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>University *</Label>
              <Select value={form.university} onValueChange={(v) => set("university", v)}>
                <SelectTrigger data-testid="roommate-university-select"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{UNIVERSITIES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Arrival date *</Label>
              <Input data-testid="roommate-arrival-date-input" type="date" value={form.arrival_date} onChange={(e) => set("arrival_date", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Budget min *</Label>
              <Input data-testid="roommate-budget-min-input" type="number" value={form.budget_min} onChange={(e) => set("budget_min", e.target.value)} placeholder="900" required />
            </div>
            <div className="space-y-1.5">
              <Label>Budget max *</Label>
              <Input data-testid="roommate-budget-max-input" type="number" value={form.budget_max} onChange={(e) => set("budget_max", e.target.value)} placeholder="1500" required />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Community background</Label>
              <Input data-testid="roommate-community-background-input" value={form.community_background} onChange={(e) => set("community_background", e.target.value)} placeholder="e.g. Gujarati, South Indian..." />
            </div>
            <div className="space-y-1.5">
              <Label>Diet</Label>
              <Select value={form.diet} onValueChange={(v) => set("diet", v)}>
                <SelectTrigger data-testid="roommate-diet-select"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vegetarian">Vegetarian</SelectItem>
                  <SelectItem value="non_vegetarian">Non-vegetarian</SelectItem>
                  <SelectItem value="vegan">Vegan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Sleep schedule</Label>
              <Select value={form.sleep_schedule} onValueChange={(v) => set("sleep_schedule", v)}>
                <SelectTrigger data-testid="roommate-sleep-select"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="early_bird">Early bird</SelectItem>
                  <SelectItem value="night_owl">Night owl</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Cleanliness: {form.cleanliness}/5</Label>
              <input data-testid="roommate-cleanliness-slider" type="range" min={1} max={5} value={form.cleanliness} onChange={(e) => set("cleanliness", e.target.value)} className="w-full accent-[#7c3aed]" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Study habits</Label>
              <Input data-testid="roommate-study-habits-input" value={form.study_habits} onChange={(e) => set("study_habits", e.target.value)} placeholder="Quiet studier, group study..." />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Gender preference</Label>
              <Select value={form.gender_preference} onValueChange={(v) => set("gender_preference", v)}>
                <SelectTrigger data-testid="roommate-gender-select"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>About me</Label>
              <Textarea data-testid="roommate-about-me-input" value={form.about_me} onChange={(e) => set("about_me", e.target.value)} rows={3} placeholder="Tell potential roommates about yourself..." />
            </div>
          </div>
          <Button data-testid="roommate-save-profile-button" type="submit" disabled={saving} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
            {hasProfile ? "Update Profile & Refresh Matches" : "Find My Match"}
          </Button>
        </form>

        <div>
          <h2 className="font-serif text-xl mb-4">Your top matches</h2>
          {loadingMatches && (
            <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#7c3aed]" /></div>
          )}
          {!loadingMatches && (!matches || matches.length === 0) && (
            <div className="space-y-5">
              <p className="text-sm text-muted-foreground mb-1">{hasProfile ? "No matches yet — check back soon." : "Complete your profile to see AI-matched roommates. Here's a preview of what to expect:"}</p>
              {SAMPLE_PREVIEW.map((p) => (
                <div key={p.name} className="relative rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)] opacity-70" data-testid={`roommate-preview-card-${p.name}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={p.avatar} alt={p.name} />
                        <AvatarFallback>{p.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.university}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[var(--trust-green-soft)] px-3 py-1 text-sm font-semibold text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)]">
                      {p.score}% match
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{p.summary}</p>
                </div>
              ))}
            </div>
          )}
          <div className="space-y-5">
            {matches?.map((m) => (
              <div key={m.profile.id} className="rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)]" data-testid={`roommate-match-card-${m.profile.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={m.profile.avatar_url} alt={m.profile.name} />
                      <AvatarFallback>{m.profile.name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{m.profile.name}</p>
                      <p className="text-xs text-muted-foreground">{m.profile.university}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[var(--trust-green-soft)] px-3 py-1 text-sm font-semibold text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)]">
                    {m.compatibility_score}% match
                  </span>
                </div>
                <RadarCompatibilityChart breakdown={m.breakdown} />
                <p className="text-sm text-muted-foreground mt-2 mb-3">{m.summary}</p>
                <Button data-testid={`roommate-connect-button-${m.profile.id}`} onClick={() => connect(m.profile)} disabled={connecting === m.profile.user_id} variant="outline" className="w-full">
                  {connecting === m.profile.user_id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <MessageCircle className="h-4 w-4 mr-2" />} Connect
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
