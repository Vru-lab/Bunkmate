import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import api from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

function Stars({ n }) {
  return <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < n ? "fill-[#f59e0b] text-[#f59e0b]" : "text-muted-foreground"}`} />)}</div>;
}

export default function Reviews() {
  const [written, setWritten] = useState(null);
  const [received, setReceived] = useState(null);

  useEffect(() => {
    api.get("/reviews/mine").then((r) => setWritten(r.data)).catch(() => setWritten([]));
    api.get("/reviews/received").then((r) => setReceived(r.data)).catch(() => setReceived([]));
  }, []);

  return (
    <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16 max-w-3xl">
      <h1 className="font-serif text-3xl mb-1">Reviews</h1>
      <p className="text-sm text-muted-foreground mb-6">Reviews you've written and reviews on your listings.</p>

      <section className="mb-8">
        <h2 className="font-serif text-xl mb-3">Reviews on your listings</h2>
        <div className="space-y-2">
          {received === null && <Skeleton className="h-20 rounded-xl" />}
          {received?.length === 0 && <p className="text-sm text-muted-foreground">No reviews on your listings yet.</p>}
          {received?.map((r) => (
            <div key={r.id} className="rounded-xl border bg-white p-4" data-testid={`review-received-${r.id}`}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium">{r.user_name} <span className="text-muted-foreground font-normal">on</span> {r.listing_title}</p>
                <Stars n={r.rating} />
              </div>
              <p className="text-sm text-muted-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl mb-3">Reviews you've written</h2>
        <div className="space-y-2">
          {written === null && <Skeleton className="h-20 rounded-xl" />}
          {written?.length === 0 && <p className="text-sm text-muted-foreground">You haven't written any reviews yet. Visit a listing you've stayed at to leave one.</p>}
          {written?.map((r) => (
            <Link to={`/listing/${r.listing_id}`} key={r.id} className="block rounded-xl border bg-white p-4 hover:bg-secondary transition-colors" data-testid={`review-written-${r.id}`}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium">{r.listing_title}</p>
                <Stars n={r.rating} />
              </div>
              <p className="text-sm text-muted-foreground">{r.text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
