import { useState, type FormEvent } from 'react';
import { CONTACT_INFO, TEAM_LINES } from '../data/catalog';

export function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s\-()]/g, '');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) {
      setErrorMsg('Please enter your name or company.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!emailPattern.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setErrorMsg('Please include your BOM details, brands, or contracting scope.');
      return;
    }

    setErrorMsg('');
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setErrorMsg('');
    setSubmitted(false);
  };

  return (
    <section className="py-6 md:py-12 lg:py-16 bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Direct Contacts & Address */}
        <div className="lg:col-span-5 flex flex-col gap-5 md:gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-secondary tracking-wider">
              PROCUREMENT &amp; ENGINEERING DESK
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              Contact AK Industrial Services
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant">
              Reach our Kalmeshwar office directly for stock checks, bulk BOM pricing, or electrical
              contracting site visits.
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

        {/* Right: BOM / Contact Form */}
        <div id="inquiry-form" className="lg:col-span-7">
          <div className="rounded border border-outline-variant bg-surface-container-lowest p-5 md:p-8 flex flex-col gap-5 md:gap-6 shadow-sm">
            <div>
              <h2 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                Send a Quote or Service Inquiry
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Include brand names, part numbers, or project location for a same-day response.
              </p>
            </div>

            {submitted ? (
              <div className="flex flex-col gap-3 rounded border border-outline-variant bg-surface-container-low p-5">
                <div className="inline-flex items-center gap-2 text-tertiary font-title text-title-md">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Inquiry sent to AK Industrial Services</span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  Thank you, <strong className="text-on-surface">{name}</strong>. Our Kalmeshwar
                  team will contact you shortly on{' '}
                  <span className="font-mono text-mono-sm tabular-nums">{phone}</span>. For
                  immediate assistance, call {CONTACT_INFO.phoneDisplay}.
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="self-start rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-2 font-label text-label-lg text-primary hover:bg-surface-container-low transition-colors"
                >
                  Send another inquiry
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
                      placeholder="e.g. Rajesh Kulkarni"
                      className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
                      className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="c-email" className="font-label text-label-md text-on-surface">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="procurement@company.in"
                    className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="c-msg" className="font-label text-label-md text-on-surface">
                    Message / BOM Details
                  </label>
                  <textarea
                    id="c-msg"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="List required switchgear, cable sizes, brands, or contracting scope..."
                    className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 font-label text-label-lg text-on-primary hover:bg-primary-container transition-colors duration-state-change"
                  >
                    Submit inquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
