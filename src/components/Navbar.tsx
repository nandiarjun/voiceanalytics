import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import "./Navbar.css";

type NavItem = { key: string; label: string; kind: "route" | "scroll"; to: string };

const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Home", kind: "route", to: "/" },
  { key: "features", label: "Features", kind: "scroll", to: "features" },
  { key: "dashboard", label: "Dashboard", kind: "route", to: "/dashboard" },
  { key: "book-demo", label: "Book Demo", kind: "route", to: "/book-demo" },
  { key: "contact", label: "Contact", kind: "route", to: "/contact" },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef<HTMLElement | null>(null);

  const [showBanner, setShowBanner] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem("va_showBanner");
      return v === null ? true : v === "1";
    } catch {
      return true;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("va_showBanner", showBanner ? "1" : "0");
    } catch {}
  }, [showBanner]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const scrollToId = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      const navbarHeight = navRef.current?.getBoundingClientRect().height ?? 72;
      const bannerHeight = showBanner ? 40 : 0;
      const y = el.getBoundingClientRect().top + window.scrollY - navbarHeight - bannerHeight - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    },
    [showBanner]
  );

  const handleNavClick = (item: NavItem) => {
    if (item.kind === "route") {
      navigate(item.to);
    } else {
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => scrollToId(item.to), 350);
      } else {
        scrollToId(item.to);
      }
    }
    setMobileOpen(false);
  };

  const isActive = (path: string) => (location.pathname === path ? "active" : "");

  return (
    <>
      {showBanner && (
        <div className="navbar-announcement-banner" role="region" aria-label="Announcement banner">
          <span>🚀 Voice AI Reliability — Demo Preview</span>
          <button
            className="navbar-announcement-close"
            onClick={() => setShowBanner(false)}
            aria-label="Close announcement banner"
          >
            ✕
          </button>
        </div>
      )}

      <nav
        ref={navRef}
        className="navbar-wrapper"
        style={{ top: showBanner ? "40px" : "0px" }}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="navbar-content">
          <Link to="/" className="navbar-brand" aria-label="Home" onClick={() => setMobileOpen(false)}>
            <span className="navbar-brand-primary">Voice</span>
            <span className="navbar-brand-secondary">Analytics</span>
          </Link>

          <button
            className={`navbar-menu-toggle ${mobileOpen ? "navbar-menu-toggle--open" : ""}`}
            aria-expanded={mobileOpen}
            aria-controls="navbar-menu"
            onClick={() => setMobileOpen((s) => !s)}
            aria-label="Toggle navigation menu"
          >
            <svg width="20" height="12" viewBox="0 0 20 12" fill="none" aria-hidden>
              <rect width="20" height="2" rx="1" />
              <rect y="5" width="20" height="2" rx="1" />
              <rect y="10" width="20" height="2" rx="1" />
            </svg>
          </button>

          <div id="navbar-menu" className={`navbar-menu ${mobileOpen ? "navbar-menu--open" : ""}`} role="menubar">
            {NAV_ITEMS.map(item =>
              item.kind === "route" ? (
                <Link
                  key={item.key}
                  to={item.to}
                  className={`navbar-menu-item navbar-menu-link ${isActive(item.to)}`}
                  onClick={() => handleNavClick(item)}
                  role="menuitem"
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.key}
                  type="button"
                  className="navbar-menu-item navbar-menu-button"
                  onClick={() => handleNavClick(item)}
                  role="menuitem"
                >
                  {item.label}
                </button>
              )
            )}
          </div>

          <div className="navbar-actions-group">
            <Link to="/book-demo" className="navbar-cta-button" onClick={() => setMobileOpen(false)}>
              Book a Demo →
            </Link>
          </div>
        </div>

        {mobileOpen && <div className="navbar-menu-overlay" onClick={() => setMobileOpen(false)} aria-hidden />}
      </nav>
    </>
  );
}