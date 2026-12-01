import React from 'react';

export interface RideSvgProps {
  className?: string;
}

export const RideBikeSvg: React.FC<RideSvgProps> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 88 56" fill="none" className={className} aria-hidden="true">
    {/* Ground shadow */}
    <ellipse cx="44" cy="48.5" rx="30" ry="3.2" fill="#041C36" fillOpacity="0.65" />
    {/* Rear & front tires */}
    <circle cx="22" cy="39" r="9.5" fill="#0B0B0B" />
    <circle cx="22" cy="39" r="4.6" fill="#D0D1D3" />
    <circle cx="22" cy="39" r="2" fill="#05294F" />
    <circle cx="66" cy="39" r="9.5" fill="#0B0B0B" />
    <circle cx="66" cy="39" r="4.6" fill="#D0D1D3" />
    <circle cx="66" cy="39" r="2" fill="#05294F" />
    {/* Rear fender & exhaust */}
    <path d="M13 31c3-5 11-7 17-3l-2 4H14l-1-1Z" fill="#4EB3F8" />
    <rect x="20" y="37" width="16" height="4" rx="2" fill="#D0D1D3" />
    {/* Engine & chassis */}
    <rect x="33" y="29" width="16" height="11" rx="3" fill="#05294F" />
    <circle cx="41" cy="35" r="3" fill="#4EB3F8" />
    {/* Yellow/Cream body & tank */}
    <path d="M23 26h17l8-6h11l5 10-7 2H32l-9-6Z" fill="#FDF0B1" />
    <path d="M40 20h14l4 6H38l2-6Z" fill="#FDFDFD" />
    {/* Seat */}
    <path d="M20 24c4-2 14-2 19 0l-2 3H21l-1-3Z" fill="#0B0B0B" />
    {/* Front fork & handlebar */}
    <path d="M55 15l10 23" stroke="#D0D1D3" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M51 14h8" stroke="#0B0B0B" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M57 18l8 3-2 4-6-3v-4Z" fill="#FDFDFD" />
    <circle cx="65" cy="22.5" r="2.6" fill="#FDF0B1" />
    {/* Front fender */}
    <path d="M57 31c4-4 12-4 16 1l-3 2c-3-3-8-3-11 0l-2-3Z" fill="#4EB3F8" />
  </svg>
);

export const RideAutoSvg: React.FC<RideSvgProps> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 88 56" fill="none" className={className} aria-hidden="true">
    <ellipse cx="44" cy="48.5" rx="31" ry="3.2" fill="#041C36" fillOpacity="0.65" />
    {/* Cabin canopy */}
    <path
      d="M17 20c0-6 5-10 12-10h24c6 0 11 4 13 11l4 16H16l1-17Z"
      fill="#0B0B0B"
    />
    {/* Windshield & side opening */}
    <path d="M52 13h4c4 0 7 3 8 8l2 7H52V13Z" fill="#4EB3F8" fillOpacity="0.85" />
    <path d="M22 14h24v13H21l1-13Z" fill="#05294F" />
    <rect x="24" y="16" width="12" height="10" rx="2" fill="#4EB3F8" fillOpacity="0.35" />
    {/* Classic yellow lower body */}
    <path
      d="M15 27h56l2 10a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V27Z"
      fill="#FDF0B1"
    />
    <rect x="17" y="31" width="33" height="4" rx="2" fill="#036AB2" />
    {/* Headlight */}
    <circle cx="71" cy="33" r="3" fill="#FDFDFD" />
    {/* Wheels */}
    <circle cx="25" cy="41" r="7.5" fill="#0B0B0B" />
    <circle cx="25" cy="41" r="3.4" fill="#D0D1D3" />
    <circle cx="64" cy="41" r="7.5" fill="#0B0B0B" />
    <circle cx="64" cy="41" r="3.4" fill="#D0D1D3" />
  </svg>
);

export const RideCabNonAcSvg: React.FC<RideSvgProps> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 88 56" fill="none" className={className} aria-hidden="true">
    <ellipse cx="44" cy="48" rx="33" ry="3.2" fill="#041C36" fillOpacity="0.65" />
    {/* Hatchback roof & body */}
    <path
      d="M15 26l7-11a6 6 0 0 1 5.1-2.8h22.5a7 7 0 0 1 5.6 2.8L64 25l10 2.5a4 4 0 0 1 3 3.9V38a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4v-7.5a5 5 0 0 1 5-4.5Z"
      fill="#FDFDFD"
    />
    {/* Windows */}
    <path d="M23 16.5a3 3 0 0 1 2.6-1.5h12v9.5H18.5l4.5-8Z" fill="#05294F" />
    <path d="M40.5 15h11a3.5 3.5 0 0 1 2.9 1.6l5.4 7.9H40.5V15Z" fill="#05294F" />
    {/* Yellow cab stripe */}
    <rect x="13" y="30" width="60" height="5" rx="2" fill="#FDF0B1" />
    {/* Headlight & taillight */}
    <rect x="72" y="29" width="4.5" height="4" rx="1.2" fill="#4EB3F8" />
    <rect x="10.5" y="29" width="3.5" height="4" rx="1" fill="#F97316" />
    {/* Wheels */}
    <circle cx="24" cy="41" r="7.5" fill="#0B0B0B" />
    <circle cx="24" cy="41" r="3.6" fill="#D0D1D3" />
    <circle cx="64" cy="41" r="7.5" fill="#0B0B0B" />
    <circle cx="64" cy="41" r="3.6" fill="#D0D1D3" />
  </svg>
);

export const RideCabPremiumSvg: React.FC<RideSvgProps> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 88 56" fill="none" className={className} aria-hidden="true">
    <ellipse cx="44" cy="48" rx="34" ry="3.2" fill="#041C36" fillOpacity="0.65" />
    {/* Sleek Sedan profile */}
    <path
      d="M11 28l9-12a6.5 6.5 0 0 1 5.2-2.6h24.5a7 7 0 0 1 5.5 2.7l8.3 10.2 11.5 2.4a4 4 0 0 1 3.2 3.9V38a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-6.2a4.5 4.5 0 0 1 3-3.8Z"
      fill="#FDFDFD"
    />
    {/* Glossy cabin glass */}
    <path d="M22.5 17a2.8 2.8 0 0 1 2.4-1.4h13.6v9.4H17.2l5.3-8Z" fill="#036AB2" />
    <path d="M41.5 15.6h10.8a3.2 3.2 0 0 1 2.6 1.3l6.2 8.1H41.5v-9.4Z" fill="#05294F" />
    {/* Lower accent band */}
    <rect x="11" y="30.5" width="64" height="4.8" rx="2.2" fill="#4EB3F8" />
    <rect x="11" y="30.5" width="38" height="4.8" rx="2.2" fill="#FDF0B1" />
    {/* Lights */}
    <rect x="73" y="29.5" width="5" height="3.8" rx="1.4" fill="#FDF0B1" />
    {/* Wheels */}
    <circle cx="24" cy="41" r="7.6" fill="#0B0B0B" />
    <circle cx="24" cy="41" r="3.8" fill="#D0D1D3" />
    <circle cx="65" cy="41" r="7.6" fill="#0B0B0B" />
    <circle cx="65" cy="41" r="3.8" fill="#D0D1D3" />
    {/* Premium sparkle star on top */}
    <path
      d="M66 5l2.2 5.2L73.5 12l-5.3 1.8L66 19l-2.2-5.2L58.5 12l5.3-1.8L66 5Z"
      fill="#FDF0B1"
    />
  </svg>
);

export const RideCabXlSvg: React.FC<RideSvgProps> = ({ className = 'w-20 h-14' }) => (
  <svg viewBox="0 0 88 56" fill="none" className={className} aria-hidden="true">
    <ellipse cx="44" cy="48.5" rx="35" ry="3.2" fill="#041C36" fillOpacity="0.65" />
    {/* Spacious SUV / XL body */}
    <path
      d="M11 19a6 6 0 0 1 6-6h35.5a6.5 6.5 0 0 1 5.4 2.9l7.1 10.6 10 2.1a4 4 0 0 1 3.2 3.9V38a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V19Z"
      fill="#FDFDFD"
    />
    {/* 3-row SUV windows */}
    <rect x="14.5" y="16" width="12.5" height="9.5" rx="2" fill="#05294F" />
    <rect x="29.5" y="16" width="13.5" height="9.5" rx="2" fill="#05294F" />
    <path d="M45.5 16h8.2a2.5 2.5 0 0 1 2.1 1.2l5.6 8.3H45.5V16Z" fill="#036AB2" />
    {/* Sky blue + cream SUV trim */}
    <rect x="12" y="30" width="63" height="5" rx="2" fill="#4EB3F8" />
    <rect x="61" y="30" width="14" height="5" rx="2" fill="#FDF0B1" />
    {/* Wheels */}
    <circle cx="24" cy="41.5" r="8" fill="#0B0B0B" />
    <circle cx="24" cy="41.5" r="4" fill="#D0D1D3" />
    <circle cx="65" cy="41.5" r="8" fill="#0B0B0B" />
    <circle cx="65" cy="41.5" r="4" fill="#D0D1D3" />
  </svg>
);
