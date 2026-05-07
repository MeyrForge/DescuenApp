import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../shared/constants/colors';

interface Props {
  onPress: () => void;
  compact?: boolean;
  disabled?: boolean;
}

export default function AddToCartButton({ onPress, compact = false, disabled = false }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, compact && styles.buttonCompact, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <MaterialCommunityIcons name="cart-plus" size={compact ? 16 : 20} color="#fff" />
      <Text style={[styles.label, compact && styles.labelCompact]}>Agregar al carrito</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonCompact: {
    borderRadius: 8,
    padding: 10,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  labelCompact: {
    fontSize: 12,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
