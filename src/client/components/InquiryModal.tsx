import { useEffect, useState, type FormEvent } from 'react';
import { submitInquiry } from '../api';
import type { InquiryBranch } from '../types';

interface InquiryModalProps {
  open: boolean;
  initialBranch: InquiryBranch;
  initialSubject?: string;
  onClose: () => void;
}

const BRANCH_OPTIONS: Array<{ value: InquiryBranch; label: string }> = [
  { value: 'studio', label: 'Zafira Studio (Custom Software)' },
  { value: 'saas', label: 'Zafira SaaS (Products / Waitlist)' },
  { value: 'jewellery', label: 'Zafira Jewellery (Fine Retail)' },
  { value: 'general', label: 'General / Venture Group' },
];

export function InquiryModal({
  open,
  initialBranch,
  initialSubject = '',
  onClose,
}: InquiryModalProps) {
  const [branch, setBranch] = useState<InquiryBranch>(initialBranch);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setBranch(initialBranch);
      setSubject(initialSubject);
      setError('');
      setSubmitted(false);
    }
  }, [open, initialBranch, initialSubject]);

  if (!open) return null;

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
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-ink-charcoal/40 backdrop-blur-[2px] p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in editorial-card w-full max-w-lg rounded-md border border-outline-variant bg-surface-container p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-micro uppercase text-accent">
              ZAFIRA VENTURE GROUP
            </span>
            <h2 id="inquiry-modal-title" className="font-headline text-headline-lg text-on-surface">
              Connect with our team
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-full border border-outline-variant p-gutter-xs text-on-surface-variant hover:border-primary hover:text-on-surface transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-gutter-md py-gutter-md">
            <div className="rounded border border-outline-variant bg-status-live-bg p-gutter-md flex items-center gap-gutter-sm text-status-live">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-md">
                Your message has been logged. Our team will follow up shortly.
              </span>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="inq-branch" className="font-label text-label-micro uppercase text-on-surface-variant">
                Branch
              </label>
              <select
                id="inq-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value as InquiryBranch)}
                className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              >
                {BRANCH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="inq-name" className="font-label text-label-micro uppercase text-on-surface-variant">
                  Full Name *
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nadia Perera"
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="inq-email" className="font-label text-label-micro uppercase text-on-surface-variant">
                  Email *
                </label>
                <input
                  id="inq-email"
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
                <label htmlFor="inq-company" className="font-label text-label-micro uppercase text-on-surface-variant">
                  Company (Optional)
                </label>
                <input
                  id="inq-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Holdings"
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="inq-subject" className="font-label text-label-micro uppercase text-on-surface-variant">
                  Subject
                </label>
                <input
                  id="inq-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project brief or product inquiry"
                  className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="inq-message" className="font-label text-label-micro uppercase text-on-surface-variant">
                Message *
              </label>
              <textarea
                id="inq-message"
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

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-outline-variant px-gutter-lg py-gutter-sm font-label text-label-lg text-on-surface-variant hover:border-primary hover:text-on-surface transition-colors duration-state-change cursor-pointer"
              >
                Cancel
              </button>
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
  );
}
