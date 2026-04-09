export interface Property {
  id: string;
  img: string;
  badge: string;
  title: string;
  titleAr: string;
  location: string;
  locationAr: string;
  beds: number;
  baths: number;
  area: number;
  priceNum: number;
  priceLabel: string;
  pricePeriod: string;
  type: string;
  rating?: number;
  reviewCount?: number;
  ratingBreakdown?: {
    cleanliness: number;
    accuracy: number;
    checkin: number;
    communication: number;
    location: number;
    value: number;
  };
  description?: string;
  descriptionAr?: string;
  amenities?: string[];
  lat?: number;
  lng?: number;
  has3DSplat?: boolean;
  images?: string[];
  rentType?: "daily" | "monthly" | "yearly";
  hostId?: string;
  hostName?: string;
  hostAvatar?: string;
}

export interface Host {
  id: string;
  name: string;
  nameAr: string;
  avatar: string;
  isSuperhost: boolean;
  isVerified: boolean;
  yearsHosting: number;
  bio: string;
  bioAr: string;
  responseRate: number;
  responseTime: string;
  responseTimeAr: string;
  languages: string[];
  languagesAr: string[];
  joinedDate: string;
  joinedDateAr: string;
}

export interface Booking {
  id: string;
  ref: string;
  userId: string;
  propertyId: string;
  propertyTitle: string;
  propertyTitleAr: string;
  propertyImg: string;
  location: string;
  locationAr: string;
  checkin: string;
  checkout: string;
  rentType: "daily" | "monthly" | "yearly";
  unitCount: number;
  total: number;
  status: "upcoming" | "cancelled";
  createdAt: string;
}
