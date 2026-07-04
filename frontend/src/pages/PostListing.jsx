import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Sparkles, Upload, X, Loader2, Home, Building2, DoorOpen, Warehouse, KeyRound, Plus, Trash2, ArrowRight } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const LISTING_TYPES = [
  { value: "lease_takeover", label: "Lease Takeover", icon: KeyRound },
  { value: "sublet", label: "Sublet", icon: DoorOpen },
  { value: "room", label: "Room", icon: Home },
  { value: "studio", label: "Studio", icon: Warehouse },
  { value: "apartment", label: "Apartment", icon: Building2 },
];
const KITCHEN_OPTIONS = [
  { value: "veg_only", label: "Veg only", emoji: "🥗" },
  { value: "non_veg_ok", label: "Non-veg OK", emoji: "🍖" },
  { value: "both", label: "Both", emoji: "🍽️" },
];
const GENDER_OPTIONS = [
  { value: "any", label: "Any" }, { value: "female", label: "Female" }, { value: "male", label: "Male" }, { value: "couple", label: "Couple" },
];
const BATHROOM_TYPES = [
  { value: "private", label: "Private" },
  { value: "shared", label: "Shared" },
];
const DEFAULT_COMMUNITY_TAGS = ["Gujarati", "South Indian", "North Indian", "Punjabi", "Bengali", "Tamil", "Telugu", "Marathi",
  "Chinese", "Korean", "Vegetarian kitchen", "LGBTQ+ friendly", "Quiet household", "Students only", "Non-smokers",
  "Working professionals", "Party friendly"];
const DEFAULT_AMENITIES = ["Washer/dryer", "Dishwasher", "AC", "WiFi", "Gym", "Elevator", "Parking", "Rooftop", "Pool",
  "Furnished", "Balcony", "Garden", "Pet-Friendly", "Fireplace", "Storage"];

const emptyForm = {
  title: "", listing_type: "apartment", price: "", security_deposit: "", address: "", city: "", state: "", zip: "",
  bedrooms: "1", bathrooms: "1", apartment_size: "", available_from: "", available_to: "", kitchen_type: "both", gender_preference: "any",
  community_tags: [], amenities: [], description: "", rooms: [],
};

function cropTo16x11(file) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const reader = new FileReader();
    reader.onload = (e) => { img.src = e.target.result; };
    reader.onerror = reject;
    img.onload = () => {
      const targetRatio = 16 / 11;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      const currentRatio = img.width / img.height;
      if (currentRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / targetRatio;
        sy = (img.height - sh) / 2;
      }
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 660;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 960, 660);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PostListing() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(emptyForm);
  const [photos, setPhotos] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [aiText, setAiText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [communityTags, setCommunityTags] = useState(DEFAULT_COMMUNITY_TAGS);
  const [amenities, setAmenities] = useState(DEFAULT_AMENITIES);
  const [customCommunity, setCustomCommunity] = useState("");
  const [customAmenity, setCustomAmenity] = useState("");

  useEffect(() => {
    if (editId) {
      api.get(`/listings/${editId}`).then((res) => {
        const l = res.data;
        setForm({
          title: l.title, listing_type: l.listing_type, price: l.price, security_deposit: l.security_deposit || "",
          address: l.address, city: l.city, state: l.state, zip: l.zip || "", bedrooms: l.bedrooms, bathrooms: l.bathrooms,
          apartment_size: l.apartment_size || "",
          available_from: l.available_from, available_to: l.available_to || "", kitchen_type: l.kitchen_type,
          gender_preference: l.gender_preference, community_tags: l.community_tags || [], amenities: l.amenities || [],
          description: l.description || "", rooms: l.rooms || [],
        });
        setPhotos(l.photos || []);
        // merge in any custom tags/amenities so the toggle UI shows them selected
        const extraTags = (l.community_tags || []).filter((t) => !DEFAULT_COMMUNITY_TAGS.includes(t));
        if (extraTags.length) setCommunityTags((prev) => [...prev, ...extraTags]);
        const extraAms = (l.amenities || []).filter((a) => !DEFAULT_AMENITIES.includes(a));
        if (extraAms.length) setAmenities((prev) => [...prev, ...extraAms]);
      }).catch(() => toast.error("Could not load listing for editing"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const toggleArrayItem = (key, item) => {
    setForm((f) => {
      const arr = f[key].includes(item) ? f[key].filter((i) => i !== item) : [...f[key], item];
      return { ...f, [key]: arr };
    });
  };

  const addRoom = () => setForm((f) => ({
    ...f,
    rooms: [...(f.rooms || []), { bathroom_type: "private", rent: "", tenant_preference: "any" }],
  }));
  const updateRoom = (idx, patch) => setForm((f) => ({
    ...f,
    rooms: (f.rooms || []).map((r, i) => (i === idx ? { ...r, ...patch } : r)),
  }));
  const removeRoom = (idx) => setForm((f) => ({
    ...f,
    rooms: (f.rooms || []).filter((_, i) => i !== idx),
  }));

  const addCustomCommunity = () => {
    const v = customCommunity.trim();
    if (!v || communityTags.includes(v)) return;
    setCommunityTags((prev) => [...prev, v]);
    toggleArrayItem("community_tags", v);
    setCustomCommunity("");
  };
  const addCustomAmenity = () => {
    const v = customAmenity.trim();
    if (!v || amenities.includes(v)) return;
    setAmenities((prev) => [...prev, v]);
    toggleArrayItem("amenities", v);
    setCustomAmenity("");
  };

  const handleFiles = async (files) => {
    const remaining = 6 - photos.length;
    const list = Array.from(files).slice(0, remaining);
    for (const file of list) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const cropped = await cropTo16x11(file);
        setPhotos((prev) => [...prev, cropped]);
      } catch (e) {
        toast.error("Could not process image");
      }
    }
  };

  const runAiParser = async () => {
    if (!aiText.trim()) { toast.error("Paste a description first"); return; }
    setParsing(true);
    try {
      const res = await api.post("/listings/parse", { text: aiText });
      const d = res.data;
      setForm((f) => ({
        ...f,
        title: d.title || f.title,
        listing_type: d.listing_type || f.listing_type,
        price: d.price ?? f.price,
        security_deposit: d.security_deposit ?? f.security_deposit,
        address: d.address || f.address,
        city: d.city || f.city,
        state: d.state || f.state,
        zip: d.zip || f.zip,
        bedrooms: d.bedrooms ?? f.bedrooms,
        bathrooms: d.bathrooms ?? f.bathrooms,
        available_from: d.available_from || f.available_from,
        available_to: d.available_to || f.available_to,
        kitchen_type: d.kitchen_type || f.kitchen_type,
        gender_preference: d.gender_preference || f.gender_preference,
        community_tags: d.community_tags?.length ? d.community_tags.filter((t) => communityTags.includes(t)) : f.community_tags,
        amenities: d.amenities?.length ? d.amenities.filter((a) => amenities.some((x) => x.toLowerCase() === a.toLowerCase())).map((a) => amenities.find((x) => x.toLowerCase() === a.toLowerCase())) : f.amenities,
        description: d.description || f.description,
      }));
      toast.success("Form auto-filled by AI! Review and adjust as needed.");
    } catch (e) {
      toast.error("AI parser failed. Please fill the form manually.");
    } finally {
      setParsing(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.address || !form.city || !form.state || !form.available_from) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        security_deposit: form.security_deposit ? parseFloat(form.security_deposit) : 0,
        bedrooms: parseFloat(form.bedrooms),
        bathrooms: parseFloat(form.bathrooms),
        photos,
      };
      let res;
      if (editId) {
        res = await api.put(`/listings/${editId}`, payload);
        toast.success("Listing updated!");
      } else {
        res = await api.post("/listings", payload);
        toast.success("Listing posted! AI trust score generated.");
      }
      navigate(`/listing/${res.data.id}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not create listing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
        <h1 className="font-serif text-4xl sm:text-5xl mb-2 tracking-tight leading-tight">{editId ? "Edit listing" : "Post a listing"}</h1>
        <p className="text-sm text-muted-foreground mb-6">Fill in the details or let AI do it for you.</p>

        {/* AI banner */}
        <div className="rounded-2xl border border-[#eee9fb] bg-gradient-to-br from-[#f5f0ff] via-white to-[#faf8ff] p-5 mb-6">
          <p className="flex items-center gap-1.5 font-medium text-sm mb-2 text-[#1a1035]">
            <Sparkles className="h-4 w-4 text-[#7c3aed]" /> ✨ Describe your place — AI fills the form instantly
          </p>
          <Textarea
            data-testid="post-listing-ai-parser-input"
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            placeholder="Paste your WhatsApp listing description here... e.g. Subletting my room in Allston for summer, $950/month..."
            rows={3}
            className="mb-3 bg-white"
          />
          <Button data-testid="post-listing-ai-parser-button" type="button" onClick={runAiParser} disabled={parsing} className="bg-[#7c3aed] hover:bg-[#6d28d9]">
            {parsing ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Sparkles className="h-4 w-4 mr-1.5" />} Auto-fill with AI
          </Button>
        </div>

        <form onSubmit={submit} className="space-y-6">
          <div>
            <Label className="mb-2 block">Listing type</Label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {LISTING_TYPES.map((t) => (
                <button key={t.value} type="button" data-testid={`post-listing-type-${t.value}`}
                  onClick={() => set("listing_type", t.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition-colors ${form.listing_type === t.value ? "border-[#7c3aed] bg-[#f3eefe] text-[#7c3aed]" : "hover:bg-secondary border-border"}`}>
                  <t.icon className="h-5 w-5" /> {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Title *</Label>
              <Input data-testid="post-listing-title-input" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Modern 2BR Apartment Near Campus" required />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Description</Label>
              <Textarea data-testid="post-listing-description-input" value={form.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="Tell students what makes this place great..." />
            </div>
            <div className="space-y-1.5">
              <Label>Monthly Rent *</Label>
              <Input data-testid="post-listing-price-input" type="number" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="1500" required />
            </div>
            <div className="space-y-1.5">
              <Label>Security Deposit</Label>
              <Input data-testid="post-listing-deposit-input" type="number" value={form.security_deposit} onChange={(e) => set("security_deposit", e.target.value)} placeholder="1500" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Address *</Label>
              <Input data-testid="post-listing-address-input" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="142 Comm Ave" required />
            </div>
            <div className="space-y-1.5">
              <Label>City *</Label>
              <Input data-testid="post-listing-city-input" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Boston" required />
            </div>
            <div className="space-y-1.5">
              <Label>State *</Label>
              <Input data-testid="post-listing-state-input" value={form.state} onChange={(e) => set("state", e.target.value)} placeholder="MA" required />
            </div>
            <div className="space-y-1.5">
              <Label>ZIP</Label>
              <Input data-testid="post-listing-zip-input" value={form.zip} onChange={(e) => set("zip", e.target.value)} placeholder="02215" />
            </div>
            <div className="space-y-1.5">
              <Label>Apartment size (optional)</Label>
              <Input data-testid="post-listing-apartment-size-input" value={form.apartment_size} onChange={(e) => set("apartment_size", e.target.value)} placeholder="e.g. 850 sqft" />
            </div>
            <div className="space-y-1.5">
              <Label>Bedrooms</Label>
              <Select value={String(form.bedrooms)} onValueChange={(v) => set("bedrooms", v)}>
                <SelectTrigger data-testid="post-listing-bedrooms-input"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["0","1","2","3","4","5"].map((b) => <SelectItem key={b} value={b}>{b === "0" ? "Studio" : `${b} Bedroom${b !== "1" ? "s" : ""}`}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Bathrooms</Label>
              <Select value={String(form.bathrooms)} onValueChange={(v) => set("bathrooms", v)}>
                <SelectTrigger data-testid="post-listing-bathrooms-input"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["1","1.5","2","2.5","3","3.5","4"].map((b) => <SelectItem key={b} value={b}>{b} Bath{b !== "1" ? "s" : ""}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Available From *</Label>
              <Input data-testid="post-listing-available-from-input" type="date" value={form.available_from} onChange={(e) => set("available_from", e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Lease Ends</Label>
              <Input data-testid="post-listing-available-to-input" type="date" value={form.available_to} onChange={(e) => set("available_to", e.target.value)} />
            </div>
          </div>

          {/* Rooms available */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Rooms available (optional)</Label>
              <button type="button" onClick={addRoom} data-testid="post-listing-add-room" className="inline-flex items-center gap-1 text-xs font-medium text-[#7c3aed] hover:underline">
                <Plus className="h-3.5 w-3.5" /> Add another room
              </button>
            </div>
            {(!form.rooms || form.rooms.length === 0) && (
              <p className="text-xs text-muted-foreground">Add rooms if you{'\u2019'}re renting out individual rooms in a shared unit.</p>
            )}
            <div className="space-y-3">
              {(form.rooms || []).map((r, i) => (
                <div key={i} data-testid={`post-listing-room-${i}`} className="rounded-xl border p-3 bg-[#faf8ff]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Bathroom type</Label>
                      <Select value={r.bathroom_type} onValueChange={(v) => updateRoom(i, { bathroom_type: v })}>
                        <SelectTrigger data-testid={`post-listing-room-bath-${i}`}><SelectValue /></SelectTrigger>
                        <SelectContent>{BATHROOM_TYPES.map((b) => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Rent for this room</Label>
                      <Input data-testid={`post-listing-room-rent-${i}`} type="number" value={r.rent} onChange={(e) => updateRoom(i, { rent: e.target.value })} placeholder="950" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Tenant preference</Label>
                      <Select value={r.tenant_preference} onValueChange={(v) => updateRoom(i, { tenant_preference: v })}>
                        <SelectTrigger data-testid={`post-listing-room-pref-${i}`}><SelectValue /></SelectTrigger>
                        <SelectContent>{GENDER_OPTIONS.map((g) => <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <button type="button" onClick={() => removeRoom(i)} data-testid={`post-listing-room-remove-${i}`} className="mt-2 inline-flex items-center gap-1 text-xs text-red-500 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" /> Remove room
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Kitchen type</Label>
            <div className="flex flex-wrap gap-2">
              {KITCHEN_OPTIONS.map((o) => (
                <button key={o.value} type="button" data-testid={`post-listing-kitchen-${o.value}`} onClick={() => set("kitchen_type", o.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm border transition-colors ${form.kitchen_type === o.value ? "border-[#7c3aed] bg-[#f3eefe] text-[#7c3aed]" : "hover:bg-secondary border-border"}`}>
                  <span>{o.emoji}</span> {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Gender preference</Label>
            <div className="flex flex-wrap gap-2">
              {GENDER_OPTIONS.map((o) => (
                <button key={o.value} type="button" data-testid={`post-listing-gender-${o.value}`} onClick={() => set("gender_preference", o.value)}
                  className={`rounded-full px-3.5 py-1.5 text-sm border transition-colors ${form.gender_preference === o.value ? "border-[#7c3aed] bg-[#f3eefe] text-[#7c3aed]" : "hover:bg-secondary border-border"}`}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Amenities</Label>
            <div className="flex flex-wrap gap-2 mb-3">
              {amenities.map((a) => (
                <button key={a} type="button" data-testid={`post-listing-amenity-${a.replace(/[\s/]+/g, "-").toLowerCase()}`} onClick={() => toggleArrayItem("amenities", a)}
                  className={`rounded-full px-3 py-1 text-xs border transition-colors ${form.amenities.includes(a) ? "border-[#7c3aed] bg-[#f3eefe] text-[#7c3aed]" : "hover:bg-secondary border-border"}`}>
                  {a}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 max-w-md">
              <Input
                data-testid="post-listing-custom-amenity-input"
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomAmenity(); } }}
                placeholder="Add your own..."
                className="h-9"
              />
              <Button type="button" size="sm" onClick={addCustomAmenity} data-testid="post-listing-custom-amenity-add" className="h-9 bg-[#7c3aed] hover:bg-[#6d28d9]">
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Community tags</Label>
            <div className="flex flex-wrap gap-2 mb-3">
              {communityTags.map((t) => (
                <button key={t} type="button" data-testid={`post-listing-community-tag-${t.replace(/\s+/g, "-").toLowerCase()}`} onClick={() => toggleArrayItem("community_tags", t)}
                  className={`rounded-full px-3 py-1 text-xs border transition-colors ${form.community_tags.includes(t) ? "border-[#7c3aed] bg-[#f3eefe] text-[#7c3aed]" : "hover:bg-secondary border-border"}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 max-w-md">
              <Input
                data-testid="post-listing-custom-community-input"
                value={customCommunity}
                onChange={(e) => setCustomCommunity(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomCommunity(); } }}
                placeholder="Add your own..."
                className="h-9"
              />
              <Button type="button" size="sm" onClick={addCustomCommunity} data-testid="post-listing-custom-community-add" className="h-9 bg-[#7c3aed] hover:bg-[#6d28d9]">
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Photos (max 6) — {photos.length}/6</Label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
              className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${dragOver ? "border-[#7c3aed] bg-[#f3eefe]" : "hover:bg-[#faf8ff] border-[#eee9fb]"}`}
              onClick={() => fileInputRef.current?.click()}
              data-testid="post-listing-photo-dropzone"
            >
              <Upload className="h-6 w-6 mx-auto mb-2 text-[#7c3aed]" />
              <p className="text-sm text-muted-foreground">Drag & drop photos here, or click to browse ({photos.length}/6)</p>
              <p className="text-xs text-muted-foreground mt-1">Auto-cropped to 16:11</p>
              <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => handleFiles(e.target.files)} data-testid="post-listing-photo-input" />
            </div>
            {photos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
                {photos.map((p, i) => (
                  <div key={i} className="relative aspect-[16/11] rounded-lg overflow-hidden group">
                    <img src={p} alt="" className="h-full w-full object-cover" />
                    <button type="button" data-testid={`post-listing-remove-photo-${i}`} onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 rounded-full bg-black/60 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="h-3 w-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button data-testid="post-listing-submit-button" type="submit" disabled={submitting} className="w-full h-12 bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 shadow-lg shadow-[#7c3aed]/20" size="lg">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} {editId ? "Save Changes" : (<>Publish listing <ArrowRight className="h-4 w-4 ml-1.5" /></>)}
          </Button>
        </form>
    </div>
  );
}
