import { BrandLogo } from '../components/BrandLogo';
import { ResilientImage } from '../components/ResilientImage';
import { IMAGE_ASSETS } from '../data/catalog';

const ABOUT_PILLARS = [
  {
    id: 'oem-stock',
    icon: 'verified',
    title: 'Genuine OEM Stock',
    description:
      'Direct sourcing across 26+ trusted brands including Siemens, Schneider, L&T, Polycab, and OMRON.',
    secondary: false,
  },
  {
    id: 'contractor-supplier',
    icon: 'engineering',
    title: 'Contractor + Supplier',
    description:
      "We don't just sell parts—we design, lay cables, earth, and commission HT/LT plant infrastructure.",
    secondary: false,
  },
  {
    id: 'gst-billing',
    icon: 'receipt_long',
    title: 'Consolidated GST Billing',
    description:
      'Combine switchgear, cables, tools, and safety gear into a single procurement vendor workflow.',
    secondary: false,
  },
  {
    id: 'vidarbha-reach',
    icon: 'local_shipping',
    title: 'Kalmeshwar & Vidarbha Reach',
    description:
      'Strategic location on Katol Road serving MIDC Kalmeshwar, Hingna, Butibori, and Nagpur.',
    secondary: true,
  },
];

const SHOWCASE_PARTNERS = [
  { name: 'Siemens', category: 'Switchgear & Motors' },
  { name: 'L&T (Lauritz Knudsen)', category: 'LV/MV Automation' },
  { name: 'Schneider Electric', category: 'Circuit Protection' },
  { name: 'Polycab', category: 'Armoured Cables' },
  { name: 'OMRON', category: 'Sensors & Relays' },
  { name: 'Bajaj Electricals', category: 'Industrial LED' },
  { name: 'Crompton', category: 'Heavy-Duty Fans' },
  { name: '3M', category: 'Industrial Tapes' },
  { name: 'DeWalt', category: 'Power Tools' },
  { name: 'Stanley', category: 'Hand Tools' },
  { name: 'Hikvision', category: 'AI Surveillance' },
  { name: 'Mean Well', category: 'SMPS Power Supply' },
];

export function AboutPage() {
  return (
    <>
      {/* About Hero */}
      <section className="border-b border-outline-variant bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4 md:gap-5">
            <span className="font-label text-label-md text-secondary tracking-wider">WHO WE ARE</span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              Your industrial supply &amp; engineering partner in Nagpur
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
              Based in Kalmeshwar, Dist. Nagpur, AK Industrial Services combines authorized
              multi-brand distribution with hands-on electrical contracting—delivering efficiency,
              safety, and uptime to factories and infrastructure projects across Central India.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded border border-primary/20 bg-surface-container-lowest p-1.5 md:p-2 shadow-md">
              <ResilientImage
                src={IMAGE_ASSETS.safetyToolsBench}
                alt="Industrial tools and safety equipment at AK Industrial Services"
                className="w-full h-44 sm:h-64 md:h-72 object-cover rounded-sm"
                fallbackTitle="Industrial Tools & Safety Equipment"
                fallbackIcon="handyman"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Why AK */}
      <section className="py-6 md:py-16 bg-surface-container-low/50 border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <div className="lg:col-span-5 flex flex-col gap-3 md:gap-4 rounded border border-primary/25 bg-gradient-to-br from-[#0B1B36] to-[#132E5B] text-inverse-on-surface p-5 md:p-8 shadow-sm">
            <span className="font-label text-label-md text-[#FBBF24] tracking-wider">
              OUR MISSION
            </span>
            <h2 className="font-headline text-title-md md:text-headline-md text-white">
              Reliability at every voltage tier
            </h2>
            <p className="font-body text-body-md text-inverse-on-surface/85 text-pretty">
              We deliver genuine OEM electrical, automation, and safety components backed by
              responsive local stock and licensed engineering execution—helping industrial plants
              hit operational goals without procurement delays.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {ABOUT_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="rounded border border-outline-variant bg-surface-container-lowest p-4 md:p-6 flex flex-col gap-2 shadow-xs"
              >
                <span
                  className={`material-symbols-outlined text-title-lg md:text-headline-md ${
                    pillar.secondary ? 'text-secondary' : 'text-primary'
                  }`}
                  aria-hidden="true"
                >
                  {pillar.icon}
                </span>
                <h3 className="font-title text-title-md text-on-surface">{pillar.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Authorized OEM Logo Showcase */}
      <section className="py-8 md:py-14 bg-surface border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-primary tracking-wider">
              AUTHORIZED DEALER NETWORK
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Trusted OEM partners we represent
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {SHOWCASE_PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="flex items-center gap-3 rounded border border-outline-variant bg-surface-container-lowest p-3.5 shadow-xs"
              >
                <BrandLogo brandKey={partner.name} size="md" />
                <div className="min-w-0">
                  <div className="font-title text-title-md text-on-surface truncate">
                    {partner.name}
                  </div>
                  <div className="font-body text-label-md text-on-surface-variant truncate">
                    {partner.category}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
