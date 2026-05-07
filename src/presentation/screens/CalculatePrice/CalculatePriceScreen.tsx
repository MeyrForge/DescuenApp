import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { calculateFinalPrice, calculatePricePerUnit } from '../../../domain/usecases/CalculatePrice';
import { CartRepository } from '../../../data/repositories/CartRepository';
import { generateId } from '../../../shared/utils/generateId';
import { COLORS } from '../../../shared/constants/colors';
import { productDisplayName } from '../../../shared/utils/productDisplayName';
import AddToCartButton from '../../components/AddToCartButton';
import AppAlert from '../../components/AppAlert';

const cartRepo = new CartRepository();
const UNIT_PRESETS = ['g', 'kg', 'lt'];

export default function CalculatePriceScreen() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitLabel, setUnitLabel] = useState('');
  const [alert, setAlert] = useState<{ title: string; message: string } | null>(null);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setName('');
        setPrice('');
        setDiscount('');
        setQuantity('');
        setUnitLabel('');
      };
    }, []),
  );

  const parsedPrice = parseFloat(price) || 0;
  const parsedDiscount = parseFloat(discount) || 0;
  const parsedQuantity = parseFloat(quantity) || 0;
  const finalPrice = parsedPrice > 0 ? calculateFinalPrice(parsedPrice, parsedDiscount) : null;
  const savings = finalPrice != null ? parseFloat((parsedPrice - finalPrice).toFixed(2)) : null;
  const pricePerUnit = finalPrice != null && parsedQuantity > 0
    ? calculatePricePerUnit(finalPrice, parsedQuantity)
    : null;

  const addToCart = async () => {
    if (!parsedPrice) return;
    const displayName = productDisplayName(name || 'Producto', parsedQuantity > 0 ? parsedQuantity : undefined, unitLabel || undefined);
    await cartRepo.addItem({
      product: {
        id: generateId(),
        name: displayName,
        price: parsedPrice,
        discountPercent: parsedDiscount,
        quantity: parsedQuantity > 0 ? parsedQuantity : undefined,
        unitLabel: unitLabel || undefined,
      },
      addedAt: new Date(),
    });
    setAlert({ title: 'Listo', message: `"${displayName}" fue agregado al carrito` });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <AppAlert
        visible={alert !== null}
        title={alert?.title ?? ''}
        message={alert?.message}
        buttons={[{ text: 'OK', onPress: () => setAlert(null) }]}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Nombre del producto</Text>
        <TextInput
          style={styles.input}
          placeholder="ej: Rollo de cocina x3"
          placeholderTextColor={COLORS.textMuted}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Precio de lista ($)</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="decimal-pad"
          value={price}
          onChangeText={setPrice}
        />

        <Text style={styles.label}>Descuento (%)</Text>
        <TextInput
          style={styles.input}
          placeholder="0"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="decimal-pad"
          value={discount}
          onChangeText={setDiscount}
        />

        <Text style={styles.label}>Unidad</Text>
        <View style={styles.unitRow}>
          <TextInput
            style={[styles.input, styles.unitInput]}
            placeholder="ej: 500"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="decimal-pad"
            value={quantity}
            onChangeText={setQuantity}
          />
          {UNIT_PRESETS.map(unit => (
            <TouchableOpacity
              key={unit}
              style={[styles.unitChip, unitLabel === unit && styles.unitChipActive]}
              onPress={() => setUnitLabel(unit)}
            >
              <Text style={[styles.unitChipText, unitLabel === unit && styles.unitChipTextActive]}>
                {unit}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.resultCard}>
          <View style={styles.resultRow}>
            <Text style={styles.resultRowLabel}>Precio de lista</Text>
            <Text style={styles.resultRowValue}>{parsedPrice > 0 ? `$${parsedPrice.toFixed(2)}` : '-'}</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultRowLabel}>Descuento</Text>
            <Text style={[styles.resultRowValue, styles.discountText]}>
              {savings != null && savings > 0 ? `-$${savings.toFixed(2)}` : '-'}
            </Text>
          </View>
          {pricePerUnit != null && (
            <View style={styles.resultRow}>
              <Text style={styles.resultRowLabel}>Precio por {unitLabel || 'unidad'}</Text>
              <Text style={styles.resultRowValue}>${pricePerUnit.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.resultRow}>
            <Text style={styles.totalLabel}>Precio final</Text>
            <Text style={styles.totalValue}>
              {finalPrice != null ? `$${finalPrice.toFixed(2)}` : '-'}
            </Text>
          </View>
        </View>

        <View style={styles.cartButton}>
          <AddToCartButton onPress={addToCart} disabled={!name.trim() || !price.trim()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: 24 },
  contentContainer: { paddingBottom: 24 },
  label: { fontSize: 13, color: COLORS.textMuted, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: COLORS.text,
  },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitInput: { flex: 1 },
  unitChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  unitChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  unitChipText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  unitChipTextActive: { color: '#fff' },
  resultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 20,
    marginTop: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  resultRowLabel: { fontSize: 15, color: COLORS.textMuted },
  resultRowValue: { fontSize: 15, color: COLORS.text, fontWeight: '500' },
  discountText: { color: COLORS.success },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  totalValue: { fontSize: 24, fontWeight: 'bold', color: COLORS.primaryLight },
  cartButton: { marginTop: 20 },
});

