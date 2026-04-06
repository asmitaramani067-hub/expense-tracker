import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert, Animated, Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../utils/colors';
import { login, register } from '../services/api';

export default function AuthScreen({ onAuth }) {
  const [mode, setMode]         = useState('login');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const slideAnim   = useRef(new Animated.Value(40)).current;
  const cardFade    = useRef(new Animated.Value(1)).current;
  const logoScale   = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim())
      return Alert.alert('Missing Fields', 'Please fill in all fields');
    if (mode === 'register' && !name.trim())
      return Alert.alert('Missing Fields', 'Please enter your name');
    if (password.length < 6)
      return Alert.alert('Weak Password', 'Password must be at least 6 characters');

    setLoading(true);
    const result = mode === 'login'
      ? await login(email.trim().toLowerCase(), password)
      : await register(name.trim(), email.trim().toLowerCase(), password);
    setLoading(false);

    if (result.success) {
      onAuth(result.user);
    } else {
      Alert.alert(
        mode === 'login' ? 'Login Failed' : 'Registration Failed',
        result.error || 'Something went wrong. Please try again.'
      );
    }
  };

  const switchMode = () => {
    Animated.sequence([
      Animated.timing(cardFade, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(cardFade, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
    setMode(m => m === 'login' ? 'register' : 'login');
    setName(''); setEmail(''); setPassword('');
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
            <Image
              source={require('../../android/app/src/main/res/drawable/app_logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </Animated.View>
          <Text style={styles.appName}>SpendSmart</Text>
          <Text style={styles.tagline}>Track · Save · Grow</Text>
        </Animated.View>

        {/* Tab switcher */}
        <Animated.View style={[styles.tabRow, { opacity: fadeAnim }]}>
          {['login', 'register'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.tab, mode === m && styles.tabActive]}
              onPress={() => mode !== m && switchMode()}
              activeOpacity={0.8}
            >
              <Icon
                name={m === 'login' ? 'login' : 'account-plus'}
                size={16}
                color={mode === m ? '#fff' : COLORS.subtext}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Card */}
        <Animated.View style={[styles.card, { opacity: cardFade }]}>
          <Text style={styles.title}>
            {mode === 'login' ? 'Welcome back!' : 'Create account'}
          </Text>
          <Text style={styles.subtitle}>
            {mode === 'login' ? 'Sign in to continue tracking' : 'Start your financial journey'}
          </Text>

          {mode === 'register' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>FULL NAME</Text>
              <View style={styles.inputRow}>
                <Icon name="account-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Your full name"
                  placeholderTextColor={COLORS.subtext}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <View style={styles.inputRow}>
              <Icon name="email-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.subtext}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputRow}>
              <Icon name="lock-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={mode === 'register' ? 'Min 6 characters' : 'Your password'}
                placeholderTextColor={COLORS.subtext}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(v => !v)} style={styles.eyeBtn}>
                <Icon name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.subtext} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.btnInner}>
                <Icon name={mode === 'login' ? 'login' : 'account-check'} size={20} color="#fff" />
                <Text style={styles.btnText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            </Text>
            <TouchableOpacity onPress={switchMode}>
              <Text style={styles.switchLink}>{mode === 'login' ? 'Sign Up' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.footer}>
          <Icon name="shield-check-outline" size={14} color={COLORS.subtext} />
          <Text style={styles.footerText}>  Your data is safe and encrypted</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },

  header: { alignItems: 'center', marginBottom: 32 },
  logoContainer: {
    width: 90, height: 90, borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
    shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 16, elevation: 10,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  logoImage: { width: 72, height: 72 },
  appName: { fontSize: 30, fontWeight: '900', color: COLORS.primary, letterSpacing: 0.3 },
  tagline: { fontSize: 13, color: COLORS.subtext, marginTop: 5, letterSpacing: 2 },

  tabRow: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderRadius: 16, padding: 4, marginBottom: 20,
    shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  tab: { flex: 1, paddingVertical: 13, borderRadius: 13, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.subtext },
  tabTextActive: { color: '#fff' },

  card: {
    backgroundColor: COLORS.white, borderRadius: 24, padding: 24,
    shadowColor: COLORS.primary, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.subtext, marginBottom: 24 },

  inputGroup: { marginBottom: 16 },
  label: { fontSize: 11, fontWeight: '800', color: COLORS.subtext, marginBottom: 8, letterSpacing: 1 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 14,
    backgroundColor: COLORS.background, paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: COLORS.text },
  eyeBtn: { padding: 4 },

  btn: {
    backgroundColor: COLORS.primary, borderRadius: 16,
    padding: 16, alignItems: 'center', marginTop: 8,
    shadowColor: COLORS.primary, shadowOpacity: 0.45, shadowRadius: 10, elevation: 6,
  },
  btnDisabled: { opacity: 0.65 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  switchText: { fontSize: 14, color: COLORS.subtext },
  switchLink: { fontSize: 14, color: COLORS.primary, fontWeight: '800' },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  footerText: { fontSize: 12, color: COLORS.subtext },
});
