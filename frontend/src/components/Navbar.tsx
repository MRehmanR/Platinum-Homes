import { Link, NavLink, useNavigate } from "react-router-dom";
import { Heart, Menu, User2, Palette, Check, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useTheme, Theme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const links = [
  { to: "/browse", label: "Browse" },
  { to: "/category/Home", label: "Homes" },
  { to: "/category/Flat", label: "Flats" },
  { to: "/category/Farmhouse", label: "Farmhouses" },
  { to: "/category/Plot", label: "Plots" },
  { to: "/category/Commercial", label: "Commercial" },
];

const themes: { id: Theme; label: string; swatch: string }[] = [
  { id: "midnight", label: "Midnight", swatch: "linear-gradient(135deg,#0c1322,#d6b372)" },
  { id: "platinum", label: "Platinum", swatch: "linear-gradient(135deg,#f4ecdb,#bd8d3a)" },
  { id: "sepia",    label: "Sepia",    swatch: "linear-gradient(135deg,#f5ebd6,#b3491f)" },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { favorites } = useFavorites();
  const { theme, setTheme } = useTheme();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const isAdmin = Boolean(user?.isAdmin);
  const closeMenu = () => setOpen(false);
  const signOut = () => {
    logout();
    closeMenu();
    nav("/");
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border">
      <div className="container flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-lg gradient-luxe shadow-gold flex items-center justify-center">
            <span className="font-display text-primary-foreground text-lg leading-none">P</span>
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">Platinum<span className="text-gold"> Homes</span></span>
        </Link>

        {!isAdmin && (
          <nav className="hidden lg:flex items-center gap-7 text-sm">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to}
                className={({isActive}) => `transition-colors hover:text-primary ${isActive ? "text-primary" : "text-foreground/75"}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-full hover:bg-secondary transition" aria-label="Theme">
                <Palette className="h-5 w-5"/>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {themes.map((t) => (
                <DropdownMenuItem key={t.id} onClick={()=>setTheme(t.id)} className="flex items-center gap-2 cursor-pointer">
                  <span className="h-4 w-4 rounded-full border border-border" style={{ background: t.swatch }}/>
                  <span className="flex-1">{t.label}</span>
                  {theme === t.id && <Check className="h-3.5 w-3.5 text-primary"/>}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {!isAdmin && (
            <Link to="/favorites" className="relative p-2 rounded-full hover:bg-secondary transition" aria-label="Favorites">
              <Heart className="h-5 w-5" />
              {favorites.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[10px] rounded-full h-4 min-w-4 px-1 flex items-center justify-center">{favorites.length}</span>
              )}
            </Link>
          )}
          {user ? (
            <div className="hidden sm:flex items-center gap-2 ml-1">
              {isAdmin && (
                <Button size="sm" className="gap-2 gradient-luxe text-primary-foreground border-0 hover:opacity-90" onClick={() => nav("/admin")}>
                  <LayoutDashboard className="h-4 w-4"/> Dashboard
                </Button>
              )}
              <span className="text-sm text-muted-foreground hidden md:inline">Hi, {user.name}</span>
              <Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button>
            </div>
          ) : (
            <Link to="/auth" className="hidden sm:block ml-1">
              <Button size="sm" className="gap-2 gradient-luxe text-primary-foreground border-0 hover:opacity-90"><User2 className="h-4 w-4"/>Sign in</Button>
            </Link>
          )}
          <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu"><Menu className="h-5 w-5"/></button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <div className="container py-4 flex flex-col gap-3 text-sm">
            {isAdmin ? (
              <Link to="/admin" onClick={closeMenu} className="py-1 text-primary flex items-center gap-2">
                <LayoutDashboard className="h-4 w-4"/> Dashboard
              </Link>
            ) : (
              <>
                {links.map((l) => (
                  <Link key={l.to} to={l.to} onClick={closeMenu} className="py-1">{l.label}</Link>
                ))}
                <Link to="/favorites" onClick={closeMenu} className="py-1">Saved homes</Link>
              </>
            )}
            {user ? (
              <button onClick={signOut} className="py-1 text-left text-muted-foreground flex items-center gap-2">
                <LogOut className="h-4 w-4"/> Sign out
              </button>
            ) : (
              <Link to="/auth" onClick={closeMenu} className="py-1 text-primary">Sign in</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
export default Navbar;
