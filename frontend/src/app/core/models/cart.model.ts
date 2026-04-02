export interface CartItem {
  id: number;
  productId: number;
  product: {
    id: number;
    name: string;
    price: number;
    imageUrl: string;
    stock: number;
  };
  quantity: number;
}

export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
}