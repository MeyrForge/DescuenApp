import React, { useEffect } from 'react';
import RNBootSplash from 'react-native-bootsplash';
import AppNavigator from './src/presentation/navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    RNBootSplash.hide({ fade: true });
  }, []);

  return <AppNavigator />;
}
