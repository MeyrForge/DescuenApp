import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { RootTabParamList } from '../../navigation/AppNavigator';
import { COLORS } from '../../../shared/constants/colors';

type HomeNavigationProp = BottomTabNavigationProp<RootTabParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavigationProp>();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <View style={styles.header}>
        <Text style={styles.title}>DescuenApp</Text>
        <Text style={styles.subtitle}>Tu asistente de compras en el supermercado</Text>
      </View>

      <View style={styles.cards}>
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Compare')}>
          <MaterialCommunityIcons name="scale-balance" size={32} color={COLORS.primaryLight} style={styles.cardIcon} />
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Comparar precio</Text>
            <Text style={styles.cardDesc}>Compará dos productos y encontrá el que más conviene</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Calculate')}>
          <MaterialCommunityIcons name="tag-outline" size={32} color={COLORS.primaryLight} style={styles.cardIcon} />
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Calcular precio</Text>
            <Text style={styles.cardDesc}>Calculá el precio final con descuento de un producto</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Cart')}>
          <MaterialCommunityIcons name="cart-outline" size={32} color={COLORS.primaryLight} style={styles.cardIcon} />
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Ver carrito</Text>
            <Text style={styles.cardDesc}>Revisá los productos que fuiste agregando</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  cards: {
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  cardIcon: {
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
});

