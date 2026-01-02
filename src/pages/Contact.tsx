import { useState } from "react";
import { Send, CheckCircle, Phone, Mail, MapPin, MessageSquare, Users, Zap } from "lucide-react";
import "./Contact.css";

type FormData = {
  name: string;
  email: string;
  company: string;
  role: string;
  phone: string;
  inquiryType: string;
  message: string;
  subscribe: boolean;
};

type FormErrors = {
  [K in keyof FormData]?: string;
};

const inquiryTypes = [
  { value: "demo", label: "Book a Demo", description: "Personalized walkthrough", icon: <Users size={20} /> },
  { value: "sales", label: "Sales Inquiry", description: "Pricing & plans", icon: <Zap size={20} /> },
  { value: "support", label: "Technical Support", description: "Account or bug help", icon: <MessageSquare size={20} /> },
  { value: "partnership", label: "Partnership", description: "Channel & integrations", icon: <Users size={20} /> },
  { value: "other", label: "Other", description: "General questions", icon: <MessageSquare size={20} /> },
];

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    company: "",
    role: "",
    phone: "",
    inquiryType: "demo",
    message: "",
    subscribe: true,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    else if (formData.name.length < 2) newErrors.name = "Name must be at least 2 characters";

    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Enter a valid email";

    if (!formData.message.trim()) newErrors.message = "Message is required";
    else if (formData.message.length < 10) newErrors.message = "Message must be at least 10 characters";

    if (formData.phone && !/^[\d\s\-\+\(\)]{7,20}$/.test(formData.phone)) newErrors.phone = "Enter a valid phone number";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      console.log("Contact submitted", formData);
      setSubmitted(true);
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          company: "",
          role: "",
          phone: "",
          inquiryType: "demo",
          message: "",
          subscribe: true,
        });
        setSubmitted(false);
      }, 4000);
    } catch {
      alert("Failed to send message. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    if (errors[name as keyof FormData]) setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const setInquiry = (value: string) => setFormData(prev => ({ ...prev, inquiryType: value }));

  if (submitted) {
    return (
      <div className="contact-container">
        <div className="contact-header success-header">
          <div className="success-animation">
            <div className="success-ring"></div>
            <CheckCircle className="success-icon" />
          </div>

          <h1>Message Sent Successfully!</h1>
          <p className="contact-subtitle">
            Thank you for reaching out. We'll get back to you within <strong>24 hours</strong>.
          </p>

          <div className="confirmation-card">
            <h3>Your Request Summary</h3>
            <div className="confirmation-grid">
              <div className="confirmation-item">
                <strong>Request Type</strong>
                <div className="inquiry-badge">
                  {inquiryTypes.find(t => t.value === formData.inquiryType)?.icon}
                  <span>{inquiryTypes.find(t => t.value === formData.inquiryType)?.label}</span>
                </div>
              </div>
              <div className="confirmation-item">
                <strong>Name</strong>
                <span>{formData.name || "—"}</span>
              </div>
              <div className="confirmation-item">
                <strong>Email</strong>
                <span className="email-highlight">{formData.email || "—"}</span>
              </div>
              <div className="confirmation-item full-width">
                <strong>Message Preview</strong>
                <p className="message-preview">{formData.message || "—"}</p>
              </div>
            </div>
          </div>

          <div className="next-steps">
            <h3>What Happens Next?</h3>
            <div className="steps-grid">
              <div className="step-card">
                <div className="step-number">1</div>
                <h4>Confirmation Email</h4>
                <p>You'll receive an automated confirmation within minutes.</p>
              </div>
              <div className="step-card">
                <div className="step-number">2</div>
                <h4>Team Review</h4>
                <p>Our specialists will review your inquiry and prepare a response.</p>
              </div>
              <div className="step-card">
                <div className="step-number">3</div>
                <h4>Personalized Reply</h4>
                <p>Expect a detailed response tailored to your specific needs.</p>
              </div>
            </div>
          </div>

          <button className="btn-secondary" onClick={() => setSubmitted(false)}>
            <Send size={16} /> Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-container">
      <div className="contact-header">
        <span className="contact-badge">
          <MessageSquare size={16} /> Let's Connect
        </span>
        <h1>Get in Touch with Our Team</h1>
        <p className="contact-subtitle">
          Have questions about VoiceAnalytics? Request a personalized demo or send us a message.
          We typically respond within <strong>2 hours</strong> during business hours.
        </p>
      </div>

      <div className="contact-grid">
        <aside className="contact-info" aria-label="Contact information">
          <div className="info-card">
            <div className="card-header">
              <h3>Contact Information</h3>
              <p>Prefer direct support? Reach out through any of these channels.</p>
            </div>

            <div className="contact-methods">
              <div className="contact-method">
                <div className="method-icon">
                  <Mail size={20} />
                </div>
                <div>
                  <h4>Email Us</h4>
                  <a href="mailto:contact@voiceanalytics.com">contact@voiceanalytics.com</a>
                  <span className="method-hint">Typical reply under 2 hours</span>
                </div>
              </div>

              <div className="contact-method">
                <div className="method-icon">
                  <Phone size={20} />
                </div>
                <div>
                  <h4>Call Us</h4>
                  <a href="tel:+15551234567">+1 (555) 123-4567</a>
                  <span className="method-hint">Mon–Fri, 9AM–6PM EST</span>
                </div>
              </div>

              <div className="contact-method">
                <div className="method-icon">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4>Visit Us</h4>
                  <p>120 Innovation Drive, San Francisco, CA</p>
                  <span className="method-hint">By appointment only</span>
                </div>
              </div>
            </div>

            <div className="info-stats">
              <div className="stat">
                <div className="stat-value">24/7</div>
                <div className="stat-label">Monitoring</div>
              </div>
              <div className="stat">
                <div className="stat-value">2h</div>
                <div className="stat-label">Avg Response</div>
              </div>
              <div className="stat">
                <div className="stat-value">98%</div>
                <div className="stat-label">Satisfaction</div>
              </div>
            </div>
          </div>

          <div className="faq-preview">
            <h3>Frequently Asked Questions</h3>
            <div className="faq-item">
              <div className="faq-icon">?</div>
              <div>
                <strong>How soon can I get a demo?</strong>
                <p>We usually schedule demos within 48 hours of your request.</p>
              </div>
            </div>
            <div className="faq-item">
              <div className="faq-icon">?</div>
              <div>
                <strong>Do you support enterprise deployments?</strong>
                <p>Yes — enterprise plans include SLAs and dedicated support.</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="contact-form-wrapper" aria-labelledby="contact-form-heading">
          <form onSubmit={handleSubmit} className="contact-form" noValidate>
            <div className="form-header">
              <h3 id="contact-form-heading">
                <Send size={24} /> Send us a Message
              </h3>
              <p>Tell us about your needs — the more detail, the better we'll prepare.</p>
            </div>

            <div className="form-section">
              <label className="section-label">What can we help you with?</label>
              <div className="inquiry-types">
                {inquiryTypes.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    className={`inquiry-type-btn ${formData.inquiryType === t.value ? "active" : ""}`}
                    onClick={() => setInquiry(t.value)}
                    aria-pressed={formData.inquiryType === t.value}
                  >
                    <div className="inquiry-type-icon">{t.icon}</div>
                    <div className="inquiry-type-content">
                      <strong>{t.label}</strong>
                      <span>{t.description}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <label className="section-label">Your Information</label>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">
                    Full Name <span className="required">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    className={errors.name ? "error" : ""}
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">
                    Email Address <span className="required">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    className={errors.email ? "error" : ""}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Company name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="role">Your Role</label>
                  <input
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    placeholder="e.g., Product Manager"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number (optional)</label>
                <input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 123-4567"
                  className={errors.phone ? "error" : ""}
                />
                {errors.phone && <span className="error-message">{errors.phone}</span>}
              </div>
            </div>

            <div className="form-section">
              <label htmlFor="message" className="section-label">
                Your Message <span className="required">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                placeholder="Tell us about your challenge, goals, or questions..."
                className={errors.message ? "error" : ""}
              />
              {errors.message && <span className="error-message">{errors.message}</span>}
              <div className="char-count">{formData.message.length} / 1000 characters</div>
            </div>

            <div className="form-section">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="subscribe"
                  checked={formData.subscribe}
                  onChange={handleChange}
                />
                <span className="checkmark" aria-hidden></span>
                <span className="checkbox-text">
                  Subscribe to product updates and reliability tips (You can unsubscribe anytime)
                </span>
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Sending Message...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Send Message
                  </>
                )}
              </button>
              <p className="privacy-note">
                By submitting, you agree to our <a href="/privacy">Privacy Policy</a>. We respect your data.
              </p>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}