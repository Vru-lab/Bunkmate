import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, ShieldAlert, LogOut } from "lucide-react";

export default function AdminLogin() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@roamly.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.is_admin) navigate("/admin/dashboard");
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      if (u.is_admin) {
        toast.success("Welcome, admin.");
        navigate("/admin/dashboard");
      } else {
        toast.error("This account does not have admin access.");
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid admin credentials");
    } finally {
      setLoading(false);
    }
  };

  if (user && !user.is_admin) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[var(--sidebar-bg)] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-[var(--shadow-float)] text-center">
          <ShieldAlert className="h-10 w-10 mx-auto mb-3 text-[#ef4444]" />
          <p className="font-serif text-xl mb-2">Not an admin account</p>
          <p className="text-sm text-muted-foreground mb-4">You are logged in as {user.email}. Log out to sign in with an admin account.</p>
          <Button onClick={logout} variant="outline" className="w-full"><LogOut className="h-4 w-4 mr-2" /> Log out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[var(--sidebar-bg)] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-[var(--shadow-float)]">
        <div className="flex items-center gap-2 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ef4444]"><ShieldAlert className="h-4 w-4 text-white" /></div>
          <span className="font-serif text-2xl font-semibold">Bunkmate Admin</span>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Admin email</Label>
            <Input data-testid="admin-login-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label>Password</Label>
            <Input data-testid="admin-login-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button data-testid="admin-login-submit-button" type="submit" disabled={loading} className="w-full bg-[#1a1035] hover:bg-[#241148]">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log in to Admin Panel"}
          </Button>
        </form>
      </div>
    </div>
  );
}
