import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Sparkles, Upload, X, Loader2, Home, Building2, DoorOpen, Warehouse, KeyRound } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const LISTING_TYPES = [
  { value: "lease_takeover", label: "Lease Takeover", icon: KeyRound },
  { value: "sublet", label: "Sublet", icon: DoorOpen },
  { value: "room", label: "Room", icon: Home },
  { value: "studio", label: "Studio", icon: Warehouse },
  { value: "apartment", label: "Apartment", icon: Building2 },
];
const KITCHEN_OPTIONS = [
  { value: "veg_only", label: "Veg only" }, { value: "non_veg_ok", label: "Non-veg OK" }, { value: "both", label: "Both" },
];
const GENDER_OPTIONS = [
  { value: "any", label: "Any" }, { value: "female", label: "Female" }, { value: "male", label: "Male" }, { value: "couple", label: "Couple" },
];
const COMMUNITY_TAGS = ["Gujarati", "South Indian", "North Indian", "Punjabi", "Bengali", "Tamil", "Telugu", "Marathi",
  "Chinese", "Korean", "Vegetarian kitchen", "LGBTQ+ friendly", "Quiet household", "Students only", "Non-smokers",
  "Working professionals", "Party friendly"];
const AMENITIES = ["Washer/dryer", "Dishwasher", "AC", "WiFi", "Gym", "Elevator", "Parking", "Rooftop", "Pool",
  "Furnished", "Balcony", "Garden", "Pet-Friendly", "Fireplace", "Storage"];

const emptyForm = {
  title: "", listing_type: "apartment", price: "", security_deposit: "", address: "", city: "", state: "", zip: "",
  bedrooms: "1", bathrooms: "1", available_from: "", available_to: "", kitchen_type: "both", gender_preference: "any",
  community_tags: [], amenities: [], description: "",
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

  useEffect(() => {
    if (editId) {
      api.get(`/listings/${editId}`).then((res) => {
        const l = res.data;
        setForm({
          title: l.title, listing_type: l.listing_type, price: l.price, security_deposit: l.security_deposit || "",
          address: l.address, city: l.city, state: l.state, zip: l.zip || "", bedrooms: l.bedrooms, bathrooms: l.bathrooms,
          available_from: l.available_from, available_to: l.available_to || "", kitchen_type: l.kitchen_type,
          gender_preference: l.gender_preference, community_tags: l.community_tags || [], amenities: l.amenities || [],
          description: l.description || "",
        });
        setPhotos(l.photos || []);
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
    if (!aiText.trim()) {
      toast.error("Paste a description first");
      return;
    }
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
        community_tags: d.community_tags?.length ? d.community_tags.filter((t) => COMMUNITY_TAGS.includes(t)) : f.community_tags,
        amenities: d.amenities?.length ? d.amenities.filter((a) => AMENITIES.some((x) => x.toLowerCase() === a.toLowerCase())).map((a) => AMENITIES.find((x) => x.toLowerCase() === a.toLowerCase())) : f.amenities,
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
    <div className="px-4 sm:px-6 lg:px-10 py-6 pb-16 max-w-3xl">
      <h1 className="font-serif text-3xl mb-1">{editId ? "Edit listing" : "Post a listing"}</h1>
      <p className="text-sm text-muted-foreground mb-6">Fill in the details or let AI do it for you.</p>

      <div className="rounded-2xl border bg-gradient-to-br from-[#f5f3ff] to-white p-5 mb-6">
        <p className="flex items-center gap-1.5 font-medium text-sm mb-2"><Sparkles className="h-4 w-4 text-[#7c3aed]" /> Describe your place, AI fills form instantly</p>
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
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition-colors ${form.listing_type === t.value ? "border-[#7c3aed] bg-[var(--accent)] text-[#7c3aed]" : "hover:bg-secondary"}`}>
                <t.icon className="h-5 w-5" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-1.5">
            <Label>Title *</Label>
            <Input data-testid="post-listing-title-input" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Modern 2BR Apartment Near Campus" required />
          </div>
          <div className="space-y-1.5">
            <Label>Price / month *</Label>
            <Input data-testid="post-listing-price-input" type="number" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="1500" required />
          </div>
          <div className="space-y-1.5">
            <Label>Security deposit</Label>
            <Input data-testid="post-listing-deposit-input" type="number" value={form.security_deposit} onChange={(e) => set("security_deposit", e.target.value)} placeholder="1500" />
          </div>
          <div className="col-span-2 space-y-1.5">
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
            <Label>Zip</Label>
            <Input data-testid="post-listing-zip-input" value={form.zip} onChange={(e) => set("zip", e.target.value)} placeholder="02215" />
          </div>
          <div className="space-y-1.5">
            <Label>Bedrooms</Label>
            <Input data-testid="post-listing-bedrooms-input" type="number" step="1" value={form.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Bathrooms</Label>
            <Input data-testid="post-listing-bathrooms-input" type="number" step="0.5" value={form.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Available from *</Label>
            <Input data-testid="post-listing-available-from-input" type="date" value={form.available_from} onChange={(e) => set("available_from", e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label>Lease end date</Label>
            <Input data-testid="post-listing-available-to-input" type="date" value={form.available_to} onChange={(e) => set("available_to", e.target.value)} />
          </div>
        </div>

        <div>
          <Label className="mb-2 block">Kitchen</Label>
          <div className="flex gap-2">
            {KITCHEN_OPTIONS.map((o) => (
              <button key={o.value} type="button" data-testid={`post-listing-kitchen-${o.value}`} onClick={() => set("kitchen_type", o.value)}
                className={`rounded-full px-3.5 py-1.5 text-sm border transition-colors ${form.kitchen_type === o.value ? "border-[#7c3aed] bg-[var(--accent)] text-[#7c3aed]" : "hover:bg-secondary"}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label className="mb-2 block">Gender preference</Label>
          <div className="flex gap-2">
            {GENDER_OPTIONS.map((o) => (
              <button key={o.value} type="button" data-testid={`post-listing-gender-${o.value}`} onClick={() => set("gender_preference", o.value)}
                className={`rounded-full px-3.5 py-1.5 text-sm border transition-colors ${form.gender_preference === o.value ? "border-[#7c3aed] bg-[var(--accent)] text-[#7c3aed]" : "hover:bg-secondary"}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label className="mb-2 block">Community tags</Label>
          <div className="flex flex-wrap gap-2">
            {COMMUNITY_TAGS.map((t) => (
              <button key={t} type="button" data-testid={`post-listing-community-tag-${t.replace(/\s+/g, "-").toLowerCase()}`} onClick={() => toggleArrayItem("community_tags", t)}
                className={`rounded-full px-3 py-1 text-xs border transition-colors ${form.community_tags.includes(t) ? "border-[#f59e0b] bg-[var(--warning-amber-soft)] text-[#92400e]" : "hover:bg-secondary"}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label className="mb-2 block">Amenities</Label>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <button key={a} type="button" data-testid={`post-listing-amenity-${a.replace(/[\s/]+/g, "-").toLowerCase()}`} onClick={() => toggleArrayItem("amenities", a)}
                className={`rounded-full px-3 py-1 text-xs border transition-colors ${form.amenities.includes(a) ? "border-[#7c3aed] bg-[var(--accent)] text-[#7c3aed]" : "hover:bg-secondary"}`}>
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea data-testid="post-listing-description-input" value={form.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="Tell students what makes this place great..." />
        </div>

        <div>
          <Label className="mb-2 block">Photos (max 6)</Label>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
            className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${dragOver ? "border-[#7c3aed] bg-[var(--accent)]" : "hover:bg-secondary"}`}
            onClick={() => fileInputRef.current?.click()}
            data-testid="post-listing-photo-dropzone"
          >
            <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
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

        <Button data-testid="post-listing-submit-button" type="submit" disabled={submitting} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]" size="lg">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} {editId ? "Save Changes" : "Post Listing"}
        </Button>
      </form>
    </div>
  );
}
