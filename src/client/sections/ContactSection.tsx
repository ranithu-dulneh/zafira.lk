import { useState, type FormEvent } from 'react';
import { submitInquiry } from '../api';
import { Reveal } from '../components/Reveal';
import type { InquiryBranch, SiteSettings } from '../types';

interface ContactSectionProps {
  settings: SiteSettings;
}

const BRANCH_OPTIONS: Array<{ value: InquiryBranch; label: string; description: string; icon: string }> = [
  {
    value: 'studio',
    label: 'Zafira Studio',
    description: 'Custom web platforms, LMS & bespoke engineering',
    icon: 'code',
  },
  {
    value: 'saas',
    label: 'Zafira SaaS',
    description: 'Product demos, early access & enterprise onboarding',
    icon: 'hub',
  },
  {
    value: 'jewellery',
    label: 'Zafira Jewellery',
    description: 'Bespoke pieces, private viewing & retail concierge',
    icon: 'diamond',
  },
  {
    value: 'general',
    label: 'General Inquiry',
    description: 'Partnerships & Zafira Venture Group matters',
    icon: 'handshake',
  },
];

export function ContactSection({ settings }: ContactSectionProps) {
  const [branch, setBranch] = useState<InquiryBranch>('studio');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitInquiry({ branch, name, email, company, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-section-heading"
      className="scroll-mt-20 border-t border-outline-variant bg-surface-alt py-section"
    >
      <Reveal>
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Column: Editorial Intro & Branch Quick Selectors */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <span className="inline-flex self-start items-center rounded-full border border-outline-variant bg-surface-pill px-gutter-md py-gutter-xs text-on-surface">
              <span className="font-label text-label-micro uppercase">
                CONNECT • ZAFIRA VENTURE GROUP
              </span>
            </span>

            <h2
              id="contact-section-heading"
              className="font-headline text-headline-lg text-on-surface text-balance"
            >
              Start a conversation across any Zafira branch.
            </h2>

            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Select the venture you would like to reach, or send a direct email to our Studio or
              SaaS support desks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter-sm">
            {BRANCH_OPTIONS.map((opt) => {
              const active = branch === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setBranch(opt.value);
                    setSubmitted(false);
                  }}
                  className={`text-left rounded-md border p-gutter-md transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'border-primary bg-surface-container'
                      : 'border-outline-variant bg-surface hover:border-accent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors ${
                          active
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-pill text-accent border-outline-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                          {opt.icon}
                        </span>
                      </span>
                      <span className="font-title text-title-md text-on-surface">{opt.label}</span>
                    </div>
                    {active && (
                      <span className="font-mono text-mono-sm text-accent">Selected</span>
                    )}
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant pt-gutter-xs">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs font-mono text-mono-sm text-on-surface-variant">
            <a
              href={`mailto:${settings.studio_email}`}
              className="hover:text-on-surface transition-colors"
            >
              {settings.studio_email}
            </a>
            <span aria-hidden="true">•</span>
            <a
              href={`mailto:${settings.support_email}`}
              className="hover:text-on-surface transition-colors"
            >
              {settings.support_email}
            </a>
          </div>
        </div>

        {/* Right Column: Inline Inquiry Form */}
        <div className="lg:col-span-7 editorial-card rounded-md border border-outline-variant bg-surface-container p-gutter-xl">
          {submitted ? (
            <div className="flex flex-col gap-gutter-md py-gutter-lg">
              <div className="rounded border border-outline-variant bg-status-live-bg p-gutter-md flex items-center gap-gutter-sm text-status-live">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                <span className="font-body text-body-md">
                  Your inquiry has been received. Our team will respond shortly.
                </span>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-full border border-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-primary hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="contact-name"
                    className="font-label text-label-micro uppercase text-on-surface-variant"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nadia Perera"
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="contact-email"
                    className="font-label text-label-micro uppercase text-on-surface-variant"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="contact-company"
                    className="font-label text-label-micro uppercase text-on-surface-variant"
                  >
                    Company (Optional)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Holdings"
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="contact-subject"
                    className="font-label text-label-micro uppercase text-on-surface-variant"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Project scope or product question"
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="contact-message"
                  className="font-label text-label-micro uppercase text-on-surface-variant"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a brief overview of what you need..."
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none resize-none"
                />
              </div>

              {error && (
                <p className="font-body text-body-md text-red-700" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between gap-gutter-md pt-gutter-xs">
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  Routing to: <strong className="text-on-surface uppercase">{branch}</strong>
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover disabled:opacity-60 transition-colors duration-state-change cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Message →'}
                </button>
              </div>
            </form>
          )}
        </div>
        </div>
      </Reveal>
    </section>
  );
}
