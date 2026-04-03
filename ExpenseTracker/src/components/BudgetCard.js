import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert,
} from 'react-native';
import { COLORS } from '../utils/colors';
import { setBudget } from '../services/api';

export default function BudgetCard({ limit, spent, onUpdated }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [input, setInput] = useState('');

  const percent = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const remaining = limit - spent;
  const isOver = spent > limit && limit > 0;
  const barColor = percent > 90 ? COLORS.danger : percent > 70 ? '#F59E0B' : COLORS.success;

  const handleSave = async () => {
    const val = parseFloat(input);
    if (!val || val <= 0) return Alert.alert('Invalid', 'Enter a valid amount');
    await setBudget(val);
    setModalVisible(false);
    setInput('');
    onUpdated && onUpdated();
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Monthly Budget</Text>
          <TouchableOpacity onPress={() => { setInput(limit ? String(limit) : ''); setModalVisible(true); }}>
            <Text style={styles.editBtn}>{limit ? 'Edit' : 'Set Budget'}</Text>
          </TouchableOpacity>
        </View>

        {limit > 0 ? (
          <>
            <View style={styles.amounts}>
              <Text style={styles.spent}>₹{spent.toLocaleString('en-IN')} spent</Text>
              <Text style={[styles.remaining, isOver && { color: COLORS.danger }]}>
                {isOver ? `₹${Math.abs(remaining).toLocaleString('en-IN')} over` : `₹${remaining.toLocaleString('en-IN')} left`}
              </Text>
            </View>
            <View style={styles.barBg}>
              <View style={[styles.barFill, { width: `${percent}%`, backgroundColor: barColor }]} />
            </View>
            <Text style={styles.limitText}>of ₹{limit.toLocaleString('en-IN')} budget</Text>
          </>
        ) : (
          <Text style={styles.nobudget}>Tap "Set Budget" to track your monthly limit</Text>
        )}
      </View>

      <Modal transparent animationType="fade" visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Set Monthly Budget</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 10000"
              placeholderTextColor={COLORS.subtext}
              keyboardType="numeric"
              value={input}
              onChangeText={setInput}
              autoFocus
            />
            <View style={styles.modalRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white, borderRadius: 16, marginHorizontal: 16,
    padding: 16, marginBottom: 8, elevation: 2, shadowColor: '#000',
    shadowOpacity: 0.06, shadowRadius: 8,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  editBtn: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  amounts: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  spent: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  remaining: { fontSize: 14, color: COLORS.success, fontWeight: '600' },
  barBg: { height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  limitText: { fontSize: 12, color: COLORS.subtext, marginTop: 6 },
  nobudget: { fontSize: 13, color: COLORS.subtext, marginTop: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: COLORS.white, borderRadius: 20, padding: 24, width: '85%' },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  modalInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
    padding: 14, fontSize: 16, color: COLORS.text, marginBottom: 16,
  },
  modalRow: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { color: COLORS.subtext, fontWeight: '600' },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '700' },
});
