import { useEffect, useState, type FormEvent } from 'react';
import { CONTACT_INFO } from '../data/catalog';

interface QuoteModalProps {
  isOpen: boolean;
  initialBrand: string;
  onClose: () => void;
}

export function QuoteModal({ isOpen, initialBrand, onClose }: QuoteModalProps) {
  const [brand, setBrand] = useState(initialBrand);
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBrand(initialBrand || 'General Inquiry');
      setSubmitted(false);
      setErrorMsg('');
    }
  }, [isOpen, initialBrand]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s\-()]/g, '');
    if (!brand.trim() || !company.trim()) {
      setErrorMsg('Please enter the required brand and company/contact name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile or landline number.');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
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
              Direct response from our Nagpur procurement desk.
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

        {submitted ? (
          <div className="flex flex-col items-start gap-3 py-3">
            <div className="inline-flex items-center gap-2 text-tertiary font-title text-title-md">
              <span className="material-symbols-outlined" aria-hidden="true">
                check_circle
              </span>
              <span>Quote inquiry logged</span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Inquiry for <strong className="text-on-surface">{brand}</strong> from{' '}
              <strong className="text-on-surface">{company}</strong> has been logged. Our Kalmeshwar desk will reach
              out at <span className="font-mono text-mono-sm tabular-nums">{phone}</span> shortly. For urgent breakdown
              supply, call {CONTACT_INFO.phoneDisplay}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container transition-colors duration-state-change"
            >
              Done
            </button>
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
                className="w-full sm:w-auto rounded-full bg-primary px-6 py-3 sm:py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container transition-colors duration-state-change"
              >
                Submit quote request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
