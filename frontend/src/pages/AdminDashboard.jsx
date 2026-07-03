import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ShieldAlert, Users, Building2, MessageSquare, Heart, LogOut, ExternalLink, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState(null);
  const [verifications, setVerifications] = useState(null);
  const [reports, setReports] = useState(null);
  const [activity, setActivity] = useState(null);
  const [resetting, setResetting] = useState(false);

  const loadAll = async () => {
    try {
      const [s, l, v, r, a] = await Promise.all([
        api.get("/admin/stats"), api.get("/admin/listings"), api.get("/admin/verification-queue"),
        api.get("/admin/reports"), api.get("/admin/activity"),
      ]);
      setStats(s.data); setListings(l.data); setVerifications(v.data); setReports(r.data); setActivity(a.data);
    } catch (e) {
      toast.error("Could not load admin data");
    }
  };

  useEffect(() => {
    if (!user?.is_admin) { navigate("/admin"); return; }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const moderate = async (id, action) => {
    try {
      await api.put(`/admin/listings/${id}/moderate`, { action });
      toast.success(`Listing ${action}d`);
      loadAll();
    } catch (e) {
      toast.error("Action failed");
    }
  };

  const actVerification = async (id, action) => {
    try {
      await api.put(`/admin/verification-queue/${id}`, { action });
      toast.success(`Verification ${action}d`);
      loadAll();
    } catch (e) {
      toast.error("Action failed");
    }
  };

  const banUser = async (reportId, ban) => {
    try {
      await api.put(`/admin/reports/${reportId}/ban`, { ban });
      toast.success(ban ? "User banned and listings flagged" : "User unbanned");
      loadAll();
    } catch (e) {
      toast.error("Action failed");
    }
  };

  const resetDemo = async () => {
    setResetting(true);
    try {
      await api.post("/admin/reset-demo-data");
      toast.success("Demo data reset successfully");
      loadAll();
    } catch (e) {
      toast.error("Could not reset demo data");
    } finally {
      setResetting(false);
    }
  };

  if (!stats) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#7c3aed]" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-[var(--sidebar-bg)] text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5" />
          <span className="font-serif text-xl">Bunkmate Admin</span>
        </div>
        <div className="flex items-center gap-3">
          <a href="https://roamly-control.emergent.host" target="_blank" rel="noopener noreferrer" data-testid="admin-external-panel-link" className="text-sm text-white/80 hover:text-white inline-flex items-center gap-1">
            Extended Admin <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Button size="sm" variant="ghost" onClick={logout} className="text-white hover:bg-white/10" data-testid="admin-logout-button"><LogOut className="h-4 w-4 mr-1.5" /> Log out</Button>
        </div>
      </header>

      <div className="px-6 py-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
          {[
            [stats.total_users, "Users", Users], [stats.total_listings, "Listings", Building2],
            [stats.total_messages, "Messages", MessageSquare], [stats.total_matches, "Matches", Heart],
            [stats.pending_verifications, "Pending IDs", ShieldAlert], [stats.pending_reports, "Pending Reports", ShieldAlert],
          ].map(([num, label, Icon]) => (
            <div key={label} className="rounded-2xl border bg-white p-4">
              <Icon className="h-4 w-4 text-[#7c3aed] mb-2" />
              <p className="font-serif text-2xl">{num}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <Tabs defaultValue="scam-shield">
          <TabsList className="mb-4">
            <TabsTrigger value="scam-shield" data-testid="admin-tab-scam-shield">AI Scam Shield</TabsTrigger>
            <TabsTrigger value="verification" data-testid="admin-tab-verification">ID Verification</TabsTrigger>
            <TabsTrigger value="reports" data-testid="admin-tab-reports">Reported Users</TabsTrigger>
            <TabsTrigger value="activity" data-testid="admin-tab-activity">Activity Feed</TabsTrigger>
          </TabsList>

          <TabsContent value="scam-shield">
            <div className="rounded-2xl border bg-white p-4 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Listing</TableHead><TableHead>Owner</TableHead><TableHead>Fraud Score</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {listings?.map((l) => (
                    <TableRow key={l.id} data-testid={`admin-listing-row-${l.id}`}>
                      <TableCell className="max-w-[200px] truncate">{l.title}</TableCell>
                      <TableCell>{l.owner_name}</TableCell>
                      <TableCell>
                        <Badge className={l.fraud_score > 60 ? "bg-[var(--danger-red-soft)] text-[#991b1b]" : l.fraud_score > 30 ? "bg-[var(--warning-amber-soft)] text-[#92400e]" : "bg-[var(--trust-green-soft)] text-[#166534]"}>
                          {l.fraud_score}/100
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={l.status === "active" ? "bg-[var(--trust-green-soft)] text-[#166534]" : l.status === "flagged" ? "bg-[var(--warning-amber-soft)] text-[#92400e]" : "bg-[var(--danger-red-soft)] text-[#991b1b]"}>{l.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1.5">
                          <Button size="sm" variant="outline" data-testid={`admin-approve-${l.id}`} onClick={() => moderate(l.id, "approve")}>Approve</Button>
                          <Button size="sm" variant="outline" data-testid={`admin-flag-${l.id}`} onClick={() => moderate(l.id, "flag")}>Flag</Button>
                          <Button size="sm" variant="destructive" data-testid={`admin-remove-${l.id}`} onClick={() => moderate(l.id, "remove")}>Remove</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="verification">
            <div className="rounded-2xl border bg-white p-4 overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Email</TableHead><TableHead>Document</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {verifications?.map((v) => (
                    <TableRow key={v.id} data-testid={`admin-verification-row-${v.id}`}>
                      <TableCell>{v.user_name}</TableCell>
                      <TableCell>{v.user_email}</TableCell>
                      <TableCell>{v.document_type}</TableCell>
                      <TableCell><Badge className={v.status === "pending" ? "bg-[var(--warning-amber-soft)] text-[#92400e]" : v.status === "approved" ? "bg-[var(--trust-green-soft)] text-[#166534]" : "bg-[var(--danger-red-soft)] text-[#991b1b]"}>{v.status}</Badge></TableCell>
                      <TableCell>
                        {v.status === "pending" && (
                          <div className="flex gap-1.5">
                            <Button size="sm" variant="outline" data-testid={`admin-verify-approve-${v.id}`} onClick={() => actVerification(v.id, "approve")}>Approve</Button>
                            <Button size="sm" variant="destructive" data-testid={`admin-verify-reject-${v.id}`} onClick={() => actVerification(v.id, "reject")}>Reject</Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {verifications?.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No verification requests</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <div className="rounded-2xl border bg-white p-4 overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Reported User</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {reports?.map((r) => (
                    <TableRow key={r.id} data-testid={`admin-report-row-${r.id}`}>
                      <TableCell>{r.reported_user_name}</TableCell>
                      <TableCell className="max-w-[280px]">{r.reason}</TableCell>
                      <TableCell><Badge className={r.reported_user_banned ? "bg-[var(--danger-red-soft)] text-[#991b1b]" : "bg-[var(--warning-amber-soft)] text-[#92400e]"}>{r.reported_user_banned ? "Banned" : r.status}</Badge></TableCell>
                      <TableCell>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant={r.reported_user_banned ? "outline" : "destructive"} data-testid={`admin-ban-${r.id}`}>
                              {r.reported_user_banned ? "Unban" : "Ban user"}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{r.reported_user_banned ? "Unban" : "Ban"} {r.reported_user_name}?</AlertDialogTitle>
                              <AlertDialogDescription>{r.reported_user_banned ? "This will restore the user's access." : "This will suspend the user and flag all of their active listings for review."}</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => banUser(r.id, !r.reported_user_banned)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Confirm</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                  {reports?.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No reports</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <div className="rounded-2xl border bg-white p-4 space-y-2">
              {activity?.map((a) => (
                <div key={a.id} className="text-sm flex items-center justify-between border-b last:border-0 py-2">
                  <span>{a.description}</span>
                  <span className="text-xs text-muted-foreground shrink-0 ml-3">{new Date(a.created_at).toLocaleString()}</span>
                </div>
              ))}
              {activity?.length === 0 && <p className="text-sm text-muted-foreground">No activity yet</p>}
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-8 rounded-2xl border bg-white p-5 flex items-center justify-between">
          <div>
            <p className="font-medium text-sm mb-1">Reset demo data</p>
            <p className="text-xs text-muted-foreground">Restores all seed listings, users, and profiles to their original state.</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" data-testid="admin-reset-demo-data-button" disabled={resetting}>
                {resetting ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <RotateCcw className="h-4 w-4 mr-1.5" />} Reset demo data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset all demo data?</AlertDialogTitle>
                <AlertDialogDescription>This will wipe all current data (users, listings, messages, etc.) and re-seed the platform with fresh demo data. This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={resetDemo} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Reset everything</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
