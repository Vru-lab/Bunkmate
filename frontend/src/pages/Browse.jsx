import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, MapPin, X } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
  const { user } = useAuth();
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

  const activeFilterCount = [
    listingType !== "all",
    kitchenType !== "all",
    genderPref !== "all",
    communityTag !== "all",
    beds !== "all",
    priceRange[0] !== 500 || priceRange[1] !== 3000,
  ].filter(Boolean).length;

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

  const clearFilters = () => {
    setListingType("all"); setKitchenType("all"); setGenderPref("all");
    setCommunityTag("all"); setBeds("all"); setPriceRange([500, 3000]);
  };

  const pricePins = useMemo(() => (listings || []).slice(0, 10), [listings]);

  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— {listings?.length ?? "..."} VERIFIED LISTINGS</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">
          Browse <span className="italic text-[#7c3aed]">listings</span>
        </h1>
        <p className="text-muted-foreground text-lg">Find your next home from vetted student hosts across campus.</p>
      </div>

      {/* Search + Filter dropdown row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-6">
        <form onSubmit={(e) => { e.preventDefault(); fetchListings(); }} className="flex items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input data-testid="browse-search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by city, address, university..." className="pl-9 h-11 bg-white" />
          </div>
          <Button type="submit" data-testid="browse-search-submit" className="h-11 bg-[#7c3aed] hover:bg-[#6d28d9]">Search</Button>
        </form>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              data-testid="browse-filters-trigger"
              className="h-11 bg-white gap-2 border-border"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#7c3aed] text-white text-[10px] font-bold h-5 min-w-5 px-1.5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[340px] p-5" data-testid="browse-filters-popover">
            <div className="flex items-center justify-between mb-4">
              <p className="font-medium">Filters</p>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} data-testid="browse-filters-clear" className="text-xs text-[#7c3aed] hover:underline inline-flex items-center gap-1">
                  <X className="h-3 w-3" /> Clear all
                </button>
              )}
            </div>
            <div className="space-y-4">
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
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* LISTINGS + MAP (no more left filter panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 content-start">
          {listings === null && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          {listings?.map((l) => (
            <ListingCard key={l.id} listing={l} isSaved={saved.has(l.id)} onToggleSave={toggleSave} currentUserId={user?.id} />
          ))}
          {listings?.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground rounded-2xl border-2 border-dashed border-[#eee9fb] bg-[#faf8ff]">
              <p>No listings match your filters. Try widening your search.</p>
            </div>
          )}
        </div>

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
