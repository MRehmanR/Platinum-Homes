import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const SearchBar = ({ compact = false }: { compact?: boolean }) => {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [listing, setListing] = useState<"All" | "Rent" | "Sale">("All");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (listing !== "All") params.set("listing", listing);
    nav(`/browse?${params.toString()}`);
  };
  return (
    <form onSubmit={submit}
      className={`glass rounded-2xl shadow-soft p-2 flex flex-col sm:flex-row items-stretch gap-2 ${compact ? "" : ""}`}>
      <div className="flex items-center gap-2 px-3 flex-1">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search by city, neighborhood, or street…"
          className="bg-transparent outline-none w-full py-3 text-sm" />
      </div>
      <div className="flex gap-1 bg-background/60 rounded-xl p-1">
        {(["All","Rent","Sale"] as const).map((l) => (
          <button type="button" key={l} onClick={()=>setListing(l)}
            className={`px-4 py-2 text-xs rounded-lg transition ${listing===l?"gradient-luxe text-primary-foreground shadow-gold":"text-muted-foreground"}`}>
            {l === "All" ? "Any" : l}
          </button>
        ))}
      </div>
      <button type="submit" className="gradient-luxe text-primary-foreground rounded-xl px-6 py-3 text-sm font-medium hover:opacity-95 transition shadow-gold">
        Search
      </button>
    </form>
  );
};
export default SearchBar;
