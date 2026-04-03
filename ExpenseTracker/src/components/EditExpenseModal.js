import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
} from 'react-native';
import { COLORS, CATEGORY_ICONS } from '../utils/colors';
import { editExpense } from '../services/api';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];

export default function EditExpenseModal({ visible, expense, onClose, onSaved }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('Other');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expense) {
      setAmount(String(expense.amount));
      setNote(expense.note || '');
      setCategory(expense.category || 'Other');
    }
  }, [expense]);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) return Alert.alert('Invalid', 'Enter a valid amount');
    setLoading(true);
    const result = await editExpense(expense._id, { amount: parseFloat(amount), note, category });
    setLoading(false);
    if (result.success) {
      onSaved && onSaved();
      onClose();
    } else {
      Alert.alert('Error', 'Could not update expense');
    }
  };

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Edit Expense</Text>

          <Text style={styles.label}>Amount (₹)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            placeholder="0"
            placeholderTextColor={COLORS.subtext}
          />

          <Text style={styles.label}>Note</Text>
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor={COLORS.subtext}
          />

          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, category === cat && styles.catChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={styles.catIcon}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={[styles.catLabel, category === cat && styles.catLabelActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
              <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 36,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.subtext, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
    padding: 14, fontSize: 16, color: COLORS.text, marginBottom: 16,
  },
  catScroll: { marginBottom: 20 },
  catChip: {
    alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    marginRight: 8, backgroundColor: COLORS.white,
  },
  catChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  catIcon: { fontSize: 20, marginBottom: 2 },
  catLabel: { fontSize: 11, color: COLORS.subtext, fontWeight: '600' },
  catLabelActive: { color: COLORS.primary },
  row: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { color: COLORS.subtext, fontWeight: '600' },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
