import { Link } from "react-router-dom";
import { Heart, Bed, Bath, MapPin, Zap, KeyRound, DoorOpen, Home as HomeIcon, Warehouse, Building2, BadgeCheck, ShieldCheck, ShieldAlert } from "lucide-react";
import { MatchScoreBadge } from "@/components/listings/MatchScoreBadge";

const TYPE_META = {
  lease_takeover: { label: "Lease Takeover", icon: KeyRound },
  sublet: { label: "Sublet", icon: DoorOpen },
  room: { label: "Room", icon: HomeIcon },
  studio: { label: "Studio", icon: Warehouse },
  apartment: { label: "Apartment", icon: Building2 },
};

const KITCHEN_META = {
  veg_only: { label: "Veg kitchen", emoji: "🥗" },
  non_veg_ok: { label: "Non-veg OK", emoji: "🍖" },
  both: { label: "Both kitchens", emoji: "🍽️" },
};

const OWNER_TRUST_META = {
  student: {
    label: "Student verified",
    icon: BadgeCheck,
    className: "bg-[#dcfce7] text-[#166534] ring-[rgba(34,197,94,0.25)]",
    iconClass: "text-[#16a34a]",
  },
  id: {
    label: "ID verified",
    icon: ShieldCheck,
    className: "bg-[#e0e7ff] text-[#3730a3] ring-[rgba(79,70,229,0.25)]",
    iconClass: "text-[#4f46e5]",
  },
  unverified: {
    label: "Unverified",
    icon: ShieldAlert,
    className: "bg-[#fef3c7] text-[#92400e] ring-[rgba(245,158,11,0.25)]",
    iconClass: "text-[#d97706]",
  },
};

function getOwnerTrust(listing) {
  if (listing.owner_is_student_verified) return OWNER_TRUST_META.student;
  if (listing.owner_verification_status === "verified") return OWNER_TRUST_META.id;
  return OWNER_TRUST_META.unverified;
}

export const ListingCard = ({ listing, isSaved, onToggleSave, showMatchScore = false, currentUserId }) => {
  const score = showMatchScore ? listing.ai_match_score : listing.trust_score;
  const photo = (listing.photos && listing.photos[0]) || "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85";
  const typeInfo = TYPE_META[listing.listing_type] || { label: listing.listing_type };
  const noFee = !listing.security_deposit || Number(listing.security_deposit) === 0;
  const isOwner = currentUserId && listing.owner_id === currentUserId;
  const kitchen = KITCHEN_META[listing.kitchen_type];
  const communityTag = (listing.community_tags && listing.community_tags[0]) || null;
  const ownerTrust = getOwnerTrust(listing);

  return (
    <div
      data-testid={`listing-card-${listing.id}`}
      className="group rounded-2xl border bg-white shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-shadow overflow-hidden animate-fade-in-up flex flex-col"
    >
      <Link to={`/listing/${listing.id}`} className="block">
        <div className="relative aspect-[16/11] overflow-hidden bg-muted">
          <img
            src={photo}
            alt={listing.title}
            className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          {/* Top-left pills */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1 max-w-[75%]">
            {listing.is_urgent && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#7c3aed] px-2 py-1 text-[10px] font-semibold text-white shadow">
                <Zap className="h-3 w-3" /> URGENT
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur px-2 py-1 text-[10px] font-semibold text-[#1a1035] shadow ring-1 ring-black/5">
              {typeInfo.icon ? <typeInfo.icon className="h-3 w-3 text-[#7c3aed]" /> : null} {typeInfo.label}
            </span>
            {noFee && (
              <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-2 py-1 text-[10px] font-semibold text-[#166534] shadow ring-1 ring-[rgba(34,197,94,0.25)]">
                No fee
              </span>
            )}
            {isOwner && (
              <span className="inline-flex items-center rounded-full bg-[#f3eefe] px-2 py-1 text-[10px] font-semibold text-[#7c3aed] shadow ring-1 ring-[rgba(124,58,237,0.25)]">
                Yours
              </span>
            )}
            {kitchen && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur px-2 py-1 text-[10px] font-semibold text-[#1a1035] shadow ring-1 ring-black/5">
                <span>{kitchen.emoji}</span> {kitchen.label}
              </span>
            )}
          </div>
          <div className="absolute top-2 right-2">
            <MatchScoreBadge score={score} data-testid={`listing-card-ai-match-badge-${listing.id}`} />
          </div>
        </div>
      </Link>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/listing/${listing.id}`}>
            <h3 className="font-serif text-xl leading-tight line-clamp-1 hover:text-[#7c3aed] transition-colors tracking-tight">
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
            <Heart className={`h-5 w-5 ${isSaved ? "fill-[#7c3aed] text-[#7c3aed]" : "text-muted-foreground"}`} />
          </button>
        </div>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {listing.distance_from_campus} mi from {listing.nearest_university}
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <div>
            <span className="font-serif text-2xl tracking-tight">${Number(listing.price).toLocaleString()}</span>
            <span className="text-sm text-muted-foreground"> /month</span>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Bed className="h-3.5 w-3.5" />{listing.bedrooms} Bed{listing.bedrooms !== 1 ? "s" : ""}</span>
          <span className="inline-flex items-center gap-1"><Bath className="h-3.5 w-3.5" />{listing.bathrooms} Bath{listing.bathrooms !== 1 ? "s" : ""}</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            data-testid={`listing-card-owner-trust-${listing.id}`}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ${ownerTrust.className}`}
          >
            <ownerTrust.icon className={`h-3 w-3 ${ownerTrust.iconClass}`} /> {ownerTrust.label}
          </span>
          {communityTag && (
            <span className="inline-flex items-center rounded-full bg-[#f3eefe] px-2.5 py-1 text-[11px] font-medium text-[#7c3aed] ring-1 ring-[rgba(124,58,237,0.15)]">
              {communityTag}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
