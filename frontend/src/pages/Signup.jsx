import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Home, BadgeCheck, ShieldCheck, FileSearch, Building2, Star } from "lucide-react";

const UNIVERSITIES = ["Harvard", "MIT", "BU", "Northeastern", "Tufts", "NYU", "UCLA", "Stanford", "Stevens", "Columbia", "Other"];

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [loading, setLoading] = useState(false);

  const isEdu = email.trim().toLowerCase().endsWith(".edu");

  const submit = async (e) => {
    e.preventDefault();
    if (!university) {
      toast.error("Please select your university");
      return;
    }
    setLoading(true);
    try {
      await signup({ name, email, password, university });
      toast.success("Account created!");
      navigate("/home");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white" data-testid="signup-page">
      {/* Left branded panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between overflow-hidden bg-[#1a1035] px-12 py-12">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#ec4899]/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-96 w-96 rounded-full bg-[#7c3aed]/25 blur-3xl" />

        <div className="relative z-10 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#ec4899]">
            <Home className="h-4 w-4 text-white" />
          </div>
          <span className="font-serif text-2xl font-semibold text-white tracking-tight">roamly</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-serif text-4xl font-semibold leading-tight text-white">
            Join thousands of<br />verified students.
          </h1>
          <p className="mt-4 text-base text-white/65">
            Create your free account and unlock AI-verified listings, roommate matches, and lease protection.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <BadgeCheck className="h-4.5 w-4.5 text-[#ec4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Instant .edu verification</p>
              <p className="text-xs text-white/55">Sign up with your university email to get Verified status.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Building2 className="h-4.5 w-4.5 text-[#ec4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Curated near-campus listings</p>
                <p className="text-xs text-white/55">Filtered for your school, budget and move-in date.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <FileSearch className="h-4.5 w-4.5 text-[#ec4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Free lease review</p>
                <p className="text-xs text-white/55">Our AI flags risky clauses before you sign.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="flex gap-0.5 mb-2">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-[#ec4899] text-[#ec4899]" />)}
          </div>
          <p className="text-sm text-white/80">{'"'}Found my roommate and apartment in the same week. The compatibility match was scarily accurate.{'"'}</p>
          <p className="mt-2 text-xs text-white/50">Devon K. — Boston University</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm animate-fade-in-up">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#ec4899]">
              <Home className="h-4 w-4 text-white" />
            </div>
            <span className="font-serif text-2xl font-semibold">roamly</span>
          </div>

          <h1 className="font-serif text-3xl font-semibold text-foreground mb-1.5">Create your account</h1>
          <p className="text-sm text-muted-foreground mb-7">Join thousands of verified students.</p>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input data-testid="signup-name-input" id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ananya Shah" className="h-11" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Input data-testid="signup-email-input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" required className={`h-11 ${isEdu ? "pr-28" : ""}`} />
                {isEdu && (
                  <span data-testid="signup-student-verified-badge" className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-[var(--trust-green-soft)] px-2 py-1 text-[10px] font-medium text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)]">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>
              {isEdu && <p className="text-xs text-[#166534]">.edu email detected — you{'\u2019'}ll get the Student Verified badge!</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input data-testid="signup-password-input" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6} className="h-11" required />
            </div>
            <div className="space-y-1.5">
              <Label>University</Label>
              <Select value={university} onValueChange={setUniversity}>
                <SelectTrigger data-testid="signup-university-select" className="h-11">
                  <SelectValue placeholder="Select your university" />
                </SelectTrigger>
                <SelectContent>
                  {UNIVERSITIES.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button data-testid="signup-submit-button" type="submit" disabled={loading} className="w-full h-11 bg-gradient-to-r from-[#7c3aed] to-[#ec4899] hover:opacity-90 text-white border-0 shadow-lg shadow-[#7c3aed]/20 transition-opacity">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create account"}
            </Button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="font-semibold text-[#7c3aed] hover:underline" data-testid="go-to-login-link">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
