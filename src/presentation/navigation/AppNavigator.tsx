import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/Home/HomeScreen';
import ComparePriceScreen from '../screens/ComparePrice/ComparePriceScreen';
import CalculatePriceScreen from '../screens/CalculatePrice/CalculatePriceScreen';
import CartScreen from '../screens/Cart/CartScreen';
import { COLORS } from '../../shared/constants/colors';

export type RootTabParamList = {
  Home: undefined;
  Compare: undefined;
  Calculate: undefined;
  Cart: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function HomeButton({ navigation }: { navigation: BottomTabNavigationProp<RootTabParamList> }) {
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Home')}
      style={styles.headerButton}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <MaterialCommunityIcons name="home-outline" size={24} color={COLORS.primaryLight} />
    </TouchableOpacity>
  );
}

function TabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: COLORS.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 18, color: COLORS.text },
        headerTitleAlign: 'center',
        headerLeft: () => <HomeButton navigation={navigation} />,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 0,
        },
        tabBarActiveTintColor: COLORS.primaryLight,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarItemStyle: { paddingTop: 0, paddingBottom: 10 },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerShown: false,
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none', width: 0 },
        }}
      />
      <Tab.Screen
        name="Compare"
        component={ComparePriceScreen}
        options={{
          title: 'Comparar',
          tabBarLabel: 'Comparar',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="scale-balance" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Calculate"
        component={CalculatePriceScreen}
        options={{
          title: 'Calcular',
          tabBarLabel: 'Calcular',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="tag-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'Carrito',
          tabBarLabel: 'Carrito',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cart-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <TabNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    marginLeft: 16,
  },
});
