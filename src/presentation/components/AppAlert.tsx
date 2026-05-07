import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../../shared/constants/colors';

export type AppAlertButton = {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
};

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  buttons: AppAlertButton[];
}

export default function AppAlert({ visible, title, message, buttons }: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible} statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.buttons}>
            {buttons.map((btn, i) => (
              <TouchableOpacity key={i} style={styles.btn} onPress={btn.onPress}>
                <Text
                  style={[
                    styles.btnText,
                    btn.style === 'destructive' && styles.btnDestructive,
                    btn.style === 'cancel' && styles.btnCancel,
                  ]}
                >
                  {btn.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  dialog: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  message: { fontSize: 15, color: COLORS.textDim, marginBottom: 20, lineHeight: 22 },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16 },
  btn: { paddingVertical: 6, paddingHorizontal: 4 },
  btnText: { fontSize: 15, fontWeight: '600', color: COLORS.primaryLight },
  btnDestructive: { color: COLORS.danger },
  btnCancel: { color: COLORS.textMuted },
});
