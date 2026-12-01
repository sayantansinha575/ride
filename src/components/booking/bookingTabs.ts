import React from 'react';
import { ServiceType } from '../../types/tatito';
import {
  FlatBusIcon,
  FlatCarIcon,
  FlatHotelIcon,
  FlatMetroIcon,
  FlatParcelIcon,
  FlatPlaneIcon,
  FlatTrainIcon,
} from '../ui/NavFlatIcons';

export type BookingTabId = 'rides' | 'bus' | 'train' | 'flights' | 'metro' | 'hotels' | 'parcel';

export interface BookingTabConfig {
  id: BookingTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  mappedService: ServiceType;
  defaultPickup: string;
  defaultDest: string;
  pickupLabel: string;
  destLabel: string;
  dateLabel: string;
  ctaLabel: string;
}

export const BOOKING_TABS: BookingTabConfig[] = [
  {
    id: 'rides',
    label: 'Rides',
    icon: FlatCarIcon,
    mappedService: 'local',
    defaultPickup: '',
    defaultDest: '',
    pickupLabel: 'Pickup Location',
    destLabel: 'Drop Location',
    dateLabel: 'Pickup Date',
    ctaLabel: 'Search Available Rides',
  },
  {
    id: 'bus',
    label: 'Bus',
    icon: FlatBusIcon,
    mappedService: 'outstation',
    defaultPickup: 'Hyderabad MGBS Terminal',
    defaultDest: 'Vijayawada Benz Circle',
    pickupLabel: 'From City',
    destLabel: 'To City',
    dateLabel: 'Departure Date',
    ctaLabel: 'Search Buses',
  },
  {
    id: 'train',
    label: 'Train',
    icon: FlatTrainIcon,
    mappedService: 'outstation',
    defaultPickup: 'Secunderabad Junction (SC)',
    defaultDest: 'Tirupati Main (TPTY)',
    pickupLabel: 'From Station',
    destLabel: 'To Station',
    dateLabel: 'Journey Date',
    ctaLabel: 'Search Trains',
  },
  {
    id: 'flights',
    label: 'Flights',
    icon: FlatPlaneIcon,
    mappedService: 'airport',
    defaultPickup: 'Hyderabad (HYD)',
    defaultDest: 'Bengaluru (BLR)',
    pickupLabel: 'From Airport',
    destLabel: 'To Airport',
    dateLabel: 'Departure Date',
    ctaLabel: 'Search Flights',
  },
  {
    id: 'metro',
    label: 'Metro / MMTS',
    icon: FlatMetroIcon,
    mappedService: 'local',
    defaultPickup: 'Ameerpet Metro Interchange',
    defaultDest: 'Raidurg Metro Station',
    pickupLabel: 'Origin Station',
    destLabel: 'Destination Station',
    dateLabel: 'Travel Date',
    ctaLabel: 'Search Metro / MMTS',
  },
  {
    id: 'hotels',
    label: 'Hotels',
    icon: FlatHotelIcon,
    mappedService: 'rental',
    defaultPickup: 'Banjara Hills, Hyderabad',
    defaultDest: '2 Guests · 1 Room',
    pickupLabel: 'City / Area',
    destLabel: 'Check-in / Stay',
    dateLabel: 'Check-in Date',
    ctaLabel: 'Search Hotels',
  },
  {
    id: 'parcel',
    label: 'Parcel',
    icon: FlatParcelIcon,
    mappedService: 'local',
    defaultPickup: 'Madhapur Pillar 1762',
    defaultDest: 'Gachibowli DLF Cyber City',
    pickupLabel: 'Pickup Address',
    destLabel: 'Drop Address',
    dateLabel: 'Pickup Date',
    ctaLabel: 'Search Parcel Delivery',
  },
];
