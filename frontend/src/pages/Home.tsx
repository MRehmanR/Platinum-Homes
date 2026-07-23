import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SearchBar from "@/components/SearchBar";
import PropertyCard, { PropertyCardSkeleton } from "@/components/PropertyCard";
import { useProperties } from "@/context/PropertiesContext";
import { propertyTypes } from "@/data/properties";
import hero from "@/assets/hero-villa.jpg";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Award } from "lucide-react";

const Home = () => {
  const { properties, isLoading } = useProperties();
  const featured = properties.filter((p) => p.featured).slice(0, 6);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative">
          <div className="relative h-[88vh] min-h-[640px] overflow-hidden">
            <img src={hero} alt="Platinum Homes hero villa" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1280} />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/50 to-background" />
            <div className="absolute inset-0 gradient-glow opacity-60"/>
            <div className="container relative h-full flex flex-col justify-end pb-16 lg:pb-24">
              <div className="max-w-3xl animate-fade-up">
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary mb-5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 backdrop-blur">
                  <Sparkles className="h-3 w-3"/> Platinum Homes — Est. 2026
                </span>
                <h1 className="font-display text-5xl md:text-7xl lg:text-8xl text-platinum leading-[0.95] text-balance mb-6">
                  Addresses<br/>worth their <em className="text-gold not-italic">weight in gold.</em>
                </h1>
                <p className="text-platinum/85 text-lg max-w-xl mb-10 text-balance">
                  Hand-picked homes, farmhouses, flats and commercial spaces. Verified, beautifully shot, and ready when you are.
                </p>
              </div>
              <div className="max-w-4xl animate-fade-up" style={{ animationDelay: "0.2s" }}>
                <SearchBar />
              </div>
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="container py-12">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: ShieldCheck, t: "Verified listings", d: "Every home walked & vetted." },
              { icon: Award,       t: "Award-winning", d: "Top brokerage 3 years running." },
              { icon: Sparkles,    t: "Concierge tours", d: "Private viewings on request." },
            ].map((x, i) => (
              <div key={i} className="glass rounded-2xl p-5 flex items-center gap-4">
                <span className="h-10 w-10 rounded-xl gradient-luxe flex items-center justify-center shadow-gold flex-shrink-0">
                  <x.icon className="h-5 w-5 text-primary-foreground"/>
                </span>
                <div>
                  <div className="font-medium">{x.t}</div>
                  <div className="text-xs text-muted-foreground">{x.d}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="container py-12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">Browse</p>
              <h2 className="font-display text-4xl md:text-5xl">By the kind of place.</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {propertyTypes.map((t, i) => (
              <Link key={t} to={`/category/${t}`}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-secondary shadow-card hover:shadow-soft transition">
                {isLoading || properties.length === 0 ? (
                  <div className="absolute inset-0 animate-pulse bg-secondary">
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-background/30 to-transparent"/>
                  </div>
                ) : (
                  <img src={properties[i % properties.length].image} alt={t}
                    loading="lazy" width={1280} height={896}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"/>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent"/>
                <div className="absolute bottom-4 left-4 right-4 text-platinum">
                  <div className="font-display text-xl">{t}s</div>
                  <div className="text-xs opacity-80 flex items-center gap-1 mt-1">View collection <ArrowRight className="h-3 w-3"/></div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured */}
        <section className="container py-12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">Featured</p>
              <h2 className="font-display text-4xl md:text-5xl">Hand-picked listings.</h2>
            </div>
            <Link to="/browse" className="text-sm text-primary hover:underline hidden md:flex items-center gap-1">View all <ArrowRight className="h-4 w-4"/></Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : featured.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </section>

        {/* Editorial banner */}
        <section className="container py-24">
          <div className="rounded-3xl gradient-luxe p-12 md:p-20 text-primary-foreground relative overflow-hidden shadow-gold">
            <div className="max-w-2xl relative z-10">
              <p className="text-xs uppercase tracking-[0.25em] mb-4 opacity-90">Our promise</p>
              <h3 className="font-display text-4xl md:text-5xl mb-6 text-balance">Every listing visited. Every story verified.</h3>
              <p className="opacity-90 mb-8">We walk every property before it ever reaches the page. No filters, no surprises — just honest light, accurate floor plans, and people who care.</p>
              <Link to="/browse" className="inline-block bg-background text-foreground px-7 py-3.5 rounded-full text-sm font-medium hover:opacity-90 transition">
                Begin browsing
              </Link>
            </div>
            <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-background/20 blur-3xl"/>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
export default Home;
