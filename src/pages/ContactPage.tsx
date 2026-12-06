import { useEffect, useState, type FormEvent } from 'react';
import { formatInr } from '../components/BomDrawer';
import { useAuth } from '../context/AuthContext';
import { useBom } from '../context/BomContext';
import { CONTACT_INFO, ENGINEERING_SERVICES, TEAM_LINES } from '../data/catalog';
import type { BomLineItem } from '../types';

interface ContactPageProps {
  prefillService?: string;
  prefillScope?: string;
  onClearPrefill?: () => void;
}

interface TrackedInquiryResult {
  type: 'quote' | 'inspection';
  referenceCode: string;
  title: string;
  companyName: string;
  status: string;
  assignedTo: string;
  estimatedTotalInr?: number;
  siteLocation?: string;
  preferredDate?: string | null;
  notes?: string | null;
  internalNotes?: string | null;
  itemsJson?: string | null;
  createdAt: string;
  updatedAt: string;
}

const QUOTE_STEPS = [
  { key: 'new', label: 'Submitted' },
  { key: 'quoted', label: 'Quoted' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'completed', label: 'Completed' },
];

const INSPECTION_STEPS = [
  { key: 'pending', label: 'Requested' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export function ContactPage({ prefillService, prefillScope, onClearPrefill }: ContactPageProps) {
  const { getToken, user } = useAuth();
  const { recentRefs, addRecentRef } = useBom();

  const [formMode, setFormMode] = useState<'inspection' | 'quote'>('inspection');
  const [serviceType, setServiceType] = useState(
    prefillService || ENGINEERING_SERVICES[0].title
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [siteLocation, setSiteLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState(prefillScope || '');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Reference Tracker state
  const [trackRef, setTrackRef] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedResult, setTrackedResult] = useState<TrackedInquiryResult | null>(null);

  useEffect(() => {
    if (prefillService) {
      setFormMode('inspection');
      setServiceType(prefillService);
    }
    if (prefillScope) {
      setMessage(prefillScope);
    }
    if (prefillService || prefillScope) {
      onClearPrefill?.();
    }
  }, [prefillService, prefillScope, onClearPrefill]);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) {
      setErrorMsg('Please enter your name or company.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (email.trim() && !emailPattern.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (formMode === 'inspection' && !siteLocation.trim()) {
      setErrorMsg('Please enter your plant or project site location.');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please include your BOM details, brands, or contracting scope.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const token = await getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      if (formMode === 'inspection') {
        const res = await fetch('/api/inspections', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            serviceType,
            companyName: name.trim(),
            contactPhone: phone.trim(),
            contactEmail: email.trim() || null,
            siteLocation: siteLocation.trim(),
            preferredDate: preferredDate || null,
            scopeDetails: message.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to schedule site inspection.');
        const refCode = data.inspection.referenceCode as string;
        addRecentRef({
          referenceCode: refCode,
          phone: phone.trim(),
          type: 'inspection',
          title: serviceType,
        });
        setSubmittedRef(refCode);
        setTrackRef(refCode);
        setTrackPhone(cleanedPhone.slice(-4));
      } else {
        const res = await fetch('/api/quotes', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            brand: serviceType,
            companyName: name.trim(),
            contactPhone: phone.trim(),
            contactEmail: email.trim() || null,
            notes: message.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to submit quote inquiry.');
        const refCode = data.quote.referenceCode as string;
        addRecentRef({
          referenceCode: refCode,
          phone: phone.trim(),
          type: 'quote',
          title: serviceType,
        });
        setSubmittedRef(refCode);
        setTrackRef(refCode);
        setTrackPhone(cleanedPhone.slice(-4));
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setSiteLocation('');
    setPreferredDate('');
    setMessage('');
    setErrorMsg('');
    setSubmittedRef(null);
  };

  const runTrackLookup = async (refVal: string, phoneVal: string) => {
    const cleanedRef = refVal.trim();
    const cleanedDigits = phoneVal.replace(/\D/g, '');
    if (!cleanedRef) {
      setTrackError('Enter a reference code (e.g. AKQ-2026-1041 or AKI-2026-2011).');
      return;
    }
    if (cleanedDigits.length < 4) {
      setTrackError('Enter at least the last 4 digits of the registered mobile number.');
      return;
    }

    setTracking(true);
    setTrackError('');
    try {
      const params = new URLSearchParams({
        ref: cleanedRef,
        phone: cleanedDigits,
      });
      const res = await fetch(`/api/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Inquiry not found.');
      }
      setTrackedResult(data.inquiry);
    } catch (err: unknown) {
      setTrackedResult(null);
      setTrackError(err instanceof Error ? err.message : 'Unable to track reference code.');
    } finally {
      setTracking(false);
    }
  };

  const handleTrackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runTrackLookup(trackRef, trackPhone);
  };

  let parsedBomItems: BomLineItem[] = [];
  if (trackedResult?.itemsJson) {
    try {
      const parsed = JSON.parse(trackedResult.itemsJson);
      if (Array.isArray(parsed)) parsedBomItems = parsed;
    } catch {
      parsedBomItems = [];
    }
  }

  const timelineSteps =
    trackedResult?.type === 'inspection' ? INSPECTION_STEPS : QUOTE_STEPS;
  const currentStepIdx = trackedResult
    ? timelineSteps.findIndex((s) => s.key === trackedResult.status)
    : -1;

  return (
    <section className="py-6 md:py-12 lg:py-16 bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left: Direct Contacts, Address & Live Reference Tracker */}
          <div className="lg:col-span-5 flex flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-secondary tracking-wider">
                PROCUREMENT &amp; ENGINEERING DESK
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                Contact &amp; Inquiry Tracker
              </h1>
              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant">
                Schedule an electrical site visit, submit a BOM quote, or track your existing
                reference number live.
              </p>
            </div>

            <div className="rounded border border-outline-variant bg-surface-container-lowest p-4 md:p-6 flex flex-col gap-4 shadow-xs">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                  location_on
                </span>
                <div>
                  <h2 className="font-title text-title-md text-on-surface">
                    Office &amp; Dispatch Address
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {CONTACT_INFO.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-4 border-t border-outline-variant">
                <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                  mail
                </span>
                <div>
                  <h2 className="font-title text-title-md text-on-surface">Email</h2>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="font-mono text-mono-sm text-primary hover:underline"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Team Direct Lines */}
            <div className="rounded border border-outline-variant bg-surface-container-lowest p-4 md:p-6 flex flex-col gap-3 md:gap-4 shadow-xs">
              <h2 className="font-title text-title-md text-on-surface">Direct Team Lines</h2>
              <div className="grid grid-cols-2 gap-2.5 md:gap-3">
                {TEAM_LINES.map((line) => (
                  <a
                    key={line.label}
                    href={line.phoneHref}
                    className="rounded border border-outline-variant bg-surface-container-low/50 p-3 flex flex-col gap-0.5 hover:border-primary transition-colors duration-state-change"
                  >
                    <span className="font-label text-label-md text-on-surface-variant">
                      {line.label}
                    </span>
                    <span className="font-mono text-mono-sm text-primary tabular-nums">
                      {line.phoneDisplay}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Site Inspection / Quote Form */}
          <div id="inquiry-form" className="lg:col-span-7">
            <div className="rounded border border-outline-variant bg-surface-container-lowest p-5 md:p-8 flex flex-col gap-5 md:gap-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant pb-4">
                <div>
                  <h2 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                    {formMode === 'inspection'
                      ? 'Schedule Site Inspection'
                      : 'Submit Direct Quote / BOM'}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Receive a live reference number immediately upon submission.
                  </p>
                </div>

                <div className="inline-flex rounded border border-outline-variant bg-surface p-0.5 self-start shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode('inspection');
                      setSubmittedRef(null);
                    }}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors ${
                      formMode === 'inspection'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Site Inspection
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormMode('quote');
                      setSubmittedRef(null);
                    }}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors ${
                      formMode === 'quote'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Material Quote
                  </button>
                </div>
              </div>

              {submittedRef ? (
                <div className="flex flex-col gap-3 rounded border border-tertiary/40 bg-surface-container-low p-5">
                  <div className="inline-flex items-center gap-2 text-tertiary font-title text-title-md">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      check_circle
                    </span>
                    <span>
                      {formMode === 'inspection'
                        ? 'Site inspection request scheduled'
                        : 'Material quote logged'}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Thank you, <strong className="text-on-surface">{name}</strong>. Your reference
                    number is:
                  </p>
                  <div className="rounded border border-primary/30 bg-surface-container-lowest px-4 py-3 text-center font-mono text-title-lg text-primary tabular-nums">
                    {submittedRef}
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Our Kalmeshwar engineering desk will reach out on{' '}
                    <span className="font-mono text-mono-sm tabular-nums">{phone}</span>.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const trackerEl = document.getElementById('tracker-panel');
                        trackerEl?.scrollIntoView({ behavior: 'smooth' });
                        runTrackLookup(submittedRef, phone);
                      }}
                      className="rounded-full bg-primary px-5 py-2 font-label text-label-lg text-on-primary hover:bg-primary-container"
                    >
                      View Live Status Below
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-2 font-label text-label-lg text-on-surface hover:bg-surface-container-low"
                    >
                      Submit another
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
                    <label htmlFor="c-service" className="font-label text-label-md text-on-surface">
                      {formMode === 'inspection' ? 'Engineering Service Type' : 'Brand / Material Category'}
                    </label>
                    {formMode === 'inspection' ? (
                      <select
                        id="c-service"
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                      >
                        {ENGINEERING_SERVICES.map((svc) => (
                          <option key={svc.id} value={svc.title}>
                            {svc.title}
                          </option>
                        ))}
                        <option value="Custom Plant Electrification Survey">
                          Custom Plant Electrification Survey
                        </option>
                      </select>
                    ) : (
                      <input
                        id="c-service"
                        type="text"
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        placeholder="e.g. Siemens Switchgear & Polycab XLPE Cables"
                        className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="c-name" className="font-label text-label-md text-on-surface">
                        Your Name / Company
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Vidarbha Agro Mills"
                        className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="c-phone" className="font-label text-label-md text-on-surface">
                        Mobile Number
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {formMode === 'inspection' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-site" className="font-label text-label-md text-on-surface">
                          Site / MIDC Location
                        </label>
                        <input
                          id="c-site"
                          type="text"
                          required
                          value={siteLocation}
                          onChange={(e) => setSiteLocation(e.target.value)}
                          placeholder="e.g. MIDC Kalmeshwar / Hingna"
                          className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="c-date" className="font-label text-label-md text-on-surface">
                          Preferred Visit Date (optional)
                        </label>
                        <input
                          id="c-date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-email" className="font-label text-label-md text-on-surface">
                      Email Address (optional)
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="procurement@company.in"
                      className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="c-msg" className="font-label text-label-md text-on-surface">
                      {formMode === 'inspection' ? 'Engineering Scope / Load Details' : 'Message / BOM Details'}
                    </label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify transformer/cable ratings, switchgear frame, or contracting scope..."
                      className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 font-label text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-60 transition-colors duration-state-change"
                    >
                      {submitting
                        ? 'Submitting...'
                        : formMode === 'inspection'
                          ? 'Schedule Site Inspection'
                          : 'Submit Quote Inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Reference Tracker Panel */}
        <div
          id="tracker-panel"
          className="rounded border border-primary/25 bg-surface-container-lowest p-5 md:p-8 shadow-sm flex flex-col gap-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline-variant pb-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-primary tracking-wider">
                LIVE STATUS VERIFICATION
              </span>
              <h2 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                Track Your Quote or Site Inspection
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Enter your reference code (<span className="font-mono">AKQ-…</span> or{' '}
                <span className="font-mono">AKI-…</span>) and the last 4 digits of your registered
                phone number.
              </p>
            </div>

            {recentRefs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-md text-on-surface-variant">
                  Recent in this session:
                </span>
                {recentRefs.map((refItem) => (
                  <button
                    key={refItem.referenceCode}
                    type="button"
                    onClick={() => {
                      const last4 = refItem.phone.replace(/\D/g, '').slice(-4);
                      setTrackRef(refItem.referenceCode);
                      setTrackPhone(last4);
                      runTrackLookup(refItem.referenceCode, last4);
                    }}
                    className="rounded border border-primary/30 bg-surface-container-low px-2.5 py-1 font-mono text-mono-sm text-primary hover:bg-primary hover:text-on-primary transition-colors tabular-nums"
                  >
                    {refItem.referenceCode}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleTrackSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5 flex flex-col gap-1.5">
              <label htmlFor="track-ref" className="font-label text-label-md text-on-surface">
                Reference Code
              </label>
              <input
                id="track-ref"
                type="text"
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                placeholder="e.g. AKQ-2026-1041"
                className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm text-on-surface uppercase focus:border-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4 flex flex-col gap-1.5">
              <label htmlFor="track-phone" className="font-label text-label-md text-on-surface">
                Last 4 Digits of Phone
              </label>
              <input
                id="track-phone"
                type="tel"
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder="e.g. 8884"
                className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm tabular-nums text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={tracking}
                className="w-full rounded-full bg-secondary py-2.5 px-5 font-label text-label-lg text-on-secondary hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {tracking ? 'Checking...' : 'Check Status'}
              </button>
            </div>
          </form>

          {trackError && (
            <div
              role="alert"
              className="rounded border border-error bg-error-container px-4 py-3 text-on-error-container font-body text-body-md"
            >
              {trackError}
            </div>
          )}

          {trackedResult && (
            <div className="rounded border border-outline-variant bg-surface-container-low/50 p-5 flex flex-col gap-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-outline-variant pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-title-md text-primary tabular-nums">
                      {trackedResult.referenceCode}
                    </span>
                    <span className="font-label text-label-md text-secondary">
                      · {trackedResult.type === 'inspection' ? 'Site Inspection' : 'Material Quote'}
                    </span>
                  </div>
                  <h3 className="font-title text-title-lg text-on-surface mt-0.5">
                    {trackedResult.title} — {trackedResult.companyName}
                  </h3>
                </div>
                <div className="text-left md:text-right">
                  <div className="font-label text-label-md text-on-surface-variant">
                    Assigned Desk / Engineer
                  </div>
                  <div className="font-title text-title-md text-on-surface">
                    {trackedResult.assignedTo}
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {timelineSteps.map((step, idx) => {
                  const isDone = currentStepIdx >= idx;
                  const isCurrent = currentStepIdx === idx;
                  return (
                    <div
                      key={step.key}
                      className={`rounded border p-3 flex items-center gap-2.5 ${
                        isCurrent
                          ? 'border-primary bg-surface-container-lowest shadow-xs'
                          : isDone
                            ? 'border-[#16A34A]/40 bg-surface-container-lowest'
                            : 'border-outline-variant bg-surface opacity-60'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-title-md ${
                          isDone ? 'text-[#16A34A]' : 'text-on-surface-variant'
                        }`}
                        aria-hidden="true"
                      >
                        {isDone ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      <span className="font-label text-label-md text-on-surface">
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-body-md">
                {trackedResult.estimatedTotalInr !== undefined && trackedResult.estimatedTotalInr > 0 && (
                  <div className="rounded border border-outline-variant bg-surface-container-lowest p-3.5">
                    <div className="font-label text-label-md text-on-surface-variant">
                      ESTIMATED QUOTE VALUE (EX-GST)
                    </div>
                    <div className="font-headline text-title-lg text-primary tabular-nums mt-0.5">
                      {formatInr(trackedResult.estimatedTotalInr)}
                    </div>
                  </div>
                )}

                {trackedResult.siteLocation && (
                  <div className="rounded border border-outline-variant bg-surface-container-lowest p-3.5">
                    <div className="font-label text-label-md text-on-surface-variant">
                      SITE LOCATION &amp; DATE
                    </div>
                    <div className="font-body text-body-md text-on-surface mt-0.5">
                      {trackedResult.siteLocation}
                      {trackedResult.preferredDate ? ` · ${trackedResult.preferredDate}` : ''}
                    </div>
                  </div>
                )}

                {(trackedResult.notes || trackedResult.internalNotes) && (
                  <div className="md:col-span-2 rounded border border-outline-variant bg-surface-container-lowest p-3.5 flex flex-col gap-1">
                    <div className="font-label text-label-md text-on-surface-variant">
                      SCOPE &amp; DESK REMARKS
                    </div>
                    {trackedResult.notes && (
                      <p className="font-body text-body-md text-on-surface">{trackedResult.notes}</p>
                    )}
                    {trackedResult.internalNotes && (
                      <p className="font-body text-body-md text-primary mt-1">
                        Desk Update: {trackedResult.internalNotes}
                      </p>
                    )}
                  </div>
                )}

                {parsedBomItems.length > 0 && (
                  <div className="md:col-span-2 rounded border border-outline-variant bg-surface-container-lowest p-3.5">
                    <div className="font-label text-label-md text-on-surface-variant mb-2">
                      BOM LINE ITEMS
                    </div>
                    <div className="divide-y divide-outline-variant">
                      {parsedBomItems.map((item) => (
                        <div key={item.sku} className="py-1.5 flex items-center justify-between gap-2 text-body-md">
                          <span className="text-on-surface">
                            <span className="font-mono text-mono-sm text-primary">{item.sku}</span> —{' '}
                            {item.name}
                          </span>
                          <span className="font-mono text-mono-sm tabular-nums text-on-surface shrink-0">
                            {item.quantity} &times; {formatInr(item.unitPriceInr)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
