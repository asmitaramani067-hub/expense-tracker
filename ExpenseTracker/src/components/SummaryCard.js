import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../utils/colors';

export default function SummaryCard({ label, amount, color, icon }) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.card, { borderTopColor: color || COLORS.primary, transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
      <View style={[styles.iconBox, { backgroundColor: (color || COLORS.primary) + '20' }]}>
        <Text style={styles.icon}>{icon || '💰'}</Text>
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.amount, { color: color || COLORS.primary }]}>
        ₹{amount?.toLocaleString('en-IN') || '0'}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 18,
    padding: 16, marginHorizontal: 6, borderTopWidth: 3,
    shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10, elevation: 4,
  },
  iconBox: { width: 38, height: 38, borderRadius: 11, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  icon: { fontSize: 19 },
  label: { fontSize: 12, color: COLORS.subtext, marginBottom: 4, fontWeight: '600' },
  amount: { fontSize: 21, fontWeight: '900', letterSpacing: -0.5 },
});
