import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard, { PropertyCardSkeleton } from "@/components/PropertyCard";
import { useFavorites } from "@/context/FavoritesContext";
import { useProperties } from "@/context/PropertiesContext";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

const Favorites = () => {
  const { favorites } = useFavorites();
  const { properties, isLoading } = useProperties();
  const list = properties.filter((p) => favorites.includes(p.id));
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-12">
        <p className="text-xs uppercase tracking-[0.25em] text-primary mb-2">Saved</p>
        <h1 className="font-display text-5xl md:text-6xl mb-10">Your collection.</h1>
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-24 bg-card rounded-2xl border border-border">
            <Heart className="h-10 w-10 text-muted-foreground mx-auto mb-4"/>
            <p className="text-muted-foreground mb-4">Nothing saved yet.</p>
            <Link to="/browse" className="text-primary hover:underline">Start browsing →</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((p)=> <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};
export default Favorites;
