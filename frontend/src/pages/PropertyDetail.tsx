import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useProperties } from "@/context/PropertiesContext";
import { useFavorites } from "@/context/FavoritesContext";
import { api } from "@/services/api";
import { Heart, MapPin, BedDouble, Bath, Maximize2, Star, ArrowLeft, X, Images } from "lucide-react";
import { toast } from "sonner";

const PropertyDetail = () => {
  const { id } = useParams();
  const { properties } = useProperties();
  const property = properties.find((p) => p.id === id);
  const { isFav, toggle } = useFavorites();
  const [active, setActive] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [msg, setMsg] = useState("");

  if (!property) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container py-24 text-center flex-1">
        <h1 className="font-display text-3xl mb-2">Listing not found</h1>
        <Link to="/browse" className="text-primary">Back to browse</Link>
      </main>
      <Footer />
    </div>
  );

  const fav = isFav(property.id);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        <Link to="/browse" className="text-sm text-muted-foreground inline-flex items-center gap-1 mb-6 hover:text-primary">
          <ArrowLeft className="h-3 w-3"/> Back
        </Link>

        <div className="grid lg:grid-cols-[1fr_360px] gap-10 animate-[cardRise_0.5s_ease-out_both]">
          <div>
            <button onClick={()=>setPreviewOpen(true)}
              className="group relative rounded-2xl overflow-hidden aspect-[16/10] mb-3 bg-secondary w-full cursor-zoom-in shadow-card hover:shadow-soft transition-all duration-500">
              <img src={property.images[active]} alt={property.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" width={1280} height={896}/>
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-background/85 backdrop-blur px-4 py-2 text-xs font-medium opacity-0 group-hover:opacity-100 transition">
                <Images className="h-4 w-4 text-primary"/> Open gallery
              </span>
            </button>
            <div className="grid grid-cols-4 gap-3">
              {property.images.map((img, i) => (
                <button key={i} onClick={()=>setActive(i)}
                  className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition hover:-translate-y-1 hover:shadow-card cursor-pointer ${active===i?"border-primary":"border-transparent"}`}>
                  <img src={img} alt="" className="h-full w-full object-cover transition-transform duration-500 hover:scale-110" loading="lazy"/>
                </button>
              ))}
            </div>

            <div className="mt-10">
              <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">{property.type} · For {property.listing}</p>
              <h1 className="font-display text-4xl md:text-5xl mb-3">{property.title}</h1>
              <div className="flex items-center gap-4 text-muted-foreground text-sm mb-6">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4"/>{property.location}, {property.city}</span>
                <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-accent text-accent"/>{property.rating}</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 py-6 border-y border-border">
                <Stat icon={<BedDouble className="h-5 w-5"/>} label="Bedrooms" value={property.bedrooms || "—"} />
                <Stat icon={<Bath className="h-5 w-5"/>} label="Bathrooms" value={property.bathrooms || "—"} />
                <Stat icon={<Maximize2 className="h-5 w-5"/>} label="Area" value={`${property.area.toLocaleString()} ft²`} />
                <Stat icon={<MapPin className="h-5 w-5"/>} label="City" value={property.city} />
              </div>

              <div className="prose max-w-none mt-8">
                <h2 className="font-display text-2xl mb-3">About this place</h2>
                <p className="text-foreground/80 leading-relaxed">{property.description}</p>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 self-start space-y-4">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
              <div className="font-display text-3xl text-primary mb-1">
                ${property.price.toLocaleString()}{property.listing==="Rent" && <span className="text-base text-muted-foreground"> /mo</span>}
              </div>
              <p className="text-sm text-muted-foreground mb-5">For {property.listing.toLowerCase()}</p>
              <button onClick={()=>{toggle(property.id); toast.success(fav?"Removed from favorites":"Saved to favorites");}}
                className={`w-full mb-3 py-3 rounded-xl text-sm font-medium border transition flex items-center justify-center gap-2
                  ${fav?"bg-primary/10 border-primary text-primary":"border-border hover:border-primary"}`}>
                <Heart className={`h-4 w-4 ${fav?"fill-primary":""}`}/> {fav?"Saved":"Save to favorites"}
              </button>
            </div>

            <form onSubmit={async (e)=>{e.preventDefault(); try { await api.sendInquiry(property.id, msg); toast.success("Message sent to owner"); setMsg(""); } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to send message"); }}}
              className="bg-card border border-border rounded-2xl p-6 shadow-card">
              <h3 className="font-display text-lg mb-4">Contact owner</h3>
              <textarea value={msg} onChange={(e)=>setMsg(e.target.value)} required maxLength={500}
                placeholder="Hi, I'd love to schedule a viewing…"
                className="w-full bg-secondary rounded-lg p-3 text-sm outline-none min-h-32 resize-none mb-3"/>
              <button className="w-full gradient-warm text-primary-foreground py-3 rounded-xl text-sm font-medium hover:opacity-95">
                Send message
              </button>
            </form>
          </aside>
        </div>
      </main>
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-md p-4 flex items-center justify-center" onClick={()=>setPreviewOpen(false)}>
          <div className="relative w-full max-w-5xl rounded-3xl bg-card border border-border shadow-soft overflow-hidden animate-[modalPop_0.28s_ease-out_both]" onClick={(e)=>e.stopPropagation()}>
            <button onClick={()=>setPreviewOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-background/90 p-2 hover:scale-110 active:scale-95 transition">
              <X className="h-5 w-5"/>
            </button>
            <div className="grid lg:grid-cols-[1.4fr_0.8fr]">
              <div className="bg-secondary aspect-[16/11] lg:aspect-auto">
                <img src={property.images[active]} alt={property.title} className="h-full w-full object-cover"/>
              </div>
              <div className="p-6 md:p-8">
                <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">{property.type} · For {property.listing}</p>
                <h2 className="font-display text-3xl mb-3">{property.title}</h2>
                <p className="text-sm text-muted-foreground mb-5">{property.location}, {property.city}</p>
                <p className="text-sm leading-relaxed text-foreground/80 mb-6">{property.description}</p>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <MiniStat label="Beds" value={property.bedrooms || "—"} />
                  <MiniStat label="Baths" value={property.bathrooms || "—"} />
                  <MiniStat label="Area" value={property.area.toLocaleString()} />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {property.images.map((img, i) => (
                    <button key={img + i} onClick={()=>setActive(i)}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition hover:scale-105 ${active===i?"border-primary":"border-transparent"}`}>
                      <img src={img} alt="" className="h-full w-full object-cover"/>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

const Stat = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: any }) => (
  <div>
    <div className="text-primary mb-1">{icon}</div>
    <div className="font-display text-lg">{value}</div>
    <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
  </div>
);

const MiniStat = ({ label, value }: { label: string; value: any }) => (
  <div className="rounded-2xl bg-secondary p-3 text-center">
    <div className="font-display text-xl text-primary">{value}</div>
    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
  </div>
);

export default PropertyDetail;
