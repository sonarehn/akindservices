import { useState, type FormEvent } from 'react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useBom } from '../context/BomContext';
import { CONTACT_INFO } from '../data/catalog';
import type { PageId } from '../types';

interface BomDrawerProps {
  onNavigate: (page: PageId) => void;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function BomDrawer({ onNavigate }: BomDrawerProps) {
  const { items, isDrawerOpen, setDrawerOpen, updateQty, removeItem, clearBom, estimatedTotalInr, addRecentRef } =
    useBom();
  const { getToken, user } = useAuth();

  const [companyName, setCompanyName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!isDrawerOpen) return null;

  const handleSubmitBom = async (e: FormEvent) => {
    e.preventDefault();
    const digits = contactPhone.replace(/\D/g, '');
    if (!companyName.trim()) {
      setErrorMsg('Please enter your company or contact name.');
      return;
    }
    if (digits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const token = await getToken();
      const brandSummary = Array.from(new Set(items.map((i) => i.brand))).join(', ');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          brand: `BOM (${items.length} items): ${brandSummary}`,
          companyName: companyName.trim(),
          contactPhone: contactPhone.trim(),
          contactEmail: (contactEmail.trim() || user?.email || ''),
          notes:
            notes.trim() ||
            items.map((i) => `${i.quantity}x ${i.sku} (${i.name})`).join('; '),
          itemsJson: JSON.stringify(items),
          estimatedTotalInr,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit BOM quote.');
      }

      addRecentRef({
        referenceCode: data.quote.referenceCode,
        phone: contactPhone.trim(),
        type: 'quote',
        title: `BOM (${items.length} SKUs)`,
      });
      setSubmittedRef(data.quote.referenceCode);
      clearBom();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit BOM request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedRef(null);
    setErrorMsg('');
    setDrawerOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-on-surface/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bom-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-lg bg-surface-container-lowest h-full flex flex-col border-l border-outline-variant shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-5 py-4 bg-gradient-to-r from-[#0B1B36] to-[#132E5B] text-white">
          <div>
            <h2 id="bom-drawer-title" className="font-headline text-title-lg text-white">
              BOM Quote List
            </h2>
            <p className="font-body text-body-md text-inverse-on-surface/80">
              Consolidate multi-brand stock for single GST dispatch
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close BOM drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {submittedRef ? (
            <div className="rounded border border-tertiary/40 bg-surface-container-low p-5 flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 text-tertiary font-title text-title-md">
                <span className="material-symbols-outlined" aria-hidden="true">
                  check_circle
                </span>
                <span>BOM Quote Logged in Database</span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Your multi-brand Bill of Materials has been assigned reference code:
              </p>
              <div className="rounded border border-primary/30 bg-surface-container-lowest px-4 py-3 font-mono text-title-lg text-primary tabular-nums text-center">
                {submittedRef}
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Save this reference code to track live quote pricing &amp; dispatch status from the
                Contact &amp; Track page, or call {CONTACT_INFO.phoneDisplay}.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onNavigate('contact');
                  }}
                  className="rounded-full bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container"
                >
                  Track Inquiry Status
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full border border-outline-variant px-5 py-2.5 font-label text-label-lg text-on-surface"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <span className="material-symbols-outlined text-5xl text-outline" aria-hidden="true">
                inventory_2
              </span>
              <h3 className="font-title text-title-lg text-on-surface">Your BOM list is empty</h3>
              <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                Browse live OEM stock on the Products &amp; Stock page and click &ldquo;Add to BOM&rdquo;
                on any switchgear, cable, or safety SKU.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onNavigate('products');
                }}
                className="mt-2 rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-container"
              >
                Browse Live Stock
              </button>
            </div>
          ) : (
            <>
              <div className="divide-y divide-outline-variant rounded border border-outline-variant bg-surface">
                {items.map((item) => (
                  <div key={item.sku} className="p-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <BrandLogo brandKey={item.brand} size="sm" className="mt-0.5" />
                      <div className="min-w-0">
                        <div className="font-title text-title-md text-on-surface leading-snug">
                          {item.name}
                        </div>
                        <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {item.sku} · {item.specRating}
                        </div>
                        <div className="font-body text-body-md text-primary font-bold tabular-nums mt-0.5">
                          {formatInr(item.unitPriceInr)} / unit
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="inline-flex items-center rounded border border-outline-variant bg-surface-container-lowest">
                        <button
                          type="button"
                          onClick={() => updateQty(item.sku, item.quantity - 1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="h-8 w-8 flex items-center justify-center text-on-surface hover:bg-surface-container-low"
                        >
                          -
                        </button>
                        <span className="px-2.5 font-mono text-mono-sm tabular-nums text-on-surface">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.sku, item.quantity + 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="h-8 w-8 flex items-center justify-center text-on-surface hover:bg-surface-container-low"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.sku)}
                        className="font-label text-label-md text-error hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded border border-primary/20 bg-surface-container-low p-4 flex items-center justify-between">
                <div>
                  <div className="font-label text-label-md text-on-surface-variant">
                    INDICATIVE ESTIMATE (EX-GST)
                  </div>
                  <div className="font-body text-label-md text-on-surface-variant">
                    Final project discount applied by Kalmeshwar desk
                  </div>
                </div>
                <div className="font-headline text-headline-md text-primary tabular-nums">
                  {formatInr(estimatedTotalInr)}
                </div>
              </div>

              <form onSubmit={handleSubmitBom} className="flex flex-col gap-3.5 border-t border-outline-variant pt-4" noValidate>
                <h3 className="font-title text-title-md text-on-surface">
                  Dispatch &amp; Quote Details
                </h3>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded border border-error bg-error-container px-3 py-2 text-on-error-container font-body text-body-md"
                  >
                    {errorMsg}
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company / Plant Name *"
                  className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Mobile (+91) *"
                    className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery MIDC location or special cable cut lengths..."
                  className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-primary py-3 font-label text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Submitting BOM to Desk...' : 'Submit BOM Quote Request'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
