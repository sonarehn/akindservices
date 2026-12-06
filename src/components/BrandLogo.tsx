interface BrandLogoProps {
  brandKey: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface BrandVisualSpec {
  abbr: string;
  bg: string;
  fg: string;
  accent: string;
  shape: 'rect' | 'hex' | 'shield' | 'circle' | 'diamond';
}

const BRAND_SPECS: Record<string, BrandVisualSpec> = {
  siemens: { abbr: 'SIE', bg: '#006E74', fg: '#FFFFFF', accent: '#2DD4BF', shape: 'rect' },
  lt: { abbr: 'L&T', bg: '#0A3668', fg: '#FFFFFF', accent: '#F59E0B', shape: 'circle' },
  schneider: { abbr: 'SE', bg: '#15803D', fg: '#FFFFFF', accent: '#4ADE80', shape: 'shield' },
  omron: { abbr: 'OMR', bg: '#005EB8', fg: '#FFFFFF', accent: '#60A5FA', shape: 'rect' },
  polycab: { abbr: 'PLY', bg: '#B91C1C', fg: '#FFFFFF', accent: '#FCA5A5', shape: 'hex' },
  bajaj: { abbr: 'BJJ', bg: '#004B93', fg: '#FFFFFF', accent: '#FBBF24', shape: 'diamond' },
  crompton: { abbr: 'CRP', bg: '#0284C7', fg: '#FFFFFF', accent: '#BAE6FD', shape: 'circle' },
  panickker: { abbr: 'PNK', bg: '#881337', fg: '#FFFFFF', accent: '#FDA4AF', shape: 'rect' },
  meanwell: { abbr: 'MW', bg: '#0369A1', fg: '#FFFFFF', accent: '#38BDF8', shape: 'hex' },
  smisen: { abbr: 'SMS', bg: '#1E3A8A', fg: '#FFFFFF', accent: '#F59E0B', shape: 'shield' },
  anchor: { abbr: 'ANC', bg: '#0F4C81', fg: '#FFFFFF', accent: '#EF4444', shape: 'shield' },
  finolex: { abbr: 'FNX', bg: '#1D4ED8', fg: '#FFFFFF', accent: '#FCD34D', shape: 'circle' },
  lapp: { abbr: 'LAP', bg: '#C2410C', fg: '#FFFFFF', accent: '#FDBA74', shape: 'rect' },
  flextube: { abbr: 'FXT', bg: '#334155', fg: '#FFFFFF', accent: '#38BDF8', shape: 'hex' },
  '3m': { abbr: '3M', bg: '#DC2626', fg: '#FFFFFF', accent: '#FFFFFF', shape: 'rect' },
  patani: { abbr: 'PTN', bg: '#0F766E', fg: '#FFFFFF', accent: '#99F6E4', shape: 'diamond' },
  almonard: { abbr: 'ALM', bg: '#1E40AF', fg: '#FFFFFF', accent: '#93C5FD', shape: 'circle' },
  powervent: { abbr: 'PWV', bg: '#0F172A', fg: '#FFFFFF', accent: '#38BDF8', shape: 'hex' },
  hicool: { abbr: 'HIC', bg: '#0284C7', fg: '#FFFFFF', accent: '#E0F2FE', shape: 'diamond' },
  usha: { abbr: 'USH', bg: '#9F1239', fg: '#FFFFFF', accent: '#FDE047', shape: 'circle' },
  surya: { abbr: 'SUR', bg: '#D97706', fg: '#FFFFFF', accent: '#FEF08A', shape: 'diamond' },
  utkarsh: { abbr: 'UTK', bg: '#1E293B', fg: '#FFFFFF', accent: '#F59E0B', shape: 'shield' },
  novotechnik: { abbr: 'NOV', bg: '#1E3A8A', fg: '#FFFFFF', accent: '#60A5FA', shape: 'rect' },
  datalogic: { abbr: 'DTL', bg: '#0369A1', fg: '#FFFFFF', accent: '#F87171', shape: 'hex' },
  equiptronics: { abbr: 'EQP', bg: '#0F766E', fg: '#FFFFFF', accent: '#5EEAD4', shape: 'shield' },
  beetel: { abbr: 'BTL', bg: '#4338CA', fg: '#FFFFFF', accent: '#A5B4FC', shape: 'circle' },
  panasonic: { abbr: 'PAN', bg: '#004098', fg: '#FFFFFF', accent: '#93C5FD', shape: 'rect' },
  stanley: { abbr: 'STN', bg: '#18181B', fg: '#FACC15', accent: '#FACC15', shape: 'rect' },
  dewalt: { abbr: 'DWT', bg: '#CA8A04', fg: '#111827', accent: '#111827', shape: 'hex' },
  h2safety: { abbr: 'H2', bg: '#B84308', fg: '#FFFFFF', accent: '#FDE68A', shape: 'shield' },
  hikvision: { abbr: 'HIK', bg: '#991B1B', fg: '#FFFFFF', accent: '#E2E8F0', shape: 'circle' },
  fibc: { abbr: 'FBC', bg: '#3730A3', fg: '#FFFFFF', accent: '#34D399', shape: 'diamond' },
};

function resolveBrandSpec(key: string): BrandVisualSpec {
  const k = key.toLowerCase();
  if (k.includes('siemens')) return BRAND_SPECS.siemens;
  if (k.includes('l&t') || k.includes('lauritz')) return BRAND_SPECS.lt;
  if (k.includes('schneider')) return BRAND_SPECS.schneider;
  if (k.includes('omron')) return BRAND_SPECS.omron;
  if (k.includes('polycab')) return BRAND_SPECS.polycab;
  if (k.includes('bajaj')) return BRAND_SPECS.bajaj;
  if (k.includes('crompton')) return BRAND_SPECS.crompton;
  if (k.includes('panickker')) return BRAND_SPECS.panickker;
  if (k.includes('mean well')) return BRAND_SPECS.meanwell;
  if (k.includes('smisen')) return BRAND_SPECS.smisen;
  if (k.includes('anchor')) return BRAND_SPECS.anchor;
  if (k.includes('finolex')) return BRAND_SPECS.finolex;
  if (k.includes('lapp')) return BRAND_SPECS.lapp;
  if (k.includes('flextube')) return BRAND_SPECS.flextube;
  if (k.includes('3m')) return BRAND_SPECS['3m'];
  if (k.includes('patani')) return BRAND_SPECS.patani;
  if (k.includes('almonard')) return BRAND_SPECS.almonard;
  if (k.includes('powervent')) return BRAND_SPECS.powervent;
  if (k.includes('hicool')) return BRAND_SPECS.hicool;
  if (k.includes('usha')) return BRAND_SPECS.usha;
  if (k.includes('surya')) return BRAND_SPECS.surya;
  if (k.includes('utkarsh')) return BRAND_SPECS.utkarsh;
  if (k.includes('novotechnik')) return BRAND_SPECS.novotechnik;
  if (k.includes('datalogic')) return BRAND_SPECS.datalogic;
  if (k.includes('equiptronics')) return BRAND_SPECS.equiptronics;
  if (k.includes('beetel')) return BRAND_SPECS.beetel;
  if (k.includes('panasonic')) return BRAND_SPECS.panasonic;
  if (k.includes('stanley')) return BRAND_SPECS.stanley;
  if (k.includes('dewalt')) return BRAND_SPECS.dewalt;
  if (k.includes('h2')) return BRAND_SPECS.h2safety;
  if (k.includes('hikvision')) return BRAND_SPECS.hikvision;
  if (k.includes('fibc')) return BRAND_SPECS.fibc;
  return { abbr: key.slice(0, 3).toUpperCase(), bg: '#103F91', fg: '#FFFFFF', accent: '#F59E0B', shape: 'rect' };
}

export function BrandLogo({ brandKey, size = 'md', className = '' }: BrandLogoProps) {
  const spec = resolveBrandSpec(brandKey);
  const dims =
    size === 'sm'
      ? 'h-6 w-6 text-[9px]'
      : size === 'lg'
        ? 'h-12 w-12 text-[13px]'
        : 'h-10 w-10 text-[11px]';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center relative select-none ${dims} ${className}`}
    >
      <svg viewBox="0 0 40 40" className="h-full w-full drop-shadow-xs">
        {spec.shape === 'circle' && (
          <>
            <circle cx="20" cy="20" r="19" fill={spec.bg} />
            <circle cx="20" cy="20" r="16.5" fill="none" stroke={spec.accent} strokeWidth="1.4" strokeOpacity="0.8" />
          </>
        )}
        {spec.shape === 'rect' && (
          <>
            <rect x="1" y="1" width="38" height="38" rx="7" fill={spec.bg} />
            <rect x="4" y="4" width="32" height="3" rx="1.5" fill={spec.accent} fillOpacity="0.9" />
          </>
        )}
        {spec.shape === 'hex' && (
          <>
            <polygon
              points="20,1.5 36.5,10.75 36.5,29.25 20,38.5 3.5,29.25 3.5,10.75"
              fill={spec.bg}
              stroke={spec.accent}
              strokeWidth="1.5"
            />
          </>
        )}
        {spec.shape === 'shield' && (
          <>
            <path
              d="M20 2 L36 7 V20 C36 29.5 28.5 35.8 20 38.5 C11.5 35.8 4 29.5 4 20 V7 Z"
              fill={spec.bg}
              stroke={spec.accent}
              strokeWidth="1.5"
            />
          </>
        )}
        {spec.shape === 'diamond' && (
          <>
            <rect
              x="6.5"
              y="6.5"
              width="27"
              height="27"
              rx="4"
              transform="rotate(45 20 20)"
              fill={spec.bg}
              stroke={spec.accent}
              strokeWidth="1.5"
            />
          </>
        )}
        <text
          x="20"
          y="21.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill={spec.fg}
          fontFamily='"Times New Roman", Times, serif'
          fontWeight="700"
          fontSize={spec.abbr.length > 2 ? '11.5' : '13'}
          letterSpacing="0.4"
        >
          {spec.abbr}
        </text>
      </svg>
    </span>
  );
}
