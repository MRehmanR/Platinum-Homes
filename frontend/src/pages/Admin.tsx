import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useProperties } from "@/context/PropertiesContext";
import { propertyTypes, PropertyType, ListingType } from "@/data/properties";
import { Building2, DollarSign, MapPin, BedDouble, Bath, Maximize2, Image as ImageIcon, Plus, Trash2, Home, Tag, Type as TypeIcon, FileText, LayoutDashboard, ListChecks, Star, Search, SlidersHorizontal, Pencil, X } from "lucide-react";
import { toast } from "sonner";

type SortMode = "latest" | "low" | "high";
type PropertyItem = ReturnType<typeof useProperties>["properties"][number];
type PropertyFormState = Omit<PropertyItem, "id" | "images" | "rating">;

const emptyForm: PropertyFormState = {
  title: "",
  description: "",
  price: 500000,
  type: "Home",
  listing: "Sale",
  location: "",
  city: "",
  area: 1500,
  bedrooms: 3,
  bathrooms: 2,
  image: "",
  featured: false,
};

const Admin = () => {
  const { user } = useAuth();
  const { properties, addProperty, updateProperty, removeProperty, error, refreshProperties } = useProperties();
  const [editingProperty, setEditingProperty] = useState<PropertyItem | null>(null);
  const [q, setQ] = useState("");
  const [listing, setListing] = useState<"All" | ListingType>("All");
  const [type, setType] = useState<"All" | PropertyType>("All");
  const [sort, setSort] = useState<SortMode>("latest");

  const filteredProperties = useMemo(() => {
    let list = properties.filter((p) => {
      if (type !== "All" && p.type !== type) return false;
      if (listing !== "All" && p.listing !== listing) return false;
      if (q && !`${p.title} ${p.location} ${p.city}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [listing, properties, q, sort, type]);

  if (!user) return <Navigate to="/auth" replace/>;
  if (!user.isAdmin) return <Navigate to="/" replace/>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar/>
      <main className="flex-1 container py-12">
        <header className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-primary mb-2">Admin dashboard</p>
            <h1 className="font-display text-4xl md:text-5xl">Platinum control room.</h1>
            <p className="text-muted-foreground mt-2">Protected workspace for creating, updating, and managing every property from the backend database.</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Total" value={properties.length} />
            <Stat label="For sale" value={properties.filter(p=>p.listing==="Sale").length} />
            <Stat label="For rent" value={properties.filter(p=>p.listing==="Rent").length} />
          </div>
        </header>

        {error && (
          <div className="mb-8 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-sm text-destructive flex-1">Backend data could not be loaded: {error}</p>
            <button onClick={refreshProperties} className="px-4 py-2 rounded-xl bg-background hover:bg-secondary transition text-sm">
              Retry
            </button>
          </div>
        )}

        <nav className="mb-8 glass rounded-2xl p-2 flex flex-col sm:flex-row gap-2 text-sm">
          <a href="#overview" className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 hover:bg-background/60 transition">
            <LayoutDashboard className="h-4 w-4 text-primary"/> Overview
          </a>
          <a href="#new-listing" className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 gradient-luxe text-primary-foreground shadow-gold">
            <Plus className="h-4 w-4"/> {editingProperty ? "Edit Property" : "Add Property"}
          </a>
          <a href="#all-listings" className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 hover:bg-background/60 transition">
            <ListChecks className="h-4 w-4 text-primary"/> Manage Listings
          </a>
        </nav>

        <section id="overview" className="mb-8 grid md:grid-cols-3 gap-4 scroll-mt-28">
          <ContextCard icon={Plus} title="Create products" text="Add property name, image, details, pricing, category, and sale/rent status." />
          <ContextCard icon={Pencil} title="Update instantly" text="Edit any listing and sync changes back to the PostgreSQL backend." />
          <ContextCard icon={Star} title="Feature homes" text="Mark premium properties so they appear in the homepage featured section." />
        </section>

        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8">
          <PropertyForm
            editingProperty={editingProperty}
            onAdd={addProperty}
            onUpdate={updateProperty}
            onCancelEdit={() => setEditingProperty(null)}
          />

          <section id="all-listings" className="scroll-mt-28">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl">All listings</h2>
              <a href="#new-listing" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                <Plus className="h-3.5 w-3.5"/> Add property
              </a>
            </div>
            <div className="mb-4 glass rounded-2xl p-3 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <SlidersHorizontal className="h-4 w-4 text-primary"/> Filter listings
                <span className="ml-auto text-xs text-muted-foreground">{filteredProperties.length} results</span>
              </div>
              <div className="flex flex-col xl:flex-row gap-3">
                <div className="flex items-center gap-2 px-3 flex-1 min-w-[200px] bg-background/60 rounded-xl">
                  <Search className="h-4 w-4 text-muted-foreground"/>
                  <input value={q} onChange={(e)=>setQ(e.target.value)}
                    placeholder="Search by name, city, or street..."
                    className="bg-transparent outline-none w-full py-2.5 text-sm"/>
                </div>
                <div className="flex gap-1 bg-background/60 rounded-xl p-1">
                  {(["All","Rent","Sale"] as const).map((item) => (
                    <button key={item} onClick={()=>setListing(item)}
                      className={`px-4 py-2 text-xs rounded-lg transition-all ${listing===item?"gradient-luxe text-primary-foreground shadow-gold":"text-muted-foreground hover:text-foreground"}`}>
                      {item === "All" ? "All" : `For ${item}`}
                    </button>
                  ))}
                </div>
                <select value={type} onChange={(e)=>setType(e.target.value as "All" | PropertyType)}
                  className="bg-background/60 rounded-xl px-3 py-2 text-sm outline-none border border-border">
                  <option value="All">All types</option>
                  {propertyTypes.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <select value={sort} onChange={(e)=>setSort(e.target.value as SortMode)}
                  className="bg-background/60 rounded-xl px-3 py-2 text-sm outline-none border border-border">
                  <option value="latest">Latest</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                </select>
              </div>
            </div>
            <div className="space-y-3 max-h-[700px] overflow-y-auto pr-2">
              {filteredProperties.length === 0 && (
                <div className="text-center py-16 text-muted-foreground bg-card rounded-2xl border border-border">
                  No properties match those filters.
                </div>
              )}
              {filteredProperties.map((p) => (
                <div key={p.id} className="group flex gap-4 p-3 rounded-2xl border border-border bg-card hover:shadow-card hover:-translate-y-0.5 transition-all duration-300">
                  <img src={p.image} alt={p.title} className="h-20 w-28 rounded-xl object-cover flex-shrink-0"/>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-display text-lg truncate">{p.title}</div>
                      <div className="text-primary font-medium whitespace-nowrap text-sm">
                        ${p.price.toLocaleString()}{p.listing==="Rent"?"/mo":""}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{p.location}, {p.city}</div>
                    <div className="flex gap-1.5 mt-2">
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-secondary">{p.type}</span>
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-primary/15 text-primary">For {p.listing}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={()=>{ setEditingProperty(p); document.getElementById("new-listing")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                      className="self-start p-2 rounded-lg hover:bg-primary/10 text-primary transition" aria-label="Edit">
                      <Pencil className="h-4 w-4"/>
                    </button>
                    <button onClick={async ()=>{ if (!confirm(`Remove "${p.title}" from listings?`)) return; await removeProperty(p.id); toast.success("Listing removed"); }}
                      className="self-start p-2 rounded-lg hover:bg-destructive/10 text-destructive transition" aria-label="Delete">
                      <Trash2 className="h-4 w-4"/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer/>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div className="glass rounded-2xl p-4 text-center min-w-[90px]">
    <div className="font-display text-2xl text-gold">{value}</div>
    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">{label}</div>
  </div>
);

const ContextCard = ({ icon: Icon, title, text }: { icon: any; title: string; text: string }) => (
  <div className="bg-card border border-border rounded-2xl p-5 shadow-card hover:-translate-y-1 hover:shadow-soft transition-all duration-300">
    <span className="h-10 w-10 rounded-xl gradient-luxe flex items-center justify-center shadow-gold mb-4">
      <Icon className="h-5 w-5 text-primary-foreground"/>
    </span>
    <h3 className="font-display text-xl mb-1">{title}</h3>
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

const PropertyForm = ({
  editingProperty,
  onAdd,
  onUpdate,
  onCancelEdit,
}: {
  editingProperty: PropertyItem | null;
  onAdd: ReturnType<typeof useProperties>["addProperty"];
  onUpdate: ReturnType<typeof useProperties>["updateProperty"];
  onCancelEdit: () => void;
}) => {
  const [form, setForm] = useState<PropertyFormState>({ ...emptyForm });

  useEffect(() => {
    if (!editingProperty) return;
    setForm({
      title: editingProperty.title,
      description: editingProperty.description,
      price: editingProperty.price,
      type: editingProperty.type,
      listing: editingProperty.listing,
      location: editingProperty.location,
      city: editingProperty.city,
      area: editingProperty.area,
      bedrooms: editingProperty.bedrooms,
      bathrooms: editingProperty.bathrooms,
      image: editingProperty.image,
      featured: Boolean(editingProperty.featured),
    });
  }, [editingProperty]);

  const set = (k: keyof PropertyFormState, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.city) return toast.error("Product name and city are required");
    if (!/^https?:\/\/.+/i.test(form.image)) return toast.error("Please add a valid image URL");
    try {
      if (editingProperty) {
        await onUpdate(editingProperty.id, { ...form, images: [form.image] });
        toast.success("Listing updated!");
        onCancelEdit();
      } else {
        await onAdd(form);
        toast.success("Listing added!");
      }
      setForm({ ...emptyForm });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save listing");
    }
  };

  return (
    <form id="new-listing" onSubmit={submit} className="bg-card border border-border rounded-3xl p-6 lg:p-8 shadow-card space-y-5 lg:sticky lg:top-24 self-start scroll-mt-28">
      <div>
        <h2 className="font-display text-2xl flex items-center gap-2">
          <span className="h-8 w-8 rounded-lg gradient-luxe flex items-center justify-center"><Plus className="h-4 w-4 text-primary-foreground"/></span>
          {editingProperty ? "Update listing" : "New listing"}
        </h2>
        <p className="text-sm text-muted-foreground">Add or update product name, image, details, pricing, and status.</p>
      </div>

      <Input icon={TypeIcon} label="Product name" value={form.title} onChange={(v)=>set("title", v)} placeholder="Sunlit Arched Loft"/>
      <Input icon={FileText} label="Product details" value={form.description} onChange={(v)=>set("description", v)} placeholder="Describe the property highlights..." textarea/>

      <div className="grid grid-cols-2 gap-3">
        <Pill label="Listing" options={["Sale","Rent"]} value={form.listing} onChange={(v)=>set("listing", v as ListingType)}/>
        <Select icon={Building2} label="Type" value={form.type} onChange={(v)=>set("type", v as PropertyType)} options={propertyTypes}/>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input icon={MapPin} label="Street" value={form.location} onChange={(v)=>set("location", v)} placeholder="Calle de Olivar 14"/>
        <Input icon={Home} label="City" value={form.city} onChange={(v)=>set("city", v)} placeholder="Seville"/>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input icon={DollarSign} label="Price" type="number" value={form.price} onChange={(v)=>set("price", Number(v))}/>
        <Input icon={Maximize2} label="Area (ft²)" type="number" value={form.area} onChange={(v)=>set("area", Number(v))}/>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input icon={BedDouble} label="Bedrooms" type="number" value={form.bedrooms} onChange={(v)=>set("bedrooms", Number(v))}/>
        <Input icon={Bath} label="Bathrooms" type="number" value={form.bathrooms} onChange={(v)=>set("bathrooms", Number(v))}/>
      </div>

      <Input icon={ImageIcon} label="Image URL" value={form.image} onChange={(v)=>set("image", v)} placeholder="https://example.com/property.jpg" required/>

      <div className="rounded-2xl border border-dashed border-border bg-secondary/50 overflow-hidden">
        {form.image ? (
          <img src={form.image} alt="Listing preview" className="h-44 w-full object-cover" onError={(e)=>{ e.currentTarget.style.display = "none"; }}/>
        ) : (
          <div className="h-44 flex flex-col items-center justify-center text-center px-6">
            <ImageIcon className="h-8 w-8 text-muted-foreground mb-2"/>
            <p className="text-sm font-medium">No automatic image is assigned</p>
            <p className="text-xs text-muted-foreground mt-1">Paste a public image URL to preview and publish the listing.</p>
          </div>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={form.featured} onChange={(e)=>set("featured", e.target.checked)} className="accent-primary h-4 w-4"/>
        <Tag className="h-3.5 w-3.5 text-primary"/> Mark as featured on homepage
      </label>

      <button type="submit" className="w-full gradient-luxe text-primary-foreground rounded-xl py-3.5 text-sm font-medium hover:opacity-95 transition shadow-gold">
        {editingProperty ? "Save changes" : "Publish listing"}
      </button>
      {editingProperty && (
        <button type="button" onClick={()=>{ onCancelEdit(); setForm({ ...emptyForm }); }}
          className="w-full border border-border rounded-xl py-3 text-sm font-medium hover:bg-secondary transition flex items-center justify-center gap-2">
          <X className="h-4 w-4"/> Cancel edit
        </button>
      )}
    </form>
  );
};

const Input = ({ icon: Icon, label, value, onChange, type = "text", textarea, ...rest }: any) => (
  <label className="block">
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
    <div className="mt-1.5 relative">
      <Icon className="h-4 w-4 absolute left-3 top-3.5 text-muted-foreground"/>
      {textarea ? (
        <textarea value={value} onChange={(e)=>onChange(e.target.value)} rows={3} {...rest}
          className="w-full bg-background border border-border rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"/>
      ) : (
        <input type={type} value={value} onChange={(e)=>onChange(e.target.value)} {...rest}
          className="w-full bg-background border border-border rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"/>
      )}
    </div>
  </label>
);

const Select = ({ icon: Icon, label, value, onChange, options }: any) => (
  <label className="block">
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
    <div className="mt-1.5 relative">
      <Icon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
      <select value={value} onChange={(e)=>onChange(e.target.value)}
        className="w-full appearance-none bg-background border border-border rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-primary">
        {options.map((o: string) => <option key={o}>{o}</option>)}
      </select>
    </div>
  </label>
);

const Pill = ({ label, options, value, onChange }: any) => (
  <div>
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
    <div className="mt-1.5 grid grid-cols-2 gap-1 bg-secondary rounded-xl p-1">
      {options.map((o: string) => (
        <button type="button" key={o} onClick={()=>onChange(o)}
          className={`py-2.5 text-sm rounded-lg transition ${value===o?"bg-background shadow-sm font-medium":"text-muted-foreground"}`}>
          {o}
        </button>
      ))}
    </div>
  </div>
);

export default Admin;
