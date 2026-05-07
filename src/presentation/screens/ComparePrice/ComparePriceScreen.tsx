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
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Product } from '../../../domain/entities/Product';
import {
  calculateFinalPrice,
  calculatePricePerUnit,
} from '../../../domain/usecases/CalculatePrice';
import { compareProducts } from '../../../domain/usecases/CompareProducts';
import { CartRepository } from '../../../data/repositories/CartRepository';
import { generateId } from '../../../shared/utils/generateId';
import { COLORS } from '../../../shared/constants/colors';
import { productDisplayName } from '../../../shared/utils/productDisplayName';
import { useFocusEffect } from '@react-navigation/native';
import AppAlert from '../../components/AppAlert';

const cartRepo = new CartRepository();
const UNIT_PRESETS = ['g', 'kg', 'lt'];

type ProductForm = {
  name: string;
  price: string;
  discountPercent: string;
  quantity: string;
  unitLabel: string;
};

const emptyForm = (): ProductForm => ({
  name: '',
  price: '',
  discountPercent: '',
  quantity: '',
  unitLabel: '',
});

const productLabel = (form: ProductForm, fallback: string): string => {
  const name = form.name || fallback;
  const size = `${form.quantity}${form.unitLabel}`.trim();
  return size ? `${name} ${size}` : name;
};

export default function ComparePriceScreen() {
  const [formA, setFormA] = useState<ProductForm>(emptyForm());
  const [formB, setFormB] = useState<ProductForm>(emptyForm());
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setFormA(emptyForm());
        setFormB(emptyForm());
      };
    }, []),
  );

  const parseProduct = (form: ProductForm, id: string): Product => ({
    id,
    name: form.name || 'Producto',
    price: parseFloat(form.price) || 0,
    discountPercent: parseFloat(form.discountPercent) || 0,
    quantity: form.quantity ? parseFloat(form.quantity) : undefined,
    unitLabel: form.unitLabel || undefined,
  });

  const productA = parseProduct(formA, 'A');
  const productB = parseProduct(formB, 'B');

  const finalA = productA.price > 0 ? calculateFinalPrice(productA.price, productA.discountPercent) : null;
  const finalB = productB.price > 0 ? calculateFinalPrice(productB.price, productB.discountPercent) : null;

  const perUnitA = finalA != null && productA.quantity ? calculatePricePerUnit(finalA, productA.quantity) : null;
  const perUnitB = finalB != null && productB.quantity ? calculatePricePerUnit(finalB, productB.quantity) : null;

  const bothReady = finalA != null && finalB != null;
  const comparison = bothReady ? compareProducts(productA, productB) : null;

  const addToCart = async (form: ProductForm) => {
    const parsedQty = parseFloat(form.quantity) || 0;
    const displayName = productDisplayName(
      form.name || 'Producto',
      parsedQty > 0 ? parsedQty : undefined,
      form.unitLabel || undefined,
    );
    const product = { ...parseProduct(form, generateId()), name: displayName };
    await cartRepo.addItem({ product, addedAt: new Date() });
    setSuccessMsg(`"${displayName}" fue agregado al carrito`);
  };

  const labelA = productLabel(formA, 'Producto A');
  const labelB = productLabel(formB, 'Producto B');

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <AppAlert
        visible={successMsg !== null}
        title="Listo"
        message={successMsg ?? ''}
        buttons={[{ text: 'OK', onPress: () => setSuccessMsg(null) }]}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
      {comparison && (
        <View style={[
          styles.banner,
          comparison.betterProductId === null
            ? styles.bannerTie
            : comparison.betterProductId === 'A'
            ? styles.bannerA
            : styles.bannerB,
        ]}>
          {comparison.betterProductId === null ? (
            <Text style={styles.bannerText}>⚖️ Ambos tienen el mismo precio</Text>
          ) : (
            <Text style={styles.bannerText}>
              ✅ Conviene más:{' '}
              <Text style={styles.bannerBold}>
                {comparison.betterProductId === 'A' ? labelA : labelB}
              </Text>
            </Text>
          )}
          {comparison.reason === 'pricePerUnit' &&
            comparison.productAPricePerUnit != null &&
            comparison.productBPricePerUnit != null && (
              <Text style={styles.bannerSub}>
                {labelA} ${comparison.productAPricePerUnit.toFixed(2)} vs {labelB} ${comparison.productBPricePerUnit.toFixed(2)}
              </Text>
            )}
          {comparison.reason === 'totalPrice' && (
            <Text style={styles.bannerSub}>
              {labelA} ${comparison.productAFinalPrice.toFixed(2)} vs {labelB} ${comparison.productBFinalPrice.toFixed(2)}
            </Text>
          )}
        </View>
      )}

      <ProductRow
        label="Producto A"
        form={formA}
        onChange={setFormA}
        finalPrice={finalA}
        pricePerUnit={perUnitA}
        isBetter={comparison?.betterProductId === 'A'}
        onAddToCart={() => addToCart(formA)}
      />

      <View style={styles.rowDivider} />

      <ProductRow
        label="Producto B"
        form={formB}
        onChange={setFormB}
        finalPrice={finalB}
        pricePerUnit={perUnitB}
        isBetter={comparison?.betterProductId === 'B'}
        onAddToCart={() => addToCart(formB)}
      />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

type RowProps = {
  label: string;
  form: ProductForm;
  onChange: (f: ProductForm) => void;
  finalPrice: number | null;
  pricePerUnit: number | null;
  isBetter: boolean;
  onAddToCart: () => void;
};

function ProductRow({ label, form, onChange, finalPrice, pricePerUnit, isBetter, onAddToCart }: RowProps) {
  const update = (key: keyof ProductForm) => (val: string) =>
    onChange({ ...form, [key]: val });

  return (
    <View style={styles.row}>
      <Text style={[styles.rowTitle, isBetter && styles.rowTitleBetter]}>{label}</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre del producto"
        placeholderTextColor={COLORS.textMuted}
        value={form.name}
        onChangeText={update('name')}
      />

      <View style={styles.inputPair}>
        <View style={styles.inputHalf}>
          <Text style={styles.fieldLabel}>Precio ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="decimal-pad"
            value={form.price}
            onChangeText={update('price')}
          />
        </View>
        <View style={styles.inputHalf}>
          <Text style={styles.fieldLabel}>Descuento (%)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="decimal-pad"
            value={form.discountPercent}
            onChangeText={update('discountPercent')}
          />
        </View>
      </View>

      <Text style={styles.fieldLabel}>Unidad</Text>
      <View style={styles.unitRow}>
        <TextInput
          style={[styles.input, styles.unitInput]}
          placeholder="ej: 500"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="decimal-pad"
          value={form.quantity}
          onChangeText={update('quantity')}
        />
        {UNIT_PRESETS.map(unit => (
          <TouchableOpacity
            key={unit}
            style={[styles.unitChip, form.unitLabel === unit && styles.unitChipActive]}
            onPress={() => onChange({ ...form, unitLabel: unit })}
          >
            <Text style={[styles.unitChipText, form.unitLabel === unit && styles.unitChipTextActive]}>
              {unit}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.bottomRow}>
        <View style={[styles.resultBox, isBetter && styles.resultBoxBetter]}>
          {pricePerUnit != null && (
            <Text style={styles.perUnit}>
              ${pricePerUnit.toFixed(2)} / {form.unitLabel || 'unidad'}
            </Text>
          )}
          <Text style={styles.resultLabel}>Precio final</Text>
          <Text style={styles.resultValue}>
            {finalPrice != null ? `$${finalPrice.toFixed(2)}` : '-'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.cartBtn, (!finalPrice || !form.name.trim()) && styles.cartBtnDisabled]}
          onPress={onAddToCart}
          disabled={!finalPrice || !form.name.trim()}
        >
          <MaterialCommunityIcons name="cart-plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, padding: 16 },
  contentContainer: { paddingBottom: 24 },
  banner: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  bannerA: { backgroundColor: '#0f2d22', borderColor: COLORS.success },
  bannerB: { backgroundColor: '#1a1a40', borderColor: COLORS.accent },
  bannerTie: { backgroundColor: '#1a1a2e', borderColor: COLORS.textMuted },
  bannerText: { fontSize: 15, color: COLORS.text, textAlign: 'center' },
  bannerBold: { fontWeight: 'bold' },
  bannerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
  row: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
  },
  rowDivider: { height: 12 },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDim,
    marginBottom: 12,
  },
  rowTitleBetter: { color: COLORS.success },
  fieldLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 8, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.surface2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  inputPair: { flexDirection: 'row', gap: 8, marginTop: 8 },
  inputHalf: { flex: 1 },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitInput: { flex: 1 },
  unitChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface2,
  },
  unitChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  unitChipText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  unitChipTextActive: { color: '#fff' },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  resultBox: {
    flex: 1,
    backgroundColor: COLORS.surface2,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resultBoxBetter: { borderColor: COLORS.success, backgroundColor: '#0f2d22' },
  perUnit: { fontSize: 12, color: COLORS.textMuted, marginBottom: 2 },
  resultLabel: { fontSize: 12, color: COLORS.textMuted },
  resultValue: { fontSize: 22, fontWeight: 'bold', color: COLORS.primaryLight, marginTop: 2 },
  cartBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBtnDisabled: { backgroundColor: COLORS.surface2, opacity: 0.5 },
});
