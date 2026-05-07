export interface Product {
  id: string;
  name: string;
  price: number;
  discountPercent: number;
  unitLabel?: string; // e.g. "litros", "kg", "unidades"
  quantity?: number;  // e.g. 2 (para "citric 2 litros")
}

export interface CartItem {
  product: Product;
  addedAt: Date;
}
