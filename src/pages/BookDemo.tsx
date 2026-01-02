import { useState } from "react";
import { Calendar, Clock, Users, Building, Mail, User, MessageSquare, CheckCircle, Video } from "lucide-react";
import "./BookDemo.css";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  teamSize: string;
  useCase: string;
  challenges: string[];
  preferredDate: string;
  preferredTime: string;
  timezone: string;
  additionalInfo: string;
};

type TimeSlot = {
  id: string;
  time: string;
  display: string;
  available: boolean;
};

type ChallengeOption = {
  id: string;
  label: string;
  description: string;
};

const timezones = [
  { value: "est", label: "Eastern Time (ET)", offset: "-05:00" },
  { value: "pst", label: "Pacific Time (PT)", offset: "-08:00" },
  { value: "cst", label: "Central Time (CT)", offset: "-06:00" },
  { value: "gmt", label: "GMT", offset: "+00:00" },
  { value: "cet", label: "Central European Time (CET)", offset: "+01:00" },
  { value: "ist", label: "India Standard Time (IST)", offset: "+05:30" },
];

const teamSizes = [
  { value: "1-10", label: "1-10 people" },
  { value: "11-50", label: "11-50 people" },
  { value: "51-200", label: "51-200 people" },
  { value: "201-1000", label: "201-1000 people" },
  { value: "1000+", label: "1000+ people" },
];

const challengeOptions: ChallengeOption[] = [
  { id: "reproduce", label: "Can't reproduce failures", description: "Issues disappear when debugging" },
  { id: "metrics", label: "Metrics lack context", description: "Numbers show problems but not why" },
  { id: "latency", label: "High latency", description: "Slow response times affecting UX" },
  { id: "scaling", label: "Scaling challenges", description: "Performance degrades with growth" },
  { id: "integration", label: "Integration complexity", description: "Hard to connect multiple services" },
  { id: "monitoring", label: "Lack of monitoring", description: "No real-time observability" },
];

const timeSlots: TimeSlot[] = [
  { id: "1", time: "09:00", display: "9:00 AM", available: true },
  { id: "2", time: "10:00", display: "10:00 AM", available: true },
  { id: "3", time: "11:00", display: "11:00 AM", available: false },
  { id: "4", time: "12:00", display: "12:00 PM", available: true },
  { id: "5", time: "13:00", display: "1:00 PM", available: true },
  { id: "6", time: "14:00", display: "2:00 PM", available: true },
  { id: "7", time: "15:00", display: "3:00 PM", available: true },
  { id: "8", time: "16:00", display: "4:00 PM", available: true },
];

const useCases = [
  "Customer Support",
  "Sales & Marketing",
  "Internal Operations",
  "Healthcare",
  "Financial Services",
  "E-commerce",
  "Education",
  "Other",
];

export default function BookDemo() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    role: "",
    teamSize: "",
    useCase: "",
    challenges: [],
    preferredDate: "",
    preferredTime: "",
    timezone: "est",
    additionalInfo: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  // Calculate next available date (tomorrow)
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  // Get next 30 days for calendar
  const getNext30Days = (): string[] => {
    const dates: string[] = [];
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  // use the helper so it's not unused and show a readable range in the UI
  const next30Days = getNext30Days();

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (stepNumber === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
      if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Please enter a valid email";
      }
      if (!formData.company.trim()) newErrors.company = "Company name is required";
      if (!formData.role.trim()) newErrors.role = "Your role is required";
    }

    if (stepNumber === 2) {
      if (!formData.teamSize) newErrors.teamSize = "Please select team size";
      if (!formData.useCase) newErrors.useCase = "Please select a use case";
      if (formData.challenges.length === 0) newErrors.challenges = "Please select at least one challenge";
    }

    if (stepNumber === 3) {
      if (!formData.preferredDate) newErrors.preferredDate = "Please select a date";
      if (!formData.preferredTime) newErrors.preferredTime = "Please select a time";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleChallengeToggle = (challengeId: string) => {
    setFormData(prev => {
      const challenges = prev.challenges.includes(challengeId)
        ? prev.challenges.filter(id => id !== challengeId)
        : [...prev.challenges, challengeId];
      return { ...prev, challenges };
    });
    
    if (errors.challenges) {
      setErrors(prev => ({ ...prev, challenges: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(3)) {
      setStep(3);
      return;
    }

    setLoading(true);
    
    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, send data to your backend/calendar service
      console.log("Demo booked:", formData);
      
      // Send confirmation email (simulated)
      const demoDateTime = `${formData.preferredDate} at ${timeSlots.find(s => s.id === formData.preferredTime)?.display} ${timezones.find(t => t.value === formData.timezone)?.label}`;
      console.log(`Confirmation email sent to ${formData.email} for ${demoDateTime}`);
      
      setSubmitted(true);
    } catch (error) {
      console.error("Booking error:", error);
      alert("Failed to book demo. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (submitted) {
    return (
      <div className="bookdemo-container">
        <div className="bookdemo-header">
          <div className="success-animation">
            <CheckCircle className="success-icon" />
            <div className="success-ring"></div>
          </div>
          
          <h1>Demo Successfully Booked! 🎉</h1>
          
          <div className="confirmation-card">
            <div className="confirmation-header">
              <Video size={24} />
              <h2>Your Demo Details</h2>
            </div>
            
            <div className="confirmation-details">
              <div className="detail-row">
                <strong>Date & Time:</strong>
                <span>
                  {new Date(formData.preferredDate).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })} at {timeSlots.find(s => s.id === formData.preferredTime)?.display} {timezones.find(t => t.value === formData.timezone)?.label}
                </span>
              </div>
              
              <div className="detail-row">
                <strong>Duration:</strong>
                <span>45 minutes</span>
              </div>
              
              <div className="detail-row">
                <strong>Meeting Type:</strong>
                <span>Live video demo with screen sharing</span>
              </div>
              
              <div className="detail-row">
                <strong>Email:</strong>
                <span>{formData.email}</span>
              </div>
              
              <div className="detail-row">
                <strong>Attendees:</strong>
                <span>{formData.firstName} {formData.lastName} ({formData.company})</span>
              </div>
            </div>
            
            <div className="confirmation-actions">
              <button className="btn-outline">
                <Calendar size={18} />
                Add to Calendar
              </button>
              <button className="btn-outline">
                <Mail size={18} />
                Email Confirmation
              </button>
            </div>
          </div>
          
          <div className="next-steps">
            <h3>What to Expect Next</h3>
            <div className="timeline">
              <div className="timeline-item">
                <div className="timeline-marker">1</div>
                <div>
                  <h4>Confirmation Email</h4>
                  <p>You'll receive a calendar invite with the meeting link within 15 minutes.</p>
                </div>
              </div>
              
              <div className="timeline-item">
                <div className="timeline-marker">2</div>
                <div>
                  <h4>Pre-Demo Questionnaire</h4>
                  <p>We'll send a brief form to understand your specific needs better.</p>
                </div>
              </div>
              
              <div className="timeline-item">
                <div className="timeline-marker">3</div>
                <div>
                  <h4>Live Demo</h4>
                  <p>Join the meeting 5 minutes early. Our expert will share their screen and walk you through the platform.</p>
                </div>
              </div>
            </div>
          </div>
          
          <button className="btn-secondary" onClick={() => window.location.href = '/'}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookdemo-container">
      {/* Header */}
      <div className="bookdemo-header">
        <span className="badge">Schedule a Demo</span>
        <h1>See VoiceAnalytics in Action</h1>
        <p className="subtitle">
          Get a personalized walkthrough of how VoiceAnalytics identifies and fixes voice AI failures in production.
          Choose a time that works for you.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <div className="step-circle">1</div>
          <span className="step-label">Your Details</span>
        </div>
        <div className={`step-connector ${step >= 2 ? 'active' : ''}`}></div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <div className="step-circle">2</div>
          <span className="step-label">Your Needs</span>
        </div>
        <div className={`step-connector ${step >= 3 ? 'active' : ''}`}></div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <div className="step-circle">3</div>
          <span className="step-label">Schedule</span>
        </div>
        <div className={`step-connector ${step >= 4 ? 'active' : ''}`}></div>
        <div className={`step ${step >= 4 ? 'active' : ''}`}>
          <div className="step-circle">4</div>
          <span className="step-label">Confirm</span>
        </div>
      </div>

      <div className="bookdemo-content">
        {/* Form Card */}
        <form onSubmit={handleSubmit} className="demo-form">
          {/* Step 1: Personal Details */}
          {step === 1 && (
            <div className="form-step">
              <div className="step-header">
                <h2>Tell us about yourself</h2>
                <p>We'll use this information to personalize your demo.</p>
              </div>

              <div className="form-section">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName">
                      <User size={16} />
                      First Name <span className="required">*</span>
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      placeholder="John"
                      className={errors.firstName ? 'error' : ''}
                    />
                    {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="lastName">Last Name <span className="required">*</span></label>
                    <input
                      id="lastName"
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      placeholder="Doe"
                      className={errors.lastName ? 'error' : ''}
                    />
                    {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="email">
                    <Mail size={16} />
                    Work Email <span className="required">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="john@company.com"
                    className={errors.email ? 'error' : ''}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="company">
                      <Building size={16} />
                      Company Name <span className="required">*</span>
                    </label>
                    <input
                      id="company"
                      type="text"
                      value={formData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      placeholder="Company Inc."
                      className={errors.company ? 'error' : ''}
                    />
                    {errors.company && <span className="error-message">{errors.company}</span>}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="role">Your Role <span className="required">*</span></label>
                    <input
                      id="role"
                      type="text"
                      value={formData.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      placeholder="e.g., Engineering Manager, Product Lead"
                      className={errors.role ? 'error' : ''}
                    />
                    {errors.role && <span className="error-message">{errors.role}</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Needs Assessment */}
          {step === 2 && (
            <div className="form-step">
              <div className="step-header">
                <h2>Tell us about your needs</h2>
                <p>This helps us tailor the demo to your specific challenges.</p>
              </div>

              <div className="form-section">
                <div className="form-group">
                  <label htmlFor="teamSize">
                    <Users size={16} />
                    Team Size <span className="required">*</span>
                  </label>
                  <div className="select-wrapper">
                    <select
                      id="teamSize"
                      value={formData.teamSize}
                      onChange={(e) => handleInputChange('teamSize', e.target.value)}
                      className={errors.teamSize ? 'error' : ''}
                    >
                      <option value="">Select team size</option>
                      {teamSizes.map(size => (
                        <option key={size.value} value={size.value}>{size.label}</option>
                      ))}
                    </select>
                  </div>
                  {errors.teamSize && <span className="error-message">{errors.teamSize}</span>}
                </div>

                <div className="form-group">
                  <label>Primary Use Case <span className="required">*</span></label>
                  <div className="use-case-grid">
                    {useCases.map(useCase => (
                      <button
                        key={useCase}
                        type="button"
                        className={`use-case-btn ${formData.useCase === useCase ? 'active' : ''}`}
                        onClick={() => handleInputChange('useCase', useCase)}
                      >
                        {useCase}
                      </button>
                    ))}
                  </div>
                  {errors.useCase && <span className="error-message">{errors.useCase}</span>}
                </div>

                <div className="form-group">
                  <label>What challenges are you facing? <span className="required">*</span></label>
                  <p className="field-hint">Select all that apply</p>
                  <div className="challenges-grid">
                    {challengeOptions.map(challenge => (
                      <div
                        key={challenge.id}
                        className={`challenge-card ${formData.challenges.includes(challenge.id) ? 'selected' : ''}`}
                        onClick={() => handleChallengeToggle(challenge.id)}
                      >
                        <div className="challenge-checkbox">
                          <div className="checkbox"></div>
                        </div>
                        <div className="challenge-content">
                          <strong>{challenge.label}</strong>
                          <p>{challenge.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.challenges && <span className="error-message">{errors.challenges}</span>}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Schedule */}
          {step === 3 && (
            <div className="form-step">
              <div className="step-header">
                <h2>Choose a time</h2>
                <p>Select a date and time for your personalized demo (45 minutes).</p>
              </div>

              <div className="form-section">
                <div className="form-group">
                  <label htmlFor="timezone">
                    <Clock size={16} />
                    Timezone
                  </label>
                  <div className="select-wrapper">
                    <select
                      id="timezone"
                      value={formData.timezone}
                      onChange={(e) => handleInputChange('timezone', e.target.value)}
                    >
                      {timezones.map(tz => (
                        <option key={tz.value} value={tz.value}>{tz.label} (UTC{tz.offset})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="preferredDate">
                      <Calendar size={16} />
                      Preferred Date <span className="required">*</span>
                    </label>
                    <input
                      id="preferredDate"
                      type="date"
                      value={formData.preferredDate}
                      onChange={(e) => handleInputChange('preferredDate', e.target.value)}
                      min={minDate}
                      className={errors.preferredDate ? 'error' : ''}
                    />
                    {errors.preferredDate && <span className="error-message">{errors.preferredDate}</span>}
                    
                    <div className="date-hint">
                      <span className="available-dates">
                        Available dates: {next30Days.length > 0 ? `${new Date(next30Days[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${new Date(next30Days[next30Days.length - 1]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'Next 30 days'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Preferred Time <span className="required">*</span></label>
                    <div className="time-slots">
                      {timeSlots.map(slot => (
                        <button
                          key={slot.id}
                          type="button"
                          className={`time-slot ${formData.preferredTime === slot.id ? 'selected' : ''} ${!slot.available ? 'unavailable' : ''}`}
                          onClick={() => slot.available && handleInputChange('preferredTime', slot.id)}
                          disabled={!slot.available}
                        >
                          {slot.display}
                          {!slot.available && <span className="slot-badge">Booked</span>}
                        </button>
                      ))}
                    </div>
                    {errors.preferredTime && <span className="error-message">{errors.preferredTime}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="additionalInfo">
                    <MessageSquare size={16} />
                    Additional Information (Optional)
                  </label>
                  <textarea
                    id="additionalInfo"
                    value={formData.additionalInfo}
                    onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                    placeholder="Any specific features you want to see? Questions you'd like answered?"
                    rows={3}
                  />
                  <div className="char-count">
                    {formData.additionalInfo.length} / 500 characters
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div className="form-step">
              <div className="step-header">
                <h2>Review your details</h2>
                <p>Please review your information before booking.</p>
              </div>

              <div className="review-section">
                <div className="review-card">
                  <h3>Personal Information</h3>
                  <div className="review-grid">
                    <div className="review-item">
                      <span className="review-label">Name:</span>
                      <span className="review-value">{formData.firstName} {formData.lastName}</span>
                    </div>
                    <div className="review-item">
                      <span className="review-label">Email:</span>
                      <span className="review-value">{formData.email}</span>
                    </div>
                    <div className="review-item">
                      <span className="review-label">Company:</span>
                      <span className="review-value">{formData.company}</span>
                    </div>
                    <div className="review-item">
                      <span className="review-label">Role:</span>
                      <span className="review-value">{formData.role}</span>
                    </div>
                  </div>
                </div>

                <div className="review-card">
                  <h3>Demo Details</h3>
                  <div className="review-grid">
                    <div className="review-item">
                      <span className="review-label">Team Size:</span>
                      <span className="review-value">
                        {teamSizes.find(s => s.value === formData.teamSize)?.label || 'Not specified'}
                      </span>
                    </div>
                    <div className="review-item">
                      <span className="review-label">Use Case:</span>
                      <span className="review-value">{formData.useCase || 'Not specified'}</span>
                    </div>
                    <div className="review-item">
                      <span className="review-label">Date:</span>
                      <span className="review-value">
                        {formData.preferredDate ? new Date(formData.preferredDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        }) : 'Not selected'}
                      </span>
                    </div>
                    <div className="review-item">
                      <span className="review-label">Time:</span>
                      <span className="review-value">
                        {timeSlots.find(s => s.id === formData.preferredTime)?.display || 'Not selected'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="review-card">
                  <h3>Selected Challenges</h3>
                  <div className="challenges-list">
                    {formData.challenges.length > 0 ? (
                      formData.challenges.map(challengeId => {
                        const challenge = challengeOptions.find(c => c.id === challengeId);
                        return challenge ? (
                          <div key={challengeId} className="challenge-item">
                            <CheckCircle size={16} />
                            <span>{challenge.label}</span>
                          </div>
                        ) : null;
                      })
                    ) : (
                      <p className="no-challenges">No challenges selected</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Navigation */}
          <div className="form-navigation">
            {step > 1 && (
              <button type="button" onClick={handlePrevStep} className="btn-back">
                ← Back
              </button>
            )}
            
            <div className="nav-spacer"></div>
            
            {step < 4 ? (
              <button type="button" onClick={handleNextStep} className="btn-next">
                Continue → <span className="step-indicator">Step {step} of 3</span>
              </button>
            ) : (
              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Booking Demo...
                  </>
                ) : (
                  <>
                    <Calendar size={18} />
                    Book Demo
                  </>
                )}
              </button>
            )}
          </div>

          {/* Privacy Note */}
          <div className="privacy-note">
            <p>
              By booking a demo, you agree to our{" "}
              <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
              . We'll send you a calendar invitation and follow-up materials. You can cancel or reschedule anytime.
            </p>
          </div>
        </form>

        {/* Sidebar - Benefits & Info */}
        <div className="demo-sidebar">
          <div className="sidebar-card">
            <h3>What's Included</h3>
            <ul className="benefits-list">
              <li>
                <CheckCircle size={18} />
                <span><strong>45-minute</strong> live walkthrough</span>
              </li>
              <li>
                <CheckCircle size={18} />
                <span><strong>Live Q&A</strong> with our experts</span>
              </li>
              <li>
                <CheckCircle size={18} />
                <span><strong>Customized</strong> to your use case</span>
              </li>
              <li>
                <CheckCircle size={18} />
                <span><strong>Free trial</strong> access included</span>
              </li>
              <li>
                <CheckCircle size={18} />
                <span><strong>No obligation</strong> to purchase</span>
              </li>
            </ul>
          </div>

          <div className="sidebar-card">
            <h3>Demo Agenda</h3>
            <div className="agenda-timeline">
              <div className="agenda-item">
                <div className="agenda-time">0-15 min</div>
                <div className="agenda-content">
                  <strong>Platform Overview</strong>
                  <p>Key features and capabilities</p>
                </div>
              </div>
              <div className="agenda-item">
                <div className="agenda-time">15-30 min</div>
                <div className="agenda-content">
                  <strong>Live Demo</strong>
                  <p>See real-time analytics in action</p>
                </div>
              </div>
              <div className="agenda-item">
                <div className="agenda-time">30-45 min</div>
                <div className="agenda-content">
                  <strong>Q&A & Next Steps</strong>
                  <p>Your questions answered</p>
                </div>
              </div>
            </div>
          </div>

          <div className="sidebar-card">
            <h3>Why Book a Demo?</h3>
            <div className="stats-grid">
              <div className="stat">
                <div className="stat-value">94%</div>
                <div className="stat-label">Success Rate Improvement</div>
              </div>
              <div className="stat">
                <div className="stat-value">50ms</div>
                <div className="stat-label">Faster Issue Detection</div>
              </div>
              <div className="stat">
                <div className="stat-value">80%</div>
                <div className="stat-label">Faster Debugging</div>
              </div>
            </div>
          </div>

          <div className="sidebar-card help-card">
            <h3>Need Help?</h3>
            <p>Contact our sales team for immediate assistance:</p>
            <div className="contact-info">
              <Mail size={16} />
              <span>demos@voiceanalytics.com</span>
            </div>
            <div className="contact-info">
              <Clock size={16} />
              <span>Mon-Fri, 9AM-6PM EST</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}