import { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { CONTACT_INFO, ENGINEERING_SERVICES, IMAGE_ASSETS } from '../data/catalog';
import type { PageId } from '../types';

interface ServicesPageProps {
  onNavigate: (page: PageId) => void;
  onScheduleService?: (serviceType: string, scopeDetails?: string) => void;
}

function getRecommendedCableAndBreaker(amps: number, voltage: '415' | '11000') {
  if (voltage === '11000') {
    const cable = amps <= 150 ? '3C x 95 sq.mm 11kV XLPE Armoured' : amps <= 250 ? '3C x 185 sq.mm 11kV XLPE Armoured' : '3C x 300 sq.mm 11kV XLPE Armoured';
    const breaker = amps <= 400 ? '11kV 630A Indoor VCB Panel' : '11kV 1250A VCB Switchgear';
    return { cable, breaker, earthing: 'Dual Copper Plate / Chemical GI Grid (< 1 Ohm)' };
  }

  let breaker = '32A 4P MCB / RCCB (10kA)';
  if (amps > 32 && amps <= 63) breaker = '63A 4P MCCB (25kA)';
  else if (amps > 63 && amps <= 100) breaker = '100A 4P MCCB (36kA)';
  else if (amps > 100 && amps <= 160) breaker = '160A 4P MCCB (36kA)';
  else if (amps > 160 && amps <= 250) breaker = '250A 4P MCCB (50kA)';
  else if (amps > 250 && amps <= 400) breaker = '400A 4P MCCB (50kA)';
  else if (amps > 400 && amps <= 630) breaker = '630A 4P MCCB / ACB (50kA)';
  else if (amps > 630) breaker = '800A–1600A EDO Air Circuit Breaker (65kA)';

  let cable = '4C x 6 sq.mm Copper Armoured';
  if (amps > 32 && amps <= 55) cable = '4C x 16 sq.mm XLPE Armoured';
  else if (amps > 55 && amps <= 85) cable = '3.5C x 35 sq.mm Al XLPE Armoured';
  else if (amps > 85 && amps <= 130) cable = '3.5C x 70 sq.mm Al XLPE Armoured';
  else if (amps > 130 && amps <= 190) cable = '3.5C x 120 sq.mm Al XLPE Armoured';
  else if (amps > 190 && amps <= 270) cable = '3.5C x 185 sq.mm Al XLPE Armoured';
  else if (amps > 270 && amps <= 360) cable = '3.5C x 300 sq.mm Al XLPE Armoured';
  else if (amps > 360) cable = '2 Runs x 3.5C x 300 sq.mm Al XLPE Armoured';

  return {
    cable,
    breaker,
    earthing: amps > 200 ? 'Double GI / Copper Strip + 2x Chemical Earthing Pits' : 'Dedicated GI Pipe / Chemical Earth Electrode',
  };
}

export function ServicesPage({ onNavigate, onScheduleService }: ServicesPageProps) {
  const [openMobileId, setOpenMobileId] = useState<string>('turnkey');

  // Interactive 3-Phase Load & Cable Sizing Calculator state
  const [unit, setUnit] = useState<'kw' | 'hp'>('kw');
  const [loadValue, setLoadValue] = useState<number>(75);
  const [voltage, setVoltage] = useState<'415' | '11000'>('415');
  const [powerFactor, setPowerFactor] = useState<number>(0.85);

  const calculation = useMemo(() => {
    const safeLoad = Math.max(1, Math.min(5000, Number.isFinite(loadValue) ? loadValue : 1));
    const kw = unit === 'hp' ? safeLoad * 0.746 : safeLoad;
    const lineVolts = voltage === '11000' ? 11000 : 415;
    const amps = (kw * 1000) / (Math.sqrt(3) * lineVolts * powerFactor);
    const recommendation = getRecommendedCableAndBreaker(amps, voltage);
    return {
      kw: Math.round(kw * 10) / 10,
      amps: Math.round(amps * 10) / 10,
      ...recommendation,
    };
  }, [unit, loadValue, voltage, powerFactor]);

  const handleBookCalculatedSpec = () => {
    const specSummary = `Load Sizing Estimate: ${loadValue} ${unit.toUpperCase()} (${calculation.kw} kW) @ ${
      voltage === '11000' ? '11kV HT' : '415V 3-Ph LT'
    }, PF ${powerFactor} -> Est. ${calculation.amps} A. Recommended ${calculation.breaker} & ${calculation.cable}.`;
    if (onScheduleService) {
      onScheduleService('Turnkey HT / LT Electrification', specSummary);
    } else {
      onNavigate('contact');
    }
  };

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
                onClick={() =>
                  onScheduleService
                    ? onScheduleService('Turnkey HT / LT Electrification')
                    : onNavigate('contact')
                }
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
                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-mono-sm ${
                      service.secondaryAccent ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {service.footerTag}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onScheduleService
                        ? onScheduleService(service.title)
                        : onNavigate('contact')
                    }
                    className="font-label text-label-md text-primary hover:text-secondary hover:underline whitespace-nowrap"
                  >
                    Schedule visit
                  </button>
                </div>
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
                      <div className="flex items-center justify-between pt-1">
                        <span
                          className={`font-mono text-mono-sm ${
                            service.secondaryAccent ? 'text-secondary' : 'text-primary'
                          }`}
                        >
                          {service.footerTag}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onScheduleService
                              ? onScheduleService(service.title)
                              : onNavigate('contact')
                          }
                          className="font-label text-label-md text-primary underline"
                        >
                          Schedule visit
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 3-Phase Load & Cable Sizing Estimator */}
      <section className="py-8 md:py-16 bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded border border-primary/25 bg-surface-container-lowest shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Inputs */}
            <div className="lg:col-span-6 p-5 md:p-8 flex flex-col gap-5 border-b lg:border-b-0 lg:border-r border-outline-variant">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-secondary tracking-wider">
                  INTERACTIVE ENGINEERING TOOL
                </span>
                <h2 className="font-headline text-title-lg md:text-headline-md text-on-surface">
                  3-Phase Load &amp; Cable Sizing Estimator
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Estimate full-load current, switchgear frame rating, and XLPE armoured cable size
                  before requesting a site inspection or BOM quote.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="calc-load" className="font-label text-label-md text-on-surface">
                    Connected Plant Load ({unit.toUpperCase()})
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="calc-load"
                      type="number"
                      min={1}
                      max={5000}
                      value={loadValue}
                      onChange={(e) => setLoadValue(Number(e.target.value))}
                      className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-sm tabular-nums text-on-surface focus:border-primary focus:outline-none"
                    />
                    <div className="inline-flex rounded border border-outline-variant bg-surface p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setUnit('kw')}
                        className={`px-2.5 py-1.5 rounded-sm font-label text-label-md ${
                          unit === 'kw' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        kW
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnit('hp')}
                        className={`px-2.5 py-1.5 rounded-sm font-label text-label-md ${
                          unit === 'hp' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        HP
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="calc-voltage" className="font-label text-label-md text-on-surface">
                    Supply Voltage Level
                  </label>
                  <select
                    id="calc-voltage"
                    value={voltage}
                    onChange={(e) => setVoltage(e.target.value as '415' | '11000')}
                    className="rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="415">415V 3-Phase LT Distribution</option>
                    <option value="11000">11kV HT Industrial Feeder</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="calc-pf" className="font-label text-label-md text-on-surface">
                    Design Power Factor (cos &phi;)
                  </label>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">
                    {powerFactor.toFixed(2)}
                  </span>
                </div>
                <input
                  id="calc-pf"
                  type="range"
                  min={0.75}
                  max={0.98}
                  step={0.01}
                  value={powerFactor}
                  onChange={(e) => setPowerFactor(Number(e.target.value))}
                  className="w-full accent-[#103F91]"
                />
              </div>
            </div>

            {/* Calculated Output */}
            <div className="lg:col-span-6 p-5 md:p-8 bg-gradient-to-br from-[#0B1B36] to-[#132E5B] text-white flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-baseline justify-between border-b border-white/15 pb-4">
                  <div>
                    <div className="font-label text-label-md text-[#FBBF24]">
                      ESTIMATED FULL LOAD CURRENT
                    </div>
                    <div className="font-body text-body-md text-inverse-on-surface/80">
                      Equivalent {calculation.kw} kW @ {voltage === '11000' ? '11kV' : '415V'} 3-Ph
                    </div>
                  </div>
                  <div className="font-display text-display-lg-mobile text-white tabular-nums">
                    {calculation.amps} A
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded border border-white/15 bg-white/5 p-3.5">
                    <div className="font-label text-label-md text-inverse-on-surface/70">
                      RECOMMENDED SWITCHGEAR FRAME
                    </div>
                    <div className="font-title text-title-md text-white mt-0.5">
                      {calculation.breaker}
                    </div>
                  </div>

                  <div className="rounded border border-white/15 bg-white/5 p-3.5">
                    <div className="font-label text-label-md text-inverse-on-surface/70">
                      RECOMMENDED XLPE ARMOURED CABLE
                    </div>
                    <div className="font-title text-title-md text-white mt-0.5">
                      {calculation.cable}
                    </div>
                  </div>

                  <div className="rounded border border-white/15 bg-white/5 p-3.5">
                    <div className="font-label text-label-md text-inverse-on-surface/70">
                      EARTHING &amp; PROTECTION NOTE
                    </div>
                    <div className="font-body text-body-md text-inverse-on-surface/90 mt-0.5">
                      {calculation.earthing}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="font-body text-label-md text-inverse-on-surface/70">
                  Preliminary guide only; finalized during site audit.
                </span>
                <button
                  type="button"
                  onClick={handleBookCalculatedSpec}
                  className="rounded-full bg-secondary px-5 py-2.5 font-label text-label-lg text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Book Inspection for This Load
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
