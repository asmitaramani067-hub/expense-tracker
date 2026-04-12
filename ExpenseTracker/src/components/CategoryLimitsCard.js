import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, CATEGORY_ICONS, CATEGORY_COLORS } from '../utils/colors';
import { getCategoryLimits, setCategoryLimit } from '../utils/categoryLimits';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Groceries', 'Other'];

export default function CategoryLimitsCard({ expenses, onUpdated }) {
  const [limits, setLimits]       = useState({});
  const [modalCat, setModalCat]   = useState(null);
  const [input, setInput]         = useState('');

  useEffect(() => { loadLimits(); }, []);

  const loadLimits = async () => {
    const l = await getCategoryLimits();
    setLimits(l);
  };

  const openEdit = (cat) => {
    setModalCat(cat);
    setInput(limits[cat] ? String(limits[cat]) : '');
  };

  const handleSave = async () => {
    const val = parseFloat(input);
    if (input && (!val || val <= 0)) return Alert.alert('Invalid', 'Enter a valid amount');
    await setCategoryLimit(modalCat, val || 0);
    await loadLimits();
    setModalCat(null);
    onUpdated && onUpdated();
  };

  const getSpent = (cat) => {
    const now = new Date();
    return expenses
      .filter(e => {
        const d = new Date(e.date || e.createdAt);
        return e.category === cat &&
          d.getFullYear() === now.getFullYear() &&
          d.getMonth() === now.getMonth();
      })
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  };

  const limitedCats = CATEGORIES.filter(c => limits[c]);
  const unlimitedCats = CATEGORIES.filter(c => !limits[c]);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Icon name="bell-ring-outline" size={18} color={COLORS.primary} />
            <Text style={styles.title}>Category Limits</Text>
          </View>
          <Text style={styles.subtitle}>Get alerted when you overspend</Text>
        </View>

        {/* Active limits */}
        {limitedCats.map(cat => {
          const limit = limits[cat];
          const spent = getSpent(cat);
          const pct   = Math.min((spent / limit) * 100, 100);
          const exceeded = spent >= limit;
          const warn     = pct >= 80 && !exceeded;
          const color    = exceeded ? COLORS.danger : warn ? COLORS.warning : COLORS.success;
          const catColor = CATEGORY_COLORS[cat];

          return (
            <TouchableOpacity key={cat} style={styles.limitRow} onPress={() => openEdit(cat)}>
              <View style={[styles.catDot, { backgroundColor: catColor + '22' }]}>
                <Icon name={CATEGORY_ICONS[cat]} size={14} color={catColor} />
              </View>
              <View style={styles.limitInfo}>
                <View style={styles.limitTop}>
                  <Text style={styles.catName}>{cat}</Text>
                  <View style={styles.limitRight}>
                    {exceeded && <Icon name="alert-circle" size={14} color={COLORS.danger} style={{ marginRight: 4 }} />}
                    <Text style={[styles.limitAmt, { color }]}>
                      ₹{spent.toLocaleString('en-IN')} / ₹{limit.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                </View>
                {exceeded && <Text style={styles.exceededText}>Limit exceeded by ₹{(spent - limit).toLocaleString('en-IN')}</Text>}
                {warn && <Text style={styles.warnText}>{Math.round(pct)}% of limit used</Text>}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Add limit buttons */}
        <Text style={styles.addLabel}>{limitedCats.length > 0 ? 'Add more limits' : 'Set a limit for any category'}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.addRow}>
          {unlimitedCats.map(cat => (
            <TouchableOpacity key={cat} style={styles.addChip} onPress={() => openEdit(cat)}>
              <Icon name={CATEGORY_ICONS[cat]} size={13} color={COLORS.primary} />
              <Text style={styles.addChipText}>{cat}</Text>
              <Icon name="plus" size={12} color={COLORS.primary} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Edit modal */}
      <Modal transparent animationType="fade" visible={!!modalCat} onRequestClose={() => setModalCat(null)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              {modalCat && (
                <View style={[styles.modalIcon, { backgroundColor: CATEGORY_COLORS[modalCat] + '22' }]}>
                  <Icon name={CATEGORY_ICONS[modalCat]} size={22} color={CATEGORY_COLORS[modalCat]} />
                </View>
              )}
              <View>
                <Text style={styles.modalTitle}>{modalCat} Limit</Text>
                <Text style={styles.modalSub}>Monthly spending limit</Text>
              </View>
            </View>
            <View style={styles.modalInputRow}>
              <Text style={styles.modalRupee}>₹</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. 5000"
                placeholderTextColor={COLORS.subtext}
                keyboardType="numeric"
                value={input}
                onChangeText={setInput}
                autoFocus
              />
            </View>
            {limits[modalCat] && (
              <TouchableOpacity style={styles.removeBtn} onPress={async () => {
                await setCategoryLimit(modalCat, 0);
                await loadLimits();
                setModalCat(null);
              }}>
                <Icon name="trash-can-outline" size={15} color={COLORS.danger} />
                <Text style={styles.removeBtnText}>Remove limit</Text>
              </TouchableOpacity>
            )}
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalCat(null)}>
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
    backgroundColor: '#fff', borderRadius: 18, marginHorizontal: 16,
    padding: 16, marginBottom: 8,
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10,
  },
  header: { marginBottom: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginLeft: 6 },
  subtitle: { fontSize: 12, color: COLORS.subtext, marginLeft: 24 },

  limitRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  catDot: { width: 30, height: 30, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginRight: 10, marginTop: 2 },
  limitInfo: { flex: 1 },
  limitTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  catName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  limitRight: { flexDirection: 'row', alignItems: 'center' },
  limitAmt: { fontSize: 12, fontWeight: '700' },
  barBg: { height: 6, backgroundColor: '#F0F4F8', borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  exceededText: { fontSize: 11, color: COLORS.danger, fontWeight: '600', marginTop: 3 },
  warnText: { fontSize: 11, color: COLORS.warning, fontWeight: '600', marginTop: 3 },

  addLabel: { fontSize: 11, fontWeight: '700', color: COLORS.subtext, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  addRow: { paddingRight: 4 },
  addChip: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.primaryLight,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
    marginRight: 8, backgroundColor: COLORS.primaryLight,
  },
  addChipText: { fontSize: 12, color: COLORS.primary, fontWeight: '700', marginHorizontal: 4 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', borderRadius: 24, padding: 24, width: '88%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  modalIcon: { width: 44, height: 44, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  modalTitle: { fontSize: 17, fontWeight: '900', color: COLORS.text },
  modalSub: { fontSize: 12, color: COLORS.subtext, marginTop: 2 },
  modalInputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 14,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14, marginBottom: 16,
  },
  modalRupee: { fontSize: 20, fontWeight: '800', color: COLORS.primary, marginRight: 6 },
  modalInput: { flex: 1, paddingVertical: 13, fontSize: 18, color: COLORS.text, fontWeight: '700' },
  removeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  removeBtnText: { fontSize: 13, color: COLORS.danger, fontWeight: '700', marginLeft: 4 },
  modalBtns: { flexDirection: 'row' },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', marginRight: 10 },
  cancelText: { color: COLORS.subtext, fontWeight: '700' },
  saveBtn: { flex: 2, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800' },
});
