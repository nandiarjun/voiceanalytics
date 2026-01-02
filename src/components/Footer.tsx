import { Link } from "react-router-dom";
import { useState } from "react";
import "./Footer.css";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const currentYear = new Date().getFullYear();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      return;
    }

    setStatus("loading");
    try {
      await new Promise((r) => setTimeout(r, 1000));
      setStatus("done");
      setEmail("");
      setTimeout(() => setStatus("idle"), 3500);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <footer className="footer-wrapper" id="contact" aria-labelledby="footer-heading">
      <div className="footer-root">
        <div className="footer-sections">
          {/* BRAND & MISSION */}
          <div className="footer-section-brand">
            <h2 id="footer-heading" className="footer-brand-title">🎤 VoiceAnalytics</h2>
            <p className="footer-brand-description">
              We help teams detect, diagnose, and fix voice AI failures in production with actionable analytics,
              root-cause insights, and integrated alerting. Trusted by engineering and product teams to improve
              reliability and customer experience.
            </p>

            <address className="footer-company-info">
              <strong>VoiceAnalytics Inc.</strong><br />
              120 Innovation Drive, Suite 400<br />
              San Francisco, CA 94107<br />
              <a href="mailto:hello@voiceanalytics.com">hello@voiceanalytics.com</a>
            </address>

            <div className="footer-social-group" aria-label="Social links">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">Twitter</a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">LinkedIn</a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub">GitHub</a>
            </div>
          </div>

          {/* PRODUCT LINKS */}
          <div className="footer-section-links" role="navigation" aria-label="Footer navigation">
            <div>
              <h4>Product</h4>
              <Link to="/dashboard">Dashboard</Link>
              <a href="#features">Features</a>
              <Link to="/pricing">Pricing</Link>
              <Link to="/integrations">Integrations</Link>
            </div>

            <div>
              <h4>Company</h4>
              <Link to="/about">About</Link>
              <Link to="/careers">Careers</Link>
              <Link to="/press">Press</Link>
            </div>

            <div>
              <h4>Resources</h4>
              <Link to="/docs">Docs</Link>
              <Link to="/support">Support</Link>
              <Link to="/blog">Blog</Link>
              <Link to="/faq">FAQ</Link>
            </div>
          </div>

          {/* NEWSLETTER & SUPPORT */}
          <div className="footer-section-newsletter" aria-labelledby="newsletter-heading">
            <h4 id="newsletter-heading">Stay Updated</h4>
            <p>Weekly insights, product updates, and reliability best practices.</p>

            <form onSubmit={handleSubmit} className="footer-newsletter-form" aria-label="Subscribe to newsletter">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={status === "error"}
                required
              />
              <button type="submit" disabled={status === "loading"}>
                {status === "loading" ? "Subscribing…" : status === "done" ? "Subscribed ✓" : "Subscribe"}
              </button>
            </form>

            {status === "error" && <p className="footer-form-error">Please enter a valid email address.</p>}

            <div className="footer-support-info">
              <h4>Need help?</h4>
              <p>Email <a href="mailto:demos@voiceanalytics.com">demos@voiceanalytics.com</a> or visit <Link to="/support">Support Center</Link>.</p>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW */}
        <div className="footer-divider">
          <div className="footer-legal-group">
            <span>© {currentYear} VoiceAnalytics Inc.</span>
            <span>·</span>
            <Link to="/terms">Terms</Link>
            <span>·</span>
            <Link to="/privacy">Privacy</Link>
          </div>

          <div className="footer-developer-group">
            <span>Developed by Arjun Nandi</span>
            <a href="mailto:nandiarjun97@gmai.com" className="footer-developer-link">nandiarjun97@gmai.com</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
