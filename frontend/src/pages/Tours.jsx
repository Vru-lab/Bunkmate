import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, X, Ban } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const STATUS_STYLES = {
  pending: "bg-[var(--warning-amber-soft)] text-[#92400e]",
  accepted: "bg-[var(--trust-green-soft)] text-[#166534]",
  declined: "bg-[var(--danger-red-soft)] text-[#991b1b]",
  cancelled: "bg-secondary text-muted-foreground",
};

function TourCard({ tour, isHost, onAction }) {
  return (
    <div className="rounded-xl border bg-white p-4 flex items-center gap-4" data-testid={`tour-card-${tour.id}`}>
      <img src={tour.listing_photo || "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"} alt="" className="h-16 w-16 rounded-lg object-cover shrink-0" />
      <div className="flex-1 min-w-0">
        <Link to={`/listing/${tour.listing_id}`} className="font-medium text-sm hover:text-[#7c3aed] transition-colors">{tour.listing_title}</Link>
        <p className="text-xs text-muted-foreground">{isHost ? `Requested by ${tour.requester_name}` : `Host: ${tour.host_name}`} &middot; {tour.requested_date}</p>
        {tour.message && <p className="text-xs text-muted-foreground mt-0.5 italic">"{tour.message}"</p>}
      </div>
      <Badge className={STATUS_STYLES[tour.status]}>{tour.status}</Badge>
      {isHost && tour.status === "pending" && (
        <div className="flex gap-1.5 shrink-0">
          <Button size="icon" variant="outline" className="h-8 w-8" data-testid={`tour-accept-${tour.id}`} onClick={() => onAction(tour.id, "accepted")}><Check className="h-4 w-4 text-[#22c55e]" /></Button>
          <Button size="icon" variant="outline" className="h-8 w-8" data-testid={`tour-decline-${tour.id}`} onClick={() => onAction(tour.id, "declined")}><X className="h-4 w-4 text-red-500" /></Button>
        </div>
      )}
      {!isHost && tour.status === "pending" && (
        <Button size="sm" variant="outline" data-testid={`tour-cancel-${tour.id}`} onClick={() => onAction(tour.id, "cancelled")}><Ban className="h-3.5 w-3.5 mr-1" /> Cancel</Button>
      )}
    </div>
  );
}

export default function Tours() {
  const [incoming, setIncoming] = useState(null);
  const [outgoing, setOutgoing] = useState(null);

  const load = async () => {
    try {
      const [inc, out] = await Promise.all([api.get("/tours/incoming"), api.get("/tours/outgoing")]);
      setIncoming(inc.data);
      setOutgoing(out.data);
    } catch (e) {
      setIncoming([]);
      setOutgoing([]);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (id, status) => {
    try {
      await api.put(`/tours/${id}`, { status });
      toast.success(`Tour ${status}`);
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Action failed");
    }
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16 max-w-3xl">
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— IN-PERSON VISITS</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Your <span className="italic text-[#7c3aed]">tours</span></h1>
        <p className="text-muted-foreground text-lg">Manage tour requests you{'\u2019'}ve sent and received.</p>
      </div>

      <section className="mb-8">
        <h2 className="font-serif text-xl mb-3">Incoming requests</h2>
        <div className="space-y-2">
          {incoming === null && <Skeleton className="h-20 rounded-xl" />}
          {incoming?.length === 0 && <p className="text-sm text-muted-foreground">No incoming tour requests.</p>}
          {incoming?.map((t) => <TourCard key={t.id} tour={t} isHost onAction={act} />)}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl mb-3">Outgoing requests</h2>
        <div className="space-y-2">
          {outgoing === null && <Skeleton className="h-20 rounded-xl" />}
          {outgoing?.length === 0 && (
            <div className="text-center py-10">
              <CalendarCheck className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-40" />
              <p className="text-sm text-muted-foreground mb-3">No tours scheduled yet.</p>
              <Link to="/browse"><Button size="sm" className="bg-[#7c3aed] hover:bg-[#6d28d9]">Request a tour</Button></Link>
            </div>
          )}
          {outgoing?.map((t) => <TourCard key={t.id} tour={t} isHost={false} onAction={act} />)}
        </div>
      </section>
    </div>
  );
}
