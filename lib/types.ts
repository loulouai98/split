export interface User {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  points_balance: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // in DA (original base price)
  effective_price?: number; // actual discounted price if promo is active
  is_promo_active?: boolean;
  promo_percentage?: number | null;
  promo_start?: string | null;
  promo_end?: string | null;
  cost_price?: number | null;
  is_featured?: boolean;
  points_price?: number | null;
  category: string;
  image_url: string | null;
  available: boolean;
}

export interface Sauce {
  id: string;
  name: string;
  available: boolean;
}

export interface Topping {
  id: string;
  name: string;
  price_per_50g: number; // DA
  available: boolean;
}

export interface SelectedTopping {
  id: string;
  name: string;
  grams: number; // 50, 100, 150, 200, 250, 300
  price: number; // portion cost in DA
}

export interface OrderItem {
  id: string;
  menu_item_id: string | null;
  name: string;
  quantity: number;
  price_at_order: number; // in DA
  cost_at_order?: number;
  redeem_with_points: boolean;
  points_spent: number;
  base_sauce?: string | null;
  toppings?: SelectedTopping[] | null;
  special_instructions?: string | null;
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'completed'
  | 'declined';

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  decline_reason?: string | null;
  total: number; // in DA
  points_earned: number;
  points_spent: number;
  points_awarded: boolean;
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
  price: number; // DA (base + toppings)
  points_price?: number;
  quantity: number;
  redeem_with_points?: boolean;
  base_sauce?: string;
  toppings?: SelectedTopping[];
  special_instructions?: string;
}

export interface RevenueArchive {
  id: string;
  start_date: string;
  end_date: string;
  total_revenue: number;
  total_orders: number;
  created_at: string;
}

export interface AnalyticsSummary {
  todays_sales: {
    revenue: number;
    orders_count: number;
  };
  current_period: {
    start_date: string;
    revenue: number;
    orders_count: number;
  };
  archives: RevenueArchive[];
  monthly_revenue: { period: string; revenue: number; orders_count: number }[];
  yearly_revenue: { period: string; revenue: number; orders_count: number }[];
  profit_summary: {
    total_revenue: number;
    total_cogs: number;
    net_profit: number;
    margin_pct: number;
  };
  item_margins: {
    name: string;
    units_sold: number;
    item_revenue: number;
    item_cogs: number;
    net_profit: number;
    margin_pct: number;
  }[];
  category_sales: { category: string; quantity: number }[];
  top_sellers: { name: string; quantity: number }[];
}
