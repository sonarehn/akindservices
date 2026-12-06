import { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { CONTACT_INFO, ENGINEERING_SERVICES, IMAGE_ASSETS } from '../data/catalog';
import type { PageId } from '../types';

interface ServicesPageProps {
  onNavigate: (page: PageId) => void;
}

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const [openMobileId, setOpenMobileId] = useState<string>('turnkey');

  return (
    <>
      {/* Services Hero */}
      <section className="border-b border-outline-variant bg-gradient-to-br from-[#F7F9FF] via-[#EEF3FC] to-[#FFF6ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4 md:gap-5">
            <span className="font-label text-label-md text-secondary tracking-wider">
              ELECTRICAL ENGINEERING &amp; CONTRACTING
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              Turnkey HT/LT electrification &amp; site execution
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-prose">
              From overhead distribution lines and underground cable laying to earthing grids and
              industrial building wiring, we handle design, supply, and commissioning.
            </p>
            <div className="hidden md:flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-on-primary font-label text-label-lg shadow-xs hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap"
              >
                Book site inspection
              </button>
              <a
                href={CONTACT_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/30 bg-surface-container-lowest px-6 py-3 text-on-surface font-label text-label-lg hover:bg-surface-container-low tabular-nums whitespace-nowrap transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
                  call
                </span>
                <span>{CONTACT_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <div className="rounded border border-primary/20 bg-surface-container-lowest p-2.5 shadow-md">
              <ResilientImage
                src={IMAGE_ASSETS.cablesWarehouse}
                alt="Industrial power cables and conduits ready for site execution"
                className="w-full h-72 object-cover rounded-sm"
                fallbackTitle="HT/LT Cables & Conduits Ready for Execution"
                fallbackIcon="cable"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Services Grid (Desktop & Tablet) + Accordion (Mobile) */}
      <section className="py-6 md:py-16 bg-surface-container-low/50 border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6 md:gap-10">
          <div className="hidden md:flex flex-col gap-2">
            <span className="font-label text-label-md text-primary tracking-wider">
              SERVICES WE OFFER
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Six specialized contracting capabilities
            </h2>
          </div>

          {/* Desktop 3-column grid */}
          <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {ENGINEERING_SERVICES.map((service) => (
              <article
                key={service.id}
                className="h-full flex flex-col justify-between gap-4 rounded border border-outline-variant bg-surface-container-lowest p-6 shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-state-change"
              >
                <div className="flex flex-col gap-3">
                  <span
                    className={`material-symbols-outlined text-headline-md ${
                      service.secondaryAccent ? 'text-secondary' : 'text-primary'
                    }`}
                    aria-hidden="true"
                  >
                    {service.icon}
                  </span>
                  <h3 className="font-title text-title-lg text-on-surface">{service.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {service.description}
                  </p>
                </div>
                <span
                  className={`font-mono text-mono-sm pt-3 border-t border-outline-variant ${
                    service.secondaryAccent ? 'text-secondary' : 'text-primary'
                  }`}
                >
                  {service.footerTag}
                </span>
              </article>
            ))}
          </div>

          {/* Mobile Accordion */}
          <div className="md:hidden divide-y divide-outline-variant rounded border border-outline-variant bg-surface-container-lowest overflow-hidden">
            {ENGINEERING_SERVICES.map((service) => {
              const isOpen = openMobileId === service.id;
              return (
                <div key={service.id}>
                  <button
                    type="button"
                    onClick={() => setOpenMobileId(isOpen ? '' : service.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-3 px-4 py-4 text-left font-title text-title-md text-on-surface"
                  >
                    <span>{service.title}</span>
                    <span
                      className={`material-symbols-outlined text-on-surface-variant transition-transform duration-surface-enter ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-outline-variant px-4 py-3 bg-surface-container-low/40 flex flex-col gap-2">
                      <p className="font-body text-body-md text-on-surface-variant">
                        {service.description}
                      </p>
                      <span
                        className={`font-mono text-mono-sm ${
                          service.secondaryAccent ? 'text-secondary' : 'text-primary'
                        }`}
                      >
                        {service.footerTag}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
