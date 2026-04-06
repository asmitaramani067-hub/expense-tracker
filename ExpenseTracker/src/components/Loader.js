import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../utils/colors';

export default function Loader({ message = 'Loading...' }) {
  const dot1       = useRef(new Animated.Value(0)).current;
  const dot2       = useRef(new Animated.Value(0)).current;
  const dot3       = useRef(new Animated.Value(0)).current;
  const logoScale  = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale,   { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    const animDot = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -12, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0,   duration: 280, easing: Easing.in(Easing.quad),  useNativeDriver: true }),
          Animated.delay(500),
        ])
      ).start();

    animDot(dot1, 0);
    animDot(dot2, 160);
    animDot(dot3, 320);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoBox, { transform: [{ scale: logoScale }], opacity: logoOpacity }]}>
        <Icon name="wallet" size={44} color="#fff" />
      </Animated.View>
      <Text style={styles.appName}>SpendSmart</Text>
      <View style={styles.dots}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View key={i} style={[styles.dot, { transform: [{ translateY: dot }] }]} />
        ))}
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  logoBox: {
    width: 88, height: 88, borderRadius: 26,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
    shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10,
  },
  appName: { fontSize: 22, fontWeight: '900', color: COLORS.primary, marginBottom: 28, letterSpacing: 0.5 },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  message: { fontSize: 14, color: COLORS.subtext, fontWeight: '500' },
});
