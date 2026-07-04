import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  MapPin, Bed, Bath, CalendarDays, ShieldCheck, CheckCircle2, XCircle, Star, Heart, Loader2, ArrowLeft, Share2, BadgeCheck,
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AIAssistantPanel } from "@/components/app/AIAssistantPanel";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const TYPE_LABELS = {
  lease_takeover: "Lease Takeover", sublet: "Sublet", room: "Room", studio: "Studio", apartment: "Apartment",
};

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [tourDate, setTourDate] = useState("");
  const [tourMessage, setTourMessage] = useState("");
  const [requestingTour, setRequestingTour] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [tourDialogOpen, setTourDialogOpen] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/listings/${id}`);
      setListing(res.data);
    } catch (e) {
      toast.error("Listing not found");
      navigate("/browse");
    }
    api.get(`/listings/${id}/reviews`).then((r) => setReviews(r.data)).catch(() => {});
    api.get("/listings/saved").then((r) => setIsSaved(r.data.some((l) => l.id === id))).catch(() => {});
  };

  useEffect(() => {
    load();
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const toggleSave = async () => {
    const res = await api.post(`/listings/${id}/save`);
    setIsSaved(res.data.saved);
    toast.success(res.data.saved ? "Saved" : "Removed from saved");
  };

  const sendMessage = async () => {
    if (!messageText.trim()) return;
    setSendingMessage(true);
    try {
      const threadRes = await api.post("/messages/threads", { recipient_id: listing.owner_id, listing_id: listing.id });
      await api.post(`/messages/threads/${threadRes.data.id}`, { text: messageText });
      setMessageText("");
      toast.success("Message sent to host!");
      navigate("/messages");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not send message");
    } finally {
      setSendingMessage(false);
    }
  };

  const requestTour = async () => {
    if (!tourDate) {
      toast.error("Please pick a date");
      return;
    }
    setRequestingTour(true);
    try {
      await api.post("/tours", { listing_id: listing.id, requested_date: tourDate, message: tourMessage });
      toast.success("Tour request sent to host!");
      setTourDialogOpen(false);
      setTourDate("");
      setTourMessage("");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not request tour");
    } finally {
      setRequestingTour(false);
    }
  };

  const submitReview = async () => {
    if (!reviewText.trim()) return;
    try {
      await api.post(`/listings/${id}/reviews`, { rating: reviewRating, text: reviewText });
      setReviewText("");
      const r = await api.get(`/listings/${id}/reviews`);
      setReviews(r.data);
      toast.success("Review posted");
    } catch (e) {
      toast.error("Could not post review");
    }
  };

  if (!listing) {
    return (
      <div className="px-4 sm:px-6 lg:px-10 py-6 space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  const photos = listing.photos?.length ? listing.photos : ["https://images.unsplash.com/photo-1536376072261-38c75010e6c9?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"];
  const isOwner = user?.id === listing.owner_id;

  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <button
        onClick={() => navigate("/browse")}
        data-testid="listing-detail-back-link"
        className="inline-flex items-center gap-1.5 text-sm text-[#7c3aed] hover:underline mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Browse
      </button>

      {/* Photo grid: 1 large left, 3 stacked right */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-2 rounded-2xl overflow-hidden mb-6 h-[380px] lg:h-[420px]">
        <div className="h-full">
          <img src={photos[0]} alt={listing.title} className="h-full w-full object-cover rounded-2xl lg:rounded-l-2xl lg:rounded-r-none" />
        </div>
        <div className="hidden lg:grid grid-rows-3 gap-2 h-full">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-full overflow-hidden rounded-r-2xl">
              {photos[i + 1] ? (
                <img src={photos[i + 1]} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full bg-secondary" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="bg-[#f3eefe] text-[#7c3aed] hover:bg-[#f3eefe]">{TYPE_LABELS[listing.listing_type]}</Badge>
                {typeof listing.ai_match_score === "number" && (
                  <Badge className="bg-[#7c3aed] hover:bg-[#7c3aed] text-white">{listing.ai_match_score}% match</Badge>
                )}
                {listing.is_urgent && <Badge className="bg-[#f59e0b] hover:bg-[#f59e0b]">URGENT</Badge>}
              </div>
              <h1 className="font-serif text-3xl text-[#1a1035]">{listing.title}</h1>
              <p className="text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-4 w-4" />{listing.address}, {listing.city}, {listing.state} {listing.zip}</p>
              <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Bed className="h-4 w-4 text-[#7c3aed]" /> {listing.bedrooms} Bed{listing.bedrooms !== 1 ? "s" : ""}</span>
                <span className="inline-flex items-center gap-1"><Bath className="h-4 w-4 text-[#7c3aed]" /> {listing.bathrooms} Bath{listing.bathrooms !== 1 ? "s" : ""}</span>
                <span className="inline-flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-[#22c55e]" /> Verified</span>
              </div>
              {(() => {
                const s = listing.owner_verification_status;
                const isSv = listing.owner_is_student_verified;
                const meta = isSv
                  ? { label: "Student verified", cls: "bg-[#dcfce7] text-[#166534] ring-[rgba(34,197,94,0.25)]" }
                  : s === "verified"
                  ? { label: "ID verified", cls: "bg-[#e0e7ff] text-[#3730a3] ring-[rgba(79,70,229,0.25)]" }
                  : { label: "Unverified host", cls: "bg-[#fef3c7] text-[#92400e] ring-[rgba(245,158,11,0.25)]" };
                return (
                  <div className="mt-3">
                    <span
                      data-testid="listing-detail-owner-trust-badge"
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${meta.cls}`}
                    >
                      <BadgeCheck className="h-3.5 w-3.5" /> Host: {meta.label}
                    </span>
                  </div>
                );
              })()}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                data-testid="listing-detail-share-button"
                onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Link copied"); }}
                className="rounded-full border p-2.5 hover:bg-secondary transition-colors"
                aria-label="Share"
              >
                <Share2 className="h-5 w-5 text-muted-foreground" />
              </button>
              <button data-testid="listing-detail-save-button" onClick={toggleSave} className="rounded-full border p-2.5 hover:bg-secondary transition-colors" aria-label="Save">
                <Heart className={`h-5 w-5 ${isSaved ? "fill-[#7c3aed] text-[#7c3aed]" : ""}`} />
              </button>
            </div>
          </div>

          <section className="mb-6 mt-6">
            <h2 className="font-serif text-xl mb-2">About this place</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{listing.description}</p>
          </section>

          <section className="mb-6">
            <h2 className="font-serif text-xl mb-3">What this place offers</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(listing.amenities || []).map((a) => (
                <div key={a} className="flex items-center gap-2 text-sm rounded-lg border px-3 py-2"><CheckCircle2 className="h-3.5 w-3.5 text-[#22c55e]" />{a}</div>
              ))}
              {(!listing.amenities || listing.amenities.length === 0) && <p className="text-sm text-muted-foreground">No amenities listed.</p>}
            </div>
          </section>

          <section className="mb-6">
            <h2 className="font-serif text-xl mb-3">Community tags</h2>
            <div className="flex flex-wrap gap-2">
              {(listing.community_tags || []).map((t) => (
                <span key={t} className="rounded-full bg-[var(--warning-amber-soft)] text-[#92400e] px-3 py-1.5 text-xs font-medium ring-1 ring-[rgba(245,158,11,0.25)]">{t}</span>
              ))}
              {(!listing.community_tags || listing.community_tags.length === 0) && <p className="text-sm text-muted-foreground">No community tags.</p>}
            </div>
          </section>

          <section className="mb-6">
            <h2 className="font-serif text-xl mb-3">Living preferences</h2>
            <div className="flex flex-wrap gap-3 text-sm">
              <div className="rounded-lg border px-3 py-2">Kitchen: <span className="font-medium">{listing.kitchen_type === "veg_only" ? "Veg only" : listing.kitchen_type === "non_veg_ok" ? "Non-veg OK" : "Both"}</span></div>
              <div className="rounded-lg border px-3 py-2">Gender preference: <span className="font-medium capitalize">{listing.gender_preference}</span></div>
            </div>
          </section>

          <section className="mb-6">
            <h2 className="font-serif text-xl mb-3">Location</h2>
            <div className="rounded-2xl h-56 bg-secondary relative overflow-hidden flex items-center justify-center">
              <MapPin className="h-6 w-6 text-[#7c3aed]" />
              <p className="absolute bottom-3 text-xs text-muted-foreground">{listing.address}, {listing.city}, {listing.state}</p>
            </div>
          </section>

          <section className="mb-6">
            <h2 className="font-serif text-xl mb-3">Reviews ({reviews.length})</h2>
            <div className="space-y-3 mb-4">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl border p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{r.user_name}</p>
                    <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-[#f59e0b] text-[#f59e0b]" : "text-muted-foreground"}`} />)}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.text}</p>
                </div>
              ))}
              {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet. Be the first!</p>}
            </div>
            {!isOwner && (
              <div className="rounded-xl border p-3">
                <div className="flex gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setReviewRating(n)} data-testid={`listing-review-star-${n}`}>
                      <Star className={`h-5 w-5 ${n <= reviewRating ? "fill-[#f59e0b] text-[#f59e0b]" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
                <Textarea data-testid="listing-review-text-input" value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your experience..." className="mb-2" />
                <Button data-testid="listing-review-submit" onClick={submitReview} size="sm" className="bg-[#7c3aed] hover:bg-[#6d28d9]">Post Review</Button>
              </div>
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-6 h-fit space-y-4">
          <div className="rounded-2xl border bg-white p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-baseline justify-between mb-4">
              <div><span className="font-serif text-2xl">${Number(listing.price).toLocaleString()}</span><span className="text-sm text-muted-foreground">/month</span></div>
              <Badge className="bg-[var(--trust-green-soft)] text-[#166534] ring-1 ring-[rgba(34,197,94,0.25)] hover:bg-[var(--trust-green-soft)]">{listing.trust_score}/100</Badge>
            </div>

            <div className="rounded-xl bg-[var(--trust-green-soft)] p-3 mb-4">
              <p className="flex items-center gap-1.5 text-sm font-medium text-[#166534] mb-2"><ShieldCheck className="h-4 w-4" /> AI Safety Report</p>
              <ul className="space-y-1.5 text-xs text-[#166534]">
                <li className="flex items-center gap-1.5">{listing.verified_landlord ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5 text-red-500" />} Verified landlord</li>
                <li className="flex items-center gap-1.5">{listing.images_authentic ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5 text-red-500" />} Images authentic</li>
                <li className="flex items-center gap-1.5">{listing.rent_matches_market ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5 text-red-500" />} Rent matches market</li>
                <li className="flex items-center gap-1.5">{listing.address_verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5 text-red-500" />} Address verified</li>
              </ul>
            </div>

            {!isOwner && (
              <>
                <Dialog open={tourDialogOpen} onOpenChange={setTourDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="listing-detail-tour-request-button" className="w-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 mb-3 shadow-lg shadow-[#7c3aed]/20">Schedule a Tour</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Request a tour</DialogTitle></DialogHeader>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs">Preferred date</Label>
                        <Input data-testid="tour-request-date-input" type="date" value={tourDate} onChange={(e) => setTourDate(e.target.value)} />
                      </div>
                      <div>
                        <Label className="text-xs">Message (optional)</Label>
                        <Textarea data-testid="tour-request-message-input" value={tourMessage} onChange={(e) => setTourMessage(e.target.value)} placeholder="Any specific time or questions?" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button data-testid="tour-request-submit-button" onClick={requestTour} disabled={requestingTour} className="bg-[#7c3aed] hover:bg-[#6d28d9]">
                        {requestingTour ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send request"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="space-y-2">
                  <Button data-testid="listing-message-host-open" onClick={() => document.getElementById("listing-msg-host-input")?.focus()} variant="outline" className="w-full border-[#7c3aed] text-[#7c3aed] hover:bg-[#f3eefe]">
                    Message Host
                  </Button>
                  <Textarea id="listing-msg-host-input" data-testid="listing-message-host-input" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder={`Message ${listing.owner_name}...`} rows={3} />
                  <Button data-testid="listing-message-host-send" onClick={sendMessage} disabled={sendingMessage || !messageText.trim()} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]">
                    {sendingMessage ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send message"}
                  </Button>
                </div>
              </>
            )}
            {isOwner && (
              <Link to="/my-listings"><Button variant="outline" className="w-full">Manage this listing</Button></Link>
            )}
          </div>

          <AIAssistantPanel listingId={listing.id} quickPrompts={["Is this listing safe?", "Explain the lease", "Is the price fair?"]} compact />
        </div>
      </div>
    </div>
  );
}
