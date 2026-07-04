import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import api from "@/lib/api";
import { ListingCard } from "@/components/listings/ListingCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function Saved() {
  const [listings, setListings] = useState(null);

  const load = async () => {
    try {
      const res = await api.get("/listings/saved");
      setListings(res.data);
    } catch (e) {
      setListings([]);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleSave = async (id) => {
    try {
      await api.post(`/listings/${id}/save`);
      setListings((prev) => prev.filter((l) => l.id !== id));
      toast.success("Removed from saved");
    } catch (e) {
      toast.error("Please try again");
    }
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— YOUR BOOKMARKS</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Saved <span className="italic text-[#7c3aed]">listings</span></h1>
        <p className="text-muted-foreground text-lg">Places you{'\u2019'}ve bookmarked for later.</p>
      </div>

      {listings === null && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      )}
      {listings?.length === 0 && (
        <div className="text-center py-20">
          <Bookmark className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground mb-4">No saved listings yet.</p>
          <Link to="/browse"><Button className="bg-[#7c3aed] hover:bg-[#6d28d9]" data-testid="saved-browse-cta">Browse listings</Button></Link>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {listings?.map((l) => (
          <ListingCard key={l.id} listing={l} isSaved onToggleSave={toggleSave} />
        ))}
      </div>
    </div>
  );
}
