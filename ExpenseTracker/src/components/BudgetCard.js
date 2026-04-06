import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, Alert, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../utils/colors';
import { setBudget } from '../services/api';

export default function BudgetCard({ limit, spent, onUpdated }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [input, setInput] = useState('');
  const barAnim = useRef(new Animated.Value(0)).current;

  const percent   = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const remaining = limit - spent;
  const isOver    = spent > limit && limit > 0;
  const barColor  = percent > 90 ? COLORS.danger : percent > 70 ? COLORS.warning : COLORS.success;

  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: percent / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [percent]);

  const handleSave = async () => {
    const val = parseFloat(input);
    if (!val || val <= 0) return Alert.alert('Invalid', 'Enter a valid amount');
    await setBudget(val);
    setModalVisible(false);
    setInput('');
    onUpdated && onUpdated();
  };

  const barWidth = barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Icon name="bullseye-arrow" size={18} color={COLORS.primary} />
            <Text style={styles.title}>Monthly Budget</Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => { setInput(limit ? String(limit) : ''); setModalVisible(true); }}
          >
            <Text style={styles.editBtnText}>{limit ? 'Edit' : 'Set Budget'}</Text>
          </TouchableOpacity>
        </View>

        {limit > 0 ? (
          <>
            <View style={styles.amounts}>
              <Text style={styles.spent}>₹{spent.toLocaleString('en-IN')} spent</Text>
              <Text style={[styles.remaining, isOver && { color: COLORS.danger }]}>
                {isOver
                  ? `₹${Math.abs(remaining).toLocaleString('en-IN')} over`
                  : `₹${remaining.toLocaleString('en-IN')} left`}
              </Text>
            </View>
            <View style={styles.barBg}>
              <Animated.View style={[styles.barFill, { width: barWidth, backgroundColor: barColor }]} />
            </View>
            <View style={styles.barFooter}>
              <Text style={styles.pctText}>{Math.round(percent)}% used</Text>
              <Text style={styles.limitText}>of ₹{limit.toLocaleString('en-IN')}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.nobudget}>Tap "Set Budget" to track your monthly limit</Text>
        )}
      </View>

      <Modal transparent animationType="fade" visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Monthly Budget</Text>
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
    backgroundColor: COLORS.white, borderRadius: 18, marginHorizontal: 16,
    padding: 16, marginBottom: 8,
    shadowColor: COLORS.primary, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  titleIcon: { fontSize: 16 },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  editBtn: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  editBtnText: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  amounts: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  spent: { fontSize: 14, color: COLORS.text, fontWeight: '700' },
  remaining: { fontSize: 13, color: COLORS.success, fontWeight: '700' },
  barBg: { height: 10, backgroundColor: COLORS.border, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  barFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  pctText: { fontSize: 12, color: COLORS.subtext, fontWeight: '600' },
  limitText: { fontSize: 12, color: COLORS.subtext },
  nobudget: { fontSize: 13, color: COLORS.subtext, marginTop: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: COLORS.white, borderRadius: 22, padding: 24, width: '85%' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  modalInput: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12,
    padding: 14, fontSize: 16, color: COLORS.text, marginBottom: 16,
  },
  modalRow: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { color: COLORS.subtext, fontWeight: '700' },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800' },
});
