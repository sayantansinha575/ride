import React from 'react';
import { RideAutoSvg, RideBikeSvg, RideCabNonAcSvg } from './RideVehicleIcons';

export interface ServiceIllustrationProps {
  className?: string;
}

export const ServiceBikeTaxiSvg: React.FC<ServiceIllustrationProps> = ({
  className = 'w-28 h-20',
}) => <RideBikeSvg className={className} />;

export const ServiceAutoSvg: React.FC<ServiceIllustrationProps> = ({
  className = 'w-28 h-20',
}) => <RideAutoSvg className={className} />;

export const ServiceCabSvg: React.FC<ServiceIllustrationProps> = ({
  className = 'w-28 h-20',
}) => <RideCabNonAcSvg className={className} />;

export const ServiceParcelSvg: React.FC<ServiceIllustrationProps> = ({
  className = 'w-28 h-20',
}) => (
  <svg viewBox="0 0 96 68" fill="none" className={className} aria-hidden="true">
    <ellipse cx="48" cy="61" rx="31" ry="4" fill="#041C36" fillOpacity="0.65" />
    {/* Box left face */}
    <path d="M16 18 48 28v32L16 49V18Z" fill="#C98A4B" />
    {/* Box front/right face */}
    <path d="M48 28 80 18v31L48 60V28Z" fill="#DF9F5E" />
    {/* Box top face */}
    <path d="M16 18 48 9l32 9-32 10-32-10Z" fill="#EEC188" />
    {/* Center sealing tape */}
    <path d="M41 11l14 4.2-13.5 4.2L27.5 15.2 41 11Z" fill="#05294F" />
    <path d="M41 25.8 55 21.5v13.5l-14 4.3V25.8Z" fill="#05294F" />
    {/* Diagonal hazard/express stripes matching brand gold & sky blue */}
    <path d="M21 39l16 5.4v5.2L21 44.2V39Z" fill="#FDF0B1" />
    <path d="M21 46.8l16 5.4v4.4L21 51.2v-4.4Z" fill="#4EB3F8" />
    <path d="M56 50.5 76 43.8v4.8L56 55.3v-4.8Z" fill="#FDF0B1" />
    <path d="M62 41.2 76 36.5v4.5L62 45.7v-4.5Z" fill="#4EB3F8" />
  </svg>
);

export const ServiceTravelStaySvg: React.FC<ServiceIllustrationProps> = ({
  className = 'w-28 h-20',
}) => (
  <svg viewBox="0 0 96 68" fill="none" className={className} aria-hidden="true">
    {/* Sea/island water base */}
    <ellipse cx="48" cy="59" rx="30" ry="6" fill="#4EB3F8" fillOpacity="0.55" />
    <ellipse cx="48" cy="57" rx="22" ry="4.5" fill="#FDF0B1" />
    {/* Palm trunk */}
    <path d="M36 55c1-13 5-24 10-33" stroke="#9A6132" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M36 55c1-13 5-24 10-33" stroke="#C98A4B" strokeWidth="2.5" strokeLinecap="round" />
    {/* Palm fronds */}
    <path d="M46 22c-9-6-18-3-22 3 8-2 15-1 22-3Z" fill="#22C55E" />
    <path d="M46 22c-6-11-16-12-22-7 8 0 15 3 22 7Z" fill="#16A34A" />
    <path d="M46 22c8-9 18-8 23-2-7-2-15 0-23 2Z" fill="#22C55E" />
    <path d="M46 22c10-2 18 4 21 11-7-5-14-8-21-11Z" fill="#15803D" />
    <circle cx="43" cy="24" r="2.3" fill="#78350F" />
    <circle cx="48" cy="25" r="2.1" fill="#78350F" />
    {/* Hard-shell travel suitcase */}
    <path d="M55 27h4v7h-4v-7Zm9 0h4v7h-4v-7Z" stroke="#D0D1D3" strokeWidth="2.2" />
    <rect x="49" y="34" width="24" height="22" rx="4.5" fill="#036AB2" />
    <rect x="52.5" y="37.5" width="4" height="15" rx="2" fill="#4EB3F8" />
    <rect x="59" y="37.5" width="4" height="15" rx="2" fill="#4EB3F8" />
    <rect x="65.5" y="37.5" width="4" height="15" rx="2" fill="#4EB3F8" />
    <circle cx="54" cy="57.5" r="2.4" fill="#0B0B0B" />
    <circle cx="68" cy="57.5" r="2.4" fill="#0B0B0B" />
  </svg>
);

export const ServiceMetroSvg: React.FC<ServiceIllustrationProps> = ({
  className = 'w-28 h-20',
}) => (
  <svg viewBox="0 0 96 68" fill="none" className={className} aria-hidden="true">
    <ellipse cx="48" cy="60" rx="34" ry="3.8" fill="#041C36" fillOpacity="0.65" />
    {/* Glowing golden archway behind metro */}
    <path
      d="M52 54V31c0-11 8-19 18-19 10 0 18 8 18 19v23"
      stroke="#FDF0B1"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    {/* Train carriage body extending right */}
    <path d="M35 24h49v30H35V24Z" fill="#D0D1D3" />
    <path d="M35 24h49v5H35v-5Z" fill="#036AB2" />
    {/* Side windows & doors */}
    <rect x="44" y="33" width="12" height="10" rx="2" fill="#05294F" />
    <rect x="60" y="33" width="9" height="18" rx="1.5" fill="#05294F" />
    <rect x="72" y="33" width="9" height="10" rx="2" fill="#05294F" />
    <rect x="36" y="46" width="48" height="3" fill="#FDF0B1" />
    {/* Sleek aerodynamic metro front nose */}
    <path
      d="M11 54c0-13 5-26 14-31h16c4 0 7 3 7 8v23H11Z"
      fill="#FDFDFD"
    />
    <path
      d="M14 40c2-7 5-12 11-15h14c2 0 4 2 4 4v11H14Z"
      fill="#05294F"
    />
    <path
      d="M17 37c2-5 4-8 9-10h11v10H17Z"
      fill="#4EB3F8"
      fillOpacity="0.4"
    />
    {/* Headlights */}
    <circle cx="19" cy="48" r="2.6" fill="#FDF0B1" />
    <circle cx="34" cy="48" r="2.6" fill="#FDF0B1" />
    <rect x="10" y="54" width="76" height="3.2" rx="1.6" fill="#0B0B0B" />
  </svg>
);
