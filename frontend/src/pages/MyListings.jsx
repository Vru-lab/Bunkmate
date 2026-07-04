import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Pencil, Trash2, Plus } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export default function MyListings() {
  const [listings, setListings] = useState(null);

  const load = async () => {
    try {
      const res = await api.get("/listings/mine");
      setListings(res.data);
    } catch (e) {
      setListings([]);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    try {
      await api.delete(`/listings/${id}`);
      setListings((prev) => prev.filter((l) => l.id !== id));
      toast.success("Listing deleted");
    } catch (e) {
      toast.error("Could not delete listing");
    }
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— YOUR POSTS</span>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">My <span className="italic text-[#7c3aed]">listings</span></h1>
          <p className="text-muted-foreground text-lg">Manage the listings you{'\u2019'}ve posted.</p>
        </div>
        <Link to="/post-listing"><Button className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 shadow-md shadow-[#7c3aed]/25 shrink-0" data-testid="my-listings-new-button"><Plus className="h-4 w-4 mr-1.5" /> New listing</Button></Link>
      </div>

      {listings === null && <Skeleton className="h-20 rounded-xl mb-3" />}
      {listings?.length === 0 && (
        <div className="text-center py-20">
          <Building2 className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground mb-4">You haven't posted any listings yet.</p>
          <Link to="/post-listing"><Button className="bg-[#7c3aed] hover:bg-[#6d28d9]">Post your first listing</Button></Link>
        </div>
      )}
      <div className="space-y-3">
        {listings?.map((l) => (
          <div key={l.id} className="rounded-xl border bg-white p-4 flex items-center gap-4" data-testid={`my-listing-${l.id}`}>
            <img src={(l.photos && l.photos[0]) || "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"} alt="" className="h-16 w-16 rounded-lg object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <Link to={`/listing/${l.id}`} className="font-medium text-sm hover:text-[#7c3aed] transition-colors">{l.title}</Link>
              <p className="text-xs text-muted-foreground">${l.price}/mo &middot; {l.city}, {l.state}</p>
            </div>
            <Badge className={l.status === "active" ? "bg-[var(--trust-green-soft)] text-[#166534]" : l.status === "flagged" ? "bg-[var(--warning-amber-soft)] text-[#92400e]" : "bg-[var(--danger-red-soft)] text-[#991b1b]"}>{l.status}</Badge>
            <div className="flex gap-1.5 shrink-0">
              <Link to={`/post-listing?edit=${l.id}`}>
                <Button size="icon" variant="outline" className="h-8 w-8" data-testid={`my-listing-edit-${l.id}`}><Pencil className="h-3.5 w-3.5" /></Button>
              </Link>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="icon" variant="outline" className="h-8 w-8" data-testid={`my-listing-delete-${l.id}`}><Trash2 className="h-3.5 w-3.5 text-red-500" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
                    <AlertDialogDescription>This cannot be undone. The listing will be permanently removed.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => remove(l.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
