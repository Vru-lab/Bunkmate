import { Link } from "react-router-dom";
import { Heart, Bed, Bath, Sofa, MapPin, Zap } from "lucide-react";
import { MatchScoreBadge } from "@/components/listings/MatchScoreBadge";
import { Badge } from "@/components/ui/badge";

const TYPE_LABELS = {
  lease_takeover: "Lease Takeover",
  sublet: "Sublet",
  room: "Room",
  studio: "Studio",
  apartment: "Apartment",
};

export const ListingCard = ({ listing, isSaved, onToggleSave, showMatchScore = false }) => {
  const score = showMatchScore ? listing.ai_match_score : listing.trust_score;
  const photo = (listing.photos && listing.photos[0]) || "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85";

  return (
    <div
      data-testid={`listing-card-${listing.id}`}
      className="group rounded-xl border bg-white shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-shadow overflow-hidden animate-fade-in-up"
    >
      <Link to={`/listing/${listing.id}`} className="block">
        <div className="relative aspect-[16/11] overflow-hidden bg-muted">
          <img
            src={photo}
            alt={listing.title}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          {listing.is_urgent && (
            <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#ec4899] px-2 py-1 text-[10px] font-semibold text-white shadow">
              <Zap className="h-3 w-3" /> URGENT
            </span>
          )}
          <div className="absolute top-2 right-2">
            <MatchScoreBadge score={score} data-testid={`listing-card-ai-match-badge-${listing.id}`} />
          </div>
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/listing/${listing.id}`}>
            <h3 className="font-serif text-lg leading-tight line-clamp-1 hover:text-[#7c3aed] transition-colors">
              {listing.title}
            </h3>
          </Link>
          <button
            data-testid={`listing-card-save-button-${listing.id}`}
            onClick={(e) => {
              e.preventDefault();
              onToggleSave && onToggleSave(listing.id);
            }}
            className="shrink-0 rounded-full p-1.5 hover:bg-secondary transition-colors"
            aria-label="Save listing"
          >
            <Heart className={`h-5 w-5 ${isSaved ? "fill-[#ec4899] text-[#ec4899]" : "text-muted-foreground"}`} />
          </button>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-normal">{TYPE_LABELS[listing.listing_type] || listing.listing_type}</Badge>
          <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{listing.distance_from_campus} mi from {listing.nearest_university}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <div>
            <span className="font-serif text-xl">${Number(listing.price).toLocaleString()}</span>
            <span className="text-sm text-muted-foreground"> /month</span>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Bed className="h-3.5 w-3.5" />{listing.bedrooms} Bed{listing.bedrooms !== 1 ? "s" : ""}</span>
          <span className="inline-flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{listing.bathrooms} Bath{listing.bathrooms !== 1 ? "s" : ""}</span>
          {(listing.amenities || []).includes("Furnished") && (
            <span className="inline-flex items-center gap-1"><Sofa className="h-3.5 w-3.5" />Furnished</span>
          )}
        </div>
      </div>
    </div>
  );
};
