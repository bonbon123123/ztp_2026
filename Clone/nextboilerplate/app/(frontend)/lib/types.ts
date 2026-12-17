// Kształty odpowiedzi API używane przez widoki sklepu (zgodne z lib/Model i lib/Repository).

export type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  created_at: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  category_id: number;
  category: string;
};

export type CartItem = {
  item_id: number;
  product_id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  available_quantity: number;
  line_total: number;
};

export type Cart = {
  id: number;
  user_id: number;
  items: CartItem[];
  items_count: number;
  total_amount: number;
  updated_at: string;
};
