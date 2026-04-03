import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, ScrollView,
} from 'react-native';
import { COLORS } from '../utils/colors';
import { setSalary, addEMI, deleteEMI } from '../services/api';

function Row({ label, amount, color, sub }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <View>
          <Text style={styles.rowLabel}>{label}</Text>
          {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
        </View>
      </View>
      <Text style={[styles.rowAmount, { color }]}>₹{Math.abs(amount).toLocaleString('en-IN')}</Text>
    </View>
  );
}

export default function SalaryCard({ data, onUpdated }) {
  const { salary = 0, emis = [], totalEMI = 0, totalExpenses = 0, balance = 0 } = data || {};

  const [modal, setModal] = useState(null); // 'salary' | 'emi' | 'emis'
  const [salaryInput, setSalaryInput] = useState('');
  const [emiName, setEmiName] = useState('');
  const [emiAmount, setEmiAmount] = useState('');

  const emiPercent = salary > 0 ? Math.min((totalEMI / salary) * 100, 100) : 0;
  const expPercent = salary > 0 ? Math.min((totalExpenses / salary) * 100, 100) : 0;
  const balPercent = salary > 0 ? Math.max(100 - emiPercent - expPercent, 0) : 0;
  const isNegative = balance < 0;

  const handleSaveSalary = async () => {
    const val = parseFloat(salaryInput);
    if (!val || val <= 0) return Alert.alert('Invalid', 'Enter a valid salary');
    await setSalary(val);
    setModal(null);
    setSalaryInput('');
    onUpdated && onUpdated();
  };

  const handleAddEMI = async () => {
    if (!emiName.trim()) return Alert.alert('Invalid', 'Enter EMI name');
    const val = parseFloat(emiAmount);
    if (!val || val <= 0) return Alert.alert('Invalid', 'Enter valid amount');
    const res = await addEMI(emiName.trim(), val);
    if (res.success) {
      setEmiName('');
      setEmiAmount('');
      setModal(null);
      onUpdated && onUpdated();
    }
  };

  const handleDeleteEMI = (emiId, name) => {
    Alert.alert('Remove EMI', `Remove "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => { await deleteEMI(emiId); onUpdated && onUpdated(); },
      },
    ]);
  };

  return (
    <>
      {/* ── Main Card ── */}
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>{'💰'} Monthly Salary</Text>
            <Text style={styles.cardMonth}>
              {new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.setSalaryBtn}
            onPress={() => { setSalaryInput(salary ? String(salary) : ''); setModal('salary'); }}
          >
            <Text style={styles.setSalaryText}>{salary ? 'Edit' : '+ Set Salary'}</Text>
          </TouchableOpacity>
        </View>

        {salary > 0 ? (
          <>
            {/* Big balance number */}
            <View style={styles.balanceBox}>
              <Text style={styles.balanceLabel}>Balance in Hand</Text>
              <Text style={[styles.balanceAmount, isNegative && { color: COLORS.danger }]}>
                {isNegative ? '-' : ''}₹{Math.abs(balance).toLocaleString('en-IN')}
              </Text>
              {isNegative && (
                <View style={styles.overBadge}>
                  <Text style={styles.overBadgeText}>Over Budget</Text>
                </View>
              )}
            </View>

            {/* Stacked bar */}
            <View style={styles.stackedBarBg}>
              <View style={[styles.stackedSegment, { flex: emiPercent, backgroundColor: '#EF4444' }]} />
              <View style={[styles.stackedSegment, { flex: expPercent, backgroundColor: '#F97316' }]} />
              <View style={[styles.stackedSegment, { flex: balPercent, backgroundColor: '#10B981' }]} />
            </View>
            <View style={styles.barLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.legendText}>EMI</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#F97316' }]} />
                <Text style={styles.legendText}>Expenses</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                <Text style={styles.legendText}>Savings</Text>
              </View>
            </View>

            {/* Breakdown rows */}
            <View style={styles.divider} />
            <Row label="Salary Credited" amount={salary} color="#10B981" sub="This month" />
            <Row
              label={`EMIs (${emis.length})`}
              amount={totalEMI}
              color="#EF4444"
              sub={emis.length > 0 ? emis.map(e => e.name).join(', ') : 'None added'}
            />
            <Row label="Total Expenses" amount={totalExpenses} color="#F97316" sub="This month" />

            {/* EMI actions */}
            <View style={styles.emiActions}>
              <TouchableOpacity style={styles.emiBtn} onPress={() => setModal('emi')}>
                <Text style={styles.emiBtnText}>{'+'} Add EMI</Text>
              </TouchableOpacity>
              {emis.length > 0 && (
                <TouchableOpacity style={[styles.emiBtn, styles.emiBtnOutline]} onPress={() => setModal('emis')}>
                  <Text style={[styles.emiBtnText, { color: COLORS.subtext }]}>Manage EMIs</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{'💳'}</Text>
            <Text style={styles.emptyText}>Set your monthly salary to track</Text>
            <Text style={styles.emptyText}>how your money is being used</Text>
          </View>
        )}
      </View>

      {/* ── Set Salary Modal ── */}
      <Modal transparent animationType="fade" visible={modal === 'salary'} onRequestClose={() => setModal(null)}>
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Monthly Salary</Text>
            <Text style={styles.modalSub}>Enter your take-home salary for this month</Text>
            <View style={styles.amountInputRow}>
              <Text style={styles.rupeeSign}>₹</Text>
              <TextInput
                style={styles.amountInput}
                keyboardType="numeric"
                value={salaryInput}
                onChangeText={setSalaryInput}
                placeholder="0"
                placeholderTextColor={COLORS.subtext}
                autoFocus
              />
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveSalary}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Add EMI Modal ── */}
      <Modal transparent animationType="slide" visible={modal === 'emi'} onRequestClose={() => setModal(null)}>
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <Text style={styles.modalTitle}>Add EMI / Deduction</Text>
            <Text style={styles.modalSub}>e.g. Home Loan, Car EMI, Insurance</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Name (e.g. Home Loan)"
              placeholderTextColor={COLORS.subtext}
              value={emiName}
              onChangeText={setEmiName}
              autoFocus
            />
            <View style={styles.amountInputRow}>
              <Text style={styles.rupeeSign}>₹</Text>
              <TextInput
                style={styles.amountInput}
                keyboardType="numeric"
                value={emiAmount}
                onChangeText={setEmiAmount}
                placeholder="0"
                placeholderTextColor={COLORS.subtext}
              />
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAddEMI}>
                <Text style={styles.saveText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Manage EMIs Modal ── */}
      <Modal transparent animationType="slide" visible={modal === 'emis'} onRequestClose={() => setModal(null)}>
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <View style={styles.manageHeader}>
              <Text style={styles.modalTitle}>Your EMIs</Text>
              <TouchableOpacity onPress={() => { setModal(null); setTimeout(() => setModal('emi'), 300); }}>
                <Text style={styles.addMoreText}>+ Add More</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {emis.map((emi) => (
                <View key={emi._id} style={styles.emiRow}>
                  <View style={styles.emiRowLeft}>
                    <Text style={styles.emiRowIcon}>{'🏦'}</Text>
                    <View>
                      <Text style={styles.emiRowName}>{emi.name}</Text>
                      <Text style={styles.emiRowAmount}>₹{emi.amount.toLocaleString('en-IN')}/mo</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteEMI(emi._id, emi.name)}>
                    <Text style={styles.emiDeleteBtn}>{'🗑️'}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
            <View style={styles.emiTotalRow}>
              <Text style={styles.emiTotalLabel}>Total EMI/month</Text>
              <Text style={styles.emiTotalAmount}>₹{totalEMI.toLocaleString('en-IN')}</Text>
            </View>
            <TouchableOpacity style={[styles.saveBtn, { marginTop: 12 }]} onPress={() => setModal(null)}>
              <Text style={styles.saveText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16, marginBottom: 12, borderRadius: 20,
    backgroundColor: COLORS.white,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, paddingTop: 18, paddingBottom: 12,
    backgroundColor: '#0F172A',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  cardMonth: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  setSalaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 14,
    paddingVertical: 7, borderRadius: 20,
  },
  setSalaryText: { color: '#fff', fontSize: 13, fontWeight: '600' },

  balanceBox: { alignItems: 'center', paddingVertical: 20, backgroundColor: '#0F172A' },
  balanceLabel: { fontSize: 13, color: '#94A3B8', marginBottom: 4 },
  balanceAmount: { fontSize: 36, fontWeight: '900', color: '#10B981', letterSpacing: -1 },
  overBadge: {
    marginTop: 6, backgroundColor: '#FEE2E2', paddingHorizontal: 12,
    paddingVertical: 4, borderRadius: 20,
  },
  overBadgeText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },

  stackedBarBg: {
    flexDirection: 'row', height: 10, marginHorizontal: 18, marginTop: 16,
    borderRadius: 6, overflow: 'hidden', backgroundColor: COLORS.border,
  },
  stackedSegment: { height: 10 },
  barLegend: {
    flexDirection: 'row', justifyContent: 'center', gap: 20,
    marginTop: 8, marginBottom: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: COLORS.subtext },

  divider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 18, marginVertical: 12 },

  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 8,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  rowLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  rowSub: { fontSize: 11, color: COLORS.subtext, marginTop: 1, maxWidth: 200 },
  rowAmount: { fontSize: 15, fontWeight: '700' },

  emiActions: {
    flexDirection: 'row', gap: 10, paddingHorizontal: 18,
    paddingTop: 8, paddingBottom: 18,
  },
  emiBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 12,
    backgroundColor: COLORS.primaryLight, alignItems: 'center',
  },
  emiBtnOutline: { backgroundColor: COLORS.background },
  emiBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  emptyState: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 18 },
  emptyEmoji: { fontSize: 36, marginBottom: 10 },
  emptyText: { fontSize: 14, color: COLORS.subtext, textAlign: 'center', lineHeight: 22 },

  // Modals
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: COLORS.white, borderRadius: 24, padding: 24, width: '88%' },
  sheet: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 36,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  modalSub: { fontSize: 13, color: COLORS.subtext, marginBottom: 20 },
  amountInputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 14,
    paddingHorizontal: 16, marginBottom: 20,
  },
  rupeeSign: { fontSize: 22, color: COLORS.primary, fontWeight: '700', marginRight: 6 },
  amountInput: { flex: 1, fontSize: 28, fontWeight: '700', color: COLORS.text, paddingVertical: 12 },
  textInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
    padding: 14, fontSize: 15, color: COLORS.text, marginBottom: 14,
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { color: COLORS.subtext, fontWeight: '600' },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  manageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  addMoreText: { color: COLORS.primary, fontWeight: '600', fontSize: 14 },
  emiRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  emiRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emiRowIcon: { fontSize: 24 },
  emiRowName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  emiRowAmount: { fontSize: 13, color: COLORS.subtext, marginTop: 2 },
  emiDeleteBtn: { fontSize: 20, padding: 4 },
  emiTotalRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingTop: 14, marginTop: 4,
  },
  emiTotalLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  emiTotalAmount: { fontSize: 15, fontWeight: '800', color: '#EF4444' },
});
