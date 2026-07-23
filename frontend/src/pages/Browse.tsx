import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard, { PropertyCardSkeleton } from "@/components/PropertyCard";
import { propertyTypes, PropertyType } from "@/data/properties";
import { useProperties } from "@/context/PropertiesContext";
import { SlidersHorizontal, Search, Building2, Home as HomeIcon, Trees, Map, Store, LayoutGrid } from "lucide-react";

const typeIcons: Record<string, any> = {
  All: LayoutGrid, Home: HomeIcon, Flat: Building2, Farmhouse: Trees, Plot: Map, Commercial: Store,
};

const Browse = ({ fixedType }: { fixedType?: PropertyType }) => {
  const { properties, isLoading } = useProperties();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const savedListing = params.get("listing") === "Buy" ? "Sale" : params.get("listing");
  const [listing, setListing] = useState<"All" | "Rent" | "Sale">((savedListing as any) || "All");
  const [type, setType] = useState<"All" | PropertyType>(fixedType || "All");
  const [maxPrice, setMaxPrice] = useState(5000000);
  const [minBeds, setMinBeds] = useState(0);
  const [sort, setSort] = useState<"latest" | "low" | "high">("latest");

  useEffect(() => { if (fixedType) setType(fixedType); }, [fixedType]);

  const results = useMemo(() => {
    let list = properties.filter((p) => {
      if (type !== "All" && p.type !== type) return false;
      if (listing !== "All" && p.listing !== listing) return false;
      if (p.price > maxPrice) return false;
      if (p.bedrooms < minBeds) return false;
      if (q && !`${p.title} ${p.location} ${p.city}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [q, listing, type, maxPrice, minBeds, sort, properties]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-12">
        <header className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-primary mb-2">{fixedType ? `${fixedType}s` : "Browse"}</p>
          <h1 className="font-display text-5xl md:text-6xl mb-3 text-balance">{fixedType ? `Our collection of ${fixedType.toLowerCase()}s.` : "Every place we love."}</h1>
        </header>

        {/* Modern type tabs */}
        {!fixedType && (
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {(["All", ...propertyTypes] as const).map((t) => {
              const Icon = typeIcons[t];
              const active = type === t;
              return (
                <button key={t} onClick={()=>setType(t as any)}
                  className={`group relative flex items-center gap-2 px-4 py-2.5 rounded-full text-sm whitespace-nowrap border transition-all
                    ${active ? "gradient-luxe text-primary-foreground border-transparent shadow-gold scale-[1.02]" : "border-border bg-card hover:border-primary/50 hover:text-primary"}`}>
                  <Icon className="h-4 w-4"/> {t}
                </button>
              );
            })}
          </div>
        )}

        {/* Listing + sort bar */}
        <div className="mb-8 glass rounded-2xl p-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 flex-1 min-w-[200px] bg-background/60 rounded-xl">
            <Search className="h-4 w-4 text-muted-foreground"/>
            <input value={q}
              onChange={(e)=>{ setQ(e.target.value); params.set("q", e.target.value); setParams(params, {replace:true}); }}
              placeholder="Search by city, neighborhood…"
              className="bg-transparent outline-none w-full py-2.5 text-sm"/>
          </div>
          <div className="flex gap-1 bg-background/60 rounded-xl p-1">
            {(["All","Rent","Sale"] as const).map((l) => (
              <button key={l} onClick={()=>setListing(l)}
                className={`px-4 py-2 text-xs rounded-lg transition-all ${listing===l?"gradient-luxe text-primary-foreground shadow-gold":"text-muted-foreground hover:text-foreground"}`}>
                {l === "All" ? "All" : `For ${l}`}
              </button>
            ))}
          </div>
          <select value={sort} onChange={(e)=>setSort(e.target.value as any)}
            className="bg-background/60 rounded-xl px-3 py-2 text-sm outline-none border border-border">
            <option value="latest">Latest</option>
            <option value="low">Price: low → high</option>
            <option value="high">Price: high → low</option>
          </select>
          <span className="ml-auto text-xs text-muted-foreground">{results.length} results</span>
        </div>

        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          <aside className="space-y-6 lg:sticky lg:top-24 self-start bg-card p-6 rounded-2xl border border-border h-fit">
            <div className="flex items-center gap-2 font-medium"><SlidersHorizontal className="h-4 w-4 text-primary"/> Filters</div>

            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground flex justify-between">
                Max price <span className="text-foreground">${maxPrice.toLocaleString()}</span>
              </label>
              <input type="range" min={1000} max={5000000} step={1000} value={maxPrice}
                onChange={(e)=>setMaxPrice(Number(e.target.value))} className="w-full mt-2 accent-primary"/>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Min bedrooms</label>
              <div className="mt-2 grid grid-cols-5 gap-1">
                {[0,1,2,3,4].map((n)=>(
                  <button key={n} onClick={()=>setMinBeds(n)}
                    className={`py-1.5 text-xs rounded-md border transition ${minBeds===n?"gradient-luxe text-primary-foreground border-transparent":"border-border"}`}>
                    {n===0?"Any":`${n}+`}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={()=>{ setQ(""); setListing("All"); setMaxPrice(5000000); setMinBeds(0); if(!fixedType) setType("All"); }}
              className="w-full text-xs text-muted-foreground hover:text-primary py-2">Reset filters</button>
          </aside>

          <section>
            {isLoading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-24 text-muted-foreground">No properties match those filters.</div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {results.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};
export default Browse;
