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

export function AboutPage() {
  return (
    <>
      {/* About Hero */}
      <section className="border-b border-outline-variant bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4 md:gap-5">
            <span className="font-label text-label-md text-primary tracking-wider">WHO WE ARE</span>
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
            <div className="rounded border border-outline-variant bg-surface-container-lowest p-1.5 md:p-2">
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
          <div className="lg:col-span-5 flex flex-col gap-3 md:gap-4 rounded border border-outline-variant bg-surface-container-lowest p-5 md:p-8">
            <span className="font-label text-label-md text-secondary tracking-wider">
              OUR MISSION
            </span>
            <h2 className="font-headline text-title-md md:text-headline-md text-on-surface">
              Reliability at every voltage tier
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              We deliver genuine OEM electrical, automation, and safety components backed by
              responsive local stock and licensed engineering execution—helping industrial plants
              hit operational goals without procurement delays.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {ABOUT_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="rounded border border-outline-variant bg-surface-container-lowest p-4 md:p-6 flex flex-col gap-2"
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
    </>
  );
}
