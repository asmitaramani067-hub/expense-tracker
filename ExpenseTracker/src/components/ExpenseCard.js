import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/colors';

export default function ExpenseCard({ item, onDelete, onEdit }) {
  const color = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other;
  const icon = CATEGORY_ICONS[item.category] || '💰';
  const date = new Date(item.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <View style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: color + '20' }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.note} numberOfLines={1}>
          {item.note || item.category}
        </Text>
        <Text style={styles.meta}>
          {item.category} · {date}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>₹{item.amount}</Text>
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity onPress={() => onEdit(item)} style={styles.actionBtn}>
              <Text style={styles.editText}>✏️</Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity onPress={() => onDelete(item._id)} style={styles.actionBtn}>
              <Text style={styles.delText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  note: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  meta: { fontSize: 12, color: COLORS.subtext, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  actions: { flexDirection: 'row', marginTop: 4, gap: 6 },
  actionBtn: { padding: 2 },
  editText: { fontSize: 13 },
  delText: { fontSize: 12, color: COLORS.subtext },
});
