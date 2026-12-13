import React, { useState } from 'react';
import { BotanicalVariant } from '../types/marketplace';

interface LogoProps {
  inverted?: boolean;
  className?: string;
}

export function CropCircleLogo({ inverted = false, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="18" cy="18" r="16" fill={inverted ? '#D9A441' : '#174D35'} />
        <path
          d="M18 8.5C13.8 11.2 11.5 15.1 12.2 19.6C12.8 23.3 15.8 25.8 19.5 26.2"
          stroke={inverted ? '#103B29' : '#FFFFFF'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M18 27.5C22.2 24.8 24.5 20.9 23.8 16.4C23.2 12.7 20.2 10.2 16.5 9.8"
          stroke={inverted ? '#103B29' : '#D9A441'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M18 11.5V24.5M18 15.5L21.5 13M18 19.5L14.5 17"
          stroke={inverted ? '#103B29' : '#FFFFFF'}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight ${
          inverted ? 'text-[#FFFFFF]' : 'text-[#174D35]'
        }`}
      >
        CropCircle
      </span>
    </span>
  );
}

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function EditorialImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
  loading = 'lazy',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#174D35] text-[#FFFFFF] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-85"
        >
          <circle cx="18" cy="18" r="15" stroke="#D9A441" strokeWidth="1.5" />
          <path
            d="M18 10V26M18 15L22 12M18 20L14 17"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-wide opacity-90 text-center">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#103B29] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}

interface BotanicalPlateProps {
  variant: BotanicalVariant;
  title: string;
  regions: string;
}

const PLATE_PALETTES: Record<
  BotanicalVariant,
  { bg: string; primary: string; secondary: string; caption: string }
> = {
  maize: {
    bg: '#174D35',
    primary: '#D9A441',
    secondary: '#E9F3E9',
    caption: 'Cereal Stover',
  },
  wheat: {
    bg: '#1E553C',
    primary: '#E6B75A',
    secondary: '#F1F7F1',
    caption: 'Grain Straw',
  },
  cotton: {
    bg: '#13412D',
    primary: '#F8FAF6',
    secondary: '#D9A441',
    caption: 'Woody Stalks',
  },
  mustard: {
    bg: '#1A4E36',
    primary: '#E5B44D',
    secondary: '#E3EFE6',
    caption: 'Oilseed Stalks',
  },
  pulse: {
    bg: '#164732',
    primary: '#DFB664',
    secondary: '#E9F3E9',
    caption: 'Legume Husk',
  },
  sunflower: {
    bg: '#1B5138',
    primary: '#D9A441',
    secondary: '#E6F1E8',
    caption: 'Dryland Stalks',
  },
  millet: {
    bg: '#1F563D',
    primary: '#E0B256',
    secondary: '#EDF5ED',
    caption: 'Millet Stover',
  },
  other: {
    bg: '#103B29',
    primary: '#D9A441',
    secondary: '#E9F3E9',
    caption: 'All Crop Residues',
  },
};

export function BotanicalPlate({ variant, title, regions }: BotanicalPlateProps) {
  const palette = PLATE_PALETTES[variant];

  return (
    <div
      className="relative h-full w-full overflow-hidden flex items-center justify-center select-none"
      style={{
        backgroundColor: palette.bg,
        backgroundImage:
          'linear-gradient(to right, rgba(247,245,238,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(247,245,238,0.06) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
      role="img"
      aria-label={`${title} — botanical field study for ${regions}`}
    >
      <svg
        viewBox="0 0 320 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full p-5"
        aria-hidden="true"
      >
        <rect
          x="14"
          y="14"
          width="292"
          height="192"
          stroke="rgba(247, 245, 238, 0.16)"
          strokeWidth="1"
        />

        {variant === 'maize' && (
          <g>
            <path d="M160 192V44" stroke={palette.secondary} strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M160 158C136 146 112 130 96 102C122 106 144 120 160 138"
              stroke={palette.secondary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M160 150C186 138 208 118 224 90C198 96 176 112 160 132"
              stroke={palette.secondary}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <ellipse
              cx="160"
              cy="104"
              rx="22"
              ry="42"
              fill="rgba(229, 169, 26, 0.16)"
              stroke={palette.primary}
              strokeWidth="2"
            />
            <path
              d="M148 76V132M160 64V144M172 76V132M140 88H180M138 104H182M140 120H180"
              stroke={palette.primary}
              strokeWidth="1.1"
              strokeOpacity="0.85"
            />
          </g>
        )}

        {variant === 'wheat' && (
          <g>
            {[
              { x: 118, tilt: -14 },
              { x: 160, tilt: 0 },
              { x: 202, tilt: 14 },
            ].map((stalk, idx) => (
              <g key={idx} transform={`rotate(${stalk.tilt} ${stalk.x} 192)`}>
                <path
                  d={`M${stalk.x} 192V56`}
                  stroke={palette.secondary}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                {[66, 80, 94, 108, 122].map((y) => (
                  <g key={y}>
                    <ellipse
                      cx={stalk.x - 8}
                      cy={y}
                      rx="5"
                      ry="9"
                      transform={`rotate(-26 ${stalk.x - 8} ${y})`}
                      fill="rgba(234, 192, 92, 0.18)"
                      stroke={palette.primary}
                      strokeWidth="1.4"
                    />
                    <ellipse
                      cx={stalk.x + 8}
                      cy={y}
                      rx="5"
                      ry="9"
                      transform={`rotate(26 ${stalk.x + 8} ${y})`}
                      fill="rgba(234, 192, 92, 0.18)"
                      stroke={palette.primary}
                      strokeWidth="1.4"
                    />
                  </g>
                ))}
              </g>
            ))}
          </g>
        )}

        {variant === 'cotton' && (
          <g>
            <path
              d="M160 192V68M160 144L114 106M160 124L208 92"
              stroke={palette.secondary}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {[
              { cx: 160, cy: 66 },
              { cx: 112, cy: 102 },
              { cx: 210, cy: 88 },
            ].map((boll, i) => (
              <g key={i}>
                <circle cx={boll.cx - 9} cy={boll.cy - 4} r="11" fill="rgba(243,239,228,0.14)" stroke={palette.primary} strokeWidth="1.5" />
                <circle cx={boll.cx + 9} cy={boll.cy - 4} r="11" fill="rgba(243,239,228,0.14)" stroke={palette.primary} strokeWidth="1.5" />
                <circle cx={boll.cx} cy={boll.cy - 13} r="11" fill="rgba(243,239,228,0.14)" stroke={palette.primary} strokeWidth="1.5" />
                <path d={`M${boll.cx - 14} ${boll.cy + 6}L${boll.cx} ${boll.cy + 14}L${boll.cx + 14} ${boll.cy + 6}`} stroke={palette.secondary} strokeWidth="1.8" strokeLinejoin="round" />
              </g>
            ))}
          </g>
        )}

        {variant === 'mustard' && (
          <g>
            <path d="M160 192V48M160 148L116 108M160 132L204 94M160 96L128 66M160 88L194 60" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
            {[
              [160, 46],
              [114, 104],
              [206, 90],
              [126, 62],
              [196, 56],
              [142, 76],
              [178, 72],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="7" fill="rgba(240,189,56,0.22)" stroke={palette.primary} strokeWidth="1.6" />
            ))}
            <path d="M126 154L142 134M194 148L178 128" stroke={palette.primary} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {variant === 'pulse' && (
          <g>
            <path d="M160 190V52" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
            {[
              { x: 132, y: 84, r: -28 },
              { x: 188, y: 92, r: 28 },
              { x: 130, y: 128, r: -24 },
              { x: 190, y: 136, r: 24 },
            ].map((pod, idx) => (
              <g key={idx} transform={`rotate(${pod.r} ${pod.x} ${pod.y})`}>
                <rect x={pod.x - 22} y={pod.y - 8} width="44" height="16" rx="8" fill="rgba(222,192,116,0.18)" stroke={palette.primary} strokeWidth="1.6" />
                <circle cx={pod.x - 10} cy={pod.y} r="3" fill={palette.primary} />
                <circle cx={pod.x} cy={pod.y} r="3" fill={palette.primary} />
                <circle cx={pod.x + 10} cy={pod.y} r="3" fill={palette.primary} />
              </g>
            ))}
          </g>
        )}

        {variant === 'sunflower' && (
          <g>
            <path d="M160 192V106" stroke={palette.secondary} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="160" cy="88" r="22" fill="rgba(232,178,45,0.2)" stroke={palette.primary} strokeWidth="1.8" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <ellipse
                key={deg}
                cx="160"
                cy="54"
                rx="4.5"
                ry="11"
                transform={`rotate(${deg} 160 88)`}
                fill="rgba(232,178,45,0.16)"
                stroke={palette.primary}
                strokeWidth="1.3"
              />
            ))}
            <path d="M160 154C138 148 124 138 118 126C136 128 150 138 160 148" stroke={palette.secondary} strokeWidth="1.6" />
          </g>
        )}

        {variant === 'millet' && (
          <g>
            <path d="M160 192V92" stroke={palette.secondary} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M160 100C132 82 114 62 118 48C136 52 148 70 160 92" fill="rgba(227,184,91,0.18)" stroke={palette.primary} strokeWidth="1.7" />
            <path d="M160 100C188 82 206 62 202 48C184 52 172 70 160 92" fill="rgba(227,184,91,0.18)" stroke={palette.primary} strokeWidth="1.7" />
            <path d="M160 94C152 68 154 44 160 36C166 44 168 68 160 94" fill="rgba(227,184,91,0.24)" stroke={palette.primary} strokeWidth="1.7" />
          </g>
        )}

        {variant === 'other' && (
          <g>
            <circle cx="160" cy="108" r="52" stroke={palette.primary} strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M160 66V150M118 108H202" stroke={palette.secondary} strokeWidth="1.5" strokeOpacity="0.65" />
            <path d="M160 72C140 84 134 106 144 128C156 120 166 104 160 72Z" fill="rgba(229,169,26,0.2)" stroke={palette.primary} strokeWidth="1.7" />
            <path d="M160 144C180 132 186 110 176 88C164 96 154 112 160 144Z" fill="rgba(220,231,223,0.14)" stroke={palette.secondary} strokeWidth="1.7" />
          </g>
        )}
      </svg>

      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-[#F7F5EE]/75 font-[family-name:var(--font-mono)]">
        <span>{palette.caption}</span>
        <span className="truncate max-w-[55%] text-right">{regions.split(',')[0]}</span>
      </div>
    </div>
  );
}
