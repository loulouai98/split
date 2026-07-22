export interface User {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // in DA (integer)
  category: string;
  image_url: string | null;
  available: boolean;
}

export interface OrderItem {
  id: string;
  menu_item_id: string | null;
  name: string;
  quantity: number;
  price_at_order: number; // in DA
}

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total: number; // in DA
  delivery_method: 'delivery' | 'pickup';
  delivery_lat: number | null;
  delivery_lng: number | null;
  delivery_address: string | null;
  delivery_instructions: string | null;
  items: OrderItem[];
  created_at: string;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number; // DA
  quantity: number;
}
