import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

export function ContactPage() {
  const { data, showToast } = usePortfolio();
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const contactEmail = data?.contact.email || 'joshuathomas2722@gmail.com';
  const contactPhone = data?.contact.phone || '(+91) 9207235922';
  const contactLocation = data?.contact.location || 'Kozhikode, Kerala';

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      showToast(`Copied ${field === 'email' ? 'email address' : 'phone number'}`);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      showToast('Copy unavailable in this browser context');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setFormError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please write a brief message (at least 10 characters).');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not send message.');
      }
      setSubmittedId(json.id || 'sent');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Message sent successfully');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to send message right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <div className="border-b border-[#2B224A] pb-8">
        <p className="text-xs font-medium text-[#A799F5]">
          Freelancer · Open to Work
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Contact & Opportunities
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#B9B0D0] sm:text-base">
          Currently working as a Freelancer and open to full-time or contract Data Analyst, Power BI / Tableau, AI Operations, and Power Platform automation roles.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Direct Channels */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#A799F5]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs text-[#8A80A5]">Email</p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-0.5 block break-all text-sm font-medium text-white hover:text-[#A799F5]"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(contactEmail, 'email')}
                aria-label="Copy email address"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#B9B0D0] hover:border-[#8B7CE8] hover:text-white"
              >
                {copiedField === 'email' ? (
                  <Check className="h-4 w-4 text-[#A799F5]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="border-t border-[#2B224A] pt-5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#A799F5]" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#8A80A5]">Phone</p>
                  <p className="font-mono-num mt-0.5 text-sm font-medium text-white">
                    {contactPhone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(contactPhone, 'phone')}
                aria-label="Copy phone number"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#B9B0D0] hover:border-[#8B7CE8] hover:text-white"
              >
                {copiedField === 'phone' ? (
                  <Check className="h-4 w-4 text-[#A799F5]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="border-t border-[#2B224A] pt-5 flex items-start gap-3.5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#A799F5]" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#8A80A5]">Location</p>
                <p className="mt-0.5 text-sm font-medium text-white">
                  {contactLocation}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <a
              href={data?.contact.linkedinUrl || 'https://www.linkedin.com/in/joshuathom27/'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-[#2B224A] bg-[#140F24] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#8B7CE8]"
            >
              <span>Connect on LinkedIn</span>
              <ExternalLink className="h-4 w-4 text-[#A799F5]" aria-hidden="true" />
            </a>
            <a
              href={
                data?.contact.repoUrl ||
                'https://github.com/joshuathomas09/JoshuaThomas_Portfolio'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-[#2B224A] bg-[#140F24] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#8B7CE8]"
            >
              <span>GitHub Portfolio Repository</span>
              <ExternalLink className="h-4 w-4 text-[#A799F5]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 sm:p-8 lg:col-span-7">
          {submittedId ? (
            <div className="space-y-4 py-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#8B7CE8]/40 bg-[#1C1632] text-[#A799F5]">
                <Check className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-semibold text-white">
                Inquiry received
              </h2>
              <p className="mx-auto max-w-md text-sm text-[#B9B0D0]">
                Thank you for reaching out. You can also connect directly via{' '}
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-[#A799F5] underline underline-offset-4"
                >
                  {contactEmail}
                </a>{' '}
                for immediate follow-up.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="mt-2 inline-flex min-h-[42px] cursor-pointer items-center rounded-lg border border-[#2B224A] bg-[#1C1632] px-5 py-2 text-xs font-medium text-white hover:border-[#8B7CE8]"
              >
                Send another note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#B9B0D0]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#B9B0D0]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-[#B9B0D0]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Role inquiry, analytics project, or collaboration"
                  className="mt-2 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#B9B0D0]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about the opportunity or project..."
                  className="mt-2 w-full rounded-xl border border-[#2B224A] bg-[#0B0814] p-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8B7CE8] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7968DC] disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
