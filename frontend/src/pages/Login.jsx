import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Home, ShieldCheck, Sparkles, Users, Star, ArrowRight } from "lucide-react";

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
    <div
      className="min-h-screen w-full bg-gradient-to-br from-[#faf8ff] via-white to-[#f3eefe]"
      data-testid="login-page"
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
            <h1 className="font-serif text-5xl sm:text-6xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Welcome <span className="italic text-[#7c3aed]">back</span></h1>
            <p className="text-sm text-muted-foreground mb-8">Log in to continue your search.</p>

            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  data-testid="login-email-input"
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="h-11 bg-white"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <span className="text-xs text-[#7c3aed] cursor-pointer hover:underline">Forgot?</span>
                </div>
                <Input
                  data-testid="login-password-input"
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="h-11 bg-white"
                  required
                />
              </div>

              <Button
                data-testid="login-submit-button"
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 text-white border-0 shadow-lg shadow-[#7c3aed]/25 transition-opacity"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (<>Log in <ArrowRight className="h-4 w-4 ml-1.5" /></>)}
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-muted-foreground">
              New to Bunkmate? <Link to="/signup" className="font-semibold text-[#7c3aed] hover:underline" data-testid="go-to-signup-link">Create an account</Link>
            </p>
          </div>
        </div>

        {/* RIGHT — VALUE PANEL */}
        <div className="hidden lg:flex lg:w-1/2 items-center px-16 py-14 bg-[#f7f3ff] rounded-l-[36px] my-6 mr-6">
          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold tracking-wide text-[#7c3aed] mb-5 ring-1 ring-[#eee9fb]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" /> BUILT FOR STUDENTS
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.08] text-[#1a1035] mb-4">
              One verified home <br />
              for everything <span className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] bg-clip-text text-transparent">campus.</span>
            </h1>
            <p className="text-sm text-[#4b4560] mb-9">Join thousands of students discovering scam-free, trust-scored listings near their campus.</p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-[#eee9fb]">
                  <ShieldCheck className="h-4 w-4 text-[#7c3aed]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1a1035]">AI Trust Score on every listing</p>
                  <p className="text-xs text-muted-foreground">Know which listings are safe before you message.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-[#eee9fb]">
                  <Users className="h-4 w-4 text-[#7c3aed]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1a1035]">Smart roommate matching</p>
                  <p className="text-xs text-muted-foreground">Compatibility scores based on lifestyle, not luck.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-[#eee9fb]">
                  <Sparkles className="h-4 w-4 text-[#7c3aed]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1a1035]">AI lease analyzer</p>
                  <p className="text-xs text-muted-foreground">Flags risky clauses before you sign anything.</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 ring-1 ring-[#eee9fb]">
              <div className="flex gap-0.5 mb-2">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-[#7c3aed] text-[#7c3aed]" />)}
              </div>
              <p className="text-sm text-[#1a1035]">{'"'}Bunkmate caught a scam listing before I wired a deposit. Genuinely saved my semester.{'"'}</p>
              <p className="mt-2 text-xs text-muted-foreground">Maya R. — Northeastern University</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
