import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function FeedbackPortal() {
  // 1. Controlled component state variables
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('General');
  const [contactMethod, setContactMethod] = useState('');
  const [comment, setComment] = useState('');
  const [agree, setAgree] = useState(false);

  // Hover states for Star Rating UI
  const [hoverRating, setHoverRating] = useState(0);

  // 2. Inline validation error messages
  const [errors, setErrors] = useState({});
  const [formValid, setFormValid] = useState(false);

  // Feedback notifications
  const [feedbackMsg, setFeedbackMsg] = useState(null); // { type: 'success' | 'error', text: '' }
  const [submitting, setSubmitting] = useState(false);

  // Validate form in real-time as state dependencies update
  useEffect(() => {
    const newErrors = {};

    if (name.trim() && name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters long.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email format.";
    }

    if (rating === 0) {
      newErrors.rating = "Please select a rating of at least 1 star.";
    }

    if (comment.trim() && comment.trim().length < 10) {
      newErrors.comment = "Comment must be at least 10 characters long.";
    }

    if (category === 'Support' && !contactMethod) {
      newErrors.contactMethod = "Please select a preferred contact method.";
    }

    setErrors(newErrors);

    // Form is valid if fields are non-empty and there are no active validation error keys
    const isFormFilled =
      name.trim() !== '' &&
      email.trim() !== '' &&
      rating > 0 &&
      comment.trim() !== '' &&
      agree === true;

    const hasNoErrors = Object.keys(newErrors).length === 0;

    setFormValid(isFormFilled && hasNoErrors);
  }, [name, email, rating, category, contactMethod, comment, agree]);

  // Form submission handler posting dynamic payloads to backend route
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formValid) return;

    setSubmitting(true);
    setFeedbackMsg(null);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      rating,
      category,
      contactMethod: category === 'Support' ? contactMethod : undefined,
      comment: comment.trim(),
      agree,
    };

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setFeedbackMsg({ type: 'success', text: data.message });
        // Clear all fields on success
        setName('');
        setEmail('');
        setRating(0);
        setCategory('General');
        setContactMethod('');
        setComment('');
        setAgree(false);
      } else {
        setFeedbackMsg({ type: 'error', text: data.error || 'Submission failed.' });
      }
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: 'Network connection error. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mainLayout">
      <header className="header">
        <nav className="nav">
          <Link href="/" className="logo">Rate.Lab</Link>
          <span className="navBadge">Topic 10 Forms</span>
        </nav>
      </header>

      <main className="mainContent">
        <section className="hero">
          <h1 className="title">Forms & Client-side Interactivity</h1>
          <p className="subtitle">
            Practice controlled components, real-time client-side validations, and conditional views in React.
          </p>
        </section>

        <div className="card">
          {feedbackMsg && (
            <div className={`statusAlert ${feedbackMsg.type === 'success' ? 'alertSuccess' : 'alertError'}`}>
              {feedbackMsg.type === 'success' ? '☑️' : '❌'} {feedbackMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Field 1: Name (Text Input) */}
            <div className="formGroup">
              <label className="label">Your Name</label>
              <input
                type="text"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />
              {errors.name && <span className="inlineError">{errors.name}</span>}
            </div>

            {/* Field 2: Email (Email Input) */}
            <div className="formGroup">
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
              />
              {errors.email && <span className="inlineError">{errors.email}</span>}
            </div>

            {/* Field 3: Star Rating (Interactive selector) */}
            <div className="formGroup">
              <label className="label">Rate Your Experience</label>
              <div className="starsContainer">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`starButton ${star <= (hoverRating || rating) ? (hoverRating ? 'hovered' : 'active') : ''}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} Stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
              {errors.rating && <span className="inlineError">{errors.rating}</span>}
            </div>

            {/* Field 4: Category (Dropdown Select) */}
            <div className="formGroup">
              <label className="label">Feedback Category</label>
              <select
                className="select"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setContactMethod(''); // Reset contact method if category toggles
                }}
              >
                <option value="General">General Inquiry</option>
                <option value="Feedback">App Feedback</option>
                <option value="Support">Technical Support</option>
              </select>
            </div>

            {/* Field 5: Contact Preference (Conditional rendering based on category select) */}
            {category === 'Support' && (
              <div className="formGroup" style={{ animation: 'fadeIn 0.2s' }}>
                <label className="label">Preferred Contact Method</label>
                <div className="radioGroup">
                  <label className="radioLabel">
                    <input
                      type="radio"
                      name="contactPref"
                      value="Email"
                      checked={contactMethod === 'Email'}
                      onChange={(e) => setContactMethod(e.target.value)}
                      className="radioInput"
                    />
                    Email
                  </label>
                  <label className="radioLabel">
                    <input
                      type="radio"
                      name="contactPref"
                      value="Phone"
                      checked={contactMethod === 'Phone'}
                      onChange={(e) => setContactMethod(e.target.value)}
                      className="radioInput"
                    />
                    Phone
                  </label>
                </div>
                {errors.contactMethod && <span className="inlineError">{errors.contactMethod}</span>}
              </div>
            )}

            {/* Field 6: Comments (Textarea + Character Countdown) */}
            <div className="formGroup">
              <div className="counterRow">
                <label className="label">Comments</label>
                <span className="charCounter">{200 - comment.length} characters remaining</span>
              </div>
              <textarea
                className="textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, 200))} // Slice bounds input max
                placeholder="Write your comments here..."
                required
              />
              {errors.comment && <span className="inlineError">{errors.comment}</span>}
            </div>

            {/* Field 7: Agreement Checkbox */}
            <div className="formGroup" style={{ marginTop: '28px' }}>
              <label className="checkboxLabel">
                <input
                  type="checkbox"
                  className="checkboxInput"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  required
                />
                I agree to the Terms of Service and consent to having my review recorded in the mock database logs.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="btnSubmit"
              disabled={!formValid || submitting}
            >
              {submitting ? 'Submitting Feedback...' : 'Send Review'}
            </button>
          </form>
        </div>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Rate.Lab. Interactive Form Tutorials.</p>
      </footer>
    </div>
  );
}
