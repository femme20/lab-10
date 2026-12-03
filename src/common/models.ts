import { Role } from './roles';

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}
export type SafeUser = Omit<User, 'passwordHash'>;

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: number;
  createdAt: string;
  shipping: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
  items: Array<{
    productId: number;
    quantity: number;
    product: Product;
    lineTotal: number;
  }>;
  subtotal: number;
  shippingCost: number;
  total: number;
  count: number;
  status: string;
  paymentMethod: string;
}

export interface Review {
  id: string;
  userId?: number;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RefreshSession {
  id: string;
  userId: number;
  refreshTokenHash: string | null;
  expiresAt: number;
  revoked: boolean;
}

export interface AccessClaims {
  sub: number;
  sid: string;
  type: 'access';
  role: Role;
}

export interface RefreshClaims {
  sub: number;
  sid: string;
  type: 'refresh';
  jti: string;
}
