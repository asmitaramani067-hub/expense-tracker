import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert, Animated, Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../utils/colors';
import { login, register, forgotPassword } from '../services/api';

export default function AuthScreen({ onAuth }) {
  const [mode, setMode]         = useState('login');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const cardFade  = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }),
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
    if (result.success) { onAuth(result.user); }
    else Alert.alert(mode === 'login' ? 'Login Failed' : 'Registration Failed', result.error || 'Something went wrong.');
  };

  const switchMode = () => {
    Animated.sequence([
      Animated.timing(cardFade, { toValue: 0, duration: 100, useNativeDriver: true }),
      Animated.timing(cardFade, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
    setMode(m => m === 'login' ? 'register' : 'login');
    setName(''); setEmail(''); setPassword('');
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail.trim()) return Alert.alert('Missing', 'Enter your email address');
    setForgotLoading(true);
    const result = await forgotPassword(forgotEmail.trim().toLowerCase());
    setForgotLoading(false);
    if (result.success) {
      Alert.alert('Email Sent', 'Check your inbox for password reset instructions.');
      setForgotMode(false);
      setForgotEmail('');
    } else {
      Alert.alert('Error', result.error || 'Could not send reset email');
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Hero top */}
        <View style={styles.hero}>
          <Animated.View style={[styles.logoWrap, { transform: [{ scale: logoScale }] }]}>
            <Icon name="wallet" size={44} color="#fff" />
          </Animated.View>
          <Animated.Text style={[styles.appName, { opacity: fadeAnim }]}>SpendSmart</Animated.Text>
          <Animated.Text style={[styles.tagline, { opacity: fadeAnim }]}>Track · Save · Grow</Animated.Text>
        </View>

        {/* Card */}
        <Animated.View style={[styles.card, { opacity: cardFade, transform: [{ translateY: slideAnim }] }]}>

          {/* Tab switcher */}
          <View style={styles.tabRow}>
            {['login', 'register'].map((m) => (
              <TouchableOpacity key={m} style={[styles.tab, mode === m && styles.tabActive]} onPress={() => mode !== m && switchMode()}>
                <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.title}>{mode === 'login' ? 'Welcome back!' : 'Create account'}</Text>
          <Text style={styles.subtitle}>{mode === 'login' ? 'Sign in to continue' : 'Start your journey'}</Text>

          {mode === 'register' && (
            <View style={styles.inputGroup}>
              <View style={styles.inputRow}>
                <Icon name="account-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
                <TextInput
                  style={styles.input} placeholder="Full name"
                  placeholderTextColor={COLORS.subtext} value={name}
                  onChangeText={setName} autoCapitalize="words"
                />
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <Icon name="email-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
              <TextInput
                style={styles.input} placeholder="Email address"
                placeholderTextColor={COLORS.subtext} value={email}
                onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <Icon name="lock-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
              <TextInput
                style={styles.input} placeholder="Password"
                placeholderTextColor={COLORS.subtext} value={password}
                onChangeText={setPassword} secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(v => !v)} style={styles.eyeBtn}>
                <Icon name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.subtext} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <View style={styles.btnInner}>
                <Icon name={mode === 'login' ? 'login' : 'account-check'} size={20} color="#fff" />
                <Text style={styles.btnText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* {mode === 'login' && (
            <TouchableOpacity style={styles.forgotBtn} onPress={() => setForgotMode(true)}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>
          )} */}

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>{mode === 'login' ? "Don't have an account? " : 'Already have an account? '}</Text>
            <TouchableOpacity onPress={switchMode}>
              <Text style={styles.switchLink}>{mode === 'login' ? 'Sign Up' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.footer}>
          <Icon name="shield-check-outline" size={13} color={COLORS.subtext} />
          <Text style={styles.footerText}>  Your data is safe and encrypted</Text>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal transparent animationType="slide" visible={forgotMode} onRequestClose={() => setForgotMode(false)}>
        <View style={styles.overlay}>
          <View style={styles.forgotSheet}>
            <View style={styles.forgotHandle} />
            <Icon name="lock-reset" size={36} color={COLORS.primary} style={{ alignSelf: 'center', marginBottom: 12 }} />
            <Text style={styles.forgotTitle}>Reset Password</Text>
            <Text style={styles.forgotSub}>Enter your email and we'll send reset instructions.</Text>
            <View style={styles.inputRow}>
              <Icon name="email-outline" size={20} color={COLORS.subtext} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.subtext}
                value={forgotEmail}
                onChangeText={setForgotEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoFocus
              />
            </View>
            <TouchableOpacity
              style={[styles.btn, forgotLoading && styles.btnDisabled]}
              onPress={handleForgotPassword}
              disabled={forgotLoading}
            >
              {forgotLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send Reset Email</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.forgotBtn} onPress={() => setForgotMode(false)}>
              <Text style={styles.forgotText}>Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { flexGrow: 1, paddingBottom: 32 },

  hero: {
    backgroundColor: COLORS.primary, alignItems: 'center',
    paddingTop: 60, paddingBottom: 48,
  },
  logoWrap: {
    width: 88, height: 88, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  appName: { fontSize: 32, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },
  tagline: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 6, letterSpacing: 2 },

  card: {
    backgroundColor: '#fff', borderRadius: 28,
    marginHorizontal: 20, marginTop: -24,
    padding: 24,
    elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20,
  },

  tabRow: {
    flexDirection: 'row', backgroundColor: '#F5F7FA',
    borderRadius: 14, padding: 4, marginBottom: 24,
  },
  tab: { flex: 1, paddingVertical: 11, borderRadius: 11, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.primary, elevation: 3 },
  tabText: { fontSize: 14, fontWeight: '700', color: COLORS.subtext },
  tabTextActive: { color: '#fff' },

  title: { fontSize: 22, fontWeight: '900', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.subtext, marginBottom: 24 },

  inputGroup: { marginBottom: 14 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E8EDF2', borderRadius: 14,
    backgroundColor: '#F8FAFC', paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: COLORS.text },
  eyeBtn: { padding: 4 },

  btn: {
    backgroundColor: COLORS.primary, borderRadius: 16,
    padding: 16, alignItems: 'center', marginTop: 8,
    elevation: 4, shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 10,
  },
  btnDisabled: { opacity: 0.6 },
  btnInner: { flexDirection: 'row', alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800', marginLeft: 8 },

  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  switchText: { fontSize: 14, color: COLORS.subtext },
  switchLink: { fontSize: 14, color: COLORS.primary, fontWeight: '800' },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  footerText: { fontSize: 12, color: COLORS.subtext },

  forgotBtn: { alignItems: 'center', marginTop: 16 },
  forgotText: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  forgotSheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  forgotHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 20 },
  forgotTitle: { fontSize: 22, fontWeight: '900', color: COLORS.text, textAlign: 'center', marginBottom: 8 },
  forgotSub: { fontSize: 14, color: COLORS.subtext, textAlign: 'center', marginBottom: 24 },
});
