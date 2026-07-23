import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, Sparkles, Home } from "lucide-react";
import hero from "@/assets/hero-villa.jpg";

const VIDEO_SRC = "https://cdn.coverr.co/videos/coverr-aerial-view-of-a-mansion-2633/1080p.mp4";
const VIDEO_FALLBACK = "https://videos.pexels.com/video-files/3773486/3773486-uhd_2560_1440_24fps.mp4";

const Auth = () => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const { user, login, signup } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);

  if (user) return <Navigate to={user.isAdmin ? "/admin" : "/"} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const nextUser = mode === "login" ? await login(email, pw) : await signup(name, email, pw);
      toast.success(mode === "login" ? "Welcome back to Platinum Homes" : "Account created");
      nav(nextUser.isAdmin ? "/admin" : "/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Authentication failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 relative overflow-hidden">
        {/* Background video with image fallback */}
        <video
          autoPlay muted loop playsInline poster={hero}
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        >
          <source src={VIDEO_SRC} type="video/mp4" />
          <source src={VIDEO_FALLBACK} type="video/mp4" />
        </video>
        {/* dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-ink/85 via-ink/70 to-ink/90" />
        <div className="absolute inset-0 gradient-glow opacity-70" />

        {/* Floating accents */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl animate-float" />
        <div className="pointer-events-none absolute bottom-10 right-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl animate-float" style={{ animationDelay: "2s" }} />

        <div className="relative container py-16 grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          {/* Left: marketing */}
          <div className="text-platinum animate-fade-up hidden lg:block">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-primary mb-5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30">
              <Sparkles className="h-3 w-3"/> Members only
            </span>
            <h1 className="font-display text-5xl xl:text-6xl text-platinum leading-[1.05] mb-6 text-balance">
              Welcome to <span className="text-gold">Platinum Homes</span>.
            </h1>
            <p className="text-platinum/80 text-lg max-w-md mb-10">
              Save listings, schedule private tours, and unlock the addresses no one else sees.
            </p>
            <div className="grid sm:grid-cols-3 gap-4 max-w-lg">
              {[
                { icon: ShieldCheck, label: "Verified listings" },
                { icon: Home,        label: "1,200+ homes" },
                { icon: Sparkles,    label: "Concierge tours" },
              ].map((f, i) => (
                <div key={i} className="glass rounded-xl p-4 animate-fade-up" style={{ animationDelay: `${0.2 + i*0.1}s` }}>
                  <f.icon className="h-5 w-5 text-primary mb-2"/>
                  <div className="text-xs text-platinum/85">{f.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form card */}
          <div className="w-full max-w-md mx-auto animate-scale-in">
            <div className="glass rounded-3xl p-8 sm:p-10 shadow-soft relative">
              {/* mode pill */}
              <div className="grid grid-cols-2 mb-7 bg-secondary/60 rounded-full p-1 text-sm">
                {(["login","signup"] as const).map((m) => (
                  <button key={m} onClick={()=>setMode(m)}
                    className={`py-2 rounded-full transition-all ${mode===m ? "gradient-luxe text-primary-foreground shadow-gold" : "text-muted-foreground"}`}>
                    {m === "login" ? "Sign in" : "Create account"}
                  </button>
                ))}
              </div>

              <h2 className="font-display text-3xl mb-1">
                {mode==="login"?"Welcome back.":"Join Platinum."}
              </h2>
              <p className="text-sm text-muted-foreground mb-7">
                {mode==="login"?"Sign in to continue your search.":"Create an account to save your favorites."}
              </p>

              <form onSubmit={submit} className="space-y-4">
                {mode==="signup" && (
                  <Field icon={User} label="Full name" value={name} onChange={setName} required maxLength={60} placeholder="Ada Lovelace"/>
                )}
                <Field icon={Mail} label="Email" type="email" value={email} onChange={setEmail} required maxLength={120} placeholder="you@platinum.com"/>
                <Field
                  icon={Lock}
                  label="Password"
                  type={showPw ? "text" : "password"}
                  value={pw}
                  onChange={setPw}
                  required minLength={4} maxLength={120}
                  placeholder="••••••••"
                  trailing={
                    <button type="button" onClick={()=>setShowPw(!showPw)} className="text-muted-foreground hover:text-foreground" aria-label="Toggle password">
                      {showPw ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                    </button>
                  }
                />

                <button className="w-full gradient-luxe text-primary-foreground py-3.5 rounded-xl text-sm font-medium hover:opacity-95 transition shadow-gold flex items-center justify-center gap-2 group">
                  {mode==="login"?"Sign in":"Create account"}
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition"/>
                </button>
              </form>

              <p className="mt-6 text-xs text-center text-muted-foreground">
                Tip: use an email containing <span className="text-primary font-medium">admin</span> to unlock the admin dashboard.
              </p>

              <Link to="/" className="mt-3 block text-center text-xs text-muted-foreground hover:text-primary">← Back to home</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Field = ({ label, value, onChange, type="text", icon: Icon, trailing, ...rest }: any) => (
  <label className="block">
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
    <div className="mt-1.5 relative">
      <Icon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
      <input type={type} value={value} onChange={(e)=>onChange(e.target.value)} {...rest}
        className="w-full bg-background/80 border border-border rounded-xl pl-10 pr-10 py-3 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"/>
      {trailing && <span className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</span>}
    </div>
  </label>
);

export default Auth;
