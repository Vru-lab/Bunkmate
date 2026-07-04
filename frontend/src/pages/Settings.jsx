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
    <div className="mx-auto max-w-2xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16" data-testid="settings-page">
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— ACCOUNT</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Your <span className="italic text-[#7c3aed]">settings</span></h1>
        <p className="text-muted-foreground text-lg">Manage your profile and account.</p>
      </div>

      <div className="rounded-2xl border border-[#eee9fb] bg-gradient-to-br from-[#f5f0ff] via-white to-[#faf8ff] p-6 mb-6 flex items-center gap-4 shadow-[var(--shadow-soft)]">
        <Avatar className="h-16 w-16 ring-2 ring-white shadow-md">
          <AvatarImage src={user?.avatar_url} alt={user?.name} />
          <AvatarFallback className="bg-[#7c3aed] text-white">{user?.name?.[0]}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-serif text-xl text-[#1a1035]">{user?.name}</p>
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
            <span className="inline-flex items-center gap-1 mt-1.5 rounded-full bg-[#f3eefe] px-2.5 py-1 text-xs font-medium text-[#7c3aed]">Unverified</span>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#eee9fb] bg-white p-6 mb-6 space-y-4 shadow-[var(--shadow-soft)]">
        <div className="space-y-1.5">
          <Label>Full name</Label>
          <Input data-testid="settings-name-input" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input value={user?.email} disabled className="opacity-60 h-11" />
        </div>
        <div className="space-y-1.5">
          <Label>University</Label>
          <Select value={university} onValueChange={setUniversity}>
            <SelectTrigger data-testid="settings-university-select" className="h-11"><SelectValue placeholder="Select your university" /></SelectTrigger>
            <SelectContent>{UNIVERSITIES.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button data-testid="settings-save-button" onClick={save} disabled={saving} className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 shadow-md shadow-[#7c3aed]/25">Save changes</Button>
      </div>

      {user?.verification_status !== "verified" && (
        <div className="rounded-2xl border border-[#eee9fb] bg-white p-6 mb-6 shadow-[var(--shadow-soft)]">
          <p className="flex items-center gap-2 font-medium text-sm mb-2"><ShieldCheck className="h-4 w-4 text-[#7c3aed]" /> Get verified</p>
          <p className="text-sm text-muted-foreground mb-3">Submit your ID for admin review to unlock the verified badge and build trust with hosts and roommates.</p>
          <Button data-testid="settings-request-verification-button" onClick={requestVerification} disabled={requesting || user?.verification_status === "pending"} variant="outline" className="border-[#7c3aed] text-[#7c3aed] hover:bg-[#f3eefe]">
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
