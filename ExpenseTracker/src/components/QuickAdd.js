import React, { useState, useRef } from 'react';
import {
  View, TextInput, TouchableOpacity, Text,
  StyleSheet, ActivityIndicator, Alert, Keyboard,
} from 'react-native';
import { COLORS } from '../utils/colors';
import { addExpenseStructured } from '../services/api';

export default function QuickAdd({ onAdded }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const amountRef = useRef(null);

  const handleAdd = async () => {
    const desc = description.trim();
    const amtStr = amount.trim();
    const amt = parseFloat(amtStr);

    if (!desc) {
      Alert.alert('Missing', 'Please enter a description');
      return;
    }
    if (!amtStr || isNaN(amt) || amt <= 0) {
      Alert.alert('Missing', 'Please enter a valid amount');
      return;
    }

    // Don't dismiss keyboard — call API immediately
    setLoading(true);
    const result = await addExpenseStructured(desc, amt);
    setLoading(false);

    if (result.success) {
      setDescription('');
      setAmount('');
      Keyboard.dismiss();
      onAdded && onAdded(result.data);
    } else {
      Alert.alert('Error', result.error || 'Could not add expense. Please try again.');
    }
  };

  // Enable button as soon as both fields have valid values
  const isValid = description.trim().length > 0 && amount.trim().length > 0 && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Add Expense</Text>

      <View style={styles.fields}>
        {/* Description */}
        <View style={styles.inputWrap}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Tea, Rent"
            placeholderTextColor={COLORS.subtext}
            value={description}
            onChangeText={setDescription}
            returnKeyType="next"
            onSubmitEditing={() => amountRef.current?.focus()}
            blurOnSubmit={false}
          />
        </View>

        {/* Amount */}
        <View style={styles.inputWrap}>
          <Text style={styles.label}>Amount (₹)</Text>
          <View style={[styles.amountBox, amount.trim().length > 0 && styles.amountBoxActive]}>
            <Text style={styles.rupee}>₹</Text>
            <TextInput
              ref={amountRef}
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor={COLORS.subtext}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              returnKeyType="done"
              blurOnSubmit={false}
              onSubmitEditing={handleAdd}
            />
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
        onPress={handleAdd}
        activeOpacity={0.8}
      >
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={styles.btnText}>+ Add Expense</Text>
        }
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white, borderRadius: 16,
    marginHorizontal: 16, marginVertical: 8, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  fields: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  inputWrap: { flex: 1 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.subtext, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 11,
    fontSize: 15, color: COLORS.text, backgroundColor: COLORS.background,
  },
  amountBox: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 10, backgroundColor: COLORS.background,
  },
  amountBoxActive: { borderColor: COLORS.primary },
  rupee: { paddingLeft: 10, fontSize: 16, color: COLORS.primary, fontWeight: '700' },
  amountInput: {
    flex: 1, paddingHorizontal: 8, paddingVertical: 11,
    fontSize: 15, color: COLORS.text,
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center',
  },
  btnDisabled: { backgroundColor: '#93C5FD' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
