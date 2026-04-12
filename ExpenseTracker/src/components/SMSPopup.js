import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, Platform, PermissionsAndroid, DeviceEventEmitter,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { addExpense } from '../services/api';
import { COLORS } from '../utils/colors';
import { parseSMS } from '../utils/smsParser';

async function requestSmsPermission() {
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
      {
        title: 'SMS Permission',
        message: 'Allow ExpenseTracker to detect debit SMS and auto-add expenses.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
}

export default function SMSPopup({ onAdded }) {
  const [visible, setVisible]           = useState(false);
  const [detectedAmount, setDetectedAmount] = useState(null);
  const [merchant, setMerchant]         = useState(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    let subscription;
    requestSmsPermission().then(granted => {
      if (!granted) return;
      subscription = DeviceEventEmitter.addListener('SMS_RECEIVED', (body) => {
        const { isDebit, amount, merchant: m } = parseSMS(body);
        if (isDebit && amount) {
          setDetectedAmount(amount);
          setMerchant(m || null);
          setVisible(true);
        }
      });
    });

    return () => subscription?.remove();
  }, []);

  const handleConfirm = async () => {
    if (!detectedAmount) return;
    await addExpense(detectedAmount, merchant || 'SMS Detected');
    onAdded?.();
    setVisible(false);
  };

  const handleIgnore = () => setVisible(false);

  if (!visible) return null;

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={handleIgnore}>
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <View style={styles.iconRow}>
            <View style={styles.iconBg}>
              <Icon name="message-text" size={28} color={COLORS.primary} />
            </View>
          </View>
          <Text style={styles.title}>Debit Detected 💳</Text>
          <Text style={styles.amount}>₹{detectedAmount?.toLocaleString('en-IN')}</Text>
          {merchant && (
            <Text style={styles.merchant}>at {merchant}</Text>
          )}
          <Text style={styles.msg}>Detected from your bank SMS. Add to expenses?</Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.btnNo} onPress={handleIgnore}>
              <Text style={styles.btnNoText}>Ignore</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnYes} onPress={handleConfirm}>
              <Icon name="plus-circle" size={16} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.btnYesText}>Add ₹{detectedAmount?.toLocaleString('en-IN')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  popup: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 28, alignItems: 'center',
  },
  iconRow: { marginBottom: 12 },
  iconBg: {
    width: 60, height: 60, borderRadius: 18,
    backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  amount: { fontSize: 32, fontWeight: '900', color: COLORS.primary, letterSpacing: -1 },
  merchant: { fontSize: 14, color: COLORS.subtext, marginTop: 2, marginBottom: 4 },
  msg: { fontSize: 14, color: COLORS.subtext, textAlign: 'center', marginVertical: 16 },
  row: { flexDirection: 'row', gap: 12, width: '100%' },
  btnNo: {
    flex: 1, padding: 14, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border, alignItems: 'center',
  },
  btnNoText: { color: COLORS.subtext, fontWeight: '600' },
  btnYes: {
    flex: 1, padding: 14, borderRadius: 14,
    backgroundColor: COLORS.primary, alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
  },
  btnYesText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
