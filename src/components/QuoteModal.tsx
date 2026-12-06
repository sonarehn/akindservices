import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBom } from '../context/BomContext';
import { CONTACT_INFO } from '../data/catalog';
import type { PageId } from '../types';

interface QuoteModalProps {
  isOpen: boolean;
  initialBrand: string;
  onClose: () => void;
  onNavigate?: (page: PageId) => void;
}

export function QuoteModal({ isOpen, initialBrand, onClose, onNavigate }: QuoteModalProps) {
  const { getToken, user } = useAuth();
  const { addRecentRef } = useBom();

  const [brand, setBrand] = useState(initialBrand);
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBrand(initialBrand || 'General Inquiry');
      setSubmittedRef(null);
      setErrorMsg('');
      if (user?.email && !email) {
        setEmail(user.email);
      }
    }
  }, [isOpen, initialBrand, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!brand.trim() || !company.trim()) {
      setErrorMsg('Please enter the required brand and company/contact name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile or landline number.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const token = await getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          brand: brand.trim(),
          companyName: company.trim(),
          contactPhone: phone.trim(),
          contactEmail: email.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit quote inquiry.');
      }

      addRecentRef({
        referenceCode: data.quote.referenceCode,
        phone: phone.trim(),
        type: 'quote',
        title: brand.trim(),
      });
      setSubmittedRef(data.quote.referenceCode);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit quote inquiry right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-surface/60 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-lg sm:rounded border border-outline-variant bg-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5 shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <h3 id="quote-modal-title" className="font-headline text-title-lg sm:text-headline-md text-on-surface">
              Request industrial quote
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Saved directly to our Nagpur procurement desk with live reference tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {submittedRef ? (
          <div className="flex flex-col items-start gap-3 py-2">
            <div className="inline-flex items-center gap-2 text-tertiary font-title text-title-md">
              <span className="material-symbols-outlined" aria-hidden="true">
                check_circle
              </span>
              <span>Quote inquiry logged</span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Inquiry for <strong className="text-on-surface">{brand}</strong> from{' '}
              <strong className="text-on-surface">{company}</strong> has been logged. Your live
              tracking reference code is:
            </p>
            <div className="w-full rounded border border-primary/30 bg-surface-container-low px-4 py-2.5 text-center font-mono text-title-lg text-primary tabular-nums">
              {submittedRef}
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Our Kalmeshwar desk will reach out at{' '}
              <span className="font-mono text-mono-sm tabular-nums">{phone}</span>. Urgent
              breakdown supply? Call {CONTACT_INFO.phoneDisplay}.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 w-full sm:w-auto">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('contact');
                  }}
                  className="flex-1 sm:flex-initial rounded-full border border-primary/30 bg-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-primary hover:bg-surface-container-low transition-colors"
                >
                  Track status
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container transition-colors duration-state-change"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded border border-error bg-error-container px-3.5 py-2.5 text-on-error-container font-body text-body-md"
              >
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  error
                </span>
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quote-brand" className="font-label text-label-md text-on-surface">
                Brand or Category
              </label>
              <input
                id="quote-brand"
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="quote-company" className="font-label text-label-md text-on-surface">
                  Company / Name
                </label>
                <input
                  id="quote-company"
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Vidarbha Agro Mills"
                  className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="quote-phone" className="font-label text-label-md text-on-surface">
                  Phone Number
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quote-email" className="font-label text-label-md text-on-surface">
                Email Address (optional)
              </label>
              <input
                id="quote-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="procurement@company.in"
                className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quote-notes" className="font-label text-label-md text-on-surface">
                Part Numbers / Quantity
              </label>
              <textarea
                id="quote-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Specify ratings, cable size, or quantities..."
                className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="hidden sm:inline-flex rounded-full border border-outline-variant px-5 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto rounded-full bg-primary px-6 py-3 sm:py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-60 transition-colors duration-state-change"
              >
                {submitting ? 'Submitting...' : 'Submit quote request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
