import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { COLORS } from '../utils/colors';

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'We collect the information you provide when you register, including your name and email address. We also collect expense data you enter into the app such as amounts, categories, notes, and dates.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your data is used solely to provide the expense tracking service. We use your email to authenticate your account. We do not sell, rent, or share your personal information with third parties for marketing purposes.',
  },
  {
    title: '3. Data Storage',
    body: 'Your data is stored securely on our servers. We use industry-standard encryption for data in transit (HTTPS/TLS). Your password is stored as a one-way hash and cannot be recovered by us.',
  },
  {
    title: '4. Data Retention',
    body: 'We retain your data for as long as your account is active. You may delete your account at any time from the Profile screen, which will permanently remove all your data from our servers within 30 days.',
  },
  {
    title: '5. SMS Permissions',
    body: 'SpendSmart optionally reads incoming SMS messages to automatically detect and suggest expense entries from bank transaction alerts. This data is processed locally on your device and is never transmitted to our servers without your explicit confirmation.',
  },
  {
    title: '6. Your Rights',
    body: 'You have the right to access, correct, or delete your personal data at any time. You can change your name and password from the Profile screen, or delete your account entirely to remove all data.',
  },
  {
    title: '7. Children\'s Privacy',
    body: 'SpendSmart is not directed at children under 13. We do not knowingly collect personal information from children under 13.',
  },
  {
    title: '8. Changes to This Policy',
    body: 'We may update this Privacy Policy from time to time. We will notify you of significant changes via the app. Continued use of the app after changes constitutes acceptance of the updated policy.',
  },
  {
    title: '9. Contact Us',
    body: 'If you have questions about this Privacy Policy or your data, please contact us at: support@spendsmart.app',
  },
];

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Privacy Policy</Text>
        <Text style={styles.heroDate}>Last updated: April 2026</Text>
      </View>

      <View style={styles.intro}>
        <Text style={styles.introText}>
          SpendSmart ("we", "our", or "us") is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your information when you use our app.
        </Text>
      </View>

      {SECTIONS.map((s, i) => (
        <View key={i} style={styles.section}>
          <Text style={styles.sectionTitle}>{s.title}</Text>
          <Text style={styles.sectionBody}>{s.body}</Text>
        </View>
      ))}

      <Text style={styles.footer}>© 2026 SpendSmart. All rights reserved.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { paddingBottom: 40 },

  hero: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24, paddingTop: 28, paddingBottom: 28,
  },
  heroTitle: { fontSize: 26, fontWeight: '900', color: '#fff', marginBottom: 4 },
  heroDate: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },

  intro: {
    backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16,
    borderRadius: 14, padding: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8,
  },
  introText: { fontSize: 14, color: COLORS.text, lineHeight: 22 },

  section: {
    backgroundColor: '#fff', marginHorizontal: 16, marginTop: 10,
    borderRadius: 14, padding: 16,
    elevation: 1, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.primary, marginBottom: 8 },
  sectionBody: { fontSize: 14, color: COLORS.text, lineHeight: 22 },

  footer: { textAlign: 'center', fontSize: 12, color: COLORS.subtext, marginTop: 24 },
});
