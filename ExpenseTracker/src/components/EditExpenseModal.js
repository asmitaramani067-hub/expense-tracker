import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, CATEGORY_ICONS, CATEGORY_COLORS } from '../utils/colors';
import { editExpense } from '../services/api';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];

export default function EditExpenseModal({ visible, expense, onClose, onSaved }) {
  const [amount, setAmount]   = useState('');
  const [note, setNote]       = useState('');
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
    if (result.success) { onSaved && onSaved(); onClose(); }
    else Alert.alert('Error', 'Could not update expense');
  };

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Handle bar */}
          <View style={styles.handle} />

          <Text style={styles.title}>Edit Expense</Text>

          {/* Amount */}
          <Text style={styles.label}>Amount (₹)</Text>
          <View style={styles.inputRow}>
            <Text style={styles.rupee}>₹</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={COLORS.subtext}
            />
          </View>

          {/* Note */}
          <Text style={styles.label}>Note</Text>
          <TextInput
            style={styles.noteInput}
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor={COLORS.subtext}
          />

          {/* Category */}
          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catContent}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const color  = CATEGORY_COLORS[cat] || COLORS.subtext;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, active && { backgroundColor: color + '18', borderColor: color }]}
                  onPress={() => setCategory(cat)}
                >
                  <View style={[styles.catIconBox, { backgroundColor: active ? color : '#F0F4F8' }]}>
                    <Icon name={CATEGORY_ICONS[cat] || 'cash'} size={16} color={active ? '#fff' : COLORS.subtext} />
                  </View>
                  <Text style={[styles.catLabel, active && { color }]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
              <Icon name="check" size={18} color="#fff" />
              <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#E0E7EF', alignSelf: 'center', marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.text, marginBottom: 20 },

  label: { fontSize: 12, fontWeight: '700', color: COLORS.subtext, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },

  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 14,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14, marginBottom: 16,
  },
  rupee: { fontSize: 18, color: COLORS.primary, fontWeight: '800', marginRight: 6 },
  input: { flex: 1, paddingVertical: 13, fontSize: 18, color: COLORS.text, fontWeight: '700' },

  noteInput: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 14,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: COLORS.text, marginBottom: 16,
  },

  catScroll: { marginBottom: 24 },
  catContent: { paddingRight: 8 },
  catChip: {
    alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border,
    marginRight: 10, backgroundColor: '#fff', minWidth: 70,
  },
  catIconBox: {
    width: 36, height: 36, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
  },
  catLabel: { fontSize: 11, color: COLORS.subtext, fontWeight: '700' },

  btnRow: { flexDirection: 'row' },
  cancelBtn: {
    flex: 1, paddingVertical: 15, borderRadius: 14,
    borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', marginRight: 10,
  },
  cancelText: { color: COLORS.subtext, fontWeight: '700', fontSize: 15 },
  saveBtn: {
    flex: 2, paddingVertical: 15, borderRadius: 14,
    backgroundColor: COLORS.primary, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center',
    elevation: 3, shadowColor: COLORS.primary, shadowOpacity: 0.35, shadowRadius: 8,
  },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15, marginLeft: 6 },
});
