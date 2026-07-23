import { Link } from "react-router-dom";
import { Heart, MapPin, BedDouble, Bath, Maximize2 } from "lucide-react";
import { Property } from "@/data/properties";
import { useFavorites } from "@/context/FavoritesContext";

const formatPrice = (p: Property) =>
  p.listing === "Rent"
    ? `$${p.price.toLocaleString()}/mo`
    : `$${p.price.toLocaleString()}`;

const PropertyCard = ({ property }: { property: Property }) => {
  const { isFav, toggle } = useFavorites();
  const fav = isFav(property.id);
  return (
    <Link to={`/property/${property.id}`} className="group block cursor-pointer">
      <article className="relative bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-soft transition-all duration-500 hover:-translate-y-2 hover:rotate-[0.35deg] animate-[cardRise_0.55s_ease-out_both]">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img src={property.image} alt={property.title}
            loading="lazy" width={1280} height={896}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"/>
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs bg-background/90 backdrop-blur font-medium">
              For {property.listing}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs bg-primary/90 text-primary-foreground backdrop-blur font-medium">
              {property.type}
            </span>
          </div>
          <button
            onClick={(e) => { e.preventDefault(); toggle(property.id); }}
            className="absolute top-3 right-3 p-2 rounded-full bg-background/90 backdrop-blur hover:bg-background hover:scale-110 active:scale-95 transition cursor-pointer"
            aria-label="Save"
          >
            <Heart className={`h-4 w-4 ${fav ? "fill-primary text-primary" : "text-foreground"}`} />
          </button>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-1">
            <h3 className="font-display text-xl leading-tight">{property.title}</h3>
            <div className="font-display text-xl text-primary whitespace-nowrap">{formatPrice(property)}</div>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
            <MapPin className="h-3.5 w-3.5" />{property.location}, {property.city}
          </div>
          <div className="flex items-center gap-4 text-sm text-foreground/75 pt-3 border-t border-border">
            {property.bedrooms > 0 && <span className="flex items-center gap-1"><BedDouble className="h-4 w-4"/>{property.bedrooms}</span>}
            {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="h-4 w-4"/>{property.bathrooms}</span>}
            <span className="flex items-center gap-1 ml-auto"><Maximize2 className="h-4 w-4"/>{property.area.toLocaleString()} ft²</span>
          </div>
          <div className="mt-4 overflow-hidden">
            <span className="inline-flex translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 text-xs text-primary font-medium">
              View animated details →
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export const PropertyCardSkeleton = () => (
  <article className="bg-card rounded-2xl overflow-hidden shadow-card animate-pulse">
    <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-background/30 to-transparent"/>
      <div className="absolute top-3 left-3 flex gap-2">
        <span className="h-7 w-16 rounded-full bg-background/70"/>
        <span className="h-7 w-20 rounded-full bg-primary/20"/>
      </div>
      <span className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/70"/>
    </div>
    <div className="p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="h-6 w-40 rounded bg-secondary"/>
        <div className="h-6 w-24 rounded bg-primary/20"/>
      </div>
      <div className="h-4 w-56 rounded bg-secondary mb-5"/>
      <div className="flex items-center gap-4 pt-3 border-t border-border">
        <div className="h-4 w-12 rounded bg-secondary"/>
        <div className="h-4 w-12 rounded bg-secondary"/>
        <div className="h-4 w-24 rounded bg-secondary ml-auto"/>
      </div>
    </div>
  </article>
);

export default PropertyCard;
