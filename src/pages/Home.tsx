import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import "./Home.css";

export default function Home() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [counters, setCounters] = useState({ uptime: 0, alerts: 0, calls: 0 });

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!statsRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const duration = 2000;
          const steps = 60;
          const interval = duration / steps;

          let step = 0;
          const animate = setInterval(() => {
            step++;
            const progress = step / steps;
            
            setCounters({
              uptime: Math.floor(99.9 * progress),
              alerts: Math.floor(50 * progress),
              calls: Math.floor(1000 * progress)
            });

            if (step >= steps) {
              clearInterval(animate);
              setCounters({ uptime: 99.9, alerts: 50, calls: 1000 });
            }
          }, interval);

          return () => clearInterval(animate);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const features = [
    {
      title: "Comprehensive Evals",
      desc: "Generate test scenarios from real data and evaluate production traffic.",
      icon: "📊",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      title: "Real-Time Observability",
      desc: "Monitor every call across STT, LLM, and TTS with sub-second alerts.",
      icon: "⚡",
      gradient: "from-cyan-500 to-blue-500"
    },
    {
      title: "Root Cause Analysis",
      desc: "Trace failures across the entire voice pipeline with AI-powered insights.",
      icon: "🔍",
      gradient: "from-green-500 to-emerald-500"
    },
  ];

  const problems = [
    {
      title: "Demos don't reflect reality",
      desc: "Test environments differ significantly from real-world usage patterns.",
      icon: "🚫"
    },
    {
      title: "Failures can't be reproduced",
      desc: "Intermittent issues vanish when trying to debug them.",
      icon: "🔍"
    },
    {
      title: "Metrics lack explanation",
      desc: "Numbers show something's wrong but not why or how to fix it.",
      icon: "📊"
    },
    {
      title: "Fixes are guesses",
      desc: "Engineers waste time trying solutions without proper diagnostics.",
      icon: "🎯"
    }
  ];

  const faqItems = [
    {
      question: "How is this different from dashboards?",
      answer: "We explain why failures happen, not just what happened.",
    },
    {
      question: "Can I integrate with existing voice platforms?",
      answer: "Yes. We support Twilio, Vonage, and other major platforms.",
    },
    {
      question: "Is there a free trial available?",
      answer: "Yes, a 14-day free trial with full access.",
    },
    {
      question: "How long does setup take?",
      answer: "Most teams are live within 30 minutes.",
    },
    {
      question: "What data sources do you support?",
      answer: "We integrate with all major LLM providers, STT/TTS services, and telephony platforms.",
    },
    {
      question: "Can I set custom alerts?",
      answer: "Yes, create alerts based on any metric or combination of metrics.",
    },
  ];

  const handleBookDemo = () => {
    alert("Redirecting to demo booking...");
  };

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div 
          className="hero-background-effect"
          style={{
            transform: `translateY(${scrollY * 0.5}px)`,
            opacity: 1 - (scrollY * 0.002)
          }}
        />
        
        <div className="hero-main-content">
          <span className="hero-badge-tag hero-badge-tag--pulse">
            🚀 Production-Ready Voice AI
          </span>
          
          <h1 className="hero-main-title">
            Your voice agents work in demos.<br />
            <span className="hero-gradient-text">They break in production.</span>
          </h1>
          
          <p className="hero-subtitle-text">
            VoiceAnalytics explains <strong>why</strong> voice agents fail in production—and shows you <strong>how</strong> to fix them.
          </p>

          <div className="hero-button-group">
            <Link to="/dashboard" className="hero-button-primary">
              <span>View Dashboard →</span>
            </Link>
            <button
              className="hero-button-secondary"
              onClick={() =>
                document.getElementById("features")?.scrollIntoView({ 
                  behavior: "smooth",
                  block: "start"
                })
              }
            >
              <span>Learn More ↓</span>
            </button>
          </div>

          <div ref={statsRef} className="hero-stats-container">
            <div className="hero-stat-item">
              <strong className="hero-stat-value">{counters.uptime}%</strong>
              <span className="hero-stat-label">Uptime</span>
            </div>
            <div className="hero-stat-item">
              <strong className="hero-stat-value">{counters.alerts}ms</strong>
              <span className="hero-stat-label">Alert Latency</span>
            </div>
            <div className="hero-stat-item">
              <strong className="hero-stat-value">{counters.calls.toLocaleString()}+</strong>
              <span className="hero-stat-label">Calls Analyzed</span>
            </div>
          </div>
        </div>

        <div className="hero-scroll-indicator">
          <div className="hero-scroll-mouse">
            <div className="hero-scroll-wheel"></div>
          </div>
        </div>
      </section>

      {/* PROBLEM SECTION */}
      <section id="problem" className="problems-section">
        <div className="section-header-wrapper">
          <span className="section-badge-label">The Problem</span>
          <h2 className="section-main-heading">You're flying blind in production</h2>
          <p className="section-descriptive-text">Common challenges teams face when scaling voice AI</p>
        </div>
        
        <div className="problems-grid-container">
          {problems.map((problem, i) => (
            <div 
              key={i} 
              className="problem-card-item"
              data-aos="fade-up"
              data-aos-delay={i * 100}
            >
              <div className="problem-icon-wrapper">{problem.icon}</div>
              <h3 className="problem-card-title">{problem.title}</h3>
              <p className="problem-card-description">{problem.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="features-section">
        <div className="section-header-wrapper">
          <span className="section-badge-label">Solutions</span>
          <h2 className="section-main-heading">Built for voice AI at scale</h2>
          <p className="section-descriptive-text">Everything you need to monitor, debug, and improve voice agents</p>
        </div>
        
        <div className="features-grid-container">
          {features.map((f, i) => (
            <div
              key={f.title}
              className={`feature-card-item ${hoveredCard === i ? "feature-card-item--hovered" : ""}`}
              onMouseEnter={() => setHoveredCard(i)}
              onMouseLeave={() => setHoveredCard(null)}
              data-aos="fade-up"
              data-aos-delay={i * 100}
            >
              <div className={`feature-icon-badge feature-icon-badge--${i}`}>
                <span className="feature-icon">{f.icon}</span>
              </div>
              <h3 className="feature-card-title">{f.title}</h3>
              <p className="feature-card-description">{f.desc}</p>
              <div className="feature-hover-reveal">
                <span className="feature-cta-link">Learn more →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="faq-section">
        <div className="section-header-wrapper">
          <span className="section-badge-label">FAQ</span>
          <h2 className="section-main-heading">Frequently asked questions</h2>
          <p className="section-descriptive-text">Everything you need to know about VoiceAnalytics</p>
        </div>
        
        <div className="faq-items-wrapper">
          {faqItems.map((f, i) => (
            <div 
              key={i} 
              className={`faq-accordion-item ${activeFaq === i ? "faq-accordion-item--expanded" : ""}`}
              onClick={() => setActiveFaq(activeFaq === i ? null : i)}
            >
              <div className="faq-question-header">
                <strong className="faq-question-text">{f.question}</strong>
                <span className="faq-toggle-icon">{activeFaq === i ? "−" : "+"}</span>
              </div>
              <div className="faq-answer-content">
                <p className="faq-answer-text">{f.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section id="contact" className="cta-section">
        <div className="cta-background-effect" />
        
        <div className="cta-main-wrapper">
          <h2 className="cta-section-heading">Ready to understand production failures?</h2>
          <p className="cta-section-description">Book a demo and see what's really happening in your voice pipelines.</p>
          
          <div className="cta-button-group">
            <button 
              className="cta-button-primary"
              onClick={handleBookDemo}
            >
              <span>Book Demo</span>
            </button>
            <Link to="/dashboard" className="cta-button-secondary">
              <span>Try Dashboard Free</span>
            </Link>
          </div>
          
          <div className="cta-footer-info">
            <span>🔒 No credit card required</span>
            <span>•</span>
            <span>14-day free trial</span>
            <span>•</span>
            <span>Setup in 30 minutes</span>
          </div>
        </div>
      </section>
    </div>
  );
}