import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../utils/colors';

export default function SummaryCard({ label, amount, color }) {
  return (
    <View style={[styles.card, { borderLeftColor: color || COLORS.primary }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.amount, { color: color || COLORS.primary }]}>
        ₹{amount?.toLocaleString('en-IN') || '0'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 6,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  label: { fontSize: 13, color: COLORS.subtext, marginBottom: 6 },
  amount: { fontSize: 22, fontWeight: '800' },
});
