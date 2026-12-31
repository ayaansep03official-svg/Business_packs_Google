export type CategoryId =
  | 'electronics'
  | 'fashion'
  | 'accessories'
  | 'lifestyle'
  | 'gaming'
  | 'smart-gadgets';

export type Model3DType = 'headphones' | 'speaker' | 'mouse';

export interface ProductFinish {
  id: string;
  name: string;
  swatchHex: string;
  shellColor: string;
  accentColor: string;
  cushionColor: string;
  metalness: number;
  roughness: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: CategoryId;
  categoryLabel: string;
  price: number;
  previousPrice?: number;
  discountBadge?: string;
  rating: number;
  reviewCount: number;
  popularity: number;
  isNew: boolean;
  inStock: boolean;
  image?: string;
  visualType?: 'speaker' | 'mouse';
  model3D?: Model3DType;
  description: string;
  highlights: string[];
  finishes: ProductFinish[];
  specs: ProductSpec[];
  reviews: ProductReview[];
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  tagline: string;
  count: number;
  image?: string;
  accentHex: string;
  featuredProductId: string;
}

export interface CartItem {
  productId: string;
  finishId: string;
  quantity: number;
  unitPrice: number;
}

export interface GuestProfile {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface OrderRecord {
  id: string;
  placedAt: string;
  status: 'Confirmed' | 'Preparing Shipment';
  items: {
    productId: string;
    name: string;
    finishName: string;
    quantity: number;
    unitPrice: number;
    image?: string;
    visualType?: 'speaker' | 'mouse';
  }[];
  shipping: GuestProfile;
  paymentMethod: 'Card' | 'Express Wallet' | 'Cash on Delivery';
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
}

export type ViewMode = 'home' | 'shop' | 'product';

export type SortOption = 'featured' | 'popularity' | 'newest' | 'price-asc' | 'price-desc';

export type InfoModalType = 'about' | 'support' | 'privacy' | 'terms' | null;

export interface ToastItem {
  id: string;
  message: string;
  detail?: string;
  tone?: 'default' | 'accent' | 'error';
}

export interface FlyToCartItem {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  image?: string;
  accentHex?: string;
}

