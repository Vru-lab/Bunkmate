import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Loader2, Home, ShieldCheck, BadgeCheck, Check, X as XIcon, ArrowRight, Sparkles, MessagesSquare, KeyRound, Users,
} from "lucide-react";

const UNIVERSITIES = ["Harvard", "MIT", "BU", "Northeastern", "Tufts", "NYU", "UCLA", "Stanford", "Stevens", "Columbia", "Other"];

const PASSWORD_RULES = [
  { key: "length", label: "At least 6 characters", test: (v) => v.length >= 6 },
  { key: "letter", label: "One letter", test: (v) => /[a-zA-Z]/.test(v) },
  { key: "number", label: "One number", test: (v) => /[0-9]/.test(v) },
  { key: "special", label: "One special character", test: (v) => /[^a-zA-Z0-9]/.test(v) },
];

const STATUS_CARDS = [
  {
    key: "student",
    icon: BadgeCheck,
    title: "Student verified",
    body: ".edu email — instant.",
    highlight: true,
  },
  {
    key: "id",
    icon: ShieldCheck,
    title: "ID verified",
    body: "Government ID — 24hr review.",
    highlight: false,
    tag: "Highest trust",
  },
  {
    key: "unverified",
    icon: KeyRound,
    title: "Unverified",
    body: "Basic access, limited features.",
    highlight: false,
  },
];

const FEATURES = [
  { icon: Sparkles, text: "Filter by veg kitchen, community tags, gender preference" },
  { icon: Sparkles, text: "AI listing parser turns WhatsApp text into a real listing" },
  { icon: MessagesSquare, text: "In-app messaging + tour scheduling" },
  { icon: Home, text: "Lease takeovers, sublets, rooms — all verified" },
];

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [verificationLevel, setVerificationLevel] = useState("student"); // "student" | "id" | "unverified"
  const [loading, setLoading] = useState(false);

  const passwordChecks = useMemo(
    () => PASSWORD_RULES.map((r) => ({ ...r, pass: r.test(password) })),
    [password]
  );
  const allPasswordValid = passwordChecks.every((c) => c.pass);
  const universityRequired = verificationLevel === "student";
  const canSubmit = name.trim() && email.trim() && (!universityRequired || university) && allPasswordValid;

  const submit = async (e) => {
    e.preventDefault();
    if (universityRequired && !university) { toast.error("Please select your university"); return; }
    if (!allPasswordValid) { toast.error("Password does not meet all requirements"); return; }
    setLoading(true);
    try {
      await signup({ name, email, password, university });
      if (verificationLevel === "id") {
        try {
          await api.post("/auth/request-verification");
          toast.success("Account created! ID verification submitted — we'll review within 24hr.");
        } catch (_) {
          toast.success("Account created!");
        }
      } else if (verificationLevel === "unverified") {
        toast.success("Welcome! You're signed in as Unverified — verify anytime from Settings.");
      } else {
        toast.success("Account created!");
      }
      navigate("/home");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-gradient-to-br from-[#faf8ff] via-white to-[#f3eefe]"
      data-testid="signup-page"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col lg:flex-row lg:items-stretch">
        {/* LEFT — FORM */}
        <div className="w-full lg:w-1/2 px-6 sm:px-10 lg:px-16 py-10 lg:py-14">
          <div className="flex items-center gap-2 mb-10">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#a855f7]">
              <Home className="h-4 w-4 text-white" />
            </div>
            <span className="font-serif text-2xl font-semibold text-[#1a1035] tracking-tight">Bunkmate</span>
          </div>

          <div className="max-w-md">
            <h1 className="font-serif text-5xl sm:text-6xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Join <span className="italic text-[#7c3aed]">Bunkmate</span></h1>
            <p className="text-sm text-muted-foreground mb-8">Get verified in seconds. Built exclusively for students.</p>

            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input data-testid="signup-name-input" id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ananya Shah" className="h-11 bg-white" required />
              </div>

              <div className="space-y-1.5">
                <Label>University {universityRequired ? "" : <span className="text-muted-foreground font-normal">(optional)</span>}</Label>
                <Select value={university} onValueChange={setUniversity}>
                  <SelectTrigger data-testid="signup-university-select" className="h-11 bg-white">
                    <SelectValue placeholder={universityRequired ? "Select your university" : "Select if applicable"} />
                  </SelectTrigger>
                  <SelectContent>
                    {UNIVERSITIES.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  data-testid="signup-email-input"
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="use .edu for instant verification"
                  required
                  className="h-11 bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  data-testid="signup-password-input"
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="h-11 bg-white"
                  required
                />
                <ul className="mt-2 grid grid-cols-2 gap-y-1.5 gap-x-3" data-testid="signup-password-checklist">
                  {passwordChecks.map((c) => (
                    <li
                      key={c.key}
                      data-testid={`signup-password-check-${c.key}`}
                      className={`flex items-center gap-1.5 text-xs ${c.pass ? "text-[#166534]" : "text-muted-foreground"}`}
                    >
                      {c.pass ? <Check className="h-3.5 w-3.5 text-[#22c55e]" /> : <XIcon className="h-3.5 w-3.5 text-muted-foreground/60" />}
                      {c.label}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <Label>Choose verification level</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    data-testid="signup-verification-student"
                    onClick={() => setVerificationLevel("student")}
                    className={`text-left rounded-xl border p-3 transition-colors ${verificationLevel === "student" ? "border-[#7c3aed] bg-[#f3eefe] ring-1 ring-[#7c3aed]" : "border-border bg-white hover:bg-[#faf8ff]"}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <BadgeCheck className={`h-4 w-4 ${verificationLevel === "student" ? "text-[#7c3aed]" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">Student verified</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">Free · Instant</p>
                  </button>
                  <button
                    type="button"
                    data-testid="signup-verification-id"
                    onClick={() => setVerificationLevel("id")}
                    className={`text-left rounded-xl border p-3 relative transition-colors ${verificationLevel === "id" ? "border-[#7c3aed] bg-[#f3eefe] ring-1 ring-[#7c3aed]" : "border-border bg-white hover:bg-[#faf8ff]"}`}
                  >
                    <span className="absolute -top-2 right-2 rounded-full bg-[#7c3aed] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">Recommended</span>
                    <div className="flex items-center gap-2 mb-1">
                      <ShieldCheck className={`h-4 w-4 ${verificationLevel === "id" ? "text-[#7c3aed]" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">ID verified</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">Free · 24hr review</p>
                  </button>
                  <button
                    type="button"
                    data-testid="signup-verification-unverified"
                    onClick={() => setVerificationLevel("unverified")}
                    className={`text-left rounded-xl border p-3 transition-colors ${verificationLevel === "unverified" ? "border-[#7c3aed] bg-[#f3eefe] ring-1 ring-[#7c3aed]" : "border-border bg-white hover:bg-[#faf8ff]"}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <KeyRound className={`h-4 w-4 ${verificationLevel === "unverified" ? "text-[#7c3aed]" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">Unverified</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">Basic access · Limited features</p>
                  </button>
                </div>
                {verificationLevel === "unverified" && (
                  <p className="text-[11px] text-muted-foreground pt-1" data-testid="signup-unverified-hint">
                    You can still sign in and browse, but you{'\u2019'}ll be tagged as Unverified until you verify.
                  </p>
                )}
                {verificationLevel === "id" && (
                  <p className="text-[11px] text-muted-foreground pt-1">
                    You{'\u2019'}ll upload a government ID from Settings after signup.
                  </p>
                )}
              </div>

              <Button
                data-testid="signup-submit-button"
                type="submit"
                disabled={loading || !canSubmit}
                className="w-full h-12 bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 text-white border-0 shadow-lg shadow-[#7c3aed]/25 transition-opacity disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (<>Create account <ArrowRight className="h-4 w-4 ml-1.5" /></>)}
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-muted-foreground">
              Already have an account? <Link to="/login" className="font-semibold text-[#7c3aed] hover:underline" data-testid="go-to-login-link">Log in</Link>
            </p>
          </div>
        </div>

        {/* RIGHT — VALUE PANEL */}
        <div className="hidden lg:flex lg:w-1/2 items-center px-16 py-14 bg-[#f7f3ff] rounded-l-[36px] my-6 mr-6">
          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold tracking-wide text-[#7c3aed] mb-5 ring-1 ring-[#eee9fb]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" /> BUILT FOR STUDENTS
            </span>
            <h2 className="font-serif text-4xl leading-tight text-[#1a1035] mb-3">
              Replace every student <br />
              <span className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] bg-clip-text text-transparent">WhatsApp group.</span>
            </h2>
            <p className="text-sm text-[#4b4560] mb-8">One place for housing, roommates, tours, and messaging — no scams, no lost DMs.</p>

            <div className="space-y-2.5 mb-8">
              {STATUS_CARDS.map((s) => (
                <div key={s.key} className={`flex items-start gap-3 rounded-xl p-3.5 ${s.highlight ? "bg-white ring-1 ring-[#7c3aed]" : "bg-white/70 ring-1 ring-[#eee9fb]"}`}>
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${s.highlight ? "bg-[#7c3aed]" : "bg-[#f3eefe]"}`}>
                    <s.icon className={`h-4 w-4 ${s.highlight ? "text-white" : "text-[#7c3aed]"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-[#1a1035]">{s.title}</p>
                      {s.tag && <span className="rounded-full bg-[#f3eefe] text-[#7c3aed] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide">{s.tag}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">{s.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              {FEATURES.map((f, i) => (
                <div key={i} className="flex items-center gap-2.5 text-sm text-[#4b4560]">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white ring-1 ring-[#eee9fb]">
                    <f.icon className="h-3.5 w-3.5 text-[#7c3aed]" />
                  </div>
                  {f.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
