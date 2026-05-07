import { CartItem } from '../entities/Product';

export interface ICartRepository {
  getItems(): Promise<CartItem[]>;
  addItem(item: CartItem): Promise<void>;
  removeItem(productId: string): Promise<void>;
  clearCart(): Promise<void>;
}
