import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { CartItem } from '../../../domain/entities/Product';
import { calculateFinalPrice } from '../../../domain/usecases/CalculatePrice';
import { CartRepository } from '../../../data/repositories/CartRepository';
import { COLORS } from '../../../shared/constants/colors';
import AppAlert, { AppAlertButton } from '../../components/AppAlert';

const cartRepo = new CartRepository();

export default function CartScreen() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [alertConfig, setAlertConfig] = useState<{ title: string; message: string; buttons: AppAlertButton[] } | null>(null);

  const loadItems = async () => {
    const data = await cartRepo.getItems();
    // Ordenar por fecha de adición (más reciente último, como pila de compras)
    const sorted = [...data].sort(
      (a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime(),
    );
    setItems(sorted);
  };

  // Recargar cada vez que la pantalla recibe foco
  useFocusEffect(useCallback(() => { loadItems(); }, []));

  const removeItem = (productId: string) => {
    setAlertConfig({
      title: 'Eliminar',
      message: '¿Eliminar este producto del carrito?',
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: () => setAlertConfig(null) },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setAlertConfig(null);
            await cartRepo.removeItem(productId);
            loadItems();
          },
        },
      ],
    });
  };

  const clearCart = () => {
    if (items.length === 0) return;
    setAlertConfig({
      title: 'Vaciar carrito',
      message: '¿Vaciar todo el carrito?',
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: () => setAlertConfig(null) },
        {
          text: 'Vaciar',
          style: 'destructive',
          onPress: async () => {
            setAlertConfig(null);
            await cartRepo.clearCart();
            setItems([]);
          },
        },
      ],
    });
  };

  const total = items.reduce(
    (acc, item) =>
      acc + calculateFinalPrice(item.product.price, item.product.discountPercent),
    0,
  );

  return (
    <View style={styles.container}>
      <AppAlert
        visible={alertConfig !== null}
        title={alertConfig?.title ?? ''}
        message={alertConfig?.message}
        buttons={alertConfig?.buttons ?? []}
      />
      {items.length > 0 && (
        <TouchableOpacity style={styles.clearButtonContainer} onPress={clearCart}>
          <Text style={styles.clearButton}>Vaciar carrito</Text>
        </TouchableOpacity>
      )}

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>El carrito está vacío</Text>
          <Text style={styles.emptySubtext}>Agregá productos desde las otras pantallas</Text>
        </View>
      ) : (
        <>
          <View style={styles.tableHeader}>
            <Text style={[styles.cell, styles.cellName, styles.headerText]}>Producto</Text>
            <Text style={[styles.cell, styles.cellPrice, styles.headerText]}>Precio</Text>
            <Text style={[styles.cell, styles.cellDiscount, styles.headerText]}>Desc.</Text>
            <Text style={[styles.cell, styles.cellTotal, styles.headerText]}>Total</Text>
          </View>

          <FlatList
            data={items}
            keyExtractor={item => item.product.id}
            renderItem={({ item }) => {
              const finalPrice = calculateFinalPrice(
                item.product.price,
                item.product.discountPercent,
              );
              return (
                <TouchableOpacity
                  style={styles.row}
                  onLongPress={() => removeItem(item.product.id)}>
                  <Text style={[styles.cell, styles.cellName]} numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text style={[styles.cell, styles.cellPrice]}>
                    ${item.product.price.toFixed(2)}
                  </Text>
                  <Text style={[styles.cell, styles.cellDiscount]}>
                    {item.product.discountPercent}%
                  </Text>
                  <Text style={[styles.cell, styles.cellTotal, styles.totalCell]}>
                    ${finalPrice.toFixed(2)}
                  </Text>
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total a pagar</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>

          <Text style={styles.hint}>Mantené presionado un producto para eliminarlo</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  clearButtonContainer: { alignSelf: 'flex-end', marginBottom: 12 },
  clearButton: { fontSize: 14, color: COLORS.danger, fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, color: COLORS.textDim, fontWeight: '500' },
  emptySubtext: { fontSize: 13, color: COLORS.textMuted, marginTop: 8 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface2,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerText: { color: COLORS.textDim, fontWeight: '700', fontSize: 12 },
  row: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  separator: { height: 4 },
  cell: { fontSize: 13, color: COLORS.text },
  cellName: { flex: 2.5 },
  cellPrice: { flex: 1.5, textAlign: 'right' },
  cellDiscount: { flex: 1, textAlign: 'center' },
  cellTotal: { flex: 1.5, textAlign: 'right' },
  totalCell: { fontWeight: '600', color: COLORS.primaryLight },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface2,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  totalLabel: { fontSize: 16, color: COLORS.text, fontWeight: '600' },
  totalValue: { fontSize: 22, color: COLORS.primaryLight, fontWeight: 'bold' },
  hint: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginTop: 8 },
});
