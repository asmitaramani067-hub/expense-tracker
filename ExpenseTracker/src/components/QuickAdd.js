import React, { useState, useRef } from 'react';
import {
  View, TextInput, TouchableOpacity, Text,
  StyleSheet, ActivityIndicator, Alert, Keyboard, Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../utils/colors';
import { addExpenseStructured } from '../services/api';

export default function QuickAdd({ onAdded }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount]           = useState('');
  const [loading, setLoading]         = useState(false);
  const amountRef = useRef(null);
  const btnScale  = useRef(new Animated.Value(1)).current;

  const pressIn  = () => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }).start();

  const handleAdd = async () => {
    const desc = description.trim();
    const amt  = parseFloat(amount.trim());
    if (!desc)              return Alert.alert('Missing', 'Please enter a description');
    if (!amt || amt <= 0)   return Alert.alert('Missing', 'Please enter a valid amount');

    setLoading(true);
    const result = await addExpenseStructured(desc, amt);
    setLoading(false);

    if (result.success) {
      setDescription(''); setAmount('');
      Keyboard.dismiss();
      onAdded && onAdded(result.data);
    } else {
      Alert.alert('Error', result.error || 'Could not add expense. Please try again.');
    }
  };

  const isValid = description.trim().length > 0 && parseFloat(amount) > 0;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Icon name="plus-circle-outline" size={20} color={COLORS.primary} />
        <Text style={styles.cardTitle}>Quick Add Expense</Text>
      </View>

      <View style={styles.fields}>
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
        <View style={styles.inputWrap}>
          <Text style={styles.label}>Amount (₹)</Text>
          <View style={[styles.amountBox, amount.length > 0 && styles.amountBoxActive]}>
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

      <Animated.View style={{ transform: [{ scale: btnScale }] }}>
        <TouchableOpacity
          style={[styles.btn, (!isValid || loading) && styles.btnDisabled]}
          onPress={handleAdd}
          onPressIn={pressIn}
          onPressOut={pressOut}
          activeOpacity={1}
          disabled={!isValid || loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <View style={styles.btnInner}>
                <Icon name="plus" size={18} color="#fff" />
                <Text style={styles.btnText}>Add Expense</Text>
              </View>
          }
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white, borderRadius: 18,
    marginHorizontal: 16, marginVertical: 8, padding: 18,
    shadowColor: COLORS.primary, shadowOpacity: 0.1, shadowRadius: 10, elevation: 4,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  cardIcon: { fontSize: 18 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  fields: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  inputWrap: { flex: 1 },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.subtext, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 12,
    fontSize: 15, color: COLORS.text, backgroundColor: COLORS.background,
  },
  amountBox: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, backgroundColor: COLORS.background,
  },
  amountBoxActive: { borderColor: COLORS.primary },
  rupee: { paddingLeft: 12, fontSize: 16, color: COLORS.primary, fontWeight: '800' },
  amountInput: { flex: 1, paddingHorizontal: 8, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 15, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOpacity: 0.35, shadowRadius: 8, elevation: 5,
  },
  btnDisabled: { backgroundColor: COLORS.border, shadowOpacity: 0 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
