import React from 'react';

export interface FlatIconProps {
  className?: string;
}

export const FlatHomeIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <path d="M6.5 17.5 18 7.8l11.5 9.7v11.3a1.8 1.8 0 0 1-1.8 1.8H8.3a1.8 1.8 0 0 1-1.8-1.8V17.5Z" fill="#FDFDFD" />
    <path d="M23.5 11.4 29.5 16.6v12.2a1.8 1.8 0 0 1-1.8 1.8h-4.2V11.4Z" fill="#D0D1D3" />
    <path d="M18 4.8 4.2 16.5a1.2 1.2 0 0 0 .78 2.12H7.2L18 9.4l10.8 9.22h2.22a1.2 1.2 0 0 0 .78-2.12L18 4.8Z" fill="#F97316" />
    <rect x="14.6" y="19.5" width="6.8" height="11.1" rx="1.2" fill="#036AB2" />
    <circle cx="19.7" cy="25.2" r="0.85" fill="#FDF0B1" />
    <rect x="9" y="19.5" width="3.6" height="3.6" rx="0.7" fill="#4EB3F8" />
    <rect x="24.5" y="19.5" width="3.2" height="3.6" rx="0.7" fill="#FDF0B1" />
  </svg>
);

export const FlatCarIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <path d="M6.5 16.8 9.8 10.6A2.8 2.8 0 0 1 12.26 9.1h11.48a2.8 2.8 0 0 1 2.46 1.5l3.3 6.2H6.5Z" fill="#036AB2" />
    <path d="M9.4 16.3 11.5 11.9a1.4 1.4 0 0 1 1.26-.8h10.48a1.4 1.4 0 0 1 1.26.8l2.1 4.4H9.4Z" fill="#FDFDFD" />
    <rect x="17.3" y="11.1" width="1.4" height="5.2" fill="#05294F" />
    <rect x="3.5" y="16" width="29" height="9.4" rx="3.4" fill="#4EB3F8" />
    <path d="M3.5 21.5h29v1.2a2.7 2.7 0 0 1-2.7 2.7H6.2a2.7 2.7 0 0 1-2.7-2.7v-1.2Z" fill="#036AB2" />
    <rect x="5.4" y="18.2" width="4" height="2.4" rx="0.9" fill="#FDF0B1" />
    <rect x="26.6" y="18.2" width="4" height="2.4" rx="0.9" fill="#FDF0B1" />
    <rect x="12.5" y="19.3" width="11" height="1.8" rx="0.9" fill="#05294F" />
    <circle cx="9.8" cy="25.8" r="3.4" fill="#0B0B0B" />
    <circle cx="9.8" cy="25.8" r="1.4" fill="#D0D1D3" />
    <circle cx="26.2" cy="25.8" r="3.4" fill="#0B0B0B" />
    <circle cx="26.2" cy="25.8" r="1.4" fill="#D0D1D3" />
  </svg>
);

export const FlatBusIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    {/* Isometric angled coach bus matching Flights/Buses reference */}
    <path d="M5.5 11.2A3.5 3.5 0 0 1 9 7.7h11.5L31 11.4v13.2l-10.5 3.6H7.8a2.3 2.3 0 0 1-2.3-2.3V11.2Z" fill="#FDFDFD" />
    <path d="M5.5 10.8A3.2 3.2 0 0 1 8.7 7.6h10.8a2 2 0 0 1 2 2v16.4a2.2 2.2 0 0 1-2.2 2.2H7.7a2.2 2.2 0 0 1-2.2-2.2V10.8Z" fill="#036AB2" />
    <path d="M21.5 9.6 31 11.4v12.8l-9.5 3.8V9.6Z" fill="#FDFDFD" />
    <path d="M21.5 21.8 31 19.6v2.1l-9.5 2.4v-2.3Z" fill="#F97316" />
    <rect x="7.5" y="10.2" width="12" height="9.2" rx="1.6" fill="#05294F" />
    <path d="M8.5 11.2h4.8v7.2H8.5v-7.2Zm6 0h4v7.2h-4v-7.2Z" fill="#4EB3F8" fillOpacity="0.45" />
    <rect x="22.8" y="12.5" width="2.4" height="4.8" rx="0.5" fill="#05294F" />
    <rect x="26" y="12.9" width="2.1" height="4.3" rx="0.5" fill="#05294F" />
    <rect x="28.8" y="13.2" width="1.6" height="3.8" rx="0.4" fill="#05294F" />
    <circle cx="8.8" cy="23.2" r="1.5" fill="#FDF0B1" />
    <circle cx="18.2" cy="23.2" r="1.5" fill="#FDF0B1" />
    <circle cx="10" cy="28.6" r="2.3" fill="#0B0B0B" />
    <circle cx="24.2" cy="27.2" r="2.2" fill="#0B0B0B" />
    <circle cx="29" cy="25.6" r="1.9" fill="#0B0B0B" />
  </svg>
);

export const FlatTrainIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <path d="M6.5 31h23l-4.5-3.8H11L6.5 31Z" fill="#05294F" fillOpacity="0.65" />
    {/* Angled express train nose + carriage */}
    <path d="M16 7.5 31.5 12v10.5L16.5 27.8V7.5Z" fill="#FDFDFD" />
    <path d="M16.5 18.2 31.5 15.6v2.1l-15 2.7v-2.2Z" fill="#F97316" />
    <path d="M16.5 20.8 31.5 18.4v4.1l-15 5.3v-7Z" fill="#036AB2" />
    <path d="M5.5 14.5 9.2 7.8A2.8 2.8 0 0 1 11.7 6.3h5.1a2 2 0 0 1 2 2V26a2.4 2.4 0 0 1-2.4 2.4H8a2.5 2.5 0 0 1-2.5-2.5V14.5Z" fill="#4EB3F8" />
    <path d="M5.5 20.5h13.3v5.5a2.4 2.4 0 0 1-2.4 2.4H8a2.5 2.5 0 0 1-2.5-2.5v-5.4Z" fill="#05294F" />
    <path d="M7.6 10.6a1.4 1.4 0 0 1 1.3-.9h7.3v5.8H6.6l1-4.9Z" fill="#036AB2" />
    <rect x="20.2" y="11.2" width="3.2" height="3.2" rx="0.6" fill="#05294F" />
    <rect x="24.5" y="12" width="2.8" height="2.9" rx="0.6" fill="#05294F" />
    <circle cx="8.6" cy="24.2" r="1.6" fill="#FDF0B1" />
    <circle cx="15.4" cy="24.2" r="1.6" fill="#FDF0B1" />
    <rect x="10.8" y="17.2" width="2.4" height="1.5" rx="0.7" fill="#F97316" />
  </svg>
);

export const FlatPlaneIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    {/* Angled commercial jetliner inspired by Flights reference */}
    <path d="M12.5 14.5 7 9.5h4.2l8.5 4.8-7.2.2Z" fill="#4EB3F8" />
    <path d="M6.2 19.2C5.2 16.8 8.2 13.8 14.8 14l14.2 1.8c2.2.3 3.4 1.4 3 2.8-.4 1.5-2.6 2.5-5.8 2.8l-15 .6c-2.6.1-4.3-.9-5-2.8Z" fill="#FDFDFD" />
    <path d="M6.6 19.6c1.5 1.8 4.4 2.4 8.2 2.3l13-.5c2.2-.2 3.8-1 4.2-2.2-.8.6-2.5 1.1-5 1.2l-13.2.5c-3.4.1-5.8-.5-7.2-1.3Z" fill="#F97316" />
    <path d="M6.5 19.4c1.8 2.4 5.2 3.4 9.5 3.2l11.2-.5c1.8-.2 3.2-.8 4-1.7-1 .6-2.8 1-5.2 1.1l-11 .4c-4 .1-6.9-.7-8.5-2.5Z" fill="#05294F" />
    <path d="M7.5 16.2h3.5l1 1.8H7.2l.3-1.8Z" fill="#05294F" />
    <circle cx="14.2" cy="17.2" r="0.8" fill="#036AB2" />
    <circle cx="16.8" cy="17.4" r="0.8" fill="#036AB2" />
    <circle cx="19.4" cy="17.6" r="0.8" fill="#036AB2" />
    <circle cx="22" cy="17.8" r="0.8" fill="#036AB2" />
    <path d="M15.8 20.6 7.5 26.8h5.2l9.5-5.6-6.4-.6Z" fill="#4EB3F8" />
    <circle cx="15.2" cy="24.2" r="2.2" fill="#05294F" />
    <circle cx="15.2" cy="24.2" r="1.2" fill="#F97316" />
  </svg>
);

export const FlatHotelIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    {/* Isometric blue & white hotel building with vertical accent sign */}
    <path d="M7 9.5A2.5 2.5 0 0 1 9.5 7h9.5a2 2 0 0 1 2 2v19.5H7V9.5Z" fill="#4EB3F8" />
    <path d="M21 10.5 29.5 13v15.5H21v-18Z" fill="#FDFDFD" />
    <path d="M7 24.5h14v4H7v-4Z" fill="#036AB2" />
    <path d="M21 24.5h8.5v4H21v-4Z" fill="#036AB2" />
    <rect x="9.8" y="10.2" width="2.2" height="2.6" rx="0.5" fill="#05294F" />
    <rect x="13.5" y="10.2" width="2.2" height="2.6" rx="0.5" fill="#FDF0B1" />
    <rect x="17.2" y="10.2" width="2.2" height="2.6" rx="0.5" fill="#05294F" />
    <rect x="9.8" y="14.5" width="2.2" height="2.6" rx="0.5" fill="#FDF0B1" />
    <rect x="13.5" y="14.5" width="2.2" height="2.6" rx="0.5" fill="#05294F" />
    <rect x="17.2" y="14.5" width="2.2" height="2.6" rx="0.5" fill="#FDF0B1" />
    <rect x="9.8" y="18.8" width="2.2" height="2.6" rx="0.5" fill="#05294F" />
    <rect x="13.5" y="18.8" width="2.2" height="2.6" rx="0.5" fill="#05294F" />
    <rect x="17.2" y="18.8" width="2.2" height="2.6" rx="0.5" fill="#FDF0B1" />
    <rect x="20.5" y="9" width="3.8" height="9.2" rx="1.6" fill="#F97316" />
    <path d="M11.8 28.5v-3.8a2.2 2.2 0 0 1 4.4 0v3.8h-4.4Z" fill="#05294F" />
  </svg>
);

export const FlatParcelIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <path d="M18 5.2 6.5 11.4 18 17.6l11.5-6.2L18 5.2Z" fill="#FDF0B1" />
    <path d="M6.5 11.4v13.2L18 30.8V17.6L6.5 11.4Z" fill="#F59E0B" />
    <path d="M29.5 11.4v13.2L18 30.8V17.6l11.5-6.2Z" fill="#D97706" />
    <path d="m11.8 8.5 11.5 6.2v4.6l-3.1 1.6v-4.6L8.7 10.1l3.1-1.6Z" fill="#036AB2" />
    <rect x="8.8" y="19.6" width="5.8" height="3.2" rx="0.7" fill="#FDFDFD" />
  </svg>
);

export const FlatVanIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <path
      d="M4.2 13.2A3.2 3.2 0 0 1 7.4 10h13.8a2.8 2.8 0 0 1 2.52 1.58l2.58 5.22 3.1.95a2.4 2.4 0 0 1 1.6 2.26v4.2a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V13.2Z"
      fill="#10B981"
    />
    <rect x="6.8" y="12.5" width="5.8" height="4.4" rx="0.9" fill="#FDFDFD" />
    <rect x="13.8" y="12.5" width="6.2" height="4.4" rx="0.9" fill="#4EB3F8" />
    <path d="M21.2 12.5h1.6l2 4.4h-3.6v-4.4Z" fill="#FDFDFD" />
    <rect x="27.2" y="19.8" width="3" height="2.2" rx="0.8" fill="#FDF0B1" />
    <circle cx="10.4" cy="26.4" r="3.2" fill="#0B0B0B" />
    <circle cx="10.4" cy="26.4" r="1.3" fill="#D0D1D3" />
    <circle cx="25.6" cy="26.4" r="3.2" fill="#0B0B0B" />
    <circle cx="25.6" cy="26.4" r="1.3" fill="#D0D1D3" />
  </svg>
);

export const FlatTicketIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <path
      d="M4.8 11.5a2.6 2.6 0 0 1 2.6-2.6h21.2a2.6 2.6 0 0 1 2.6 2.6v3.6a2.9 2.9 0 0 0 0 5.8v3.6a2.6 2.6 0 0 1-2.6 2.6H7.4a2.6 2.6 0 0 1-2.6-2.6v-3.6a2.9 2.9 0 0 0 0-5.8v-3.6Z"
      fill="#FDF0B1"
    />
    <path d="M23.2 8.9h5.4a2.6 2.6 0 0 1 2.6 2.6v3.6a2.9 2.9 0 0 0 0 5.8v3.6a2.6 2.6 0 0 1-2.6 2.6h-5.4V8.9Z" fill="#F59E0B" />
    <rect x="22.3" y="10.8" width="1.8" height="2.8" rx="0.9" fill="#05294F" />
    <rect x="22.3" y="16.6" width="1.8" height="2.8" rx="0.9" fill="#05294F" />
    <rect x="22.3" y="22.4" width="1.8" height="2.8" rx="0.9" fill="#05294F" />
    <path d="m10.8 18.2 2.8 2.8 5.4-5.8" stroke="#036AB2" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FlatContactIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <circle cx="18" cy="18" r="12" fill="#22C55E" />
    <path
      d="M13.5 11.6c.48 0 .92.28 1.12.71l1.24 2.65a1.2 1.2 0 0 1-.28 1.4l-1.15 1.07a10.2 10.2 0 0 0 3.78 3.78l1.07-1.15a1.2 1.2 0 0 1 1.4-.28l2.65 1.24c.43.2.71.64.71 1.12v1.74a1.42 1.42 0 0 1-1.42 1.42A13 13 0 0 1 11.7 13.02c0-.78.64-1.42 1.42-1.42h.38Z"
      fill="#FDFDFD"
    />
    <circle cx="25.2" cy="10.8" r="3" fill="#FDF0B1" />
  </svg>
);

export const FlatAboutIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <circle cx="18" cy="18" r="12" fill="#4EB3F8" />
    <path d="M18 6A12 12 0 0 1 30 18H18V6Z" fill="#036AB2" />
    <circle cx="18" cy="12" r="1.9" fill="#FDF0B1" />
    <rect x="16.3" y="15.8" width="3.4" height="9.4" rx="1.7" fill="#FDFDFD" />
  </svg>
);

export const FlatMetroIcon: React.FC<FlatIconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="14.5" fill="#FDF0B1" fillOpacity="0.18" />
    <rect x="7.5" y="5.5" width="21" height="22" rx="5" fill="#FB923C" />
    <rect x="10.5" y="9.8" width="15" height="7.4" rx="1.8" fill="#FDFDFD" />
    <rect x="17.2" y="9.8" width="1.6" height="7.4" fill="#05294F" />
    <rect x="7.5" y="20" width="21" height="2.8" fill="#036AB2" />
    <circle cx="11.8" cy="24.8" r="1.5" fill="#FDF0B1" />
    <circle cx="24.2" cy="24.8" r="1.5" fill="#FDF0B1" />
    <path d="m11.2 27.5-3 4.2h3.2l2.4-4.2h-2.6Zm13.6 0 3 4.2h-3.2l-2.4-4.2h2.6Z" fill="#4EB3F8" />
  </svg>
);
