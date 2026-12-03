export type MenuCategory = "drinks" | "snacks" | "bakery";

export interface MenuItemDTO {
  id: number;
  name: string;
  category: MenuCategory | string;
  price: number;
  tag: string;
  description: string;
  isAvailable: boolean;
  createdAt: string;
}

export type InquiryStatus = "New" | "Confirmed" | "Completed" | "Cancelled";

export interface InquiryDTO {
  id: number;
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string | null;
  inquiryType: string;
  bookingDate: string;
  guests: number;
  notes: string | null;
  status: InquiryStatus | string;
  createdAt: string;
}

export interface InquiryKpis {
  total: number;
  newCount: number;
  confirmedCount: number;
  completedCount: number;
  cancelledCount: number;
  expectedGuests: number;
}

export interface CafeConfigDTO {
  id: number;
  cafeName: string;
  tagline: string;
  whatsappNumber: string;
  address: string;
  hours: string;
  mapEmbedUrl: string;
}
