import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem } from '../../domain/entities/Product';
import { ICartRepository } from '../../domain/repositories/ICartRepository';

const CART_KEY = '@descuenapp_cart';

export class CartRepository implements ICartRepository {
  async getItems(): Promise<CartItem[]> {
    const raw = await AsyncStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<CartItem & { addedAt: string }>;
    return parsed.map(item => ({ ...item, addedAt: new Date(item.addedAt) }));
  }

  async addItem(item: CartItem): Promise<void> {
    const current = await this.getItems();
    current.push(item);
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(current));
  }

  async removeItem(productId: string): Promise<void> {
    const current = await this.getItems();
    const updated = current.filter(i => i.product.id !== productId);
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(updated));
  }

  async clearCart(): Promise<void> {
    await AsyncStorage.removeItem(CART_KEY);
  }
}
