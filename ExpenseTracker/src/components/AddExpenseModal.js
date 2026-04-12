import React, { useState, useEffect, useRef } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, CATEGORY_ICONS, CATEGORY_COLORS } from '../utils/colors';
import { addExpenseStructured } from '../services/api';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];
const ROW1 = CATEGORIES.slice(0, 4);
const ROW2 = CATEGORIES.slice(4);

// Simple inline date picker — no external package needed
function DatePicker({ value, onChange }) {
  const today = new Date();
  // Build last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    return d;
  });

  const fmt = (d) => {
    if (d.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <View style={dpStyles.row}>
      {days.map((d, i) => {
        const active = d.toDateString() === value.toDateString();
        return (
          <TouchableOpacity
            key={i}
            style={[dpStyles.dayBtn, active && dpStyles.dayBtnActive]}
            onPress={() => onChange(d)}
          >
            <Text style={[dpStyles.dayText, active && dpStyles.dayTextActive]}>{fmt(d)}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const dpStyles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  dayBtn: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
    borderWidth: 1.5, borderColor: '#E2E8F0', marginRight: 6, marginBottom: 6,
    backgroundColor: '#F8FAFC',
  },
  dayBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayText: { fontSize: 12, fontWeight: '600', color: COLORS.subtext },
  dayTextActive: { color: '#fff', fontWeight: '800' },
});

export default function AddExpenseModal({ visible, onClose, onAdded }) {
  const [amount, setAmount]     = useState('');
  const [note, setNote]         = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate]         = useState(new Date());
  const [loading, setLoading]   = useState(false);
  const slideAnim = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    if (visible) {
      setAmount(''); setNote(''); setCategory('Food'); setDate(new Date());
      Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }).start();
    } else {
      Animated.timing(slideAnim, { toValue: 400, duration: 200, useNativeDriver: true }).start();
    }
  }, [visible]);

  const handleAdd = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return Alert.alert('Invalid', 'Enter a valid amount');
    if (!note.trim())     return Alert.alert('Missing', 'Add a short note');
    setLoading(true);
    const result = await addExpenseStructured(note.trim(), amt, category, date);
    setLoading(false);
    if (result.success) { onAdded && onAdded(); onClose(); }
    else Alert.alert('Error', result.error || 'Could not add expense');
  };

  const CatBtn = ({ cat }) => {
    const active = category === cat;
    const color  = CATEGORY_COLORS[cat] || COLORS.subtext;
    return (
      <TouchableOpacity
        style={[styles.catBtn, active && { borderColor: color, backgroundColor: color + '15' }]}
        onPress={() => setCategory(cat)}
      >
        <View style={[styles.catIcon, { backgroundColor: active ? color : '#F0F4F8' }]}>
          <Icon name={CATEGORY_ICONS[cat] || 'cash'} size={15} color={active ? '#fff' : COLORS.subtext} />
        </View>
        <Text style={[styles.catText, active && { color }]}>{cat}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Add Expense</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Icon name="close" size={20} color={COLORS.subtext} />
            </TouchableOpacity>
          </View>

          {/* Amount */}
          <View style={styles.amountRow}>
            <Text style={styles.rupeeSign}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor="#CBD5E1"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              autoFocus
            />
          </View>

          {/* Note */}
          <View style={styles.noteRow}>
            <Icon name="pencil-outline" size={18} color={COLORS.subtext} />
            <TextInput
              style={styles.noteInput}
              placeholder="What was this for?"
              placeholderTextColor={COLORS.subtext}
              value={note}
              onChangeText={setNote}
              returnKeyType="done"
            />
          </View>

          {/* Date picker */}
          <Text style={styles.sectionLabel}>Date</Text>
          <DatePicker value={date} onChange={setDate} />

          {/* Category grid */}
          <Text style={styles.sectionLabel}>Category</Text>
          <View style={styles.catGrid}>
            <View style={styles.catRow}>{ROW1.map(cat => <CatBtn key={cat} cat={cat} />)}</View>
            <View style={styles.catRow}>{ROW2.map(cat => <CatBtn key={cat} cat={cat} />)}</View>
          </View>

          <TouchableOpacity
            style={[styles.addBtn, (!amount || loading) && styles.addBtnDisabled]}
            onPress={handleAdd}
            disabled={!amount || loading}
          >
            <Icon name="plus" size={20} color="#fff" />
            <Text style={styles.addBtnText}>{loading ? 'Adding...' : 'Add Expense'}</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 20, paddingBottom: 32, paddingTop: 12,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, borderBottomWidth: 2, borderBottomColor: COLORS.primary, paddingBottom: 8 },
  rupeeSign: { fontSize: 32, fontWeight: '900', color: COLORS.primary, marginRight: 6 },
  amountInput: { flex: 1, fontSize: 40, fontWeight: '900', color: COLORS.text, padding: 0 },
  noteRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16 },
  noteInput: { flex: 1, fontSize: 15, color: COLORS.text, marginLeft: 8 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: COLORS.subtext, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  catGrid: { marginBottom: 18 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  catBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, marginHorizontal: 3, borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#fff' },
  catIcon: { width: 32, height: 32, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  catText: { fontSize: 10, fontWeight: '700', color: COLORS.subtext },
  addBtn: { backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 10 },
  addBtnDisabled: { backgroundColor: '#CBD5E1', elevation: 0, shadowOpacity: 0 },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '800', marginLeft: 8 },
});
