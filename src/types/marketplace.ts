export type CategorySlug =
  | "pottery"
  | "turquoise"
  | "minakari"
  | "qalamzani"
  | "kilim"
  | "leather"
  | "khatam"
  | "termeh";

export interface Category {
  slug: CategorySlug;
  name: string;
  subtitle: string;
  iconName: string;
  count: number;
  accentColor: string;
  imageUrl?: string;
}

export interface Booth {
  id: string;
  name: string;
  ownerName: string;
  city: string;
  specialty: string;
  bio: string;
  rating: number;
  reviewCount: number;
  totalSales: number;
  shippingFee: number;
  preparationDays: number;
  badges: string[];
  avatarUrl: string;
  coverUrl: string;
  isMakerOfWeek?: boolean;
}

export interface Product {
  id: string;
  boothId: string;
  title: string;
  category: CategorySlug;
  material: string;
  city: string;
  price: number;
  discountPercent?: number;
  offerEndsAt?: string;
  stock: number;
  views: number;
  salesCount: number;
  rating: number;
  reviewCount: number;
  shippingFeeOverride?: number;
  description: string;
  imageUrl: string;
  imageUrls?: string[];
  videoUrl?: string;
  hasVideo?: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  boothId: string;
  title: string;
  serviceType: "workshop" | "restoration" | "custom";
  serviceTypeLabel: string;
  city: string;
  mode: "حضوری" | "آنلاین" | "ارسال اثر به کارگاه";
  pricePerPerson: number;
  duration: string;
  maxCapacity: number;
  availableSlots: string[];
  requirements: string;
  description: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  targetId: string; // productId or serviceId
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface QuestionItem {
  id: string;
  targetId: string;
  authorName: string;
  question: string;
  answer?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type PaymentStatus = "success" | "failed" | "pending";

export type FulfillmentStatus =
  | "ثبت شده"
  | "در حال آماده‌سازی"
  | "تحویل به پست"
  | "تحویل شده";

export interface OrderItem {
  productId: string;
  boothId: string;
  title: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  kind: "product" | "service";
  createdAt: string;
  buyerName: string;
  buyerPhone: string;
  address?: string;
  deliverySlot?: string;
  serviceBooking?: {
    serviceId: string;
    title: string;
    boothId: string;
    slot: string;
    people: number;
  };
  items: OrderItem[];
  subtotal: number;
  shippingTotal: number;
  taxAmount: number; // 10%
  totalAmount: number;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  estimatedDelivery: string;
}

export interface SupportTicket {
  id: string;
  orderId?: string;
  subject: string;
  message: string;
  status: "در حال بررسی" | "پاسخ داده شده";
  reply?: string;
  createdAt: string;
}

export interface UserSession {
  phone: string;
  fullName: string;
  boothId?: string;
}
