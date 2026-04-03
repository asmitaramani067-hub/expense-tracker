/**
 * Android-only SMS detection popup
 * Requires: react-native-sms-retriever or manual SMS permission + listener
 * This component shows a popup when an SMS with an amount is detected.
 */
import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { addExpense } from '../services/api';
import { COLORS } from '../utils/colors';

// NOTE: Install react-native-android-sms-listener for real SMS reading
// npm install react-native-android-sms-listener
// This is a mock integration — wire up the real listener below

export default function SMSPopup({ onAdded }) {
  const [visible, setVisible] = useState(false);
  const [detectedAmount, setDetectedAmount] = useState(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    // ── Real integration (uncomment after installing the package) ──
    // const SmsListener = require('react-native-android-sms-listener').default;
    // const { extractAmountFromSMS } = require('../utils/smsParser');
    // const subscription = SmsListener.addListener((message) => {
    //   const amount = extractAmountFromSMS(message.body);
    //   if (amount) {
    //     setDetectedAmount(amount);
    //     setVisible(true);
    //   }
    // });
    // return () => subscription.remove();
  }, []);

  const handleConfirm = async () => {
    if (!detectedAmount) return;
    await addExpense(`${detectedAmount}`);
    onAdded && onAdded();
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <Modal transparent animationType="slide" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <Text style={styles.emoji}>📩</Text>
          <Text style={styles.title}>Payment Detected</Text>
          <Text style={styles.msg}>
            ₹{detectedAmount} spent detected from SMS. Add to expenses?
          </Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.btnNo} onPress={() => setVisible(false)}>
              <Text style={styles.btnNoText}>Ignore</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnYes} onPress={handleConfirm}>
              <Text style={styles.btnYesText}>Add ₹{detectedAmount}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  popup: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 28,
    alignItems: 'center',
  },
  emoji: { fontSize: 40, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  msg: { fontSize: 15, color: COLORS.subtext, textAlign: 'center', marginBottom: 24 },
  row: { flexDirection: 'row', gap: 12 },
  btnNo: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  btnNoText: { color: COLORS.subtext, fontWeight: '600' },
  btnYes: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  btnYesText: { color: '#fff', fontWeight: '700' },
});
