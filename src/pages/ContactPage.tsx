import { useState } from 'react';
import { Send } from 'lucide-react';
import { Title } from '../components/Title';
import { contact } from '../utils/supabase/client';
import { links } from '../data/profile';
import { world } from '../world/world';

const ways = [
  { label: 'Email', value: links.email, href: `mailto:${links.email}` },
  { label: 'LinkedIn', value: 'linkedin.com/in/apurbo-barua17', href: links.linkedin },
  { label: 'GitHub', value: 'github.com/ApurboBarua17', href: links.github },
];

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      const response = await fetch('https://formspree.io/f/mzdqrbor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _replyto: formData.email,
        }),
      });

      if (!response.ok) {
        throw new Error(`Formspree ${response.status}`);
      }

      // Best-effort backup write to Supabase KV — don't block UX if it fails
      contact.submit({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      }).catch(() => {});

      world.strike(0);
      setIsSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError('Failed to send message. Please try again or contact me directly via email.');
      console.error('Contact form error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="side [--open:8svh]" data-shot>
      <div className="wrap min-h-svh pt-32 lg:pb-40 lg:pt-36">
        <Title className="title-long">Let's Connect</Title>
        <p className="lead mt-6 max-w-xl">
          I'm looking for software, AI/ML, data, business intelligence and business analyst roles. If you're hiring, I'd like to hear
          from you.
        </p>

      <div className="mt-10 lg:max-w-[600px]" data-solid>
        <div className="panel">
          {isSubmitted ? (
            <div role="status" className="py-10">
              <h2 className="subheading">Message Sent!</h2>
              <p className="mt-2 text-dim">Thank you for reaching out. I'll get back to you soon.</p>
              <button type="button" className="button-quiet mt-6" onClick={() => setIsSubmitted(false)}>
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              <p className="text-dim sm:col-span-2">Fill out the form below and I'll get back to you within 24 hours.</p>
              <label className="grid gap-1.5" htmlFor="name">
                <span className="font-semibold">Name</span>
                <input id="name" name="name" type="text" autoComplete="name" required className="field" value={formData.name} onChange={handleInputChange} />
              </label>
              <label className="grid gap-1.5" htmlFor="email">
                <span className="font-semibold">Email</span>
                <input id="email" name="email" type="email" autoComplete="email" required className="field" value={formData.email} onChange={handleInputChange} />
              </label>
              <label className="grid gap-1.5 sm:col-span-2" htmlFor="subject">
                <span className="font-semibold">Subject</span>
                <input id="subject" name="subject" type="text" required className="field" value={formData.subject} onChange={handleInputChange} />
              </label>
              <label className="grid gap-1.5 sm:col-span-2" htmlFor="message">
                <span className="font-semibold">Message</span>
                <textarea id="message" name="message" required rows={5} className="field resize-y" value={formData.message} onChange={handleInputChange} />
              </label>
              {error && (
                <p role="alert" className="font-medium text-[#ffd0d6] sm:col-span-2">
                  {error}
                </p>
              )}
              <button type="submit" disabled={isSubmitting} className="button sm:justify-self-start">
                <Send size={18} aria-hidden="true" />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
        <dl className="panel mt-4 grid gap-4">
          {ways.map((way) => (
            <div key={way.label} className="grid gap-x-4 sm:grid-cols-[110px_1fr]">
              <dt className="text-dim">{way.label}</dt>
              <dd>
                <a href={way.href} className="link break-all" {...(way.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                  {way.value}
                </a>
              </dd>
            </div>
          ))}
          <div className="grid gap-x-4 sm:grid-cols-[110px_1fr]">
            <dt className="text-dim">Location</dt>
            <dd className="font-semibold">Tucson, Arizona</dd>
          </div>
        </dl>
      </div>
      </div>
    </section>
  );
}
