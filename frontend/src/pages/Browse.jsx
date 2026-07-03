import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, MapPin } from "lucide-react";
import api from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ListingCard } from "@/components/listings/ListingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const TYPES = [
  { value: "all", label: "All Types" },
  { value: "lease_takeover", label: "Lease Takeover" },
  { value: "sublet", label: "Sublet" },
  { value: "room", label: "Room" },
  { value: "studio", label: "Studio" },
  { value: "apartment", label: "Apartment" },
];
const KITCHEN_TYPES = [
  { value: "all", label: "Any Kitchen" },
  { value: "veg_only", label: "Veg only" },
  { value: "non_veg_ok", label: "Non-veg OK" },
  { value: "both", label: "Both" },
];
const GENDER_PREFS = [
  { value: "all", label: "Any Gender" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "couple", label: "Couple" },
];
const COMMUNITY_TAGS = ["Gujarati", "South Indian", "North Indian", "Punjabi", "Bengali", "Tamil", "Telugu", "Marathi",
  "Chinese", "Korean", "Vegetarian kitchen", "LGBTQ+ friendly", "Quiet household", "Students only", "Non-smokers",
  "Working professionals", "Party friendly"];

export default function Browse() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [listingType, setListingType] = useState("all");
  const [kitchenType, setKitchenType] = useState("all");
  const [genderPref, setGenderPref] = useState("all");
  const [communityTag, setCommunityTag] = useState("all");
  const [beds, setBeds] = useState("all");
  const [priceRange, setPriceRange] = useState([500, 3000]);
  const [listings, setListings] = useState(null);
  const [saved, setSaved] = useState(new Set());

  const fetchListings = async () => {
    setListings(null);
    try {
      const params = { price_min: priceRange[0], price_max: priceRange[1] };
      if (search) params.search = search;
      if (listingType !== "all") params.listing_type = listingType;
      if (kitchenType !== "all") params.kitchen_type = kitchenType;
      if (genderPref !== "all") params.gender_preference = genderPref;
      if (communityTag !== "all") params.community_tag = communityTag;
      if (beds !== "all") params.beds = beds;
      const res = await api.get("/listings", { params });
      setListings(res.data);
    } catch (e) {
      setListings([]);
      toast.error("Could not load listings");
    }
  };

  useEffect(() => {
    fetchListings();
    api.get("/listings/saved").then((res) => setSaved(new Set(res.data.map((l) => l.id)))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchListings, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingType, kitchenType, genderPref, communityTag, beds, priceRange]);

  const toggleSave = async (id) => {
    try {
      const res = await api.post(`/listings/${id}/save`);
      setSaved((prev) => {
        const next = new Set(prev);
        if (res.data.saved) next.add(id); else next.delete(id);
        return next;
      });
    } catch (e) {
      toast.error("Please try again");
    }
  };

  const pricePins = useMemo(() => (listings || []).slice(0, 10), [listings]);

  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 pb-16">
      <h1 className="font-serif text-3xl mb-1">Browse Listings</h1>
      <p className="text-sm text-muted-foreground mb-5">Find your next home from {listings?.length ?? "..."} verified listings.</p>

      <form onSubmit={(e) => { e.preventDefault(); fetchListings(); }} className="flex items-center gap-2 mb-6 max-w-xl">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input data-testid="browse-search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by city, address, university..." className="pl-9" />
        </div>
        <Button type="submit" data-testid="browse-search-submit" className="bg-[#7c3aed] hover:bg-[#6d28d9]">Search</Button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_260px] gap-6">
        {/* FILTERS */}
        <aside className="rounded-2xl border bg-white p-4 h-fit lg:sticky lg:top-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-medium"><SlidersHorizontal className="h-4 w-4" /> Filters</div>
          <div className="space-y-1.5">
            <Label className="text-xs">Listing type</Label>
            <Select value={listingType} onValueChange={setListingType}>
              <SelectTrigger data-testid="browse-filter-type"><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Price range: ${priceRange[0]} - ${priceRange[1]}</Label>
            <Slider data-testid="browse-filter-price-slider" min={500} max={3000} step={50} value={priceRange} onValueChange={setPriceRange} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Min bedrooms</Label>
            <Select value={beds} onValueChange={setBeds}>
              <SelectTrigger data-testid="browse-filter-beds"><SelectValue placeholder="Any" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any</SelectItem>
                {[0, 1, 2, 3].map((b) => <SelectItem key={b} value={String(b)}>{b}+</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Kitchen</Label>
            <Select value={kitchenType} onValueChange={setKitchenType}>
              <SelectTrigger data-testid="browse-filter-kitchen"><SelectValue /></SelectTrigger>
              <SelectContent>{KITCHEN_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Gender preference</Label>
            <Select value={genderPref} onValueChange={setGenderPref}>
              <SelectTrigger data-testid="browse-filter-gender"><SelectValue /></SelectTrigger>
              <SelectContent>{GENDER_PREFS.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Community tag</Label>
            <Select value={communityTag} onValueChange={setCommunityTag}>
              <SelectTrigger data-testid="browse-filter-community-tag"><SelectValue placeholder="Any" /></SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="all">Any</SelectItem>
                {COMMUNITY_TAGS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </aside>

        {/* LISTINGS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 content-start">
          {listings === null && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          {listings?.map((l) => (
            <ListingCard key={l.id} listing={l} isSaved={saved.has(l.id)} onToggleSave={toggleSave} />
          ))}
          {listings?.length === 0 && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">
              <p>No listings match your filters. Try widening your search.</p>
            </div>
          )}
        </div>

        {/* MAP SIDEBAR */}
        <aside className="hidden lg:block rounded-2xl border bg-white p-4 h-fit sticky top-6">
          <div className="flex items-center gap-2 text-sm font-medium mb-3"><MapPin className="h-4 w-4" /> Map view</div>
          <div className="relative h-64 rounded-xl overflow-hidden mb-3 ring-1 ring-border">
            <iframe
              data-testid="browse-map-embed"
              title="Listings map"
              className="h-full w-full border-0"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-71.20%2C42.30%2C-71.02%2C42.40&layer=mapnik&marker=42.3505%2C-71.11"
            />
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {pricePins.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-full bg-white px-3 py-1.5 text-xs shadow-[var(--shadow-soft)] ring-1 ring-border">
                <span className="truncate max-w-[120px]">{l.city}</span>
                <span className="font-semibold">${l.price}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
