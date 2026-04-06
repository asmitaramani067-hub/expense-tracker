import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/colors';

export default function ExpenseCard({ item, onDelete, onEdit }) {
  const color   = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other;
  const iconName = CATEGORY_ICONS[item.category] || 'cash';
  const date    = new Date(item.date || item.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short',
  });

  return (
    <View style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: color + '22' }]}>
        <Icon name={iconName} size={24} color={color} />
      </View>
      <View style={styles.info}>
        <Text style={styles.note} numberOfLines={1}>{item.note || item.category}</Text>
        <View style={styles.metaRow}>
          <View style={[styles.catBadge, { backgroundColor: color + '18' }]}>
            <Text style={[styles.catText, { color }]}>{item.category}</Text>
          </View>
          <Icon name="calendar-outline" size={11} color={COLORS.subtext} style={{ marginRight: 2 }} />
          <Text style={styles.date}>{date}</Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>₹{Number(item.amount).toLocaleString('en-IN')}</Text>
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity onPress={() => onEdit(item)} style={styles.actionBtn}>
              <Icon name="pencil-outline" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity onPress={() => onDelete(item._id)} style={styles.actionBtn}>
              <Icon name="trash-can-outline" size={16} color={COLORS.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 16,
    padding: 14, marginHorizontal: 16, marginVertical: 5,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  iconBox: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  info: { flex: 1 },
  note: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 5 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  catBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginRight: 4 },
  catText: { fontSize: 11, fontWeight: '700' },
  date: { fontSize: 11, color: COLORS.subtext },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  actions: { flexDirection: 'row', marginTop: 6, gap: 8 },
  actionBtn: { padding: 4 },
});
