const Footer = () => (
  <footer className="border-t border-border mt-24 bg-secondary/30">
    <div className="container py-12 grid md:grid-cols-4 gap-8 text-sm">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="h-7 w-7 rounded-lg gradient-luxe flex items-center justify-center font-display text-primary-foreground">P</span>
          <span className="font-display text-xl">Platinum<span className="text-gold"> Homes</span></span>
        </div>
        <p className="text-muted-foreground">A modern address for the homes you'll love.</p>
      </div>
      <div>
        <h4 className="font-medium mb-3">Discover</h4>
        <ul className="space-y-2 text-muted-foreground">
          <li>Homes</li><li>Flats</li><li>Farmhouses</li><li>Plots</li>
        </ul>
      </div>
      <div>
        <h4 className="font-medium mb-3">Company</h4>
        <ul className="space-y-2 text-muted-foreground">
          <li>About</li><li>Journal</li><li>Careers</li>
        </ul>
      </div>
      <div>
        <h4 className="font-medium mb-3">Contact</h4>
        <ul className="space-y-2 text-muted-foreground">
          <li>hello@platinumhomes.estate</li><li>+1 (555) 020-4408</li>
        </ul>
      </div>
    </div>
    <div className="container border-t border-border py-6 text-xs text-muted-foreground flex justify-between">
      <span>© {new Date().getFullYear()} Platinum Homes</span>
      <span>Crafted with care.</span>
    </div>
  </footer>
);
export default Footer;
