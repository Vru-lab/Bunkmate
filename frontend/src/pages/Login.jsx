import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Home, ShieldCheck, Sparkles, Users, Star } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      navigate("/home");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white" data-testid="login-page">
      {/* Left branded panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between overflow-hidden bg-[#1a1035] px-12 py-12">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#7c3aed]/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#ec4899]/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#ec4899]">
            <Home className="h-4 w-4 text-white" />
          </div>
          <span className="font-serif text-2xl font-semibold text-white tracking-tight">roamly</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="font-serif text-4xl font-semibold leading-tight text-white">
            Find your next home,<br />verified by AI.
          </h1>
          <p className="mt-4 text-base text-white/65">
            Join thousands of students discovering scam-free, trust-scored listings near their campus.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <ShieldCheck className="h-4.5 w-4.5 text-[#ec4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">AI Trust Score on every listing</p>
                <p className="text-xs text-white/55">Know which listings are safe before you message.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Users className="h-4.5 w-4.5 text-[#ec4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Smart roommate matching</p>
                <p className="text-xs text-white/55">Compatibility scores based on lifestyle, not luck.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Sparkles className="h-4.5 w-4.5 text-[#ec4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">AI lease analyzer</p>
                <p className="text-xs text-white/55">Flags risky clauses before you sign anything.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
          <div className="flex gap-0.5 mb-2">
            {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-[#ec4899] text-[#ec4899]" />)}
          </div>
          <p className="text-sm text-white/80">{'"'}Roamly caught a scam listing before I wired a deposit. Genuinely saved my semester.{'"'}</p>
          <p className="mt-2 text-xs text-white/50">Maya R. — Northeastern University</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-in-up">
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#ec4899]">
              <Home className="h-4 w-4 text-white" />
            </div>
            <span className="font-serif text-2xl font-semibold">roamly</span>
          </div>

          <h1 className="font-serif text-3xl font-semibold text-foreground mb-1.5">Welcome back</h1>
          <p className="text-sm text-muted-foreground mb-8">Log in to continue your search.</p>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input data-testid="login-email-input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" className="h-11" required />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <span className="text-xs text-[#7c3aed] cursor-pointer hover:underline">Forgot?</span>
              </div>
              <Input data-testid="login-password-input" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-11" required />
            </div>
            <Button data-testid="login-submit-button" type="submit" disabled={loading} className="w-full h-11 bg-gradient-to-r from-[#7c3aed] to-[#ec4899] hover:opacity-90 text-white border-0 shadow-lg shadow-[#7c3aed]/20 transition-opacity">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log in"}
            </Button>
          </form>

          <div className="mt-5 rounded-xl bg-secondary p-3.5 text-xs text-muted-foreground border border-border">
            Demo login: <span className="font-mono font-medium text-foreground">demo@northeastern.edu</span> / <span className="font-mono font-medium text-foreground">Demo2026!</span>
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            New to Roamly? <Link to="/signup" className="font-semibold text-[#7c3aed] hover:underline" data-testid="go-to-signup-link">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
