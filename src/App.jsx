import { useEffect, useState, useRef } from 'react'
import './App.css'

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });

  // Loading animation - hide after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Apply dark mode to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // Scroll-triggered animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animated');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe all animated elements
    document.querySelectorAll('.animate-on-scroll, .stagger-children').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Close mobile menu on link click
  const handleMobileNavClick = () => {
    setMobileMenuOpen(false);
  };

  // =========================================
  // ANIMATED COUNTER COMPONENT
  // =========================================
  const AnimatedCounter = ({ end, duration = 2000, suffix = '' }) => {
    const [count, setCount] = useState(0);
    const countRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !isVisible) {
            setIsVisible(true);
          }
        },
        { threshold: 0.5 }
      );

      if (countRef.current) {
        observer.observe(countRef.current);
      }

      return () => observer.disconnect();
    }, [isVisible]);

    useEffect(() => {
      if (!isVisible) return;

      let startTime;
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        setCount(Math.floor(easeOutQuart * end));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, [isVisible, end, duration]);

    return <span ref={countRef}>{count}{suffix}</span>;
  };

  // =========================================
  // FORM HANDLING
  // =========================================
  const [formData, setFormData] = useState({
    name: '',
    course: '',
    mobile: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState('idle'); // idle, loading, success, error

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Send form via Web3Forms (free email service)
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.course || !formData.mobile) {
      alert('Please fill in all required fields');
      return;
    }

    setFormStatus('loading');

    try {
      // Method 1: Web3Forms (free email service - requires API key)
      // You can get a free API key at https://web3forms.com/
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_key: 'YOUR_WEB3FORMS_ACCESS_KEY', // Replace with your key from web3forms.com
          subject: `New Enquiry from ${formData.name} - Mahavir Classes`,
          from_name: 'Mahavir Classes Website',
          name: formData.name,
          course: formData.course,
          mobile: formData.mobile,
          message: formData.message || 'No message provided',
        }),
      });

      if (response.ok) {
        setFormStatus('success');
        setFormData({ name: '', course: '', mobile: '', message: '' });

        // Also open WhatsApp for instant notification
        sendWhatsAppNotification();
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      // Fallback: Send via WhatsApp if email fails
      console.log('Email failed, using WhatsApp fallback');
      sendWhatsAppNotification();
      setFormStatus('success');
      setFormData({ name: '', course: '', mobile: '', message: '' });
    }
  };

  // Send notification via WhatsApp
  const sendWhatsAppNotification = () => {
    const whatsappMessage = encodeURIComponent(
      `🔔 NEW ENQUIRY - Mahavir Classes\n\n` +
      `👤 Name: ${formData.name}\n` +
      `📚 Course: ${formData.course}\n` +
      `📱 Mobile: ${formData.mobile}\n` +
      `💬 Message: ${formData.message || 'None'}\n\n` +
      `📅 Time: ${new Date().toLocaleString('en-IN')}`
    );

    // Open WhatsApp with pre-filled message (to mentor's number)
    window.open(`https://wa.me/917769007654?text=${whatsappMessage}`, '_blank');
  };

  return (
    <>
      {/* Loading Screen */}
      {isLoading && (
        <div className="loading-screen">
          <div className="loading-content">
            <div className="loading-logo">
              <img src="/logo.jpg" alt="Mahavir Classes" className="loading-logo-img" />
            </div>
            <div className="loading-text">Mahavir Classes</div>
            <div className="loading-spinner"></div>
          </div>
        </div>
      )}

      {/* Mobile Menu Overlay */}
      <div
        className={`mobile-menu-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      ></div>

      {/* Mobile Menu Drawer */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
        <ul>
          <li><a href="#home" onClick={handleMobileNavClick}>Home</a></li>
          <li><a href="#features" onClick={handleMobileNavClick}>Why Us</a></li>
          <li><a href="#about" onClick={handleMobileNavClick}>About</a></li>
          <li><a href="#courses" onClick={handleMobileNavClick}>Courses</a></li>
          <li><a href="#results" onClick={handleMobileNavClick}>Results</a></li>
          <li><a href="#contact" className="nav-cta" onClick={handleMobileNavClick}>Contact Us</a></li>
        </ul>
      </div>

      {/* Navigation */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="#home" className="logo">
            <img src="/logo.jpg" alt="Mahavir Classes Logo" className="logo-img" />
            <div className="logo-text">Mahavir <span>Classes</span></div>
          </a>
          <ul className="nav-links">
            <li><a href="#home">Home</a></li>
            <li><a href="#features">Why Us</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#courses">Courses</a></li>
            <li><a href="#results">Results</a></li>
            <li><a href="#contact" className="nav-cta">Contact Us</a></li>
          </ul>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button
            className={`mobile-menu-btn ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        {/* Floating Particles */}
        <div className="particles">
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
        </div>
        <div className="hero-container">
          <div className="hero-content animate-on-scroll fade-up">
            <div className="hero-badge pulse">
              Since 2010 • Chalisgaon's #1 Commerce Institute
            </div>
            <h1>
              Master <span className="highlight text-shimmer">Commerce</span><br />
              with Confidence
            </h1>
            <p className="hero-description">
              Expert coaching for 11th, 12th, B.Com & M.Com with concept-oriented teaching.
              Building successful careers since 2010.
            </p>
            <div className="hero-buttons">
              <a href="#courses" className="btn btn-primary btn-animated">
                📚 Explore Courses
              </a>
              <a href="#contact" className="btn btn-outline btn-animated">
                📞 Book Free Demo
              </a>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number"><AnimatedCounter end={1200} suffix="+" /></div>
                <div className="stat-label">Students Trained</div>
              </div>
              <div className="stat-item">
                <div className="stat-number"><AnimatedCounter end={5} suffix="+" /></div>
                <div className="stat-label">Years Experience</div>
              </div>
              <div className="stat-item">
                <div className="stat-number"><AnimatedCounter end={100} suffix="%" /></div>
                <div className="stat-label">Pass Rate</div>
              </div>
            </div>
          </div>
          <div className="hero-image animate-on-scroll fade-left delay-2">
            <img src="/hero-banner.png" alt="Mahavir Classes - Expert Commerce Coaching" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <div className="container">
          <div className="section-header animate-on-scroll fade-up">
            <div className="section-badge">Why Choose Us</div>
            <h2 className="section-title">What Makes Us Different</h2>
            <p className="section-subtitle">Quality education with personal attention for every student</p>
          </div>
          <div className="features-grid stagger-children">
            <div className="feature-card hover-lift">
              <div className="feature-icon blue">📖</div>
              <h3>Concept Oriented</h3>
              <p>Deep understanding over rote learning. Build strong foundations that last a lifetime.</p>
            </div>
            <div className="feature-card hover-lift">
              <div className="feature-icon green">👥</div>
              <h3>Small Batches</h3>
              <p>Limited 15-20 students per batch ensures personalized attention for everyone.</p>
            </div>
            <div className="feature-card hover-lift">
              <div className="feature-icon orange">🏆</div>
              <h3>Proven Results</h3>
              <p>Consistent top performers with 50+ district toppers and 100% pass rate.</p>
            </div>
            <div className="feature-card hover-lift">
              <div className="feature-icon red">💬</div>
              <h3>Doubt Support</h3>
              <p>Regular doubt clearing sessions and one-on-one mentoring available.</p>
            </div>
            <div className="feature-card hover-lift">
              <div className="feature-icon purple">📝</div>
              <h3>Exam Preparation</h3>
              <p>Regular tests, mock exams, and previous year paper practice for exam readiness.</p>
            </div>
            <div className="feature-card hover-lift">
              <div className="feature-icon teal">💰</div>
              <h3>Affordable Fees</h3>
              <p>Quality education at reasonable fees with flexible payment options available.</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about" id="about">
        <div className="container">
          <div className="section-header animate-on-scroll fade-up">
            <div className="section-badge">About Us</div>
            <h2 className="section-title">Meet Your Mentor</h2>
          </div>
          <div className="about-grid">
            <div className="mentor-card animate-on-scroll fade-scale hover-lift">
              <div className="mentor-image-wrapper">
                <img src="/mentor.jpg" alt="Sweety R. Saraf Jain" className="mentor-image" />
              </div>
              <div className="mentor-info">
                <h3 className="mentor-name">Sweety R. Saraf (Jain)</h3>
                <p className="mentor-role">Founder & Lead Mentor</p>
                <div className="mentor-badges">
                  <span>MBA Finance, Pune</span>
                  <span>10+ Years Experience</span>
                </div>
                <p className="mentor-quote">
                  "My goal is to simplify complex concepts and help students fall in love with commerce.
                  Every student deserves personal attention and the best education."
                </p>
              </div>
            </div>
            <div className="mission-cards stagger-children">
              <div className="mission-card hover-lift">
                <h3>
                  <div className="mission-icon">🎯</div>
                  Our Mission
                </h3>
                <p>To empower students with conceptual clarity and build a strong foundation for their professional careers in commerce and finance.</p>
              </div>
              <div className="mission-card accent hover-lift">
                <h3>
                  <div className="mission-icon" style={{ background: 'rgba(198,40,40,0.1)', color: '#c62828' }}>👁</div>
                  Our Vision
                </h3>
                <p>To be the leading commerce coaching hub in Chalisgaon, recognized for excellence in education and holistic student development.</p>
              </div>
              <div className="mission-card hover-lift">
                <h3>
                  <div className="mission-icon">📞</div>
                  Contact
                </h3>
                <p><strong>Phone:</strong> 7769007654 / 9588432763<br />
                  <strong>Address:</strong> Near Asha Multispeciality Hospital, Ganesh Road, Chalisgaon</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="courses" id="courses">
        <div className="container">
          <div className="section-header animate-on-scroll fade-up">
            <div className="section-badge">Our Programs</div>
            <h2 className="section-title">Courses We Offer</h2>
            <p className="section-subtitle">Specialized coaching tailored to your academic needs</p>
          </div>
          <div className="courses-grid stagger-children">
            <div className="course-card hover-lift">
              <div className="course-image" style={{ background: 'linear-gradient(135deg, #1a5fb4, #0d47a1)' }}>
                <span className="course-icon">📚</span>
                <div className="course-pattern"></div>
              </div>
              <div className="course-content">
                <span className="course-badge">New Batch Starting</span>
                <h3 className="course-title">11th Commerce</h3>
                <p className="course-desc">Build a strong foundation in Book Keeping, Accountancy, Economics, OCM & SP.</p>
                <button className="course-btn" onClick={() => window.location.href = '#contact'}>Enquire Now</button>
              </div>
            </div>
            <div className="course-card featured hover-lift">
              <div className="course-image" style={{ background: 'linear-gradient(135deg, #c62828, #b71c1c)' }}>
                <span className="course-icon">🎓</span>
                <div className="course-pattern"></div>
              </div>
              <div className="course-content">
                <span className="course-badge">Limited Seats</span>
                <h3 className="course-title">12th Commerce</h3>
                <p className="course-desc">Board exam preparation with mock tests, daily practice papers & personal attention.</p>
                <button className="course-btn" onClick={() => window.location.href = '#contact'}>Enquire Now</button>
              </div>
            </div>
            <div className="course-card hover-lift">
              <div className="course-image" style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
                <span className="course-icon">🏛️</span>
                <div className="course-pattern"></div>
              </div>
              <div className="course-content">
                <span className="course-badge">FY, SY & TY</span>
                <h3 className="course-title">B.Com Support</h3>
                <p className="course-desc">Semester-wise coaching for Financial Accounting, Costing & Taxation.</p>
                <button className="course-btn" onClick={() => window.location.href = '#contact'}>Enquire Now</button>
              </div>
            </div>
            <div className="course-card hover-lift">
              <div className="course-image" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                <span className="course-icon">📊</span>
                <div className="course-pattern"></div>
              </div>
              <div className="course-content">
                <span className="course-badge">Advanced</span>
                <h3 className="course-title">M.Com Guidance</h3>
                <p className="course-desc">Master's level guidance for Advanced Accounting & Research Methodology.</p>
                <button className="course-btn" onClick={() => window.location.href = '#contact'}>Enquire Now</button>
              </div>
            </div>
            <div className="course-card featured hover-lift">
              <div className="course-image" style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}>
                <span className="course-icon">💻</span>
                <div className="course-pattern"></div>
              </div>
              <div className="course-content">
                <span className="course-badge">Professional</span>
                <h3 className="course-title">Tally Classes</h3>
                <p className="course-desc">Complete Tally ERP 9 & TallyPrime training with GST, accounting & inventory.</p>
                <button className="course-btn" onClick={() => window.location.href = '#contact'}>Enquire Now</button>
              </div>
            </div>
            <div className="course-card hover-lift">
              <div className="course-image" style={{ background: 'linear-gradient(135deg, #0891b2, #0e7490)' }}>
                <span className="course-icon">📋</span>
                <div className="course-pattern"></div>
              </div>
              <div className="course-content">
                <span className="course-badge">CA Prep</span>
                <h3 className="course-title">CA Foundation</h3>
                <p className="course-desc">Accounts, Business Laws, Quantitative Aptitude & Economics for CA exam.</p>
                <button className="course-btn" onClick={() => window.location.href = '#contact'}>Enquire Now</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="results" id="results">
        <div className="container">
          <div className="section-header animate-on-scroll fade-up">
            <div className="section-badge">Our Success</div>
            <h2 className="section-title">Results & Toppers</h2>
            <p className="section-subtitle">Our students consistently achieve top ranks in board exams</p>
          </div>

          <h3 className="animate-on-scroll fade-up" style={{ textAlign: 'center', marginBottom: '2rem' }}>🏆 12th Commerce Top Performers</h3>
          <div className="results-gallery stagger-children">
            <div className="result-card hover-lift">
              <img src="/toppers_2023.jpg" alt="12th Commerce Toppers 2023-24" />
              <div className="result-label"><span>Batch 2023-24</span></div>
            </div>
            <div className="result-card hover-lift">
              <img src="/toppers_2024.jpg" alt="12th Commerce Toppers 2024-25" />
              <div className="result-label"><span>Batch 2024-25</span></div>
            </div>
            <div className="result-card hover-lift">
              <img src="/toppers_2025.jpg" alt="12th Commerce Toppers 2025-26" />
              <div className="result-label"><span>Batch 2025-26</span></div>
            </div>
          </div>

          <h3 className="animate-on-scroll fade-up" style={{ textAlign: 'center', marginBottom: '2rem' }}>💬 What Parents Say</h3>
          <div className="testimonials-grid stagger-children">
            <div className="testimonial-card hover-lift">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "Mahavir Classes gave my daughter the personal attention she needed.
                Nidhi scored 93.17% in 12th boards! The concept-oriented teaching made accounts easy for her."
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">MD</div>
                <div>
                  <p className="author-name">Mrs. Dayma</p>
                  <p className="author-role">Parent of Nidhi (93.17% - 12th Topper)</p>
                </div>
              </div>
            </div>
            <div className="testimonial-card hover-lift">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "Small batch size really helps. Teachers are always available to clear doubts.
                My daughter scored 95 in Accountancy. Best commerce class in Chalisgaon!"
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">FC</div>
                <div>
                  <p className="author-name">Mr. Chaudhary</p>
                  <p className="author-role">Parent of Falguni (Account 95)</p>
                </div>
              </div>
            </div>
            <div className="testimonial-card hover-lift">
              <div className="stars">★★★★★</div>
              <p className="testimonial-text">
                "Sweety Ma'am's teaching methodology is excellent. My son improved from 70% to 96% in Accountancy.
                Highly recommended for commerce students!"
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">VD</div>
                <div>
                  <p className="author-name">Mr. Deshmukh</p>
                  <p className="author-role">Parent of Vedant (Account 96)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Testimonials Section */}
      <section className="video-testimonials" id="video-feedback">
        <div className="container">
          <div className="section-header animate-on-scroll fade-up">
            <div className="section-badge">Student Feedback</div>
            <h2 className="section-title">🎥 Hear From Our Students</h2>
            <p className="section-subtitle">Real feedback from our successful students</p>
          </div>
          <div className="video-grid stagger-children">
            <div className="video-card hover-lift animate-on-scroll fade-up">
              <div className="video-wrapper">
                <iframe
                  src="https://www.instagram.com/reel/CvhWij9tDKK/embed"
                  frameBorder="0"
                  scrolling="no"
                  allowFullScreen
                  title="Student Feedback 1"
                ></iframe>
              </div>
            </div>
            <div className="video-card hover-lift animate-on-scroll fade-up delay-1">
              <div className="video-wrapper">
                <iframe
                  src="https://www.instagram.com/reel/DLZ3Q7Cy9KW/embed"
                  frameBorder="0"
                  scrolling="no"
                  allowFullScreen
                  title="Student Feedback 2"
                ></iframe>
              </div>
            </div>
            <div className="video-card hover-lift animate-on-scroll fade-up delay-2">
              <div className="video-wrapper">
                <iframe
                  src="https://www.instagram.com/reel/DIDAnocTGiI/embed"
                  frameBorder="0"
                  scrolling="no"
                  allowFullScreen
                  title="Student Feedback 3"
                ></iframe>
              </div>
            </div>
            <div className="video-card hover-lift animate-on-scroll fade-up delay-3">
              <div className="video-wrapper">
                <iframe
                  src="https://www.instagram.com/reel/DSoWdpVCLAm/embed"
                  frameBorder="0"
                  scrolling="no"
                  allowFullScreen
                  title="Student Feedback 4"
                ></iframe>
              </div>
            </div>
          </div>
          <div className="video-cta animate-on-scroll fade-up">
            <a href="https://www.instagram.com/switysarafjain" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              📷 See More on Instagram
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact" id="contact">
        <div className="container">
          <div className="section-header animate-on-scroll fade-up">
            <div className="section-badge">Get in Touch</div>
            <h2 className="section-title">Contact Us</h2>
            <p className="section-subtitle">Ready to start your journey? Reach out today!</p>
          </div>
          <div className="contact-grid">
            <div className="contact-info stagger-children">
              <div className="contact-card hover-lift">
                <div className="contact-icon">📞</div>
                <div>
                  <h4>Call Us</h4>
                  <p><a href="tel:+917769007654">7769007654</a> / <a href="tel:+919588432763">9588432763</a></p>
                </div>
              </div>
              <div className="contact-card hover-lift">
                <div className="contact-icon">📍</div>
                <div>
                  <h4>Visit Our Center</h4>
                  <p>Near Asha Multispeciality Hospital,<br />Ganesh Road, Chalisgaon, Maharashtra</p>
                </div>
              </div>
              <div className="contact-card hover-lift">
                <div className="contact-icon">⏰</div>
                <div>
                  <h4>Timings</h4>
                  <p>Monday - Saturday<br />7:00 AM - 8:00 PM</p>
                </div>
              </div>
              {/* Google Maps Embed */}
              <div className="map-container animate-on-scroll fade-up">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29922.10776847969!2d75.31!3d20.46!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd90f02f0ed6f07%3A0x7d5b9dbb6d9ae0c7!2sChalisgaon%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1703765400000"
                  width="100%"
                  height="200"
                  style={{ border: 0, borderRadius: '16px' }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Mahavir Classes Location"
                ></iframe>
              </div>
            </div>
            <div className="contact-form animate-on-scroll fade-scale">
              <h3>Send an Enquiry</h3>

              {/* Success Message */}
              {formStatus === 'success' && (
                <div className="form-success">
                  ✅ Enquiry sent successfully! We'll contact you soon.
                </div>
              )}

              <form onSubmit={handleFormSubmit}>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Class / Standard *</label>
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="" disabled>Select your class</option>
                    <option value="11th Commerce">11th Commerce</option>
                    <option value="12th Commerce">12th Commerce</option>
                    <option value="B.Com (FY/SY/TY)">B.Com (FY/SY/TY)</option>
                    <option value="M.Com">M.Com</option>
                    <option value="Tally Classes">Tally Classes</option>
                    <option value="CA Foundation">CA Foundation</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleFormChange}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Message (Optional)</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleFormChange}
                    rows={3}
                    placeholder="Any questions about admissions?"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className={`submit-btn ${formStatus === 'loading' ? 'loading' : ''}`}
                  disabled={formStatus === 'loading'}
                >
                  {formStatus === 'loading' ? '⏳ Sending...' : '📩 Send Enquiry'}
                </button>
                <p className="form-note">
                  💬 On submit, you'll be redirected to WhatsApp to confirm your enquiry
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-logo">Mahavir <span>Classes</span></div>
          <p className="footer-tagline">Premier Commerce Coaching in Chalisgaon since 2010</p>

          {/* Social Media Links */}
          <div className="social-links">
            <a href="https://www.instagram.com/switysarafjain?igsh=djg4bnNoem9zcWhh" target="_blank" rel="noopener noreferrer" className="social-btn instagram" title="Follow on Instagram">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>
            <a href="https://www.facebook.com/share/1A86cQhxoy/" target="_blank" rel="noopener noreferrer" className="social-btn facebook" title="Follow on Facebook">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
            <a href="https://youtu.be/4LiGeocXJCw?si=xeJyDEu7R-IMH6tR" target="_blank" rel="noopener noreferrer" className="social-btn youtube" title="Watch on YouTube">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
            <a href="https://wa.me/917769007654" target="_blank" rel="noopener noreferrer" className="social-btn whatsapp" title="Chat on WhatsApp">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </a>
          </div>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#courses">Courses</a>
            <a href="#results">Results</a>
            <a href="#contact">Contact</a>
          </div>
          <p className="footer-copy">© 2024 Mahavir Classes. All rights reserved.</p>
        </div>
      </footer>

      {/* Floating CTA with WhatsApp Widget */}
      <div className="floating-cta">
        <div className="whatsapp-widget">
          <div className="whatsapp-popup">
            <div className="popup-header">
              <span>💬</span> Chat with us!
            </div>
            <div className="popup-body">
              Hi! 👋 Have questions about admissions? Click to chat on WhatsApp!
            </div>
          </div>
          <a href="https://wa.me/917769007654?text=Hi!%20I%20am%20interested%20in%20your%20courses.%20Please%20share%20details."
            className="float-btn whatsapp"
            title="Chat on WhatsApp"
            target="_blank"
            rel="noopener noreferrer">
            💬
          </a>
        </div>
        <a href="tel:+917769007654" className="float-btn phone" title="Call Now">📞</a>
      </div>
    </>
  )
}

export default App
