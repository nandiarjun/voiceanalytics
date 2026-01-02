import { useState, useEffect, useRef } from "react";
import "./Features.css";

interface FeatureCard {
  id: number;
  icon: string;
  title: string;
  description: string;
  gradient: string;
  metrics?: string[];
  delay?: number;
}

export default function Features() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [, setActiveMetric] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const features: FeatureCard[] = [
    {
      id: 1,
      icon: "🧪",
      title: "Smart Evaluations",
      description: "Automatically test voice agents across multiple scenarios before and after deployment with AI-powered test generation.",
      gradient: "from-purple-500 to-pink-500",
      metrics: ["Auto-test generation", "Multi-scenario coverage", "Regression detection", "Performance benchmarking"]
    },
    {
      id: 2,
      icon: "📊",
      title: "Real-Time Analytics",
      description: "Monitor latency, success rate, sentiment, and drop-offs across live calls with sub-second precision.",
      gradient: "from-cyan-500 to-blue-500",
      metrics: ["50ms alert latency", "Real-time dashboards", "Custom metrics", "Historical trends"]
    },
    {
      id: 3,
      icon: "🔍",
      title: "Root Cause Detection",
      description: "Instantly identify whether failures come from speech, logic, or response generation with AI-powered diagnostics.",
      gradient: "from-green-500 to-emerald-500",
      metrics: ["STT/TTS analysis", "LLM chain tracing", "Context debugging", "Bottleneck identification"]
    },
    {
      id: 4,
      icon: "🔒",
      title: "Enterprise Ready",
      description: "Designed with security, compliance, and scalability at the core for mission-critical deployments.",
      gradient: "from-orange-500 to-red-500",
      metrics: ["SOC2 compliant", "End-to-end encryption", "Role-based access", "Audit logging"]
    }
  ];

  // Auto-rotate metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveMetric(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  const handleBookDemo = () => {
    // In a real app, this would open a modal or redirect
    alert("Redirecting to demo booking...");
  };

  const handleViewDocs = () => {
    // In a real app, this would open documentation
    alert("Opening documentation...");
  };

  return (
    <section id="features" className="features-section" ref={sectionRef}>
      {/* Animated Background Elements */}
      <div className="features-bg">
        <div className="bg-blur-circle" />
        <div className="bg-gradient-orb" />
      </div>

      <div className={`features-content ${isVisible ? 'visible' : ''}`}>
        {/* Header */}
        <div className={`features-header ${isVisible ? 'slide-up' : ''}`}>
          <span className="features-tag">
            <span className="tag-dot" />
            PRODUCTION FEATURES
          </span>
          
          <h2>
            Everything you need to{" "}
            <span className="gradient-text">
              <span className="text-shine">trust</span>
            </span>{" "}
            your voice AI
          </h2>
          
          <p className="features-subtitle">
            Production-grade analytics, observability, and insights designed for
            real-world voice systems at scale.
          </p>

          {/* Quick Stats */}
          <div className="quick-stats">
            <div className="stat-badge">
              <div className="stat-icon">⚡</div>
              <div>
                <span className="stat-value">50ms</span>
                <span className="stat-label">Alert Latency</span>
              </div>
            </div>
            <div className="stat-badge">
              <div className="stat-icon">📈</div>
              <div>
                <span className="stat-value">99.9%</span>
                <span className="stat-label">Accuracy</span>
              </div>
            </div>
            <div className="stat-badge">
              <div className="stat-icon">🔒</div>
              <div>
                <span className="stat-value">100%</span>
                <span className="stat-label">Secure</span>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="features-grid">
          {features.map((feature, index) => (
            <div
              key={feature.id}
              className={`feature-card ${hoveredCard === feature.id ? 'hover' : ''} ${isVisible ? 'slide-up' : ''}`}
              style={{ animationDelay: `${index * 100}ms` }}
              onMouseEnter={() => setHoveredCard(feature.id)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              {/* Card Background Glow */}
              <div 
                className="card-glow"
                style={{
                  background: `linear-gradient(135deg, var(--gradient-${index}-start), var(--gradient-${index}-end))`
                }}
              />

              {/* Card Content */}
              <div className="card-content">
                <div className="icon-wrapper">
                  <span className="icon">{feature.icon}</span>
                  <div className="icon-halo" />
                </div>

                <h3>{feature.title}</h3>
                
                <p>{feature.description}</p>

                {/* Feature Metrics */}
                <div className="feature-metrics">
                  {feature.metrics && (
                    <div className="metric-tags">
                      {feature.metrics.slice(0, 2).map((metric, i) => (
                        <span key={i} className="metric-tag">
                          {metric}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hover Indicator */}
                <div className="hover-indicator" />

                {/* Learn More Link */}
                <div className="learn-more">
                  <span>Learn more</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>

              {/* Decorative Element */}
              <div className="card-decoration">
                <div className="decoration-dot" />
                <div className="decoration-line" />
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Demo Preview */}
        <div className={`demo-preview ${isVisible ? 'slide-up' : ''}`}>
          <div className="demo-header">
            <div className="demo-tabs">
              <button className="demo-tab active">Live Dashboard</button>
              <button className="demo-tab">Alert Center</button>
              <button className="demo-tab">Call Explorer</button>
            </div>
            <div className="demo-stats">
              <div className="demo-stat">
                <span className="demo-stat-value">1,247</span>
                <span className="demo-stat-label">Active Calls</span>
              </div>
              <div className="demo-stat">
                <span className="demo-stat-value">99.4%</span>
                <span className="demo-stat-label">Success Rate</span>
              </div>
            </div>
          </div>
          
          <div className="demo-content">
            <div className="demo-metric">
              <span className="metric-name">Response Time</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{ width: "85%" }} />
              </div>
              <span className="metric-value">850ms avg</span>
            </div>
            
            <div className="demo-metric">
              <span className="metric-name">Sentiment Score</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{ width: "92%" }} />
              </div>
              <span className="metric-value">+0.82</span>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className={`features-cta ${isVisible ? 'slide-up' : ''}`}>
          <p className="cta-text">
            Ready to see how it works? 
            <span className="cta-highlight"> Book a personalized demo</span> to explore all features.
          </p>
          <div className="cta-buttons">
            <button className="btn btn-primary" onClick={handleBookDemo}>
              <span>Schedule Demo</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M4.16666 10H15.8333M15.8333 10L10 4.16666M15.8333 10L10 15.8333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="btn btn-secondary" onClick={handleViewDocs}>
              View Documentation
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}