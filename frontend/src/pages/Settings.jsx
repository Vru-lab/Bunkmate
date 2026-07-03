import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BadgeCheck, Clock, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const UNIVERSITIES = ["Harvard", "MIT", "BU", "Northeastern", "Tufts", "NYU", "UCLA", "Stanford", "Stevens", "Columbia", "Other"];

export default function Settings() {
  const { user, logout, updateUserLocal } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [university, setUniversity] = useState(user?.university || "");
  const [saving, setSaving] = useState(false);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    setName(user?.name || "");
    setUniversity(user?.university || "");
  }, [user]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put("/auth/me", { name, university });
      updateUserLocal(res.data);
      toast.success("Profile updated");
    } catch (e) {
      toast.error("Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const requestVerification = async () => {
    setRequesting(true);
    try {
      const res = await api.post("/auth/request-verification");
      toast.success(res.data.message);
      updateUserLocal({ verification_status: "pending" });
    } catch (e) {
      toast.error("Could not submit verification request");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 pb-16 max-w-xl">
      <h1 className="font-serif text-3xl mb-1">Settings</h1>
      <p className="text-sm text-muted-foreground mb-6">Manage your profile and account.</p>

      <div className="rounded-2xl border bg-white p-5 mb-6 flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user?.avatar_url} alt={user?.name} />
          <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-serif text-xl">{user?.name}</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          {user?.verification_status === "verified" && (
            <span className="inline-flex items-center gap-1 mt-1.5 rounded-full bg-[var(--trust-green-soft)] px-2.5 py-1 text-xs font-medium text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)]">
              <BadgeCheck className="h-3 w-3" /> Student Verified
            </span>
          )}
          {user?.verification_status === "pending" && (
            <span className="inline-flex items-center gap-1 mt-1.5 rounded-full bg-[var(--warning-amber-soft)] px-2.5 py-1 text-xs font-medium text-[#92400e] ring-1 ring-[rgba(245,158,11,0.25)]">
              <Clock className="h-3 w-3" /> Verification Pending
            </span>
          )}
          {user?.verification_status === "unverified" && (
            <span className="inline-flex items-center gap-1 mt-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">Unverified</span>
          )}
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5 mb-6 space-y-4">
        <div className="space-y-1.5">
          <Label>Full name</Label>
          <Input data-testid="settings-name-input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input value={user?.email} disabled className="opacity-60" />
        </div>
        <div className="space-y-1.5">
          <Label>University</Label>
          <Select value={university} onValueChange={setUniversity}>
            <SelectTrigger data-testid="settings-university-select"><SelectValue /></SelectTrigger>
            <SelectContent>{UNIVERSITIES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button data-testid="settings-save-button" onClick={save} disabled={saving} className="bg-[#7c3aed] hover:bg-[#6d28d9]">Save changes</Button>
      </div>

      {user?.verification_status !== "verified" && (
        <div className="rounded-2xl border bg-white p-5 mb-6">
          <p className="flex items-center gap-2 font-medium text-sm mb-2"><ShieldCheck className="h-4 w-4 text-[#7c3aed]" /> Get verified</p>
          <p className="text-sm text-muted-foreground mb-3">Submit your ID for admin review to unlock the verified badge and build trust with hosts and roommates.</p>
          <Button data-testid="settings-request-verification-button" onClick={requestVerification} disabled={requesting || user?.verification_status === "pending"} variant="outline">
            {user?.verification_status === "pending" ? "Verification pending" : "Request verification"}
          </Button>
        </div>
      )}

      <Button data-testid="settings-sign-out-button" onClick={logout} variant="destructive" className="w-full">
        <LogOut className="h-4 w-4 mr-2" /> Sign out
      </Button>
    </div>
  );
}
